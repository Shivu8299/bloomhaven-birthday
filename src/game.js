'use strict';
const icon = (s) => '<svg aria-hidden="true"><use href="#' + s + '"/></svg>';
function html(s) {
  return String(s).replace(
    /[&<>"]/g,
    (a) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[a],
  );
}
const $body = $('body'),
  isPhone = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0;
let playing = false,
  ready = false,
  paused = false,
  room = -1,
  entry = null,
  focusAction = null,
  opened = '',
  picture = 0,
  seat = null,
  toastTimer = null,
  orderTimer = null,
  orderVersion = 0;
let keys = {},
  joy = [0, 0],
  drag = null,
  stickID = null,
  vx = 0,
  vy = 0,
  vz = 0,
  hop = 0,
  pace = 0,
  soundStep = 0,
  done = new Set(),
  stroll = 0,
  firstTime = true;
const resetMove = () => {
  vx = vz = vy = hop = 0;
};
function releaseControls() {
  keys = {};
  joy = [0, 0];
  drag = null;
  stickID = null;
  $('knob').style.transform = 'none';
  resetMove();
}
function toast(s, ms = 2700) {
  clearTimeout(toastTimer);
  $('toast').textContent = s;
  $('toast').hidden = false;
  toastTimer = setTimeout(() => ($('toast').hidden = true), ms);
}
function mark(i) {
  done.add(i);
}
function openPanel(key, over, title, content, style = '', dismiss = true) {
  releaseControls();
  opened = key;
  $('modal').hidden = false;
  $('sheet').className = style;
  $('eyebrow').textContent = over;
  $('heading').textContent = title;
  $('dismiss').hidden = !dismiss;
  $body.innerHTML = content;
  $('sheet').scrollTop = 0;
  $('toast').hidden = true;
}
function closePanel() {
  clearTimeout(orderTimer);
  orderVersion++;
  opened = '';
  $('modal').hidden = true;
  $body.replaceChildren();
  paused = false;
  releaseControls();
}
function action(label, cb, kind = 'primary', parent = $body) {
  let b = document.createElement('button');
  b.className = kind;
  b.innerHTML = label;
  b.onclick = cb;
  parent.append(b);
  return b;
}
function row(parent = $body) {
  let r = document.createElement('div');
  r.className = 'row';
  parent.append(r);
  return r;
}
function showHelp() {
  openPanel(
    'help',
    'Bloomhaven',
    'How to play',
    '<p><b>On your phone</b> · Turn sideways. Use the left stick to walk. A full push runs. Swipe right to look right and up to look up. Tap the round camera button to center the view.</p>' +
      '<p><b>On a computer</b> · Move with WASD, drag to look or use the arrow keys. Press E to interact, Shift to run, Space to jump, R to center and M for the map.</p>' +
      '<p>Tap the map to travel. Pause to adjust camera sensitivity. Make a wish at the fountain and carry your bouquet around the city.</p>',
  );
  action('Got it', closePanel, 'primary', row());
}
function showPause() {
  if (!playing || scene) return;
  paused = true;
  openPanel(
    'pause',
    'Bloomhaven',
    'Take a moment',
    '<p>Visit the places in any order. Build a bouquet at Fleur &amp; Stem and take it with you.</p><div class="grid" id="pauseMenu"></div>',
  );
  let e = $('pauseMenu');
  action('City map', showMap, 'choice', e);
  action('Camera settings', tuneCamera, 'choice', e);
  let qualityBtn = action(
    '',
    () => {
      quality = (quality + 1) % 3;
      resize();
      setQuality();
    },
    'choice',
    e,
  );
  function setQuality() {
    qualityBtn.textContent = 'Detail · ' + ['Low', 'Medium', 'High'][quality];
  }
  setQuality();
  action(
    'Return to title',
    () => {
      closePanel();
      playing = false;
      dancing = false;
      seat = entry = null;
      done.clear();
      heldFlowers = [];
      stopSong();
      dj.pause();
      ac?.suspend();
      $('cover').hidden = false;
      $('hud').hidden = $('pause').hidden = true;
      document.body.classList.add('opening');
    },
    'choice',
    e,
  );
  let line = row();
  action('How to play', showHelp, 'secondary', line);
  action('Resume', closePanel, 'primary', line);
}
function locationName() {
  if (room >= 0) return names[room];
  if (dist(player.x, player.z, 0, -34) < 15) return 'Afterglow Plaza';
  if (hypot(player.x, player.z) < 13.8) return names[4];
  if (abs(player.x) > 36) return player.x < 0 ? 'Willow Lane' : 'Lantern Street';
  if (abs(player.z) > 38) return player.z < 0 ? 'North Arcade' : 'Sunset Avenue';
  return 'Cherry Walk';
}
function showMap() {
  if (!playing || scene) return;
  openPanel(
    'map',
    'Bloomhaven  /  ' + done.size + ' of 6 memories',
    'City map',
    '<div class="map-layout"><canvas id="minimap" width="600" height="460"></canvas><div class="map-list" id="dest"></div></div>',
    'wide',
  );
  let c = $('minimap').getContext('2d'),
    w = 600,
    h = 460;
  c.fillStyle = '#241e32';
  c.fillRect(0, 0, w, h);
  c.save();
  c.translate(300, 270);
  c.scale(6, 6);
  for (let k of [-1, 1]) {
    c.fillStyle = '#674959';
    c.fillRect(-50, k * 5.25 - 2, 100, 4);
    c.fillRect(k * 31 - 2, -46, 4, 80);
    c.fillRect(-4, -46, 8, 80);
    c.fillRect(-50, k * 29 - 2, 100, 4);
  }
  for (let [x, z] of trees) dot(c, x, z, 1.5, '#b77889');
  dot(c, 0, 0, 6.2, '#80555c');
  dot(c, 0, 0, 4.7, '#72b6bf');
  c.restore();
  const order = [4, 0, 1, 2, 3, 5];
  order.forEach((id, idx) => {
    let [x, z, r] = stops[id],
      u = 300 + x * 6,
      v = 270 + z * 6 - (id < 4 ? cos(r) * 39 : 0);
    if (id !== 4) {
      c.fillStyle = id === 5 ? '#763f68' : '#855666';
      c.fillRect(u - 51, v - 30, 102, 60);
      c.strokeStyle = '#dda987';
      c.lineWidth = 2;
      c.strokeRect(u - 51, v - 30, 102, 60);
    }
    c.textAlign = 'center';
    c.fillStyle = '#fff9ea';
    c.font = '600 25px Town, Arial';
    c.fillText(String(idx + 1), u, v + 8);
    const d = round(dist(player.x, player.z, x, z));
    action(
      '<b>' + (idx + 1) + ' · ' + names[id] + '</b><small>' + (done.has(id) ? '✓ ' : '') + d + ' m</small>',
      () => travel(id),
      '',
      $('dest'),
    );
  });
  let x = clamp(300 + player.x * 6, 17, 583),
    z = clamp(270 + player.z * 6, 20, 440);
  c.translate(x, z);
  c.rotate(player.yaw);
  c.fillStyle = '#fff7c4';
  c.strokeStyle = '#342338';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(0, -18);
  c.lineTo(12, 13);
  c.lineTo(0, 7);
  c.lineTo(-12, 13);
  c.closePath();
  c.fill();
  c.stroke();
}
function travel(id) {
  closePanel();
  seat = entry = null;
  dancing = false;
  resetMove();
  const [x, z, a] = stops[id];
  let dz = id < 4 ? 2.77 : id === 4 ? 4.58 : 10.36;
  Object.assign(player, { x, z: z + dz * cos(a), y: 1.65, yaw: a, pitch: -0.164 });
  aimAt(a, -0.164, true);
  room = -1;
  if (id === 5) {
    stopSong();
    dj.play().catch(() => {});
  }
}
function enterDoor(i, inside = true) {
  let d = doors[i];
  d.held = time + 1.72;
  resetMove();
  dancing = false;
  entry = { start: { ...player }, d, inside, t: 0, duration: 1.14 };
}
function updateEntry(dt) {
  let { start, d, inside, duration } = entry;
  entry.t += dt;
  let a = clamp(entry.t / duration),
    b = ease(a),
    c = ease(clamp((a - 0.13) / 0.87));
  player.x = lerp(start.x, d.x, ease(clamp(a * 1.75)));
  player.z = lerp(start.z, d.z + d.f * (inside ? -3.85 : 3.24), c);
  player.y = 1.65 + 0.038 * sin(a * PI * 7);
  player.yaw = start.yaw + wrap(d.a + (inside ? 0 : PI) - start.yaw) * ease(clamp(a * 1.5));
  player.pitch = lerp(start.pitch, -0.18, b);
  aimAt(player.yaw, player.pitch);
  if (a >= 1) {
    if (inside)
      toast(
        [
          'Walk up to a framed painting.',
          'Choose one of the five turntables.',
          'Order at a table or the counter.',
          'Pick flowers to make your bouquet.',
        ][d.i],
        2300,
      );
    entry = null;
  }
}
function showImage(i) {
  picture = (i + 10) % 10;
  mark(0);
  let t = paintings[picture];
  openPanel(
    'pic',
    'Memory Museum   /   ' + flat(picture) + ' of 10',
    'The gallery',
    '<div id="artwork"></div>',
    'photo',
  );
  let v = canvas(512);
  v.getContext('2d').drawImage(t.cv, 0, 0);
  v.className = 'picture';
  $('artwork').append(v);
  if (t.refreshView) t.refreshView();
  t.refreshView = () => {
    if (v.isConnected) v.getContext('2d').drawImage(t.cv, 0, 0);
    t.refreshView = null;
  };
  if (t.failed)
    $('artwork').insertAdjacentHTML(
      'beforeend',
      '<small>Photo unavailable. Showing a sample painting.</small>',
    );
  let e = row();
  action('Previous', () => showImage(picture - 1), 'secondary', e);
  action('Next painting', () => showImage(picture + 1), 'primary', e);
}
function showRecords() {
  openPanel('records', names[1], 'Choose a record', '<div id="records" class="map-list"></div>');
  CFG.songs.forEach((s, i) =>
    action(
      '<b>' + flat(i) + ' &nbsp; ' + html(s.title) + '</b>' + icon(i === current ? 'close' : 'play'),
      () => {
        closePanel();
        playSong(i);
      },
      'choice',
      $('records'),
    ),
  );
}
function cafe() {
  openPanel(
    'cafe',
    'Café Amour   /   menu',
    'What would you like?',
    '<div id="menuItems" class="grid"></div><div class="note">Choose a dish to order. All prices are part of the game.</div>',
    'wide',
  );
  CFG.menu.forEach(([label, price, model]) =>
    action(
      '<b>' + html(label) + '</b> <span>₹' + html(price) + '</span>',
      () => order(label, model),
      'item',
      $('menuItems'),
    ),
  );
}
function plate(cv, model, name, amount, progress) {
  const c = cv.getContext('2d');
  c.clearRect(0, 0, 480, 230);
  c.save();
  c.translate(240, 130 + (1 - progress) * 190);
  c.scale(0.67 + progress * 0.33, 0.67 + progress * 0.33);
  const oval = (x, y, a, b, q) => {
    c.fillStyle = q;
    c.beginPath();
    c.ellipse(x, y, a, b, 0, 0, TAU);
    c.fill();
  };
  oval(0, 26, 151, 63, '#1c152c98');
  oval(0, 16, 151, 62, '#c2a39b');
  oval(0, 10, 151, 61, '#faecd8');
  oval(0, 10, 121, 46, '#dfbc9a');
  oval(0, 10, 118, 44, '#f9dec3');
  let chocolate = /choco|mocha/i.test(name),
    drink = /iced tea|mango/i.test(name) ? '#f6ac53' : chocolate ? '#865039' : '#d87983';
  if (amount) {
    c.scale(0.55 + 0.15 * amount, 0.55 + 0.15 * amount);
    if (model === 'drink') {
      c.strokeStyle = '#fcd4bd';
      c.lineWidth = 12;
      c.beginPath();
      c.arc(51, -29, 31, -1.5, 1.5);
      c.stroke();
      c.fillStyle = '#ebb394';
      c.fillRect(-54, -68, 108, 85);
      oval(0, 17, 54, 14, '#ebb394');
      oval(0, -68, 54, 18, '#ffebc5');
      oval(0, -68, 46, 14, drink);
      oval(2, -67, 18, 6, '#ffdfb7');
    } else if (model === 'pizza') {
      oval(0, -3, 110, 49, '#c77935');
      oval(0, -10, 109, 49, '#efa553');
      oval(0, -11, 97, 40, '#ffd17b');
      for (let i = 0; i < 19; i++)
        oval(80 * cos(i * 13) * sin(i), -11 + 31 * sin(i * 9), 10, 6, i % 2 ? '#c94834' : '#628248');
    } else if (model === 'bowl') {
      oval(0, -13, 99, 61, '#a35546');
      oval(0, -30, 101, 43, '#fff3da');
      oval(0, -29, 91, 35, '#d36439');
      for (let i = 0; i < 24; i++)
        oval(75 * cos(i * 14) * sin(i), -32 + 26 * sin(i * 8), 8, 4, i % 4 ? '#f7ac59' : '#75a260');
    } else {
      for (let i = 0; i < 5; i++) {
        c.fillStyle =
          model === 'cake'
            ? i % 2
              ? '#ffdec3'
              : chocolate
                ? '#704135'
                : '#d27e71'
            : i % 2
              ? '#93b25f'
              : '#dd9245';
        c.fillRect(-80, 1 - 15 * i, 160, 18);
      }
      c.fillStyle = '#fff3de';
      c.fillRect(-80, -70, 160, 16);
      for (let i = 0; i < 5; i++)
        dot(c, i * 29 - 59, -72, 13, model === 'toast' ? '#70a750' : chocolate ? '#58352c' : '#df4a54');
    }
  }
  c.restore();
}
function order(name, model) {
  openPanel(
    'meal',
    names[2],
    name,
    '<canvas width="480" height="230" id="food"></canvas><p id="dishName">Your order is being prepared…</p>',
  );
  const version = ++orderVersion,
    v = $('food'),
    t = performance.now();
  let amount = 3;
  function deliver() {
    if (version !== orderVersion || opened !== 'meal') return;
    let u = clamp((performance.now() - t - 690) / 790);
    plate(v, model, name, amount, ease(u));
    if (u < 1) {
      requestAnimationFrame(deliver);
      return;
    }
    chime();
    $('dishName').textContent = 'Served fresh at your table.';
    const button = action(
      model === 'drink' ? 'Take a sip' : 'Take a bite',
      () => {
        if (!amount) {
          closePanel();
          return;
        }
        amount--;
        rustle(2100, 0.21, 0.14);
        plate(v, model, name, amount, 1);
        if (!amount) {
          button.textContent = 'Back to the café';
          $('dishName').textContent = 'Finished! Compliments to the chef.';
          mark(2);
          chime();
        } else $('dishName').textContent = amount === 1 ? 'Just one more…' : 'Enjoy!';
      },
      'primary',
      row(),
    );
  }
  deliver();
}
// The picker edits a draft. Closing it never changes the bouquet in your hand.
let heldFlowers = [];
function bouquet(id = -1) {
  let chosen = heldFlowers.slice();
  if (id !== -1 && !chosen.includes(id) && chosen.length < 5) chosen.push(id);
  openPanel(
    'bouquet',
    'Fleur & Stem',
    'A bouquet for ' + story,
    '<div class="grid" id="choices"></div><div class="note" id="count"></div>',
  );
  const buttons = flowerList.map(([label, color], i) =>
    action(
      '<span style="color:#' + color + '">' + icon('bloom') + '</span><b>' + label + '</b>',
      () => {
        if (chosen.includes(i)) chosen = chosen.filter((a) => a !== i);
        else if (chosen.length < 5) chosen.push(i);
        update();
      },
      'choice',
      $('choices'),
    ),
  );
  const wrapButton = action(
    heldFlowers.length ? 'Rewrap bouquet' : 'Wrap bouquet',
    () => {
      if (chosen.length < 3 || chosen.length > 5) return;
      heldFlowers = chosen.slice();
      mark(3);
      closePanel();
      chime();
      hud();
      toast('Bouquet in hand · Keep exploring', 2100);
    },
    'primary',
    row(),
  );
  function update() {
    buttons.forEach((b, i) => {
      let v = chosen.includes(i);
      b.classList.toggle('active', v);
      b.setAttribute('aria-pressed', String(v));
      b.disabled = !v && chosen.length === 5;
    });
    $('count').textContent = chosen.length + ' of 5 selected · Pick 3 to 5 flowers to carry with you.';
    wrapButton.disabled = chosen.length < 3;
  }
  update();
}
function getInteraction() {
  let x = player.x,
    z = player.z;
  if (seat) return ['Stand up', stand];
  if (dancing)
    return [
      'Stop dancing',
      () => {
        dancing = false;
      },
    ];
  if (hypot(x, z) < 5.76) return ['Make a wish', startWish];
  if (dist(x, z, 0, -32) < 11.8 && z > -31.4)
    return [
      'Dance with the DJ',
      () => {
        stopSong();
        dancing = true;
        aimAt(atan2(-player.x, player.z + 34), -0.11);
        mark(5);
        dj.play().catch(() => {});
        toast('Move to leave the dance floor.');
      },
    ];
  for (let d of doors)
    if (abs(x - d.x) < 2.41 && abs(z - d.z) < 3.21) {
      let inside = room === d.i;
      return [inside ? 'Step outside' : 'Enter ' + names[d.i], () => enterDoor(d.i, !inside)];
    }
  if (room !== -1) {
    let sorted = displays
      .filter((p) => p.room === room)
      .map((p) => [p, dist(x, z, p.x, p.z)])
      .filter(([p, d]) => d <= p.range)
      .sort((a, b) => a[1] - b[1]);
    let d = sorted[0]?.[0];
    if (d?.type === 'pic') return ['View painting ' + flat(d.i), () => showImage(d.i)];
    if (d?.type === 'player')
      return [(current === d.i ? 'Stop · ' : 'Play · ') + CFG.songs[d.i].title, () => playSong(d.i)];
    if (d?.type === 'flower') return ['Pick ' + flowerList[d.i][0], () => bouquet(d.i)];
    return [
      [
        'Browse paintings',
        'Choose a record',
        'See the menu',
        heldFlowers.length ? 'Change bouquet' : 'Make a bouquet',
      ][room],
      [() => showImage(0), showRecords, cafe, () => bouquet()][room],
    ];
  }
  for (let b of benches)
    if (dist(x, z, b[0], b[1]) < 1.97) {
      return [
        'Sit on bench',
        () => {
          seat = { ...player };
          player.x = b[0] + 0.71 * cos(b[2]);
          player.z = b[1] - 0.71 * sin(b[2]);
          player.y = 1.18;
          player.yaw = PI - b[2];
          aimAt(player.yaw, -0.105, true);
          releaseControls();
        },
      ];
    }
  return null;
}
function stand() {
  if (seat) {
    Object.assign(player, seat);
    aimAt(player.yaw, player.pitch, true);
    seat = null;
  }
}
function hud() {
  room = inShop(player.x, player.z);
  let s = locationName();
  if ($('area').textContent !== s) $('area').textContent = s;
  let guide =
    room === -1
      ? done.has(4)
        ? 'Explore the shops or wrap a bouquet'
        : 'Walk to the fountain to make a wish'
      : [
          '10 framed memories',
          '5 listening stations',
          'Choose a dish from the menu',
          heldFlowers.length ? 'Your bouquet is ready' : 'Pick flowers for your bouquet',
        ][room];
  if (done.has(3) && room === -1 && done.has(4)) guide = done.size + ' of 6 memories';
  if (s === 'Afterglow Plaza') {
    const trackLabel = dj.loop
      ? 'Instrumental'
      : 'DJ track ' + (stageIndex + 1) + ' / ' + stageTracks.length;
    guide =
      !dj.paused && dj.readyState >= 2 ? trackLabel + ' · Dance near the stage' : 'Dance near the stage';
  }
  if ($('guide').textContent !== guide) $('guide').textContent = guide;
  focusAction = entry ? null : getInteraction();
  $('use').hidden = !focusAction;
  if (focusAction && $('action').textContent !== focusAction[0]) $('action').textContent = focusAction[0];
}
function interact() {
  if (playing && !opened && !scene && focusAction && !entry) focusAction[1]();
}
function moveAxis(delta, axis) {
  const other = axis === 'x' ? 'z' : 'x',
    size = axis === 'x' ? 'w' : 'h',
    width = axis === 'x' ? 'h' : 'w',
    radius = 0.29;
  let s = clamp(player[axis] + delta, -79.5, 79.5);
  for (let o of solids) {
    if (o.r) {
      let cross = player[other] - o[other],
        r = o.r + radius;
      if (abs(cross) >= r) continue;
      let limit = sqrt(r * r - cross * cross);
      if (abs(s - o[axis]) < limit) s = o[axis] + Math.sign(player[axis] - o[axis] || -delta) * limit;
    } else if (
      abs(player[other] - o[other]) < o[width] + radius - 0.001 &&
      abs(s - o[axis]) < o[size] + radius
    )
      s = o[axis] + Math.sign(player[axis] - o[axis] || -delta) * (o[size] + radius);
  }
  if (axis === 'z')
    for (let d of doors)
      if (abs(player.x - d.x) < 1.37 && d.rot < 0.72 && abs(s - d.z) < 0.36)
        s = d.z + Math.sign(player.z - d.z || -delta) * 0.36;
  player[axis] = s;
}
function control(dt) {
  let k = (q) => (keys[q] ? 1 : 0),
    h = k('KeyD') - k('KeyA') + joy[0],
    v = k('KeyW') - k('KeyS') - joy[1],
    length = hypot(h, v);
  updateAngles(dt, k('ArrowRight') - k('ArrowLeft'), k('ArrowUp') - k('ArrowDown'));
  if (seat) {
    if (length > 0.12) stand();
    else return;
  }
  if (dancing) {
    if (length > 0.12) dancing = false;
    else {
      resetMove();
      return;
    }
  }
  let sprint = k('ShiftLeft') || k('ShiftRight') ? 1 : ease(clamp((hypot(...joy) - 0.7) / 0.3));
  let speed = lerp(3.35, 5.82, sprint) / max(1, length);
  let n = Math.ceil(dt / 0.015);
  for (let j = 0; j < n; j++) {
    let t = dt / n,
      a = 1 - Math.exp(-t * (length ? 15 : 26));
    vx = lerp(vx, speed * (h * cos(player.yaw) + v * sin(player.yaw)), a);
    vz = lerp(vz, speed * (h * sin(player.yaw) - v * cos(player.yaw)), a);
    if (abs(vx) > 0.0001) moveAxis(vx * t, 'x');
    if (abs(vz) > 0.0001) moveAxis(vz * t, 'z');
    vy -= 17.8 * t;
    hop += vy * t;
    if (hop <= 0) {
      if (vy < -3.4) rustle(340, 0.18, 0.16);
      hop = vy = 0;
    }
  }
  let l = hypot(vx, vz);
  pace += l * dt;
  if (hop === 0 && l > 0.77 && pace - soundStep > 1.85) {
    soundStep = pace;
    rustle(room >= 0 ? 550 : 880, 0.14, 0.078);
  }
  player.y = 1.65 + hop;
}
function jump() {
  if (playing && !opened && !scene && !seat && !entry && !hop) vy = 5.17;
}
function joystick(e) {
  const b = $('stick').getBoundingClientRect(),
    dx = e.clientX - b.left - b.width / 2,
    dy = e.clientY - b.top - b.height / 2;
  const R = b.width * 0.368,
    r = hypot(dx, dy),
    m = clamp((r / R - 0.115) / 0.885),
    k = m / max(1, r);
  joy = [dx * k, dy * k];
  const display = R / max(R, r);
  $('knob').style.transform = 'translate(' + dx * display + 'px,' + dy * display + 'px)';
}
function listen() {
  const stick = $('stick'),
    pad = $('touch');
  stick.onpointerdown = (e) => {
    if (stickID !== null || entry || opened || scene) return;
    stickID = e.pointerId;
    stick.setPointerCapture(stickID);
    joystick(e);
  };
  stick.onpointermove = (e) => {
    if (e.pointerId === stickID) joystick(e);
  };
  stick.onlostpointercapture =
    stick.onpointerup =
    stick.onpointercancel =
      (e) => {
        if (e.pointerId !== stickID) return;
        joy = [0, 0];
        stickID = null;
        $('knob').style.transform = 'none';
      };
  pad.onpointerdown = (e) => {
    if (!playing || opened || scene || entry || drag) return;
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
    pad.setPointerCapture(e.pointerId);
  };
  pad.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.id || entry) return;
    turnView(e.clientX - drag.x, e.clientY - drag.y);
    drag.x = e.clientX;
    drag.y = e.clientY;
  };
  pad.onlostpointercapture =
    pad.onpointercancel =
    pad.onpointerup =
      (e) => {
        if (drag?.id === e.pointerId) drag = null;
      };
  $('touch').oncontextmenu = (e) => e.preventDefault();
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape') {
      if (selecting) hideSelection();
      else if (scene) stopScene();
      else if (opened) closePanel();
      else showPause();
      return;
    }
    if (e.code === 'KeyM' && playing && !scene) {
      opened === 'map' ? closePanel() : showMap();
      return;
    }
    if (opened || !playing || scene) return;
    if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
    keys[e.code] = true;
    if (e.repeat) return;
    if (e.code === 'KeyE') interact();
    if (e.code === 'Space') jump();
    if (e.code === 'KeyR') centerLook();
  });
  addEventListener('keyup', (e) => (keys[e.code] = false));
  addEventListener('blur', releaseControls);
  addEventListener('resize', resize);
  addEventListener('orientationchange', () => setTimeout(resize, 260));
  $('start').onclick = openSelection;
  $('avatar0').onclick = () => choose(0);
  $('avatar1').onclick = () => choose(1);
  $('beginPlay').onclick = start;
  $('backTitle').onclick = hideSelection;
  $('centerCamera').onclick = centerLook;
  $('how').onclick = showHelp;
  $('use').onclick = interact;
  $('mute').onclick = toggleMute;
  $('jumpButton').onpointerdown = jump;
  $('loc').onclick = showMap;
  $('full').onclick = fullscreen;
  $('landscape').onclick = fullscreen;
  $('pause').onclick = showPause;
  $('track').onclick = stopSong;
  $('skip').onclick = stopScene;
  $('dismiss').onclick = closePanel;
  $('modal').onclick = (e) => {
    if (e.target === $('modal')) closePanel();
  };
}
async function fullscreen() {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
    else if (document.documentElement.webkitRequestFullscreen)
      document.documentElement.webkitRequestFullscreen();
  } catch (_) {}
  try {
    if (isPhone) await screen.orientation.lock('landscape');
  } catch (_) {}
  resize();
}
function start() {
  if (!ready || playing || !selecting) return;
  initAudio();
  if (dj.paused) dj.play().catch(() => {});
  playing = true;
  hideSelection();
  resetMove();
  stroll = time;
  if (isPhone && !document.fullscreenElement) fullscreen();
  $('cover').hidden = true;
  $('hud').hidden = false;
  $('pause').hidden = false;
  document.body.classList.remove('opening');
  Object.assign(player, { x: 0, z: 8.8, y: 1.65 });
  aimAt(0, -0.151, true);
  cam.fov = 1.04;
  walkCycle = 0;
  hud();
  if (isPhone) toast('Left stick to walk · Drag to look · Tap the map to travel', 3600);
}
let last = 0,
  tick = 0;
// Refresh the game screen when an Android browser recovers a graphics context.
view.addEventListener('webglcontextlost', (event) => event.preventDefault());
view.addEventListener('webglcontextrestored', () => location.reload());
function frame(stamp) {
  try {
    const dt = last ? clamp((stamp - last) / 1000, 0, 0.09) : 0.02;
    last = stamp;
    if (suspended) {
      requestAnimationFrame(frame);
      return;
    }
    if (!paused) time += dt;
    if (selecting) selectionCamera(dt);
    else if (!playing) {
      const f = max((H * 0.5) / Math.tan(1.13 / 2), W * 0.395);
      Object.assign(cam, {
        x: -4.01 + 0.215 * sin(time * 0.22),
        z: 10.04,
        y: 2.14 + 0.058 * cos(time * 0.31),
        yaw: atan2(4, 10) - Math.atan((0.184 * W) / f) + 0.018 * sin(time * 0.18),
        pitch: 0.084,
        fov: 1.13,
      });
    } else if (scene) sceneCamera(dt);
    else if (!opened) {
      const oldX = player.x,
        oldZ = player.z;
      if (entry) updateEntry(dt);
      else control(dt);
      stepFigure(dt, player.x - oldX, player.z - oldZ);
      follow(dt);
      hud();
    }
    if (playing) updateAudio(dt);
    if (!opened || scene || stamp - tick > 140) {
      tick = stamp;
      setCamera();
      drawSky();
      movingDoors(dt);
      animateCrowd();
      if (selecting) drawLineup();
      else if (playing && !scene) drawPlayer();
      animateStage();
      water();
      renderWorld();
      atmosphere();
      stageBeams();
      fireworks();
    }
    requestAnimationFrame(frame);
  } catch (e) {
    fail(e);
  }
}
function fail(e) {
  console.error(e);
  $('error').hidden = false;
  $('error').textContent = 'The city couldn’t load. Open the full game in Chrome or Safari. ' + e.message;
}
async function boot() {
  try {
    $('recipient').textContent = story;
    $('wishName').textContent = story + '!';
    document.title = 'A wish for ' + story + ' · Bloomhaven';
    if (story.length > 7) {
      $('recipient').style.fontSize = max(0.51, 10 / story.length) + 'em';
      $('wishName').style.fontSize = max(0.46, 10.7 / story.length) + 'em';
    }
    await Promise.allSettled(
      ['500 32px Display', '32px Hand', '16px Town', 'italic 500 32px Display'].map((f) =>
        document.fonts.load(f),
      ),
    );
    renderer();
    makeTextures();
    buildTown();
    streaming = true;
    listen();
    ready = true;
    $('enter').textContent = 'Play game';
    $('start').disabled = false;
    requestAnimationFrame(frame);
  } catch (e) {
    fail(e);
  }
}
boot();
