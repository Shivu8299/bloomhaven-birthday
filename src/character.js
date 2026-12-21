'use strict';
// World-space feet and a separate camera. Audio, actions and collisions follow the player.
const player = { x: 0, y: 1.65, z: 10.4, yaw: 0, pitch: -0.164 };
const lookDefaults = { x: 1, y: 1, flipX: false, flipY: false };
let lookPrefs = { ...lookDefaults };
try {
  const stored = JSON.parse(localStorage.getItem('bloomhaven-camera') || '{}');
  for (let k of ['x', 'y']) if (Number.isFinite(stored[k])) lookPrefs[k] = clamp(stored[k], 0.35, 2);
  for (let k of ['flipX', 'flipY']) lookPrefs[k] = stored[k] === true;
} catch (_) {}
let selecting = false,
  selected = 0,
  walkCycle = 0,
  walking = 0,
  heading = PI,
  armLength = 3.96,
  lookYaw = 0,
  lookPitch = -0.164,
  selectMix = 0;
let followHeight = 0,
  jumpPose = 0,
  autoWalk = 0,
  lookLast = -10;
function saveLook() {
  try {
    localStorage.setItem('bloomhaven-camera', JSON.stringify(lookPrefs));
  } catch (_) {}
}
function aimAt(yaw, pitch = -0.164, snap = false) {
  lookYaw = yaw;
  lookPitch = clamp(pitch, -0.83, 0.34);
  if (snap) {
    player.yaw = lookYaw;
    player.pitch = lookPitch;
    heading = PI - player.yaw;
    walking = 0;
    armLength = 3.96;
    followHeight = 0;
    jumpPose = 0;
  }
}
function centerLook() {
  if (!playing || scene || entry) return;
  aimAt(player.yaw + wrap(PI - heading - player.yaw));
  lookLast = time;
}
function turnView(dx, dy) {
  const scale = max(268, min(H, W * 0.685));
  lookYaw += (dx * lookPrefs.x * (lookPrefs.flipX ? -1 : 1) * 1.44) / scale;
  lookPitch = clamp(
    lookPitch - (dy * lookPrefs.y * (lookPrefs.flipY ? -1 : 1) * 0.93) / scale,
    -0.83,
    0.34,
  );
  lookLast = time;
}
function damp(frequency, dt) {
  return 1 - Math.exp(-frequency * dt);
}
function updateAngles(dt, ax, ay) {
  if (ax || ay) {
    lookYaw += ax * dt * 2.08 * lookPrefs.x * (lookPrefs.flipX ? -1 : 1);
    lookPitch = clamp(lookPitch + ay * dt * 1.33 * lookPrefs.y * (lookPrefs.flipY ? -1 : 1), -0.83, 0.34);
  }
  const k = damp(29, dt);
  player.yaw += wrap(lookYaw - player.yaw) * k;
  player.pitch = lerp(player.pitch, lookPitch, k);
}
// Test the segment from the player to the camera, including the camera's near plane.
function clearBoom(x, z, dx, dz) {
  let best = 1;
  for (const o of solids) {
    let a = o.x - x,
      b = o.z - z;
    if (o.r) {
      // High angles clear the pool rim. Keep the lens outside the raised bowls.
      let r = (o.r > 3 ? (player.pitch > 0.12 ? 2.87 : 1.59) : o.r) + 0.175,
        D = dx * dx + dz * dz,
        V = a * dx + b * dz,
        Q = a * a + b * b - r * r;
      if (V <= 0 || Q < 0 || D < 0.001) continue;
      let disc = V * V - D * Q;
      if (disc >= 0) best = min(best, (V - sqrt(disc)) / D);
    } else {
      if ((o.w < 1.5 && o.h < 0.45) || (o.h < 1.5 && o.w < 0.45)) continue;

      let hx = o.w + 0.135,
        hz = o.h + 0.135;
      if (abs(a) > abs(dx) + hx || abs(b) > abs(dz) + hz) continue;
      let X = abs(dx) < 0.000001 ? 0.000001 : dx,
        Z = abs(dz) < 0.000001 ? 0.000001 : dz;
      let x1 = (a - hx) / X,
        x2 = (a + hx) / X,
        z1 = (b - hz) / Z,
        z2 = (b + hz) / Z;
      let i = max(min(x1, x2), min(z1, z2)),
        j = min(max(x1, x2), max(z1, z2));
      if (i >= 0 && i <= j) best = min(best, i);
    }
  }
  return clamp(best - 0.005, 0.032, 1);
}
function follow(dt) {
  let indoor = inShop(player.x, player.z) !== -1;
  let want = seat ? 3.55 : indoor ? 3.19 : 3.96;
  let ang = player.yaw,
    p = player.pitch;
  const off = seat || entry ? 0 : 0.35,
    dx = -sin(ang) * cos(p) * want + off * cos(ang),
    dz = cos(ang) * cos(p) * want + off * sin(ang);
  let maxLen = want * clearBoom(player.x, player.z, dx, dz);
  followHeight = lerp(followHeight, hop * 0.77, damp(12, dt));
  let eye = (seat ? 1.06 : 1.49) + followHeight;
  if (indoor && p < 0) maxLen = min(maxLen, (4.13 - eye) / max(0.01, -sin(p)));
  if (p > 0) maxLen = min(maxLen, (eye - 0.49) / sin(p));
  armLength = min(maxLen, lerp(armLength, maxLen, damp(6.8, dt)));
  let u = armLength / want;
  cam.x = player.x + u * dx;
  cam.z = player.z + u * dz;
  cam.y = eye - sin(p) * armLength;
  cam.yaw = ang;
  cam.pitch = p;
  cam.fov = lerp(cam.fov, 1.016 + 0.054 * clamp((hypot(vx, vz) - 3) / 2.6) + 0.088 * (1 - u), damp(5, dt));
}
function stepFigure(dt, dx, dz) {
  let moved = hypot(dx, dz),
    speed = moved / max(0.001, dt);
  if (moved > 0.0006) heading += wrap(atan2(dx, dz) - heading) * damp(17, dt);
  if (dancing) heading += wrap(PI - player.yaw - heading) * damp(9, dt);
  walking = lerp(walking, clamp(speed * 0.31), damp(18, dt));
  walkCycle += moved * lerp(4.45, 3.02, clamp(speed / 5.4));
  jumpPose = lerp(jumpPose, clamp(hop * 4), damp(20, dt));
}
// Layered clothing uses elliptical cross-sections, with two-joint leg and arm animation.
function garment(cx, cz, rows, col, n = 12, fold = 0) {
  let prev;
  for (let j = 0; j < rows.length; j++) {
    const [y, rx, rz, shift = 0, front = 0] = rows[j],
      ring = [];
    for (let i = 0; i <= n; i++) {
      let t = (i * TAU) / n,
        b = 1 + fold * sin(t * 6 + j * 0.24),
        u = sin(t),
        v = cos(t);
      ring.push(world(cx + shift + u * rx * b, y, cz + front + v * rz * b));
      if (j && i) {
        let l = 0.86 + 0.145 * cos(t + 0.77) + 0.055 * (j / rows.length) + 0.042 * cos(t * 6);
        let c = tint(col, l);
        quad(prev[i - 1], prev[i], ring[i], ring[i - 1], c, null, 1, 1, tint(c, 1.07));
      }
    }
    if (!j || j === rows.length - 1)
      for (let i = 0; i < n; i++)
        tri(world(cx + shift, y, cz + front), ring[i], ring[i + 1], tint(col, j ? 1.1 : 0.72));
    prev = ring;
  }
}
// All points use the same local transform as the avatar and its right wrist.
function drawBouquet(wrist, ids, sway) {
  const [x, y, z] = wrist;
  const point = (u, v, w) => [x + u + v * (-0.33 + sway), y + v, z + w + v * 0.11];
  const wrapA = point(0, 0.047, 0),
    wrapB = point(0, 0.232, 0);
  for (let i = -1; i <= 1; i++) tube(point(i * 0.015, -0.133, 0.012 * i), wrapA, 0.01, '456c45', 5);
  // Cream paper, scalloped edge and a bow that can be seen from behind.
  tube(wrapA, wrapB, 0.043, 'dc966b', 10, 0.172);
  tube(point(0, 0.077, 0), point(0, 0.249, 0), 0.051, 'ffe4b5', 10, 0.164);
  tube(point(0, 0.052, 0), point(0, 0.091, 0), 0.062, 'b52f51', 10, 0.078);
  for (const dir of [-1, 1]) {
    const knot = point(0, 0.072, 0.069 * dir);
    for (let side of [-1, 1]) {
      ball(...point(0.05 * side, 0.078, 0.077 * dir), 0.053, 0.036, 0.017, 'ed536b', 6, 3);
      tube(knot, point(side * 0.058, -0.027, dir * 0.08), 0.015, 'c73e57', 4, 0.009);
    }
    ball(...knot, 0.027, 0.03, 0.027, 'ffae79', 6, 3);
  }
  for (let i = 0; i < 10; i++) {
    let a = (i * TAU) / 10,
      edge = point(0.203 * cos(a), 0.27 + 0.042 * (i % 2), 0.176 * sin(a));
    tube(point(0.095 * cos(a), 0.207, 0.084 * sin(a)), edge, 0.033, i % 2 ? '59804a' : '759954', 5, 0.002);
  }
  for (let i = 0; i < 10; i++) {
    let a = i < 7 ? (i * TAU) / 7 : ((i - 7) * TAU) / 3 + 0.35,
      radius = i < 7 ? 0.146 : 0.061;
    let center = point(cos(a) * radius, (i < 7 ? 0.298 : 0.382) + 0.018 * sin(a * 3), radius * sin(a));
    const [cx, cy, cz] = center,
      [, petal, heart] = flowerList[ids[i % ids.length]];
    tube(wrapA, center, 0.009, '527841', 4);
    for (let j = 0; j < 6; j++) {
      const ang = (j * TAU) / 6 + i * 0.31;
      ball(
        cx + 0.042 * cos(ang),
        cy + 0.036 * sin(ang),
        cz + 0.027 * sin(ang),
        0.038,
        0.041,
        0.034,
        petal,
        5,
        3,
      );
    }
    ball(cx, cy + 0.013, cz - 0.025, 0.034, 0.033, 0.038, heart, 6, 3);
    ball(cx, cy + 0.039, cz + 0.025, 0.026, 0.022, 0.028, heart, 5, 3);
  }
}
function hero(x, z, rot, id, mode = 'idle', phase = 0, motion = 0, altitude = 0, jump = 0, flowers = null) {
  const fem = id === 1,
    seatPose = mode === 'sit',
    dance = mode === 'dance';
  const skin = fem ? 'e1a27c' : 'bc7b59',
    hair = fem ? '37212d' : '281c26',
    jacket = fem ? 'c45e6c' : '386469',
    hem = fem ? '863f55' : '21434c',
    pants = fem ? '4c3345' : '263047';
  const swing = sin(phase) * motion,
    hopBody = altitude + (seatPose ? -0.4 : 0),
    bob =
      0.011 * sin(2.18 * time + id) +
      0.042 * motion * abs(sin(phase)) +
      (dance ? 0.081 * abs(sin(time * 6.23)) : 0);
  const lean = dance ? 0.109 * sin(time * 6.23) : 0.021 * swing,
    h = hopBody + bob - (fem ? 0.048 : 0),
    stride = 0.33 * swing;
  shadow(x, z);
  place(x, z, rot);
  // Separate the support and swing phases. The knee advances as the foot lifts.
  for (let j of [-1, 1]) {
    let a = j * (fem ? 0.098 : 0.112),
      q = cos(phase) * j,
      footY = 0.087 + altitude + max(0, q) * 0.194 * motion + jump * (j > 0 ? 0.17 : 0.057),
      heel = [a + (dance ? 0.076 * j : 0), footY, seatPose ? 0.41 : j * stride - jump * 0.14],
      knee = [
        a + lean * 0.32,
        0.48 + altitude + max(0, q) * 0.083 * motion + jump * (j < 0 ? 0.095 : 0.22),
        seatPose ? 0.41 : 0.052 + j * stride * 0.51 + 0.112 * max(0, q) * motion + jump * 0.22,
      ],
      hip = [a + lean * 0.52, 0.925 + h, -0.01];
    let boot = fem ? '633b36' : '473238';
    ball(heel[0], heel[1] - 0.034, heel[2] + 0.043, 0.086, 0.037, 0.166, fem ? '392733' : 'f2d3ad', 9, 4);
    ball(heel[0], heel[1] + 0.002, heel[2] + 0.045, 0.081, 0.078, 0.153, boot, 9, 4);
    tube(heel, knee, 0.067, pants, 8, 0.086);
    tube(knee, hip, 0.086, pants, 9, 0.109);
    ball(...knee, 0.088, 0.096, 0.093, pants, 7, 4);
    if (fem) {
      cyl(heel[0], footY + 0.09, heel[2], 0.083, 0.191, boot, 9, 0.085);
      cyl(heel[0], footY + 0.188, heel[2], 0.089, 0.018, 'c78257', 9);
    } else
      for (let k = 0; k < 3; k++)
        box(heel[0], footY + 0.066 - 0.005 * k, heel[2] + 0.06 + 0.027 * k, 0.09, 0.01, 0.011, 'd7c5a2');
  }
  if (fem)
    garment(
      lean * 0.7,
      0,
      [
        [0.54 + h, 0.302, 0.24, 0, seatPose ? 0.26 : 0],
        [0.59 + h, 0.308, 0.238, 0, seatPose ? 0.24 : 0],
        [0.85 + h, 0.235, 0.169],
        [1.07 + h, 0.157, 0.13],
      ],
      'ead3af',
      18,
      0.06,
    );
  garment(
    lean,
    0,
    [
      [0.87 + h, 0.198, 0.144],
      [0.938 + h, 0.219, 0.159],
      [1.06 + h, 0.182, 0.146],
      [1.303 + h, 0.207, 0.159],
      [1.418 + h, fem ? 0.199 : 0.235, 0.137],
      [1.484 + h, 0.124, 0.079],
    ],
    jacket,
    14,
    0.01,
  );
  garment(
    lean,
    0,
    [
      [0.891 + h, 0.218, 0.162],
      [0.953 + h, 0.216, 0.165],
    ],
    hem,
  );
  cyl(lean, 1.502 + h, 0, 0.076, 0.168, skin, 9);
  // Ribbed collar, contrasting shirt, satchel and an angled leather strap.
  ball(lean, 1.465 + h, -0.022, 0.168, 0.062, 0.139, hem, 11, 5);
  for (let side of [-1, 1]) {
    tube(
      [lean + side * 0.119, 1.457 + h, 0.071],
      [lean + side * 0.032, 1.277 + h, 0.169],
      0.028,
      hem,
      5,
      0.018,
    );
    for (let k = 0; k < 2; k++)
      ball(lean + side * 0.143, 1.065 + h + 0.047 * k, 0.1, 0.015, 0.014, 0.014, 'e3ab70', 5, 3);
  }
  tube([lean, 1.433 + h, 0.125], [lean, 1.276 + h, 0.151], 0.057, 'f7dbb5', 7, 0.005);
  tube([lean, 1.276 + h, 0.161], [lean, 0.96 + h, 0.159], 0.008, 'db9967', 5);
  tube([lean - 0.165, 1.431 + h, -0.091], [lean - 0.087, 1.35 + h, -0.168], 0.023, '734139', 6);
  tube([lean - 0.087, 1.35 + h, -0.168], [lean + 0.19, 0.961 + h, -0.158], 0.022, '693833', 6);
  tube([lean - 0.16, 1.44 + h, 0.094], [lean + 0.19, 0.974 + h, 0.147], 0.021, '794436', 6);
  box(lean + 0.16, 0.911 + h, -0.153, 0.241, 0.209, 0.107, '70372d');
  box(lean + 0.16, 0.956 + h, -0.219, 0.249, 0.113, 0.036, 'ad6441');
  box(lean + 0.16, 0.917 + h, -0.245, 0.047, 0.043, 0.018, 'f7c478');
  const head = h + 1.682;
  ball(lean, head, 0, 0.154, 0.203, 0.149, skin, 13, 8);
  ball(lean, head + 0.078, -0.05, 0.176, 0.17, 0.151, hair, 12, 7);
  ball(lean, head - 0.006, -0.109, 0.152, 0.172, 0.092, hair, 11, 6);
  if (fem) {
    let breeze = 0.026 * sin(time * 2.7) + 0.022 * swing;
    garment(
      lean,
      -0.145,
      [
        [head - 0.409, 0.117, 0.061, breeze, -0.056],
        [head - 0.35, 0.183, 0.104, breeze, -0.025],
        [head - 0.215, 0.186, 0.091],
        [head + 0.015, 0.169, 0.091],
        [head + 0.164, 0.135, 0.071, 0, 0.045],
      ],
      hair,
      13,
      0.085,
    );
    for (let j of [-1, 1]) {
      ball(lean + j * 0.147, head - 0.057, -0.016, 0.042, 0.183, 0.097, hair, 7, 5);
      ball(lean + j * 0.05, head - 0.082, -0.246, 0.062, 0.033, 0.028, 'f9c392', 7, 4);
    }
    ball(lean, head - 0.076, -0.248, 0.032, 0.028, 0.032, 'e09166', 7, 4);
  } else {
    for (let i = 0; i < 6; i++)
      ball(
        lean - 0.117 + 0.043 * i,
        head + 0.156 + sin(i * 0.69) * 0.019,
        0.036 - 0.015 * i,
        0.069,
        0.081,
        0.116,
        i % 2 ? '392530' : '2f202a',
        7,
        4,
      );
  }
  let blink = (time + id * 0.74) % 4.63 < 0.12;
  for (let j of [-1, 1]) {
    let ex = lean + j * 0.058;
    ball(lean + j * 0.148, head - 0.014, 0, 0.024, 0.047, 0.037, skin, 6, 4);
    if (fem) ball(lean + j * 0.151, head - 0.058, 0.027, 0.014, 0.023, 0.017, 'ffbb6a', 6, 4);
    ball(ex, head + 0.005, 0.141, 0.024, blink ? 0.003 : 0.016, 0.01, 'fff0d9', 7, 3);
    if (!blink) {
      ball(ex, head + 0.005, 0.152, 0.012, 0.014, 0.008, '38252d', 6, 4);
      ball(ex - 0.004, head + 0.012, 0.16, 0.0038, 0.004, 0.003, 'fff7e4', 5, 3);
    }
    tube(
      [lean + j * 0.029, head + 0.048, 0.146],
      [lean + j * 0.086, head + 0.047, 0.13],
      0.006,
      hair,
      5,
      0.004,
    );
    tube(
      [lean, head - 0.078, 0.143],
      [lean + j * 0.037, head - 0.068, 0.136],
      0.006,
      fem ? 'ab4356' : '7f3f39',
      5,
      0.003,
    );
    let elbow = [lean + j * 0.273, 1.144 + h, -0.035 - j * stride * 0.48],
      wrist = [lean + j * 0.258, 0.87 + h, 0.062 - j * stride * 0.88];
    if (seatPose) {
      elbow = [lean + j * 0.25, 1.114 + h, 0.055];
      wrist = [lean + j * 0.116, 0.976 + h, 0.328];
    }
    if (jump > 0) {
      elbow[0] += j * 0.143 * jump;
      wrist[0] += j * 0.25 * jump;
      wrist[1] += 0.208 * jump;
    }
    if (dance) {
      let u = 0.54 + 0.45 * sin(time * 3.12 + j);
      elbow = [lean + j * 0.453, 1.182 + h + 0.363 * u, 0.07];
      wrist = [lean + j * (0.41 + sin(time * 5) * 0.085), 1.383 + h + 0.446 * u, 0.146];
    }
    const carrying = j === -1 && flowers?.length;
    if (carrying) {
      const lift = dance ? 0.17 + 0.11 * sin(time * 3.12) : jump * 0.1,
        side = dance ? 0.055 * cos(time * 3.12) : 0.025 * swing;
      elbow = [lean - 0.308 - side, 1.108 + h + lift * 0.47, 0.028 + 0.037 * swing];
      wrist = [
        lean - 0.39 - side,
        1.046 + h + lift + 0.022 * swing,
        0.266 + 0.062 * swing + (seatPose ? 0.052 : 0),
      ];
    }
    let sh = [lean + j * (fem ? 0.17 : 0.197), 1.375 + h, 0],
      cuff = elbow.map((a, k) => lerp(a, wrist[k], 0.84));
    ball(...sh, 0.099, 0.102, 0.109, jacket, 8, 4);
    tube(sh, elbow, 0.101, jacket, 8, 0.079);
    ball(...elbow, 0.081, 0.084, 0.076, jacket, 7, 4);
    tube(elbow, cuff, 0.082, jacket, 8, 0.061);
    tube(cuff, wrist, 0.066, hem, 7, 0.051);
    if (carrying) drawBouquet(wrist, flowers, 0.054 * swing + 0.024 * sin(time * 3.1));
    ball(...wrist, 0.053, carrying ? 0.063 : 0.077, 0.047, skin, 7, 5);
  }
  ball(lean, head - 0.032, 0.15, 0.016, 0.025, 0.019, skin, 7, 4);
  place();
}
function drawPlayer() {
  if (armLength < 0.62) return;
  hero(
    player.x,
    player.z,
    heading,
    selected,
    seat ? 'sit' : dancing ? 'dance' : 'walk',
    walkCycle,
    walking,
    hop,
    jumpPose,
    heldFlowers,
  );
}
function selectionCamera(dt) {
  selectMix = lerp(selectMix, selected, damp(9, dt));
  let side = clamp((W / H) * 0.395, 0.49, 0.97);
  Object.assign(cam, {
    x: -side - 0.032 * sin(time * 0.87),
    z: 9.64,
    y: 1.31,
    yaw: 0,
    pitch: -0.116,
    fov: 0.96,
  });
}
function drawLineup() {
  for (let i = 0; i < 2; i++) {
    let u = i === 0 ? 1 - selectMix : selectMix;
    let x = (i ? 1 : -1) * 0.57 + 0.27,
      z = 6.68 + u * 0.57;
    hero(x, z, (i ? -0.4 : 0.065) + 0.095 * sin(time * 1.18 + i), i);
  }
}
function choose(id) {
  selected = id;
  for (let i of [0, 1]) $('avatar' + i).setAttribute('aria-pressed', String(i === id));
}
function openSelection() {
  if (!ready || playing) return;
  if (isPhone && !document.fullscreenElement) fullscreen();
  $('cover').hidden = true;
  $('cast').hidden = false;
  selecting = true;
  choose(selected);
}
function hideSelection() {
  selecting = false;
  $('cast').hidden = true;
  if (!playing) $('cover').hidden = false;
}
function tuneCamera() {
  paused = true;
  openPanel(
    'camera',
    'Controls',
    'Camera settings',
    '<div class="camera-grid"><label for="speedX">Left / right <output id="outX"></output></label><input type="range" id="speedX" min="35" max="200" step="5">' +
      '<label for="speedY">Up / down <output id="outY"></output></label><input type="range" id="speedY" min="35" max="200" step="5"></div>' +
      '<div class="row"><button class="secondary" id="flipX"></button><button class="secondary" id="flipY"></button></div>',
  );
  function draw() {
    for (let k of ['X', 'Y']) {
      let axis = k.toLowerCase(),
        range = $('speed' + k),
        btn = $('flip' + k);
      range.value = round(lookPrefs[axis] * 100);
      $('out' + k).textContent = ' ' + range.value + '%';
      btn.textContent = 'Invert ' + k + ' · ' + (lookPrefs['flip' + k] ? 'On' : 'Off');
      range.oninput = () => {
        lookPrefs[axis] = +range.value / 100;
        saveLook();
        $('out' + k).textContent = ' ' + range.value + '%';
      };
      btn.onclick = () => {
        lookPrefs['flip' + k] = !lookPrefs['flip' + k];
        saveLook();
        draw();
      };
    }
  }
  draw();
  let r = row();
  action(
    'Reset',
    () => {
      lookPrefs = { ...lookDefaults };
      draw();
      saveLook();
    },
    'secondary',
    r,
  );
  action('Resume', closePanel, 'primary', r);
}
