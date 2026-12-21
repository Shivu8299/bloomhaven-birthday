'use strict';
const petals = Array.from({ length: 175 }, () => [rnd() * 24, rnd() * 7.7, rnd() * 24, rnd() * 7]);
const bursts = [];
let scene = null,
  sceneT = 0,
  returnCam = null,
  flare = 0,
  spent = -1,
  thrown = false,
  landed = false;
function atmosphere() {
  let shop = inShop(cam.x, cam.z);
  ink.save();
  ink.globalCompositeOperation = 'screen';
  for (let [x, y, z, r, color, a] of lights) {
    let p = project(x, y, z, 150);
    if (!p || p[3] > 36 || p[3] < 0.54 || shop !== inShop(x, z)) continue;
    let size = clamp(r * p[2], 2, 302);
    if (software && p[0] > 0 && p[0] < W && p[1] > 0 && p[1] < H) {
      let off = screenPtr + 4 * (sw * sh + floor((p[1] * sh) / H) * sw + floor((p[0] * sw) / W)),
        iz = new DataView(memory.buffer).getFloat32(off, true);
      if (iz > 0 && 1 / iz < p[3] - 0.55) continue;
    }
    glow(ink, p[0], p[1], size, color, a * (0.96 + 0.04 * sin(time * 5 + x)));
    glow(ink, p[0], p[1], size * 0.28, '#ffdc92', 0.55);
  }
  if (shop < 0) {
    for (let i of [1.1, 2.6, 3.8]) {
      let q = project(0, i, 0, 180);
      if (q && q[3] < 21) glow(ink, q[0], q[1], q[2] * 2.1, '#ffb266', 0.19);
    }
    for (let [x, y, z, b] of petals) {
      let xx = ((x + 1008 + 0.44 * time - cam.x) % 24) - 12,
        zz = ((z + 1008 + time * 0.154 - cam.z) % 24) - 12;
      let h = (y + 7.7 - ((time * (0.38 + 0.021 * b)) % 7.7)) % 7.7;
      let p = project(cam.x + xx + 0.51 * sin(time + b), h, cam.z + zz + 0.33 * cos(time + b), 18);
      if (!p || p[3] < 0.68 || p[3] > 12) continue;
      let s = clamp(p[2] * 0.025, 0.64, 8);
      ink.translate(p[0], p[1]);
      ink.rotate(time * 0.74 + b);
      ink.globalAlpha = 0.77;
      ink.fillStyle = b < 4 ? '#ffd3dc' : '#ffc8ac';
      ink.beginPath();
      ink.ellipse(0, 0, s * 1.46, s * (0.22 + 0.59 * abs(sin(time * 2 + b))), 0, 0, TAU);
      ink.fill();
      ink.rotate(-time * 0.74 - b);
      ink.translate(-p[0], -p[1]);
    }
  }
  ink.restore();
}
function startWish() {
  closePanel();
  releaseControls();
  returnCam = { ...cam };
  scene = 'wish';
  sceneT = 0;
  spent = -1;
  landed = false;
  thrown = false;
  bursts.length = 0;
  $('hud').hidden = $('tools').hidden = true;
  $('cinema').hidden = false;
  $('greeting').style.opacity = 0;
  $('skip').hidden = false;
  $('toast').hidden = true;
  mark(4);
  chime();
}
function stopScene() {
  Object.assign(cam, returnCam);
  scene = null;
  night = 1;
  fog = rgb('f3aca2');
  bursts.length = 0;
  closePanel();
  $('hud').hidden = $('tools').hidden = false;
  $('cinema').hidden = true;
  dancing = false;
}
function sceneCamera(dt) {
  sceneT += dt;
  let t = sceneT;
  if (scene === 'wish') {
    let d = hypot(player.x, player.z),
      vx = player.x / d,
      vz = player.z / d;
    let u = ease(clamp(t / 0.82)),
      tilt = ease(clamp((t - 2.19) / 1.94)),
      ret = ease(clamp((t - 12.5) / 1.3));
    let a = u * (1 - ret),
      target = atan2(-vx, vz);
    cam.x = lerp(returnCam.x, vx * 3.83, a);
    cam.z = lerp(returnCam.z, vz * 3.83, a);
    cam.y = lerp(returnCam.y, 2.05, a);
    cam.yaw = returnCam.yaw + a * wrap(target - returnCam.yaw);
    cam.pitch = lerp(
      returnCam.pitch,
      lerp(-0.225 + 0.31 * sin(PI * clamp((t - 0.84) / 1.29)), 0.74, tilt),
      a,
    );
    cam.fov = 1.13 + tilt * 0.14;
    night = 1 - 0.6 * ease(clamp((t - 1.98) / 1.33)) * (1 - ret);
    fog = mix('362046', 'f3aca2', night * night);
    let ucoin = clamp((t - 0.82) / 1.36),
      rr = lerp(3.18, 1.81, ucoin),
      coinY = lerp(1.95, 0.73, ucoin) + 3.46 * ucoin * (1 - ucoin);
    if (t > 0.8 && !thrown) {
      tone(1340, 0.41, 0.1);
      thrown = true;
    }
    if (t >= 0.81 && ucoin < 1) {
      let a = world(vx * rr, coinY, vz * rr),
        b = [a[0] + 0.02 * cos(t * 13), a[1] + 0.023 * sin(t * 13), a[2] + 0.016 * cos(t * 13)];
      tube(a, b, 0.098, 'ffcc50', 14);
      tube(b, [b[0], b[1] + 0.006, b[2]], 0.059, 'fff1ac', 10);
    }
    if (t >= 2.18 && !landed) {
      landed = true;
      coinImpact = time;
      coinHit = [vx * 1.81, vz * 1.81];
      rustle(3800, 0.65, 0.38);
      tone(480, 0.36, 0.09, 0, 'sine', 130);
      [523, 659, 784, 1046, 1174, 1318].forEach((f, j) => tone(f, 1.6, 0.095, j * 0.136));
    }
    if (landed && t < 2.97)
      for (let i = 0; i < 23; i++) {
        let s = t - 2.18,
          h = 0.72 + (1.9 + (i % 5) * 0.36) * s - 4.9 * s * s;
        if (h > 0.71)
          ball(
            coinHit[0] + 0.62 * sin(i * 6.94) * s,
            h,
            coinHit[1] + 0.62 * cos(i * 6.94) * s,
            0.029,
            0.05,
            0.029,
            'edfaff',
            4,
            2,
          );
      }
    $('greeting').style.opacity = String(ease(clamp((t - 4.05) / 1.38)) * ease(clamp((12.2 - t) / 1.58)));
    if (t >= 13.9) {
      stopScene();
      toast('Your wish is in the stars.');
      return;
    }
  }
}
function fireworks() {
  if (!scene) return;
  const t = sceneT,
    start = 2.77;
  if (t < start) return;
  let n = floor((t - start) / 0.242);
  if (n > spent && t < 11.8) {
    spent = n;
    let x = W * (0.047 + 0.91 * ((n * 0.618 + 0.18) % 1)),
      y = H * (0.07 + 0.52 * random());
    let col = pick(['#ffc469', '#faa8cb', '#a6e6ff', '#f0bcff', '#ffd887', '#ff796a']);
    let arr = [],
      r = H * (0.125 + random() * 0.22) * 1.18;
    for (let j = 0; j < 102; j++) {
      let a = j * 2.399,
        sz = r * sqrt(random());
      arr.push([cos(a) * sz, sin(a) * sz, 1.04 + random() * 0.71]);
    }
    bursts.push({ x, y, t, col, arr, pop: false });
    if (n % 3 === 0) tone(490, 0.49, 0.025, 0, 'sine', 1140);
  }
  ink.save();
  ink.globalCompositeOperation = 'lighter';
  for (let b of bursts) {
    let u = t - b.t - 0.47;
    if (u > 1.9) continue;
    let { x, y, col } = b;
    if (u < 0) {
      let k = 1 + u / 0.47,
        j = lerp(H * 0.91, y, k);
      ink.globalAlpha = 0.76;
      ink.strokeStyle = col;
      ink.lineWidth = 1.5;
      ink.beginPath();
      ink.moveTo(x, j);
      ink.lineTo(x - 4, j + 31);
      ink.stroke();
      glow(ink, x, j, 11, col, 0.7);
      continue;
    }
    if (!b.pop) {
      b.pop = true;
      tone(82, 0.64, 0.104, 0, 'sine', 37);
      rustle(640, 0.59, 0.22);
    }
    ink.globalAlpha = max(0, 1 - u * 1.8);
    glow(ink, x, y, H * 0.35, col, 0.38);
    ink.strokeStyle = col;
    ink.lineWidth = max(1, H / 344);
    for (let [dx, dy, life] of b.arr) {
      if (u > life) continue;
      let k = 1 - Math.exp(-2.36 * u),
        a = 1 - Math.exp(-2.36 * max(0, u - 0.117));
      let px = x + dx * k,
        py = y + dy * k + H * 0.046 * u * u;
      ink.globalAlpha = clamp(1 - (u / life) ** 1.65) * (0.73 + 0.27 * cos(dx + u * 21));
      ink.beginPath();
      ink.moveTo(x + dx * a, y + dy * a + H * 0.046 * (u - 0.117) ** 2);
      ink.lineTo(px, py);
      ink.stroke();
      dot(ink, px, py, 1.38, '#fffada');
    }
  }
  while (bursts.length && t - bursts[0].t > 2.4) bursts.shift();
  ink.restore();
}
