'use strict';
let ac,
  output,
  djGain,
  analyser,
  bins,
  noise,
  waterGain,
  muted = false,
  startedAudio = false,
  current = -1,
  suspended = false;
let stageIndex = 0,
  skippedTracks = 0;
const dj = new Audio(),
  song = new Audio();
dj.preload = 'none';
song.preload = 'none';
song.loop = true;
const stageTracks = window.STAGE_FILES;
function initAudio() {
  if (startedAudio) {
    ac?.resume();
    return;
  }
  startedAudio = true;
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    ac.resume();
    output = ac.createGain();
    output.gain.value = muted ? 0 : 0.8;
    output.connect(ac.destination);
    djGain = ac.createGain();
    djGain.gain.value = 0;
    analyser = ac.createAnalyser();
    analyser.fftSize = 128;
    bins = new Uint8Array(64);
    ac.createMediaElementSource(dj).connect(analyser);
    analyser.connect(djGain);
    djGain.connect(output);
    let length = ac.sampleRate * 3,
      b = ac.createBuffer(1, length, ac.sampleRate),
      v = b.getChannelData(0);
    for (let i = 0; i < length; i++) v[i] = random() * 2 - 1;
    noise = b;
    let s = ac.createBufferSource();
    s.buffer = b;
    s.loop = true;
    let filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1410;
    filter.Q.value = 0.48;
    waterGain = ac.createGain();
    waterGain.gain.value = 0;
    s.connect(filter);
    filter.connect(waterGain);
    waterGain.connect(output);
    s.start();
  } catch (e) {
    ac = null;
  }
  dj.addEventListener('playing', () => {
    skippedTracks = 0;
  });
  dj.addEventListener('error', () => {
    // An unsupported container must not silence the rest of the set.
    if (dj.loop || !stageTracks.length || !startedAudio) return;
    skippedTracks++;
    stageIndex = (stageIndex + 1) % stageTracks.length;
    startDJ();
  });
  dj.addEventListener('ended', () => {
    stageIndex = stageTracks.length ? (stageIndex + 1) % stageTracks.length : 0;
    startDJ();
  });
  song.volume = 0.67;
  song.muted = muted;
  startDJ();
}
function startDJ() {
  dj.loop = !stageTracks.length || skippedTracks >= stageTracks.length;
  dj.src = dj.loop ? studioTune(5) : asset(stageTracks[stageIndex]);
  if (!ac) {
    dj.volume = 0;
    dj.muted = muted;
  }
  if (!suspended && (playing || selecting)) dj.play().catch(() => {});
}
function updateAudio(dt) {
  const d = hypot(player.x, player.z + 32),
    near = hypot(player.x, player.z);
  let level = clamp((36 - d) / 31) ** 1.8;
  stageLevel =
    level * (current >= 0 ? 0.04 : 1) * (scene ? 0.06 : 1) * (inShop(player.x, player.z) >= 0 ? 0.11 : 1);
  let pulse = 0.47 + 0.35 * sin(time * 12.5);
  if (ac && analyser) {
    analyser.getByteFrequencyData(bins);
    let sum = 0;
    for (let i = 1; i <= 8; i++) sum += bins[i];
    if (sum > 0) pulse = clamp(sum / 1600);
    djGain.gain.setTargetAtTime(0.91 * stageLevel, ac.currentTime, 0.13);
    waterGain.gain.setTargetAtTime(
      0.067 * clamp((17 - near) / 13) * (1 + 0.08 * sin(time * 3)),
      ac.currentTime,
      0.15,
    );
  } else if (!ac) dj.volume = stageLevel * 0.86;
  beat = lerp(beat, pulse, clamp(dt * 16));
}
function playSong(i, sample = false) {
  if (i === current && !sample) {
    stopSong();
    return;
  }
  const s = CFG.songs[i];
  current = i;
  song.src = sample || !s.src ? studioTune(i) : driveUrl(s.src, false);
  song.muted = muted;
  song
    .play()
    .then(() => {
      $('track').hidden = false;
      $('now').textContent = s.title + (sample ? ' · Sample' : '');
      mark(1);
    })
    .catch((e) => {
      if (e.name === 'AbortError' || current !== i) return;
      if (s.src && !sample) {
        toast('Link unavailable. Playing the sample instead.');
        playSong(i, true);
      } else {
        stopSong();
        toast('Couldn’t start audio. Try tapping the player again.');
      }
    });
}
function stopSong() {
  current = -1;
  song.pause();
  $('track').hidden = true;
}
function toggleMute() {
  muted = !muted;
  let s = muted ? 'quiet' : 'audio';
  $('audioIcon').setAttribute('href', '#' + s);
  $('mute').ariaLabel = muted ? 'Enable sound' : 'Mute sound';
  song.muted = muted;
  if (ac) {
    output.gain.setTargetAtTime(muted ? 0 : 0.8, ac.currentTime, 0.03);
    if (!muted) ac.resume();
  } else dj.muted = muted;
  if (!muted && playing && startedAudio && dj.paused) dj.play().catch(() => {});
}
function visibility() {
  suspended = document.hidden;
  if (suspended) {
    dj.pause();
    song.pause();
    ac?.suspend();
    releaseControls();
  } else if (startedAudio && playing) {
    dj.play().catch(() => {});
    if (current >= 0) song.play().catch(() => {});
    ac?.resume();
  }
}
function tone(hz, duration, level = 0.095, delay = 0, type = 'sine', to = hz) {
  if (!ac || !output) return;
  let a = ac.currentTime + delay,
    g = ac.createGain(),
    osc = ac.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(hz, a);
  osc.frequency.exponentialRampToValueAtTime(to, a + duration);
  g.gain.setValueAtTime(0.0001, a);
  g.gain.exponentialRampToValueAtTime(level, a + 0.014);
  g.gain.exponentialRampToValueAtTime(0.0001, a + duration);
  osc.connect(g);
  g.connect(output);
  osc.start(a);
  osc.stop(a + duration + 0.05);
}
function rustle(hz, duration, level) {
  if (!ac || !noise) return;
  let a = ac.currentTime,
    g = ac.createGain(),
    s = ac.createBufferSource(),
    f = ac.createBiquadFilter();
  s.buffer = noise;
  f.type = 'lowpass';
  f.frequency.value = hz;
  s.connect(f);
  f.connect(g);
  g.connect(output);
  g.gain.setValueAtTime(level, a);
  g.gain.exponentialRampToValueAtTime(0.001, a + duration);
  s.start(a);
  s.stop(a + duration);
}
function chime() {
  [659, 830, 988].forEach((v, i) => tone(v, 0.86, 0.072, i * 0.099));
}
function soundDoor() {
  tone(335, 0.29, 0.033, 0, 'triangle', 452);
  tone(1076, 0.76, 0.066, 0.16);
  tone(1321, 0.68, 0.042, 0.22);
}
document.addEventListener('visibilitychange', visibility);

// Six short instrumental themes. Generate PCM locally, only when that player is used.
const tuneUrls = new Map();
function studioTune(id) {
  if (tuneUrls.has(id)) return tuneUrls.get(id);
  const themes = [
    [83, 62, [0, 7, 4, 11, 9, 7, 4, 2, 0, 4, 7, 14, 12, 9, 7, 4]],
    [104, 60, [16, 12, 9, 7, 4, 9, 7, 2, 7, 12, 16, 14, 12, 9, 7, 4]],
    [74, 57, [12, 7, 9, 4, 2, 4, 7, 9, 12, 14, 16, 9, 7, 4, 2, 4]],
    [115, 65, [0, 4, 7, 4, 12, 11, 7, 9, 11, 12, 9, 7, 4, 2, 4, 7]],
    [89, 59, [4, 7, 12, 14, 16, 12, 9, 4, 7, 9, 7, 4, 2, 4, 7, 9]],
    [124, 57, [12, 16, 19, 14, 16, 12, 9, 7, 4, 7, 11, 12, 19, 16, 14, 7]],
  ];
  const [bpm, root, melody] = themes[id],
    rate = 22050,
    beatTime = 60 / bpm,
    N = Math.round(rate * 32 * beatTime),
    line = new Float32Array(N),
    dance = id === 5;
  // Reuse one period for each note. Phase remains continuous between samples.
  const waves = new Map();
  function note(start, key, length, power, voice) {
    const count = Math.ceil(rate * beatTime * length),
      k = key + '-' + voice + '-' + count;
    if (!waves.has(k)) {
      const f = (2 * Math.PI * 440 * Math.pow(2, (key - 69) / 12)) / rate,
        pcm = new Float32Array(count);
      for (let j = 0; j < count; j++) {
        const t = j / rate,
          p = f * j,
          attack = voice === 1 ? 0.1 : 0.008;
        const env =
          Math.min(1, t / attack, (count - j) / (0.113 * rate)) *
          Math.exp(-t * (voice === 1 ? 0.77 : voice === 0 ? 3.2 : 2.2));
        const rich = voice === 1 ? 0.18 : voice === 0 ? 0.13 : 0.32;
        pcm[j] = env * (Math.sin(p) + rich * Math.sin(p * 2.003) + 0.094 * Math.sin(p * 3.001));
      }
      waves.set(k, pcm);
    }
    let pos = Math.round(start * beatTime * rate) % N;
    for (const v of waves.get(k)) {
      line[pos] += power * v;
      if (++pos === N) pos = 0;
    }
  }
  const chords = [
    [0, 4, 7, 11],
    [-3, 0, 4, 7],
    [-7, -3, 0, 4],
    [-5, -1, 2, 7],
  ];
  for (let bar = 0; bar < 8; bar++) {
    const n = bar * 4,
      ch = chords[(bar + id) % 4];
    ch.forEach((p, i) => note(n + 0.028 * i, root + p, 4.38, 0.074, 1));
    for (const off of dance ? [0.49, 1.49, 2.49, 3.49] : [0, 2])
      note(n + off, root + ch[0] - 12, dance ? 0.55 : 2.23, dance ? 0.43 : 0.28, 0);
    for (let j = 0; j < 8; j++) {
      let step = n + j * 0.5;
      if ((bar % 2 || j % 4 !== 3) && (!dance || j !== 1))
        note(
          step + (j % 2 ? 0.033 : 0),
          root + melody[(bar * 8 + j) % 16] + ([0, 2].includes(id) ? 12 : 0),
          1.6,
          j % 2 ? 0.107 : 0.18,
          2,
        );
      if (id === 0 || id === 2) continue;
      let start = Math.round(step * rate * beatTime);
      for (let k = 0; k < rate * 0.21; k++) {
        const t = k / rate;
        let noise =
          (Math.random() - 0.5) * Math.exp(-t * (j % 4 === 2 ? 24 : 68)) * (j % 4 === 2 ? 0.16 : 0.08);
        if (j % (dance ? 2 : 4) === 0)
          noise +=
            Math.sin(2 * Math.PI * (52 * t - 2 * Math.exp(-35 * t))) *
            Math.exp(-t * 17) *
            (dance ? 0.48 : 0.25);
        line[(start + k) % N] += noise;
      }
    }
  }
  const data = new ArrayBuffer(44 + N * 2),
    v = new DataView(data);
  const textAt = (pos, str) => {
    for (let j = 0; j < str.length; j++) v.setUint8(pos + j, str.charCodeAt(j));
  };
  const word = (p, x) => v.setUint16(p, x, true),
    long = (p, x) => v.setUint32(p, x, true);
  textAt(0, 'RIFF');
  long(4, 36 + N * 2);
  textAt(8, 'WAVEfmt ');
  long(16, 16);
  word(20, 1);
  word(22, 1);
  long(24, rate);
  long(28, rate * 2);
  word(32, 2);
  word(34, 16);
  textAt(36, 'data');
  long(40, N * 2);
  const echo = Math.round(rate * beatTime * 0.75);
  for (let k = 0; k < N; k++) {
    const value = line[k] + 0.17 * line[(N + k - echo) % N] + 0.08 * line[(N + k - 2 * echo) % N];
    v.setInt16(44 + 2 * k, Math.round(30700 * Math.tanh(value * 1.34)), true);
  }
  const url = URL.createObjectURL(new Blob([data], { type: 'audio/wav' }));
  tuneUrls.set(id, url);
  return url;
}
