'use strict';
let beat = 0,
  stageLevel = 0,
  dancing = false;
const outfits = [
  'ce6360',
  '4d8091',
  'bb6684',
  '407067',
  '663e60',
  'e4a551',
  '475071',
  'e28a77',
  '6775ac',
  'fbca81',
];
function person(x, z, r, role, path = null, job = -1) {
  const face = pick(['ae6b50', 'ce8c62', 'e7a782', 'b8775a', 'f0b591', '915a4c', 'd1936c']);
  people.push({
    x,
    z,
    r,
    role,
    path,
    job,
    face,
    hair: pick(['2d1d27', '3b2428', '5e3530', '261e28', '633a38']),
    shirt: pick(outfits),
    long: rnd() < 0.5,
    speed: 1 + rnd() * 0.47,
    phase: rnd() * TAU,
    s: 0.92 + rnd() * 0.11,
  });
}
function shadow(x, z) {
  if (abs(x) > 31 || abs(z) > 31 || dist(x, z, cam.x, cam.z) > 18) return;
  let shop = inShop(x, z);
  if (shop >= 0 || (z < -22.75 && abs(x) < 6.5)) return;
  let a = stream(pavement),
    n = 12;
  function pt(xx, zz, s) {
    vertex(a, [xx, 0.008, zz], [s, s, s], 0.5 + xx / 64, 0.5 + zz / 64);
  }
  for (let i = 0; i < n; i++) {
    pt(x, z, 0.37);
    for (let j = i; j <= i + 1; j++) {
      let t = (j * TAU) / n;
      pt(x + 0.46 * cos(t) + 0.11, z + 0.25 * sin(t) + 0.04, 1);
    }
  }
}
function actor(p, x, z, r, mode, t) {
  if (mode !== 'dj') shadow(x, z);
  const onSeat = mode === 'sit',
    dj = mode === 'dj',
    moving = mode === 'walk',
    dance = mode === 'dance' || dj;
  const k = p.s,
    front = dist(x, z, cam.x, cam.z) < 14;
  const move = moving ? sin(t * 7.6 + p.phase) : 0,
    step = dance ? sin(t * 6.25 + p.phase) : move;
  const lift =
    (dj ? 0.6 : 0) +
    (onSeat
      ? -0.397
      : dance
        ? 0.072 * abs(sin(t * 6.25 + p.phase))
        : 0.037 * abs(move) + 0.01 * sin(t * 2 + p.phase));
  let leg = '38324c',
    blouse = dj ? '2c243c' : p.shirt;
  let bend = dance ? 0.123 * step : 0;
  place(x, z, r);
  // Shoes, knees and thighs follow an alternating stride or a seated pose.
  for (let j of [-1, 1]) {
    let u = j * 0.115 * k,
      v = onSeat ? 0.37 : move * 0.32 * j;
    let foot = [u + (dance ? 0.052 * j : 0), 0.09 + (dj ? 0.6 : 0) + max(0, -j * move) * 0.1, v],
      knee = [u, 0.49 + (dj ? 0.57 : 0) + lift * 0.04, onSeat ? 0.39 : v * 0.44 + 0.076];
    let hip = [u + bend * 0.55, 0.92 * k + lift, 0];
    box(foot[0], foot[1], foot[2] + 0.055, 0.18, 0.145, 0.33, '2e2637');
    tube(foot, knee, 0.073, leg, 5, 0.094, false);
    tube(knee, hip, 0.098, leg, 5, 0.114, false);
  }
  let y = 1.45 * k + lift;
  tube([bend * 0.55, 0.84 * k + lift, 0], [bend, y, -0.022], 0.204, blouse, 7, 0.252);
  if (p.long) tube([bend * 0.55, 0.72 * k + lift, 0], [bend, 0.99 * k + lift, 0], 0.255, blouse, 7, 0.19);
  if (mode === 'keeper') {
    box(0, 1.13 * k + lift, 0.205, 0.32, 0.52, 0.079, 'f4d1a1');
    box(0.068, 1.24 * k + lift, 0.25, 0.111, 0.069, 0.033, 'ae4b53');
  }
  let head = y + 0.229 * k;
  cyl(bend, y + 0.032, 0, 0.09, 0.135, p.face, 6);
  ball(bend, head, 0, 0.189, 0.231, 0.181, p.face, front ? 9 : 6, front ? 5 : 3);
  ball(bend, head + 0.117, -0.035, 0.204, 0.161, 0.193, p.hair, 7, 4);
  ball(bend, head + 0.008, -0.101, 0.201, 0.213, 0.128, p.hair, 8, 4);
  if (p.long) ball(bend, head - 0.088, -0.131, 0.222, 0.336, 0.123, p.hair, 8, 4);
  for (let j of [-1, 1]) {
    if (front || dj) {
      ball(bend + 0.067 * j, head + 0.007, 0.175, 0.019, 0.028, 0.017, '36212b', 5, 2);
      ball(bend + 0.19 * j, head - 0.011, 0, 0.035, 0.052, 0.035, p.face, 4, 3);
      ball(bend + 0.072 * j, head + 0.017, 0.19, 0.006, 0.009, 0.006, 'fff4dd', 4, 2);
      tube(
        [bend + 0.036 * j, head + 0.065, 0.177],
        [bend + 0.094 * j, head + 0.061, 0.154],
        0.009,
        p.hair,
        4,
      );
      if (p.long) ball(bend + 0.196 * j, head - 0.058, 0.016, 0.018, 0.026, 0.021, 'ffbd5e', 4, 3);
      ball(bend + 0.16 * j, head + 0.072, 0.059, 0.05, 0.113, 0.062, p.hair, 5, 3);
      tube([bend + 0.067 * j, head - 0.072, 0.166], [bend, head - 0.09, 0.169], 0.009, '944849', 4);
    }
    if (dj) {
      box(bend + j * 0.209, head, 0, 0.09, 0.214, 0.18, '342a45');
      box(bend + j * 0.261, head, 0, 0.031, 0.141, 0.107, '53eaff');
    }
    let shoulder = [bend + j * 0.211, y - 0.053, 0],
      elbow = [bend + j * 0.3, y - 0.33, -j * move * 0.148],
      wrist = [bend + j * 0.3, y - 0.585, -j * move * 0.29 + 0.04];
    if (onSeat) {
      elbow = [j * 0.304, y - 0.335, 0.01];
      wrist = [j * 0.18, y - 0.466, 0.255];
    }
    if ((mode === 'give' && j > 0) || (mode === 'receive' && j < 0)) {
      elbow = [j * 0.257, y - 0.284, 0.173];
      wrist = [j * 0.198, y - 0.382, 0.432];
    }
    if (dance) {
      let up = 0.5 + 0.5 * cos(t * 3.15 + p.phase + j);
      elbow = [bend + j * 0.432, y - 0.23 + 0.341 * up, 0.123];
      wrist = [bend + j * (0.49 + 0.129 * step), y - 0.051 + 0.476 * up, 0.18];
      if (dj) {
        elbow = [bend + j * 0.362, y - 0.287, 0.064];
        wrist = [bend + j * 0.28 + 0.077 * step, y - 0.406, 0.352];
        if (j === 1 && sin(t * 1.6) > 0.26) wrist = [bend + 0.23, head, 0.097];
      }
    }
    tube(shoulder, elbow, 0.098, blouse, 5, 0.083);
    tube(elbow, wrist, 0.073, p.face, 5, 0.056, false);
    ball(...wrist, 0.074, 0.087, 0.068, p.face, 5, 3);
  }
  if (dj) box(bend, head + 0.263, 0, 0.39, 0.054, 0.114, '433352');
  place();
}
function animateCrowd() {
  for (let p of people) {
    if (p.path) {
      let { a, b, t } = p.path,
        l = dist(...a, ...b),
        f = ((time * p.speed) / l + t * 2) % 2,
        u = f > 1 ? 2 - f : f;
      p.x = lerp(a[0], b[0], u);
      p.z = lerp(a[1], b[1], u);
      p.r = atan2(b[0] - a[0], b[1] - a[1]) + (f > 1 ? PI : 0);
    }
    if (!visible(p.x, p.z, 1, software ? 27 : 45)) continue;
    let d = dist(p.x, p.z, cam.x, cam.z),
      x = p.x,
      z = p.z;
    if (d < 1 && p.role === 'walk') {
      x += ((x - cam.x) / max(0.01, d)) * (1 - d);
      z += ((z - cam.z) / max(0.01, d)) * (1 - d);
    }
    if (selecting && dist(x, z, 0, 8) < 5) continue;
    if (playing && !scene && !seat && p.role !== 'keeper') {
      let sep = dist(x, z, player.x, player.z);
      if (sep < 0.8 && p.role === 'walk') {
        x += ((x - player.x) * (0.8 - sep)) / max(0.01, sep);
        z += ((z - player.z) * (0.8 - sep)) / max(0.01, sep);
      }
      let ax = player.x - cam.x,
        az = player.z - cam.z,
        along = ((x - cam.x) * ax + (z - cam.z) * az) / max(0.01, ax * ax + az * az);
      if (along > 0 && along < 0.9 && dist(x, z, cam.x + ax * along, cam.z + az * along) < 0.57) continue;
    }
    if (d > 0.54)
      actor(p, x, z, p.role === 'keeper' && d < 4 ? atan2(cam.x - x, cam.z - z) : p.r, p.role, time);
  }
}
function buildStage() {
  place(0, -34);
  box(0, 0.27, 0, 16, 0.65, 5.34, '2c203b');
  wall(0, -34, 16.24, 5.5);
  box(0, 2.81, -2.44, 15.96, 5.25, 0.39, '261c39');
  for (let i = 0; i < 3; i++) box(0, 1.24 + i * 0.36, -2.19, 14, 0.051, 0.05, '8c589f');
  panel(0, 4.56, -2.194, 8.15, 1.62, label('Afterglow', '321e4b', 'ffe6c9', 2));
  for (let i of [-1, 1]) {
    for (let j of [-1, 1]) cyl(i * 7.4, 3.29, j * 2.12, 0.095, 6.67, '574262', 6);
    for (let j = 0; j < 5; j++) {
      box(i * 6.2, 0.992 + j * 0.91, 1.59, 1.32, 0.894, 0.88, '241929');
      tube([i * 6.2, 1 + j * 0.91, 2.04], [i * 6.2, 1 + j * 0.91, 2.13], 0.352, '554463', 12);
      tube([i * 6.2, 1 + j * 0.91, 2.14], [i * 6.2, 1 + j * 0.91, 2.16], 0.211, '161424', 10);
    }
    box(i * 7.26, 3.55, -2.06, 0.088, 5, 0.118, i === 1 ? 'ff74cd' : '72d9ff');
  }
  box(0, 6.32, 0, 16, 0.33, 5.56, '2b2337');
  box(0, 6.09, 2.58, 15.72, 0.046, 0.065, 'fed7fc');
  for (let i = -3; i <= 3; i++) {
    cyl(i * 2.07, 5.99, 2.28, 0.21, 0.37, '372540', 8);
    cyl(i * 2.07, 5.78, 2.28, 0.18, 0.045, i % 2 ? '69dcff' : 'ff71ce', 8);
  }
  box(0, 1.025, 0.63, 4.62, 1.14, 1.04, '302343');
  box(0, 1.67, 0.65, 4.73, 0.106, 1.11, '9769a4');
  panel(0, 1.16, 1.172, 2.38, 0.59, label('DJ  /  LIVE', '321e44', '74f6fa', 1));
  for (let i of [-1, 1]) {
    cyl(i * 1.03, 1.78, 0.65, 0.42, 0.127, '161420', 19);
    cyl(i * 1.03, 1.85, 0.65, 0.13, 0.036, 'ed75a8');
  }
  // DJ stands on the elevated stage, with a waist-high mixing deck.
  freeze(0, -34, 10, 76);
  for (let i = -2; i <= 2; i++)
    for (let j = 0; j < 3; j++) {
      person(
        (i === 0 ? (j % 2 ? 1 : -1) * 1.064 : i * 2.16) + (rnd() - 0.5) * 0.47,
        -29.23 + j * 1.86 + rnd() * 0.73,
        PI + (rnd() - 0.5) * 0.93,
        'dance',
      );
    }
}
const djPerson = { s: 1.125, face: 'c87c60', hair: '2c1c2c', shirt: '412848', long: false, phase: 0 };
function animateStage() {
  if (!visible(0, -33, 12, 54)) return;
  actor(djPerson, 0, -34, 0, 'dj', time);
  place(0, -34);
  for (let i = -17; i <= 17; i++) {
    let h = (0.54 + 0.27 * sin(time * 5 + i * 0.59) + 0.16 * cos(time * 7 - i * 0.46) + 0.45 * beat) * 1.58;
    box(
      i * 0.294,
      2.15 + h / 2,
      -2.08,
      0.21,
      h,
      0.068,
      mix('ff69b9', '5debff', 0.5 + 0.5 * sin(time + i * 0.14)),
    );
  }
  for (let i = -5; i <= 5; i++)
    for (let j = 0; j < 6; j++) {
      let shade = 0.45 + 0.25 * sin(i * 0.66 + j * 1.2 - time * 4) + beat * 0.48;
      floorAt(
        i * 1.14,
        0.034,
        3.75 + j * 1.24,
        1.108,
        1.19,
        tint(mix('e971ba', '78baf2', 0.5 + 0.5 * sin(j + i * 0.4 + time)), shade),
      );
    }
  place();
}
function stageBeams() {
  if (scene || cam.z > -8 || !visible(0, -34, 10, 39) || inShop(cam.x, cam.z) >= 0 || cam.z <= -31.32)
    return;
  ink.save();
  ink.globalCompositeOperation = 'screen';
  for (let i = -3; i <= 3; i++) {
    let p = project(i * 2.07, 5.78, -31.72, 350),
      q = project(i * 2.31 + 2.52 * sin(i + time * 1.32), 0.13, -27.5 + cos(i + time) * 1.6, 2000);
    if (!p || !q) continue;
    let col = i % 2 ? '#59ccff' : '#ff64bc';
    glow(ink, p[0], p[1], p[2] * 1.45, col, 0.8);
    let g = ink.createLinearGradient(p[0], p[1], q[0], q[1]);
    g.addColorStop(0, col + '9e');
    g.addColorStop(1, col + '03');
    ink.fillStyle = g;
    ink.globalAlpha = 0.37 + 0.37 * beat;
    ink.beginPath();
    ink.moveTo(p[0], p[1]);
    ink.lineTo(q[0] - q[2] * 0.88, q[1]);
    ink.lineTo(q[0] + q[2] * 0.88, q[1]);
    ink.fill();
    ink.globalAlpha = 1;
  }
  ink.restore();
}
function fountain() {
  post(0, 0, 3.24);
  for (let [r, h, y, col] of [
    [3.37, 0.165, 0.083, '8a797b'],
    [3.26, 0.18, 0.22, 'e3b699'],
    [3.13, 0.42, 0.516, 'a4756b'],
    [3.165, 0.095, 0.43, 'ebaf76'],
    [3.265, 0.158, 0.723, 'f3c89e'],
    [3.16, 0.065, 0.82, 'ffdfa7'],
  ]) {
    cyl(0, y, 0, r, h, col, 48, r, false);
  }
  for (let j = 0; j < 48; j++) {
    let a = (TAU * j) / 48,
      b = (TAU * (j + 1)) / 48;
    let v = (q, y, t) => [q * cos(t), y, q * sin(t)];
    quad(
      v(3.18, 0.854, a),
      v(3.18, 0.854, b),
      v(2.85, 0.854, b),
      v(2.85, 0.854, a),
      j % 2 ? 'efc19c' : 'ffe0ae',
    );
    quad(v(2.85, 0.854, a), v(2.85, 0.854, b), v(2.85, 0.58, b), v(2.85, 0.58, a), 'a5766a');
    if (j % 3 === 0) ball(3.151 * cos(a), 0.54, 3.151 * sin(a), 0.096, 0.091, 0.083, 'ffdb7b', 5, 3);
  }
  for (let [y, r, r2, h, c] of [
    [0.91, 0.82, 0.57, 0.6, 'dcc1ae'],
    [1.21, 0.66, 0.66, 0.12, 'ffbc62'],
    [1.57, 0.48, 0.3, 0.73, 'dfb594'],
    [2.1, 0.38, 1.52, 0.48, 'd49980'],
    [2.39, 1.56, 1.57, 0.14, 'ffcf8a'],
    [2.48, 1.49, 1.49, 0.061, '82dcdf'],
    [2.81, 0.269, 0.16, 0.74, 'ffe5b0'],
    [3.21, 0.16, 0.83, 0.36, 'ca8b70'],
    [3.43, 0.88, 0.88, 0.12, 'ffcc82'],
    [3.51, 0.82, 0.82, 0.06, '92dced'],
    [3.68, 0.16, 0.12, 0.36, 'ebb769'],
  ])
    cyl(0, y, 0, r, h, c, 28, r2);
  ball(0, 3.88, 0, 0.19, 0.21, 0.19, 'ffce70', 10, 6);
  freeze(0, 0, 4, 80);
}
let coinImpact = -99,
  coinHit = [0, 0];
function water() {
  if (!visible(0, 0, 4, 39)) return;
  const near = hypot(cam.x, cam.z) < 11,
    steps = near ? 14 : 7,
    seg = near ? 44 : 26;
  let prev;
  for (let i = 0; i <= steps; i++) {
    let r = (2.872 * i) / steps,
      row = [];
    for (let j = 0; j <= seg; j++) {
      let t = (TAU * j) / seg,
        x = r * cos(t),
        z = r * sin(t),
        d = hypot(x - coinHit[0], z - coinHit[1]),
        u = time - coinImpact - d * 0.56;
      let w =
        0.023 * sin(17 * r + time * 4) +
        0.017 * cos(t * 8 - time * 3.52 + r * 7) +
        0.012 * sin(33 * z + time * 5) +
        (u > 0 ? 0.113 * sin(u * 15) * Math.exp(-1.8 * u) : 0);
      let p = [x, 0.723 + w, z];
      row.push(p);
      if (i && j)
        quad(
          prev[j - 1],
          prev[j],
          p,
          row[j - 1],
          mix('358399', 'b5eff5', clamp(0.43 + w * 5 + 0.15 * sin(t * 7 + r * 3))),
          pool,
        );
    }
    prev = row;
  }
  // Ballistic jets, with y = y0 + v*t - g*t*t/2. The landing height fixes each flight time.
  const jets = [
    [16, 2.64, 0.74, -1.62, 5.15, 0.72, 'bde9ef'],
    [12, 1.4, 2.5, 0.84, 1.22, 0.72, '9fe3ee'],
    [10, 0.74, 3.52, 0.72, 1.28, 2.5, 'd3f5ef'],
    [6, 0.09, 3.97, 0.49, 3.88, 3.52, 'b5fbff'],
  ];
  for (let [n, r, h, v, vy, end, col] of jets) {
    for (let j = 0; j < n; j++) {
      let t = (j * TAU) / n,
        v0 = vy * (1 + 0.043 * sin(time * 2 + t * 3)),
        total = (v0 + sqrt(v0 * v0 + 19.62 * (h - end))) / 9.81;
      function arc(s) {
        let u = s * total,
          a = r + v * u;
        return [a * cos(t), h + v0 * u - 4.905 * u * u, a * sin(t)];
      }
      let N = near ? 11 : 7,
        last = arc(0);
      for (let k = 1; k <= N; k++) {
        let p = arc(k / N),
          w = (n === 16 ? 0.023 : 0.034) * (0.88 + 0.24 * sin(time * 13 - k + t));
        tube(
          last,
          p,
          w,
          mix(col, '70cfe9', (0.5 + 0.5 * sin(k * 1.4 - time * 8 + t)) * 0.62),
          4,
          w * 0.94,
          false,
        );
        last = p;
      }
      if (near || j % 2 === 0) {
        let p = arc((time / total + j * 0.41) % 1);
        ball(...p, 0.038, 0.061, 0.037, 'efffff', 4, 2);
        let s = (time * 2.43 + j * 0.28) % 1;
        ball(
          last[0] + 0.081 * sin(j + time * 7),
          last[1] + s * (1 - s) * 0.52,
          last[2] + 0.088 * cos(j + time * 8),
          0.042,
          0.038,
          0.043,
          'dbfaff',
          4,
          2,
        );
      }
    }
  }
}
