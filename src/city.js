'use strict';
const solids = [],
  trees = [],
  benches = [],
  lights = [],
  people = [],
  doors = [],
  displays = [],
  chairs = [];
const dist = (a, b, c, d) => hypot(a - c, b - d);
function wall(x, z, w, h) {
  solids.push({ x, z, w: w / 2, h: h / 2 });
}
function post(x, z, r) {
  solids.push({ x, z, r });
}
function light(x, y, z, r = 1, color = '#ffb761', a = 0.48) {
  lights.push([...world(x, y, z), r, color, a]);
}
function inShop(x, z) {
  return stops
    .slice(0, 4)
    .findIndex(([a, b, r]) => abs(x - a) < 8.45 && (z - b) * cos(r) < 0 && (z - b) * cos(r) > -13.5);
}
function buildPlaza() {
  const n = 2048;
  pavement = texture(n, n, (c, w, h) => {
    c.fillStyle = c.createPattern(street.cv, 'repeat');
    c.fillRect(0, 0, w, h);
    c.save();
    c.translate(w / 2, h / 2);
    c.scale(32, 32);
    c.fillStyle = '#412c4954';
    c.fillRect(-32, -32, 64, 64);
    for (let r of [6.35, 6.2, 5.96, 4.47, 4.33, 3.59, 3.5]) {
      c.strokeStyle = r > 6 ? '#d7a292' : '#d8b3a1';
      c.lineWidth = 0.075;
      c.beginPath();
      c.arc(0, 0, r, 0, TAU);
      c.stroke();
    }
    for (let i = 0; i < 42; i++) {
      c.save();
      c.rotate((i * TAU) / 42);
      c.fillStyle = '#eeb99478';
      c.fillRect(4.5, -0.025, 1.45, 0.05);
      c.restore();
    }
    for (let i of [-1, 1]) {
      c.fillStyle = '#37304496';
      c.fillRect(-32, i * 5.25 - 1.48, 25, 2.96);
      c.fillRect(7, i * 5.25 - 1.48, 25, 2.96);
      for (let j of [-1, 1]) {
        c.fillStyle = '#cda395';
        c.fillRect(j === 1 ? 7 : -32, i * 6.78, 25, 0.12);
        c.fillRect(j === 1 ? 7 : -32, i * 3.67, 25, 0.12);
        c.fillStyle = '#d8b4a181';
        for (let k = 8; k < 31; k += 3) c.fillRect(j * k - 0.6, i * 5.25, 1.2, 0.07);
        for (let k = 0; k < 8; k++) c.fillRect(j * 18 - 1.21, i * (4 + 0.34 * k), 2.42, 0.18);
      }
    }
    for (let [a, b, r] of stops.slice(0, 4)) {
      c.save();
      c.translate(a, b);
      c.rotate(r);
      c.fillStyle = '#30243b7a';
      c.fillRect(-9, -15, 18, 16);
      c.globalCompositeOperation = 'screen';
      for (let j of [-5, 0, 5]) glow(c, j, 1, 5, '#ff8a49', 0.65);
      c.restore();
    }
    c.globalCompositeOperation = 'multiply';
    glow(c, 0, 0, 5.1, '#130f30', 0.9);
    for (let [x, z] of trees) {
      glow(c, x + 0.35, z + 0.3, 2.9, '#231527', 0.74);
      for (let k = 0; k < 84; k++) {
        c.fillStyle = pick(['#fba5b5', '#d9829a', '#eb9eb9']);
        c.fillRect(x + (rnd() - 0.5) * 5, 0.04 + z + (rnd() - 0.5) * 5, 0.046 + 0.085 * rnd(), 0.06);
      }
    }
    for (let b of benches) glow(c, b[0], b[1], 1.8, '#221c34', 0.75);
    c.globalCompositeOperation = 'screen';
    // Short, broken glints trace the joints in the paving under the lanterns.
    for (let [x, y, z, r] of lights)
      if (y > 2.6 && r >= 1.65) {
        glow(c, x, z, 4.6, '#fc904c', 0.72);
        c.save();
        c.translate(x, z);
        c.scale(0.45, 1.14);
        glow(c, 0, 0, 2.9, '#ffd68b', 0.36);
        for (let i = 0; i < 84; i++) {
          const k = sin(i * 13.253 + x * 0.14),
            t = (i / 84 - 0.5) * 5.8;
          c.globalAlpha = (1 - abs(t) / 3) * (0.125 + 0.087 * cos(i * 49.74));
          c.fillStyle = '#ffdeac';
          c.fillRect(0.91 * k - 0.53, t, 1.06 + 0.71 * sin(i * 14.1), 0.036);
        }
        c.restore();
      }
    glow(c, 0, 0, 5.4, '#69deea', 0.54);
    glow(c, 0, -29, 12, '#9847cd', 0.62);
    c.restore();
  });
  floorAt(0, 0, 0, 64, 64, 'ffffff', pavement);
  freeze(0, 0, 47);
  for (let i = -3; i <= 3; i++)
    for (let j = -3; j <= 3; j++) {
      let x = i * 32,
        z = j * 32;
      floorAt(x, -0.025, z, 32, 32, 'ad98b2', street, 2, 2);
      for (let k of [-1, 1]) {
        if (abs(x) >= 32) {
          let a = x - Math.sign(x) * 1;
          floorAt(a, -0.019, z, 6, 32, '504450');
          floorAt(a + 2.82 * k, -0.014, z, 0.08, 32, 'e4c1a1');
          for (let l = -14; l < 16; l += 4) floorAt(a, -0.01, z + l, 0.1, 1.9, 'b99f92');
        }
        if (abs(z) >= 32) {
          let a = z - Math.sign(z) * 1;
          floorAt(x, -0.017, a, 32, 6, '524453');
          floorAt(x, -0.013, a + 2.82 * k, 32, 0.09, 'd5ac98');
          for (let l = -14; l < 16; l += 4) floorAt(x + l, -0.011, a, 1.9, 0.11, 'c8a698');
        }
      }
      freeze(x, z, 23, 96);
    }
}
function lamp(x, z) {
  place(x, z);
  post(x, z, 0.21);
  cyl(0, 1.58, 0, 0.078, 3.16, '372738', 8, 0.053);
  for (let [h, r, d] of [
    [0.19, 0.19, 0.38],
    [0.44, 0.128, 0.13],
    [2.87, 0.13, 0.07],
    [3, 0.25, 0.08],
    [3.64, 0.33, 0.076],
  ])
    cyl(0, h, 0, r, d, '482d35', 8);
  cyl(0, 3.32, 0, 0.165, 0.56, 'ffe2a1', 6, 0.24);
  cyl(0, 3.8, 0, 0.36, 0.3, '54344a', 6, 0.046);
  for (let i of [-1, 1])
    for (let j of [-1, 1]) tube([i * 0.12, 3.04, j * 0.12], [i * 0.17, 3.59, j * 0.17], 0.019, '4d3034', 4);
  ball(0, 3.99, 0, 0.063, 0.087, 0.063, 'c69364', 6, 3);
  light(0, 3.33, 0, 2.1, '#ffa12d', 0.67);
  freeze(x, z, 1, 54);
}
function garland(a, b, z, y = 6, sag = 1.5) {
  let n = Math.ceil((b - a) / 1.14),
    p;
  for (let i = 0; i <= n; i++) {
    let x = lerp(a, b, i / n),
      h = y - 4 * sag * (i / n) * (1 - i / n),
      q = [x, h, z];
    if (i > 0) tube(p, q, 0.019, '432b3d', 4, 0.019, false);
    cyl(x, h - 0.077, z, 0.027, 0.15, '482334', 4);
    ball(x, h - 0.2, z, 0.068, 0.105, 0.068, i % 2 ? 'fff6c3' : 'ffc576', 5, 3);
    light(x, h - 0.21, z, 0.66, '#ffae50', 0.7);
    p = q;
  }
  freeze((a + b) / 2, z, (b - a) / 2 + 1, 44);
}
function cherry(x, z, size = 1) {
  place(x, z);
  trees.push([x, z]);
  post(x, z, 0.55 * size);
  const bark = '5d3541',
    s = size;
  cyl(0, 0.17, 0, 0.81 * s, 0.34, '905469', 10, 0.9 * s);
  cyl(0, 0.37, 0, 0.93 * s, 0.13, 'daa68a', 10);
  cyl(0, 0.44, 0, 0.8 * s, 0.04, '5e424c');
  tube([0, 0.4, 0], [-0.23 * s, 2.38 * s, 0.07], 0.225 * s, bark, 7, 0.144 * s);
  for (let i = 0; i < 7; i++) {
    let a = i * 2.4 + 1,
      dx = cos(a) * s,
      dz = sin(a) * s,
      h = (i % 3 === 0 ? 4.86 : 3.3 + rnd()) * s,
      spread = i % 3 === 0 ? 1.08 : 1.86;
    let from = [-0.18 * s, (1.52 + rnd() * 0.85) * s, 0],
      mid = [dx * 0.94, 2.96 * s, dz * 0.95],
      to = [dx * spread, h, dz * spread];
    tube(from, mid, 0.11 * s, bark, 6, 0.079 * s, false);
    tube(mid, to, 0.081 * s, '6e3b46', 5, 0.032 * s, false);
    tube(mid, [to[0] - 0.54, h - 0.14, to[2] + 0.42], 0.057 * s, '78414b', 5, 0.02 * s, false);
    for (let k = 0; k < 3; k++) {
      let q = (k * PI) / 3 + i,
        x1 = to[0] + (rnd() - 0.5) * 0.76 * s,
        y1 = h + (rnd() - 0.5) * 0.72 * s,
        z1 = to[2] + (rnd() - 0.5) * 0.82 * s;
      panel(
        x1,
        y1,
        z1,
        (2 + rnd() * 1.3) * s,
        (1.72 + rnd() * 0.68) * s,
        blossoms,
        tint('ffffff', h > 4.2 * s ? 1 : 0.82 + rnd() * 0.19),
        q,
      );
      if (k === 2) floorAt(x1, y1 - 0.21, z1, 2.58 * s, 2.5 * s, 'f4d1df', blossoms);
    }
  }
  freeze(x, z, 3.4 * s, 74);
  chunks[chunks.length - 1].tree = true;
}
function bench(x, z, yaw, occupied = false) {
  place(x, z, yaw);
  benches.push([x, z, yaw]);
  wall(x, z, abs(cos(yaw)) > 0.6 ? 2.5 : 0.74, abs(cos(yaw)) > 0.6 ? 0.74 : 2.5);
  for (let i of [-1, 1]) {
    for (let j of [-1, 1]) box(0.97 * i, 0.25, 0.24 * j, 0.09, 0.5, 0.09, '312c39');
    box(0.97 * i, 0.71, -0.26, 0.1, 0.77, 0.075, '382e3c');
    box(0.97 * i, 0.68, 0, 0.1, 0.07, 0.67, '532d38');
  }
  for (let i = 0; i < 4; i++) {
    box(0, 0.48, -0.21 + 0.15 * i, 2.43, 0.07, 0.128, 'ad6749');
    box(0, 0.635 + 0.134 * i, -0.285, 2.43, 0.108, 0.06, 'a65c41');
  }
  freeze(x, z, 2, 52);
  if (occupied) person(x, z, yaw, 'sit');
}
function car(x, z, ang) {
  place(x, z, ang);
  let col = pick(['b25954', '415874', '6e4151', 'dbc0a8', '437476']);
  box(0, 0.51, 0, 1.82, 0.6, 3.92, col);
  box(0, 0.99, -0.19, 1.65, 0.53, 2.24, '45374c');
  box(0, 1.29, -0.21, 1.67, 0.13, 2.31, col);
  for (let k of [-1, 1]) {
    box(0, 0.37, k * 1.94, 1.87, 0.145, 0.14, '392b39');
    box(k * 0.56, 0.68, 1.96, 0.4, 0.16, 0.08, 'ffe5ae');
    box(k * 0.62, 0.69, -1.96, 0.32, 0.15, 0.09, 'f34055');
    for (let j of [-1, 1]) {
      box(k * 0.81, 1.01, -0.21 + j * 1.07, 0.09, 0.55, 0.11, col);
      tube([k * 0.82, 0.34, j * 1.27], [k * 0.99, 0.34, j * 1.27], 0.34, '302837', 10);
      tube([k * 0.98, 0.34, j * 1.27], [k * 1.01, 0.34, j * 1.27], 0.16, 'c9a99b', 8);
    }
    box(k * 0.82, 1, -0.15, 0.054, 0.56, 0.106, col);
  }
  wall(x, z, ang ? 4 : 2, ang ? 2 : 4);
  freeze(x, z, 3, 51);
}
function upper(width, levels, col, base = 4.6, main = false) {
  for (let k = 0; k < levels; k++) {
    let y = base + 1.5 + k * 3;
    box(0, y, 0, width, 3, 0.24, col);
    box(0, y + 1.4, 0.17, width + 0.22, 0.165, 0.38, 'efc6a1');
    let count = round(width / 2.68);
    for (let i = 0; i < count; i++) {
      let u = width * ((i + 0.5) / count - 0.5);
      let lit = rnd() > 0.36;
      panel(u, y, 0.15, 1.34, 2.23, windowPane, lit ? pick(['ffecd0', 'ffe9dd', 'ffceac']) : '453e61');
      box(u, y - 1.14, 0.21, 1.54, 0.105, 0.23, 'f1bb94');
      if (main) {
        for (let d of [-1, 1]) box(u + d * 0.72, y, 0.18, 0.09, 2.28, 0.16, 'dfb2a0');
        box(u, y + 1.13, 0.21, 1.61, 0.13, 0.23, 'ffdebc');
        box(u, y - 1.09, 0.37, 1.72, 0.15, 0.62, 'bf8e7d');
        for (let j = 0; j < 8; j++) box(u - 0.77 + j * 0.22, y - 0.75, 0.62, 0.028, 0.64, 0.04, '443242');
        box(u, y - 0.42, 0.62, 1.64, 0.062, 0.05, '472e3d');
        if (rnd() > 0.45) box(u, y - 0.88, 0.54, 1.3, 0.28, 0.22, '426257');
      }
    }
  }
  let top = base + levels * 3;
  box(0, top + 0.11, 0.05, width + 0.56, 0.24, 0.76, 'f0b997');
  box(0, top + 0.41, 0, width + 0.35, 0.41, 0.42, '775064');
}
const shopnames = [
  'Boulangerie',
  'Sora Books',
  'Gelato',
  'The Tailor',
  'Lumière',
  'Paper Birds',
  'Tea House',
  'Post Office',
  'Petit Market',
  'Bicycle Co.',
  'Ribbon',
  'Biscuit',
  'La Maison',
  'Patisserie',
  'Moon Studio',
  'Soleil',
];
function townBlock(x, z, ang, width, depth, levels, id) {
  place(x, z, ang);
  let base = pick(['a77579', '947889', 'bb7b76', 'a97772', 'ca9076', '977285', 'ba8672']),
    trim = pick(accents);
  let h = 3.7 + levels * 3;
  box(0, h / 2, -depth / 2 - 0.11, width, h, depth, base);
  upper(width, levels, base, 3.7);
  box(0, 1.82, 0, width, 3.64, 0.28, trim);
  for (let k = -1; k <= 1; k++) {
    panel(k * width * 0.31, 1.44, 0.17, width * 0.259, 2.46, glass);
    box(k * width * 0.31, 1.41, 0.19, 0.06, 2.5, 0.076, 'dfab8a');
  }
  box(0, 3.31, 0.21, width, 0.79, 0.36, trim);
  panel(0, 3.32, 0.41, 4.18, 0.81, label(shopnames[id % shopnames.length], trim));
  for (let i = 0; i < 12; i++)
    box(((i + 0.5) / 12 - 0.5) * width, 2.71, 0.47, width / 12, 0.26, 1, i % 2 ? trim : 'f2c49d');
  for (let a of [-1, 1]) {
    box(a * (width / 2 - 0.27), 1.5, 0.24, 0.4, 3, 0.43, 'e2aa87');
    box(a * width * 0.3, h + 0.6, -depth * 0.5, 1.1, 1.8, 1, '784e62');
  }
  let p = world(0, 0, -depth * 0.5);
  wall(p[0], p[2], ang % PI === 0 ? width : depth, ang % PI === 0 ? depth : width);
  freeze(x, z, width + 4, 93);
}
function buildTown() {
  let tag = 0;
  for (let k of [-1, 1]) {
    for (let j = -6; j <= 6; j++) {
      if (abs(j) === 2 || abs(j) === 5) continue;
      townBlock(k * 39, j * 13, (-k * PI) / 2, 12.92, 13, 2 + floor(rnd() * 4), tag++);
      townBlock(k * 73, j * 13, (-k * PI) / 2, 12.84, 13, 3 + floor(rnd() * 4), tag++);
      if (abs(j) < 3 || (abs(j) > 3 && abs(j) < 6))
        townBlock(j * 13, k * 49, k === 1 ? PI : 0, 12.96, 11, 2 + floor(rnd() * 4), tag++);
      if (abs(j) < 6) townBlock(j * 13, k * 84, k === 1 ? PI : 0, 12.98, 12, 2 + floor(rnd() * 5), tag++);
    }
    for (let j = -5; j <= 5; j++) {
      if (j !== 0 && abs(j) !== 2) cherry(k * 35.4, j * 14, 0.85 + rnd() * 0.47);
      if (abs(j) !== 2) cherry(k * 54, j * 14, 0.9 + rnd() * 0.34);
      if (abs(j) <= 2) {
        cherry(j * 14, k * 42, 0.85 + rnd() * 0.24);
        cherry(j * 14, k * 70, 1 + rnd() * 0.43);
      }
      lamp(k * 28, j * 14 - 1.8);
      lamp(k * 59, j * 14 - 2.6);
    }
    for (let z of [-23, -11, 10, 21]) car(k * 32.66, z, 0);
    for (let x of [-23, 12, 23]) car(x, k * 32.45, PI / 2);
    for (let j of [-1, 1]) {
      cherry(k * 6.96, j * 6.25, 1.04);
      cherry(k * 6.31, j * 16.9, 1.08);
      cherry(k * 25.45, j * 4.3, 0.93);
      cherry(k * 12.45, j * 25.72, 1.04);
      lamp(k * 5.6, j * 4.48);
      lamp(k * 8.4, j * 11.45);
      lamp(k * 21.8, j * 3.45);
      lamp(k * 13.25, j * 6.93);
      lamp(k * 11, j * 21.6);
      bench(k * 9.05, j * 2.42, j === 1 ? PI : 0, k * j > 0);
      bench(k * 6.58, j * 12.6, (-k * PI) / 2, j > 0);
      bench(k * 16, j * 25, j > 0 ? PI : 0, true);
    }
    if (k === 1) for (let i = 0; i < 4; i++) shopFront(i);
  }
  garland(-10, 10, -7, 6.45, 1.52);
  garland(-10, 10, 7, 6.45, 1.52);
  garland(-9, 9, -17, 6.2, 1.23);
  garland(-9, 9, 17, 6.2, 1.23);
  for (let i = 0; i < 4; i++) inside(i);
  buildStage();
  fountain();
  buildPlaza();
  for (let k of [-1, 1]) {
    for (let i = 0; i < 5; i++)
      person(k * (4.36 + i * 0.54), k * 5, 0, 'walk', {
        a: [k * (4.07 + 0.237 * i), -19],
        b: [k * (4.07 + 0.237 * i), 23],
        t: i * 0.215,
      });
    for (let i = 0; i < 6; i++)
      person(k * 17, 0, 0, 'walk', {
        a: [k * 6.9, -1.47 + i * 0.59],
        b: [k * 29, -1.47 + i * 0.59],
        t: i * 0.233,
      });
    for (let i = 0; i < 7; i++)
      person(k * 26.9, i * 5, 0, 'walk', { a: [k * 26.98, -37], b: [k * 26.98, 35], t: i * 0.156 });
    for (let i = 0; i < 8; i++)
      person(k * 56, i * 5, 0, 'walk', { a: [k * 56, -70], b: [k * 56, 64], t: i * 0.118 });
  }
}
