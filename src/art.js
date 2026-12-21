'use strict';
const CFG = window.BIRTHDAY,
  story = String(CFG.name || '').trim() || 'Birthday Star';
const names = [
  'Memory Museum',
  'Vinyl Library',
  'Café Amour',
  'Fleur & Stem',
  'Fountain Square',
  'Afterglow DJ',
];
const stops = [
  [-18, -8, 0],
  [18, -8, 0],
  [-18, 8, PI],
  [18, 8, PI],
  [0, 0, 0],
  [0, -34, 0],
];
const accents = ['6f455a', '285262', '924b52', '366353'];
const walls = ['d2a08e', '9688a1', 'd88975', 'dfa492'];
const flat = (n) => String(n + 1).padStart(2, '0');
const paintings = [],
  albums = [],
  labels = new Map();
let pavement, planks, glass, windowPane, brick, awning, skyline, clouds, street, blossoms, carpet;
function gradient(c, y, h, colors) {
  let g = c.createLinearGradient(0, y, 0, y + h);
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
function dot(c, x, y, r, q) {
  c.fillStyle = q;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
}
function glow(c, x, y, r, color, alpha = 1) {
  let g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'transparent');
  c.save();
  c.globalAlpha *= alpha;
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
  c.restore();
}
function grain(c, w, h, strength = 13) {
  let pixels = c.getImageData(0, 0, w, h),
    a = pixels.data;
  for (let i = 0; i < a.length; i += 4) {
    let d = (rnd() - 0.5) * strength;
    a[i] += d;
    a[i + 1] += d;
    a[i + 2] += d;
  }
  c.putImageData(pixels, 0, 0);
}
function label(txt, bg = '382835', fg = 'ffe2ae', style = 0) {
  const id = [txt, bg, fg, style].join('|');
  if (labels.has(id)) return labels.get(id);
  let t = texture(512, 128, (c, w, h) => {
    c.fillStyle = '#' + bg;
    c.fillRect(0, 0, w, h);
    c.fillStyle = gradient(c, 0, h, ['#ffffff17', '#ffffff00', '#12041030']);
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#' + fg;
    c.lineWidth = 1.8;
    c.strokeRect(8, 8, w - 16, h - 16);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#' + fg;
    c.font =
      style === 1
        ? 'bold 46px Town, sans-serif'
        : style === 2
          ? '80px Hand, serif'
          : '600 55px Display, Georgia';
    c.shadowColor = '#ffbc6d';
    c.shadowBlur = 5;
    c.fillText(txt, 256, 61, 448);
  });
  labels.set(id, t);
  return t;
}
function asset(src) {
  return window.BLOB_FILES?.[src] || src;
}
function driveUrl(src, image) {
  if (window.BLOB_FILES?.[src]) return asset(src);
  let id = src.match(/(?:\/d\/|[?&]id=)([\w-]{10,})/)?.[1];
  if (!/https?:\/\/(?:drive|docs)\.google\.com\//.test(src) || !id) return src;
  return image
    ? 'https://drive.google.com/thumbnail?id=' + id + '&sz=w1280'
    : 'https://drive.usercontent.google.com/download?id=' + id + '&export=download&confirm=t';
}
function getPainting(i) {
  let art = texture(512, 512, (c, w, h) => {
    let palettes = [
      ['302d61', 'd4778d', 'ffce98', '533659', '261f47'],
      ['2c485b', '62a5aa', 'ffdcac', '39707d', '193845'],
      ['73457c', 'ff9693', 'ffde84', '9a586e', '482e51'],
      ['58304a', 'bd6b57', 'ffc984', '8c4f4c', '3f2337'],
      ['142d57', '4574aa', 'eda7b6', '505388', '282541'],
    ];
    let p = palettes[i % 5].map((q) => '#' + q);
    c.fillStyle = gradient(c, 0, 355, p.slice(0, 3));
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 125; j++) dot(c, rnd() * w, rnd() * 200, rnd() * 1.5, '#fff4cb9e');
    const x = i % 2 ? 167 : 345,
      y = 118 + rnd() * 110;
    glow(c, x, y, 137, '#ffdab3', 0.56);
    dot(c, x, y, i % 3 === 0 ? 51 : 37, '#ffeabe');
    for (let k = 0; k < 4; k++) {
      c.fillStyle = p[k > 1 ? 4 : 3];
      c.globalAlpha = 0.42 + 0.18 * k;
      c.beginPath();
      c.moveTo(0, 512);
      for (let a = 0; a <= 512; a += 4)
        c.lineTo(
          a,
          255 + k * 31 - 41 * sin(a * 0.016 + i + 2 * k) - 16 * sin(a * 0.041 + 1 + k) - rnd() * 6,
        );
      c.lineTo(512, 512);
      c.fill();
    }
    c.globalAlpha = 1;
    c.fillStyle = gradient(c, 334, 180, [p[1], p[4]]);
    c.fillRect(0, 334, w, 178);
    for (let j = 0; j < 920; j++) {
      c.fillStyle = j % 3 ? '#fdcca762' : '#2e225940';
      let a = j % 3 ? x + 120 * (rnd() - 0.5) : rnd() * w;
      c.fillRect(a, 334 + rnd() * 178, 2 + rnd() * 26, rnd() * 2 + 0.4);
    }
    if (i % 3 === 1) {
      c.fillStyle = p[4];
      c.fillRect(247, 291, 4, 72);
      c.beginPath();
      c.moveTo(242, 295);
      c.lineTo(202, 351);
      c.lineTo(242, 351);
      c.fillStyle = '#ffe3bf';
      c.fill();
      c.fillStyle = p[4];
      c.fillRect(202, 362, 94, 7);
    }
    for (let j = 0; j < 36; j++) {
      let a = rnd() * w,
        b = 435 + rnd() * 94;
      c.fillStyle = p[4];
      c.beginPath();
      c.moveTo(a - 25, b + 51);
      c.lineTo(a, b - rnd() * 63);
      c.lineTo(a + 17, b + 51);
      c.fill();
    }
    c.lineWidth = 9;
    c.strokeStyle = p[4];
    c.beginPath();
    c.moveTo(0, 190);
    c.quadraticCurveTo(72, 158, 78, 82);
    c.lineTo(220, 0);
    c.stroke();
    for (let j = 0; j < 680; j++) {
      let a = 225 * rnd(),
        b = 135 - a * 0.59 + rnd() * 125 - 104;
      dot(c, a - 40, b, 1 + rnd() * 9, pick(['#ffc4b8', '#e58592', '#d97585', '#feab9f', '#8e4768']));
    }
    for (let j = 0; j < 12; j++) {
      let a = rnd() * w,
        b = 158 + rnd() * 170;
      c.strokeStyle = p[4];
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(a, b);
      c.lineTo(a + 5, b + 3);
      c.lineTo(a + 9, b - 1);
      c.stroke();
    }
    grain(c, w, h, 22);
  });
  let src = CFG.photos[i];
  if (src) {
    let image = new Image();
    image.crossOrigin = 'anonymous';
    image.decoding = 'async';
    image.fetchPriority = 'low';
    image.onload = () => {
      let c = art.cv.getContext('2d'),
        s = 512 / max(image.width, image.height);
      c.fillStyle = '#272231';
      c.fillRect(0, 0, 512, 512);
      c.drawImage(
        image,
        (512 - image.width * s) / 2,
        (512 - image.height * s) / 2,
        image.width * s,
        image.height * s,
      );
      art.dirty = true;
      art.loaded = true;
      art.refreshView?.();
    };
    image.onerror = () => {
      art.failed = true;
    };
    image.src = driveUrl(src, true);
  }
  return art;
}
function makeTextures() {
  for (let i = 0; i < 10; i++) paintings.push(getPainting(i));
  for (let i = 0; i < 5; i++)
    albums.push(
      texture(256, 256, (c, w, h) => {
        c.fillStyle = ['#dc8575', '#93abb2', '#ae86ad', '#e6ac67', '#77aa9a'][i];
        c.fillRect(0, 0, w, h);
        for (let j = 0; j < 30; j++) {
          c.lineWidth = 2;
          c.strokeStyle = '#ffe0bd88';
          c.beginPath();
          c.arc(90 + i * 15, 116, 16 + j * 5, 0.5 * j, 0.5 * j + PI);
          c.stroke();
        }
        dot(c, 128, 105, 83, '#241f31');
        for (let j = 0; j < 16; j++) {
          c.strokeStyle = '#444055';
          c.beginPath();
          c.arc(128, 105, 34 + 3 * j, 0, TAU);
          c.stroke();
        }
        dot(c, 128, 105, 27, '#ffc7a1');
        dot(c, 128, 105, 5, '#1d1a26');
        c.font = 'bold 24px Town, sans-serif';
        c.textAlign = 'center';
        c.fillStyle = '#251928';
        c.fillText(CFG.songs[i].title, 128, 230, 224);
      }),
    );
  glass = texture(128, 256, (c, w, h) => {
    c.fillStyle = gradient(c, 0, h, ['#362944', '#ad6671', '#fbb575', '#925763', '#34243b']);
    c.fillRect(0, 0, w, h);
    for (let k = 0; k < 55; k++) dot(c, rnd() * w, 80 + rnd() * 110, rnd() * 6, '#ffd9a255');
    c.fillStyle = '#35233b';
    for (let k = 0; k < 23; k++) c.fillRect(rnd() * w, 194 - rnd() * 42, 11 + rnd() * 19, 97);
    c.fillStyle = '#ffe6c3aa';
    c.fillRect(0, 188, w, 4);
    c.fillStyle = '#ffffff18';
    c.transform(1, 0, -0.4, 1, 0, 0);
    c.fillRect(65, 0, 23, 256);
    c.fillRect(94, 0, 6, 256);
  });
  windowPane = texture(128, 256, (c, w, h) => {
    c.fillStyle = gradient(c, 0, h, ['#ac6061', '#ffda8b', '#ffe0a3', '#cd745b']);
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i++) {
      c.fillStyle = 'rgba(115,44,58,' + (0.07 + 0.062 * sin(i * 0.43)) + ')';
      c.fillRect(i, 0, 1, h);
    }
    for (let k of [0, 1]) {
      c.save();
      if (k) {
        c.translate(w, 0);
        c.scale(-1, 1);
      }
      c.fillStyle = '#652e40b8';
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(54, 0);
      c.quadraticCurveTo(50, 86, 21, 172);
      c.lineTo(35, h);
      c.lineTo(0, h);
      c.fill();
      c.restore();
    }
    c.fillStyle = '#4c303f';
    c.fillRect(59, 0, 8, h);
    c.fillRect(0, 71, 128, 8);
    c.fillRect(0, 201, w, 5);
    c.strokeStyle = '#472e40';
    c.lineWidth = 12;
    c.strokeRect(0, 0, w, h);
  });
  function tile(w, h, N, M, base, kind = 0) {
    return texture(w, h, (c, w, h) => {
      let a = w / N,
        b = h / M;
      c.fillStyle = kind === 2 ? '#653945' : '#554354';
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < M; j++)
        for (let i = -1; i < N; i++) {
          let x = (i + (j % 2) / 2) * a,
            y = j * b,
            f = 0.8 + rnd() * 0.32;
          let color = tint(base, f);
          c.fillStyle = 'rgb(' + color.map((u) => round(u * 255)).join(',') + ')';
          c.fillRect(x + 1, y + 1, a - 1.5, b - 1.5);
          c.fillStyle = '#ffdeb734';
          c.fillRect(x + 2, y + 1, a - 4, 1.5);
          if (kind === 1)
            for (let k = 0; k < 18; k++) {
              c.fillStyle = '#53293431';
              c.fillRect(x + rnd() * a, y + rnd() * b, 54, 0.65);
            }
        }
      grain(c, w, h, kind ? 13 : 29);
    });
  }
  planks = tile(512, 512, 3, 22, 'a36751', 1);
  brick = tile(256, 256, 5, 14, 'b07970', 2);
  street = tile(512, 512, 16, 26, '96808a');
  carpet = texture(256, 256, (c, w, h) => {
    c.fillStyle = '#813647';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) {
      c.strokeStyle = '#eead76';
      c.lineWidth = 2;
      c.strokeRect(10 + 6 * i, 10 + 6 * i, w - 20 - 12 * i, h - 20 - 12 * i);
    }
    c.translate(128, 128);
    c.rotate(PI / 4);
    for (let k = 0; k < 10; k++) {
      c.strokeStyle = '#f4bc8466';
      c.strokeRect(-6 * k, -6 * k, k * 12, k * 12);
    }
    grain(c, w, h, 26);
  });
  blossoms = texture(256, 256, (c, w, h) => {
    for (let j = 0; j < 480; j++) {
      let t = TAU * rnd(),
        r = Math.pow(rnd(), 0.8) * 113;
      let x = 128 + r * cos(t),
        y = 128 + r * sin(t) * 0.87;
      let color = pick(
        y < 124
          ? ['#fdc0c7', '#f69baa', '#ffc4bf', '#e886a1', '#ffc1c5']
          : ['#c9597c', '#df7692', '#ec8b99', '#b44d75', '#ee95af'],
      );
      for (let k = 0; k < 5; k++)
        dot(c, x + 6 * sin(k * 1.256), y + 6 * cos(k * 1.256), 4 + rnd() * 5, color);
      dot(c, x, y, 2, '#ffdeab');
    }
  });
  skyline = texture(2048, 512, (c, w, h) => {
    let seeds = Array.from({ length: 80 }, rnd);
    for (let k = 0; k < 3; k++) {
      let a = 0;
      while (a < w) {
        let width = 10 + rnd() * 51,
          y = 290 + k * 34 - rnd() * 108;
        c.fillStyle = ['#a66c83', '#825771', '#69475f'][k];
        c.fillRect(a, y, width, h - y);
        c.fillRect(a + 2, y - 5, width * 0.6, 9);
        if (rnd() > 0.55) c.fillRect(a + width * 0.6, y - 24, 2, 31);
        for (let j = y + 7; j < 420; j += 11)
          for (let x = a + 4; x < a + width - 3; x += 7)
            if (rnd() > 0.55) {
              c.fillStyle = pick(['#ffcf94', '#eeac96', '#cc7883']);
              c.fillRect(x, j, 3, 4);
            }
        a += width;
      }
    }
  });
  clouds = texture(2048, 512, (c, w, h) => {
    // Multiple octaves of wrapped value noise create streaks of sunset cloud.
    let f = new Float32Array(w * h);
    for (let n = 0; n < 7; n++) {
      let nx = 8 << n,
        ny = 6 << n,
        grid = Float32Array.from({ length: nx * (ny + 1) }, rnd);
      for (let y = 0; y < h; y++) {
        let py = (y / h) * ny,
          j = floor(py) * nx,
          v = ease(py % 1);
        for (let x = 0; x < w; x++) {
          let px = (x / w) * nx,
            i = floor(px),
            b = (i + 1) % nx,
            u = ease(px % 1);
          f[y * w + x] +=
            lerp(lerp(grid[j + i], grid[j + b], u), lerp(grid[j + nx + i], grid[j + nx + b], u), v) /
            2 ** (0.82 * n);
        }
      }
    }
    let img = c.createImageData(w, h);
    for (let i = 0; i < f.length; i++) {
      let u = f[i],
        j = i * 4,
        a = clamp((u - 0.95) * 2.35) * clamp((i / w / h) * 1.65);
      img.data[j] = 258 - (u - 1) * 109;
      img.data[j + 1] = 163 - (u - 1) * 104;
      img.data[j + 2] = 158 - (u - 1) * 34;
      img.data[j + 3] = round(162 * a);
    }
    c.putImageData(img, 0, 0);
  });
}
function drawSky() {
  const horizon = H / 2 + F * Math.tan(cam.pitch),
    rise = F * 1.3,
    tw = F * 3.26,
    dx = ((((-cam.yaw / PI) % 1) + 1) % 1) * tw - tw;
  sp.globalAlpha = 1;
  sp.fillStyle = gradient(sp, horizon - rise, rise, [
    '#211d4a',
    '#533e7d',
    '#a66293',
    '#f59693',
    '#ffd59e',
  ]);
  sp.fillRect(0, 0, W, H);
  for (let x = dx; x < W; x += tw) {
    sp.drawImage(clouds.cv, x, horizon - rise, tw + 0.4, rise);
    sp.drawImage(skyline.cv, x, horizon - F * 0.43, tw + 0.5, F * 0.66);
  }
  const m = project(100 * sin(0.06) + cam.x, cam.y + 33, cam.z - 100 * cos(0.06), 400);
  if (m) {
    glow(sp, m[0], m[1], m[2] * 26, '#ffba8c', 0.65);
    dot(sp, m[0], m[1], m[2] * 4.6, '#fff0c5');
  }
  sp.fillStyle = 'rgba(20,14,53,' + clamp(1.28 * (1 - night)) + ')';
  sp.fillRect(0, 0, W, H);
  for (let i = 0; i < 150; i++) {
    let a = i * 19.52,
      p = project(cam.x + sin(a) * 83, cam.y + 15 + ((i * 163) % 114), cam.z - cos(a) * 83);
    if (p) {
      sp.globalAlpha = 0.47 + 0.3 * sin(i + time);
      dot(sp, p[0], p[1], 0.5 + (i % 5) * 0.22, '#fff1ca');
    }
  }
  sp.globalAlpha = 1;
}
