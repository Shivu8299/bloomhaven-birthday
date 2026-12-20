'use strict';
const flowerList = [
  ['Rose', 'df4162', '9b294a'],
  ['Peony', 'ffabc2', 'e56386'],
  ['Sunflower', 'ffbf32', '803b2b'],
  ['Daisy', 'fff8da', 'edb240'],
  ['Iris', 'b196ff', '7553b1'],
  ['Tulip', 'ff8260', 'e45047'],
];
function shopFront(i) {
  const [x, z, a] = stops[i],
    col = accents[i],
    h = i === 0 || i === 3 ? 2 : 3,
    f = cos(a);
  place(x, z, a);
  let height = 4.67 + 3 * h;
  box(0, (height + 4.58) / 2, -6.92, 17.22, height - 4.58, 13.74, walls[i]);
  upper(17.24, h, walls[i], 4.66, true);
  box(0, height + 0.32, -7, 17.25, 0.66, 13.8, '614359');
  box(5, height + 1, -9, 1.19, 2, 1.32, '845663');
  // Ground floor is continuous with the street. Side walls, back wall and two door jambs collide.
  for (let k of [-1, 1]) {
    box(k * 8.48, 2.3, -6.78, 0.38, 4.65, 13.7, walls[i]);
    box(k * 4.84, 2.26, 0, 7.5, 4.52, 0.32, col);
    wall(x + k * 8.48, z - f * 6.78, 0.38, 13.7);
    wall(x + k * 4.84, z, 7.5, 0.38);
    for (let m of [1.34, 4.73, 8.14]) {
      box(k * m, 1.62, 0.22, 0.27, 3.24, 0.38, 'efc29c');
      box(k * m, 0.18, 0.26, 0.45, 0.35, 0.45, 'b67e6f');
      box(k * m, 3.08, 0.25, 0.43, 0.21, 0.44, 'ffdbad');
    }
    for (let m of [3.04, 6.41]) {
      panel(k * m, 1.64, 0.18, 2.98, 2.47, glass);
      box(k * m, 2.36, 0.2, 2.98, 0.068, 0.08, 'dc9e77');
      for (let n of [-1, 1]) box(k * m + 0.55 * n, 1.64, 0.2, 0.048, 2.45, 0.08, 'd19a78');
      box(k * m, 0.39, 0.36, 3, 0.23, 0.48, 'dea682');
    }
    box(k * 1.11, 1.63, 0.06, 0.12, 3.26, 0.42, 'ffca89');
    box(k * 1.53, 2.62, 0.44, 0.22, 0.42, 0.21, 'ffda87');
    light(k * 1.53, 2.62, 0.6, 1.42, '#ff9b44', 0.67);
  }
  box(0, 2.28, -13.6, 17.25, 4.62, 0.44, walls[i]);
  wall(x, z - 13.6 * f, 17.25, 0.44);
  box(0, 3.98, 0, 17.45, 1.42, 0.57, col);
  box(0, 4.63, 0.14, 17.68, 0.18, 0.74, 'f6c79e');
  box(0, 3.33, 0.21, 17.51, 0.11, 0.47, 'ecb477');
  panel(0, 3.97, 0.302, 6.27, 1.14, label(names[i], col, 'ffe0ad', i === 2 ? 2 : 0));
  for (let k of [-1, 1]) {
    for (let j = 0; j < 14; j++) {
      let u = (1.58 + 0.473 * j) * k,
        l = u - 0.24,
        v = u + 0.24,
        b = j % 2 ? 'f6d5ab' : col;
      quad(world(l, 3.27, 0.25), world(v, 3.27, 0.25), world(v, 2.88, 1.23), world(l, 2.88, 1.23), b);
      box(u, 2.78, 1.22, 0.477, 0.2, 0.05, b);
    }
    for (let j = 0; j < 10; j++) {
      let u = k * (1.7 + 0.68 * j);
      ball(u, 2.64, 1.2, 0.046, 0.07, 0.046, 'ffe1a4', 4, 2);
      light(u, 2.64, 1.21, 0.43);
    }
    if (i === 3 || i === 2) {
      let u = k * 3.05;
      box(u, 0.47, 1, 2.12, 0.87, 0.76, '855445');
      for (let j = 0; j < 8; j++) flower(u - 0.92 + 0.26 * j, 0.88, 1 + (j % 2) * 0.19, j % 6, 0.58);
      wall(x + u * f, z + f, 2.12, 0.9);
    }
  }
  floorAt(0, 0.018, 0.94, 2.18, 1.47, 'ffffff', carpet);
  doors.push({ x, z, a, f, rot: 0, held: 0, i });
  // Windows, masonry and trim continue around the visible corners.
  for (let k of [-1, 1]) {
    place(x, z, a);
    const o = world(k * 8.64, 0, -6.96);
    place(o[0], o[2], a + (k * PI) / 2);
    upper(13.52, h, tint(walls[i], 0.88), 4.66);
    panel(0, 2.28, 0.049, 13.52, 4.44, brick, 'bda1ab');
    for (let u = -5; u <= 5; u += 2.5) {
      panel(u, 2.34, 0.096, 1.55, 2.48, windowPane, 'dbb4ae');
      box(u, 1.07, 0.19, 1.91, 0.22, 0.38, 'fac192');
      box(u, 3.62, 0.15, 1.88, 0.24, 0.28, 'f4bb96');
      for (let n of [-1, 1]) box(u + n * 0.835, 2.31, 0.18, 0.11, 2.54, 0.25, 'ca9a92');
    }
    box(0, 0.25, 0.134, 13.65, 0.51, 0.28, col);
    for (let v of [-6.33, 6.33]) {
      cyl(v, height * 0.5, 0.21, 0.085, height, '79515c', 5);
      box(v, 0.15, 0.26, 0.28, 0.3, 0.38, 'ba856f');
    }
  }
  place(x, z, a);
  const rear = world(0, 0, -13.88);
  place(rear[0], rear[2], a + PI);
  upper(17.23, h, tint(walls[i], 0.86), 4.66);
  for (let u of [-6, -3, 0, 3, 6]) {
    panel(u, 2.43, 0.04, 1.5, 2.34, windowPane, 'be92a3');
    box(u, 1.16, 0.04, 1.74, 0.18, 0.44, 'deab8b');
  }
  freeze(x, z - 6 * f, 12);
}
function movingDoors(dt) {
  for (let d of doors) {
    let dx = (player.x - d.x) * d.f,
      dz = (player.z - d.z) * d.f;
    let want =
      (abs(dx) < 2.1 && abs(dz) < 3.15) ||
      time < d.held ||
      (d.rot > 0 && abs(cam.x - d.x) < 1.32 && abs(cam.z - d.z) < 1.62)
        ? 1
        : 0;
    if (want && d.rot === 0 && playing) soundDoor();
    d.rot = clamp(d.rot + dt * (want ? 2.1 : -1.29));
    if (!visible(d.x, d.z, 3, 57)) continue;
    for (let k of [-1, 1]) {
      place(d.x + k * d.f * 1.055, d.z, d.a - k * 1.53 * ease(d.rot));
      let u = -k * 0.523;
      box(u, 0.59, 0, 1.045, 1.18, 0.095, accents[d.i]);
      box(u, 0.59, 0.058, 0.86, 0.87, 0.04, 'af745a');
      box(u, 0.59, 0.094, 0.724, 0.75, 0.04, accents[d.i]);
      box(u, 3.12, 0, 1.05, 0.22, 0.12, accents[d.i]);
      for (let s of [-1, 1]) box(u + s * 0.47, 2.06, 0, 0.108, 1.96, 0.12, accents[d.i]);
      for (let y of [1.19, 2.59, 3]) box(u, y, 0, 1.04, 0.05, 0.095, 'eba563');
      // Clear panels with narrow brass glazing bars let you see inside.
      box(u, 2.1, 0, 0.042, 1.87, 0.05, 'b67959');
      for (let s of [-1, 1]) {
        box(-k * 0.943, 1.42, s * 0.13, 0.042, 0.44, 0.065, 'f4bb6c');
        box(-k * 0.94, 1.28, s * 0.08, 0.06, 0.046, 0.13, 'ffd084');
      }
    }
  }
  place();
}
function flower(x, y, z, id, size = 1) {
  let [, a, b] = flowerList[id];
  let h = 0.65 * size;
  tube([x, y, z], [x, y + h, z], 0.013 * size, '4b8559', 4);
  for (let k = 0; k < 6; k++) {
    let t = (k * TAU) / 6;
    ball(
      x + 0.11 * size * cos(t),
      y + h + 0.056 * size * sin(t),
      z + 0.078 * size * sin(t),
      0.092 * size,
      0.111 * size,
      0.076 * size,
      a,
      4,
      2,
    );
  }
  ball(x, y + h + 0.048 * size, z + 0.075 * size, 0.089 * size, 0.093 * size, 0.081 * size, b, 5, 3);
}
function localWall(x, z, w, d) {
  let q = world(x, 0, z);
  wall(q[0], q[2], w, d);
}
function localPerson(x, z, r, role, i = -1) {
  let a = world(x, 0, z);
  person(a[0], a[2], r, role, null, i);
}
function inside(i) {
  const [x, z, a] = stops[i],
    f = cos(a),
    col = accents[i];
  place(x, z, a);
  floorAt(0, 0.021, -6.84, 16.8, 13.54, 'ffe7d5', planks, 4, 4);
  floorAt(0, 0.028, -5.42, 4.15, 6.32, 'ffffff', carpet);
  floorAt(0, 4.54, -6.75, 16.9, 13.51, '8a5a56');
  const wallCol = ['e1b79c', '887081', 'cd916e', 'a99884'][i];
  for (let k of [-1, 1]) {
    box(k * 8.21, 2.3, -6.81, 0.19, 4.55, 13.3, wallCol);
    box(k * 8.09, 0.44, -6.81, 0.13, 0.9, 13.3, col);
    box(k * 8, 0.92, -6.81, 0.14, 0.085, 13.3, 'efb274');
    box(k * 4.76, 1.96, -0.22, 7.26, 3.9, 0.13, wallCol);
    for (let d of [-3.14, -7.3, -11.35])
      for (let u of [0, 5.3]) {
        if (u === 0 && k === 1) continue;
        cyl(k * u, 4.06, d, 0.027, 0.96, '422740', 5);
        cyl(k * u, 3.52, d, 0.46, 0.38, col, 9, 0.14);
        cyl(k * u, 3.33, d, 0.39, 0.043, 'ffe2a3');
        light(k * u, 3.25, d, 0.92, '#ffbc60', 0.48);
      }
  }
  box(0, 2.25, -13.29, 16.45, 4.57, 0.13, wallCol);
  box(0, 0.4, -13.17, 16.36, 0.84, 0.14, col);
  let cx = i === 0 ? -4.3 : i === 1 ? 5.3 : 0,
    cz = i === 0 ? -2.2 : i === 1 ? -3.32 : -10.66;
  box(cx, 0.54, cz, i === 0 ? 2.55 : 5.55, 1.08, 1.05, col);
  box(cx, 1.11, cz, i === 0 ? 2.67 : 5.69, 0.14, 1.14, 'edb783');
  box(cx, 0.27, cz + 0.54, i === 0 ? 2.48 : 5.5, 0.06, 0.06, 'e3a464');
  localWall(cx, cz, i === 0 ? 2.6 : 5.6, 1.15);
  localPerson(cx, cz - 1.09, a, 'keeper', i);
  panel(
    cx,
    0.68,
    cz + 0.55,
    2.03,
    0.47,
    label(['Curator', 'Listen here', 'Order here', 'Bouquets'][i], col),
  );
  let desk = world(cx, 1, cz);
  displays.push({ x: desk[0], z: desk[2], type: 'desk', i, room: i, range: 3.56 });
  if (i === 0) {
    for (let j = 0; j < 10; j++) {
      let u = j < 4 ? -5.92 + 3.94 * j : j < 7 ? -7.97 : 7.97,
        v = j < 4 ? -13.12 : -4.25 - ((j - 4) % 3) * 3.37;
      let r = j < 4 ? 0 : j < 7 ? PI / 2 : -PI / 2;
      let du = sin(r),
        dv = cos(r);
      for (let l = 0; l < 3; l++) {
        let wh = 2.39 - l * 0.14;
        box(
          u + l * du * 0.052,
          2.25,
          v + l * dv * 0.052,
          dv * wh + abs(du) * 0.052,
          wh,
          abs(du) * wh + dv * 0.052,
          ['633a37', 'ffbf6c', 'ffefd0'][l],
        );
      }
      panel(u + du * 0.161, 2.25, v + dv * 0.161, 1.94, 1.94, paintings[j], 'ffffff', r);
      panel(u + 0.16 * du, 0.89, v + 0.16 * dv, 1, 0.255, label('No.  ' + flat(j), '5a3935'), 'ffffff', r);
      box(u, 3.68, v, dv * 1.09 + abs(du) * 0.25, 0.072, abs(du) * 1.09 + dv * 0.25, 'ffc16a');
      let p = world(u, 0, v);
      displays.push({ x: p[0], z: p[2], type: 'pic', i: j, room: i, range: 3.04 });
    }
    box(0, 0.41, -7.59, 3.1, 0.82, 1.13, '784a4a');
    box(0, 0.88, -7.59, 3.19, 0.18, 1.19, 'de966e');
    localWall(0, -7.59, 3.19, 1.19);
  } else if (i === 1) {
    for (let j = 0; j < 5; j++) {
      let u = -5.94 + j * 2.97,
        v = -7.69;
      box(u, 0.69, v, 1.78, 1.38, 1.03, '552e35');
      box(u, 1.4, v, 1.89, 0.115, 1.08, 'd79461');
      box(u, 2.06, v - 0.46, 1.65, 1.44, 0.11, '402735');
      panel(u, 2.07, v - 0.38, 1.34, 1.32, albums[j]);
      panel(
        u,
        0.92,
        v + 0.54,
        1.6,
        0.36,
        label(flat(j) + '  ' + CFG.songs[j].title, '4d3244', 'ffe4b3', 1),
      );
      cyl(u, 1.54, v + 0.035, 0.432, 0.109, '241d2c', 24);
      cyl(u, 1.604, v + 0.035, 0.13, 0.033, 'f1a26d', 12);
      tube([u + 0.67, 1.55, v - 0.28], [u + 0.21, 1.68, v + 0.19], 0.033, 'e9cfab', 6);
      for (let k of [-1, 1])
        for (let b of [0.38, 0.6]) box(u + 0.43 * k, b, v + 0.523, 0.52, 0.1, 0.048, '1f1c29');
      localWall(u, v, 1.82, 1.18);
      let p = world(u, 0, v);
      displays.push({ x: p[0], z: p[2], type: 'player', i: j, room: i, range: 2.8 });
    }
    panel(0, 2.58, -13.18, 6.54, 1.62, label('Vinyl Library', col));
    for (let k of [-1, 1])
      for (let m = 0; m < 4; m++) {
        box(k * 7.78, 1.48, -3.4 - 2.41 * m, 0.6, 2.96, 2.17, '513140');
        for (let j = 0; j < 3; j++)
          panel(
            k * 7.44,
            0.66 + 0.83 * j,
            -3.4 - 2.41 * m,
            0.76,
            0.76,
            albums[(m + j) % 5],
            'ffffff',
            (-k * PI) / 2,
          );
      }
  } else if (i === 2) {
    panel(0, 2.64, -13.19, 6.14, 1.54, label('Café Amour', col, 'ffeada', 2));
    for (let k of [-1, 1])
      for (let j = 0; j < 3; j++) {
        let u = k * 5.15,
          v = -2.9 - 3.47 * j;
        cyl(u, 0.54, v, 0.09, 1, '432b37');
        cyl(u, 1.02, v, 1, 0.125, 'eeb789', 18);
        cyl(u, 0.12, v, 0.53, 0.12, '624153');
        cyl(u, 1.225, v, 0.14, 0.31, '8f657a', 7, 0.11);
        flower(u, 1.34, v, j, 0.43);
        for (let t of [-1, 1]) {
          box(u + 1.36 * t, 0.32, v, 0.71, 0.64, 0.72, col);
          box(u + 1.69 * t, 0.84, v, 0.1, 1, 0.75, col);
        }
        if (j !== 1) localPerson(u + 1.32, 0.03 + v, a - PI / 2, 'sit');
        localWall(u, v, 3.7, 1.97);
        let p = world(u, 0, v);
        displays.push({ x: p[0], z: p[2], type: 'table', i: 2, room: i, range: 2.77 });
      }
    for (let k of [-1, 1])
      for (let j = 0; j < 2; j++) {
        box(k * 4.97, 1.28 + j * 1.06, -12.67, 3.54, 0.13, 0.78, '734138');
        for (let t = 0; t < 5; t++)
          cyl(
            k * 4.97 - 1.44 + t * 0.73,
            1.58 + j * 1.06,
            -12.67,
            0.19,
            0.44,
            pick(['e39465', 'faf2ce', '79554b']),
            7,
          );
      }
  } else {
    panel(0, 2.74, -13.17, 6.65, 1.6, label('Fleur & Stem', col, 'ffefce', 2));
    for (let k of [-1, 1])
      for (let j = 0; j < 3; j++) {
        let u = 5.13 * k,
          v = -3.3 - 2.88 * j,
          id = j + (k > 0 ? 3 : 0);
        box(u, 0.45, v, 2.95, 0.9, 1.7, '98614a');
        box(u, 0.94, v, 3.09, 0.13, 1.79, 'dd9865');
        for (let t = 0; t < 4; t++) {
          let a = u - 1.06 + t * 0.71;
          cyl(a, 1.22, v, 0.227, 0.46, col, 7, 0.307);
          for (let m = 0; m < 4; m++)
            flower(a + (m % 2) * 0.29 - 0.16, 1.32, v + (m < 2 ? 0.15 : -0.12), id, 0.73 + rnd() * 0.54);
        }
        panel(u, 0.55, v + 0.86, 1.9, 0.46, label(flowerList[id][0], col));
        localWall(u, v, 3, 1.8);
        let p = world(u, 0, v);
        displays.push({ x: p[0], z: p[2], type: 'flower', i: id, room: i, range: 3.42 });
      }
  }
  freeze(x, z - 6 * f, 11, 21);
}
