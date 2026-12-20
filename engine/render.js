'use strict';
// Bloomhaven · A small dual-path perspective renderer. X east, Y up, -Z north.
// Static and streaming triangles share the same layout across GPU and CPU.
const $ = (id) => document.getElementById(id),
  PI = Math.PI,
  TAU = 2 * PI,
  { sin, cos, sqrt, hypot, abs, min, max, atan2, floor, round, random } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(v, b)),
  lerp = (a, b, t) => a + (b - a) * t,
  ease = (t) => t * t * (3 - 2 * t),
  wrap = (t) => atan2(sin(t), cos(t));
let seed = 107;
function rnd() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const pick = (arr) => arr[floor(rnd() * arr.length)];
function canvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}
function texture(w, h, draw) {
  let cv = canvas(w, h);
  draw(cv.getContext('2d', { willReadFrequently: true }), w, h);
  return { cv, dirty: true };
}
const colorCache = new Map();
function rgb(q) {
  if (Array.isArray(q)) return q;
  if (colorCache.has(q)) return colorCache.get(q);
  let n = parseInt(q.replace('#', ''), 16),
    a = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  colorCache.set(q, a);
  return a;
}
function tint(q, n) {
  const a = rgb(q);
  return [a[0] * n, a[1] * n, a[2] * n];
}
function mix(a, b, t) {
  a = rgb(a);
  b = rgb(b);
  return a.map((x, i) => lerp(x, b[i], t));
}
const view = $('city'),
  sky = $('sky'),
  fx = $('fx'),
  sp = sky.getContext('2d'),
  ink = fx.getContext('2d');
const cam = { x: 0, y: 1.64, z: 10, yaw: 0, pitch: 0, fov: 1.13 };
let W,
  H,
  F,
  sy,
  cy,
  sn,
  cs,
  night = 1,
  fog = rgb('f3aca2'),
  time = 0,
  quality = 1,
  sw,
  sh;
let gl = null;
try {
  if (!location.search.includes('cpu=1'))
    gl = view.getContext('webgl', {
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
      premultipliedAlpha: false,
    });
} catch (_) {}
const software = !gl;
let prog,
  uni = {},
  tempBuffer,
  solid,
  context,
  wasm,
  memory,
  screenPtr = 65536,
  heap = screenPtr + 1600 * 1000 * 8,
  framePtr;
function reserve(n) {
  let start = heap;
  heap += Math.ceil(n / 16) * 16;
  let need = Math.ceil((heap - memory.buffer.byteLength) / 65536);
  if (need > 0) memory.grow(need);
  return start;
}
function shader(type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
  return sh;
}
function renderer() {
  if (software) {
    context = view.getContext('2d', { alpha: true });
    let bytes = Uint8Array.from(atob(CPU_WASM), (c) => c.charCodeAt(0));
    wasm = new WebAssembly.Instance(new WebAssembly.Module(bytes), {
      env: {
        abort() {
          throw Error('3D buffer');
        },
      },
    }).exports;
    memory = wasm.memory;
    framePtr = reserve(1024 * 1024 * 5);
  } else {
    const vs = shader(
      gl.VERTEX_SHADER,
      `
  attribute vec3 pos, color;
  attribute vec2 uv;
  uniform vec3 eye;
  uniform vec4 rot;
  uniform vec2 scale;
  varying vec3 vColor;
  varying vec2 vUv;
  varying float depth;
  varying vec3 world;
  void main(){
    vec3 p=pos-eye;
    float z=rot.x*p.x-rot.y*p.z;
    float x=rot.y*p.x+rot.x*p.z;
    float y=rot.w*p.y-rot.z*z;
    depth=rot.w*z+rot.z*p.y;
    gl_Position=vec4(x*scale.x,y*scale.y,depth*1.0009-.144,depth);
    vColor=color;vUv=uv;world=pos;
  }`,
    );
    const fs = shader(
      gl.FRAGMENT_SHADER,
      `
  precision highp float;
  varying vec3 vColor,world;
  varying vec2 vUv;
  varying float depth;
  uniform vec3 fog,eye;
  uniform float night,t,water;
  uniform sampler2D atlas;
  void main(){
   vec4 tex=texture2D(atlas,vUv);
   if(tex.a<.433)discard;
   vec3 col=tex.rgb*vColor;
   if(water>.5){
    vec2 p=world.xz;
    float w=sin(21.*length(p)+t*5.)+.6*sin(p.x*15.+t*3.)+.8*cos(p.y*23.+t*6.);
    vec3 n=normalize(vec3(.09*w,1.,.08*sin(w+p.y*12.)));
    vec3 e=normalize(eye-world);
    float fr=pow(1.-abs(dot(e,n)),2.);
    float gleam=pow(max(0.,dot(reflect(-e,n),normalize(vec3(-.32,.51,-.6)))),12.);
    col=mix(col,vec3(.94,.71,.7),fr*.8)+vec3(.9,.75,.62)*gleam+.025*w;
   }
   gl_FragColor=vec4(mix(col*night,fog,clamp((depth-12.)*.0098,0.,.98)),1.);
  }`,
    );
    prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    ['pos', 'color', 'uv'].forEach((n, i) => gl.bindAttribLocation(prog, i, n));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS);
    for (let n of ['eye', 'scale', 'rot', 'fog', 'night', 't', 'water'])
      uni[n] = gl.getUniformLocation(prog, n);
    for (let i = 0; i < 3; i++) gl.enableVertexAttribArray(i);
    tempBuffer = gl.createBuffer();
    solid = texture(2, 2, (c) => {
      c.fillStyle = 'white';
      c.fillRect(0, 0, 2, 2);
    });
  }
  resize();
}
function resize() {
  W = innerWidth;
  H = innerHeight;
  let factor = software
    ? min(1, (quality === 2 ? 1100 : quality === 1 ? 830 : 560) / W, 840 / H)
    : min(devicePixelRatio || 1, (quality === 2 ? 2440 : quality === 1 ? 1740 : 1060) / W, 1.8);
  sw = view.width = round(W * factor);
  sh = view.height = round(H * factor);
  if (gl) gl.viewport(0, 0, sw, sh);
  const k = min(1.6, devicePixelRatio || 1, 2048 / W);
  for (let a of [sky, fx]) {
    a.width = round(W * k);
    a.height = round(H * k);
    a.getContext('2d').scale(k, k);
  }
}
function setCamera() {
  sy = sin(cam.yaw);
  cy = cos(cam.yaw);
  sn = sin(cam.pitch);
  cs = cos(cam.pitch);
  F = max((H * 0.5) / Math.tan(cam.fov / 2), W * 0.395);
  if (software)
    wasm.begin(screenPtr, sw, sh, cam.x, cam.y, cam.z, sy, cy, sn, cs, (F * sw) / W, ...fog, night);
  else {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(uni.eye, cam.x, cam.y, cam.z);
    gl.uniform4f(uni.rot, sy, cy, sn, cs);
    gl.uniform2f(uni.scale, (F * 2) / W, (F * 2) / H);
    gl.uniform3fv(uni.fog, fog);
    gl.uniform1f(uni.night, night);
    gl.uniform1f(uni.t, time);
  }
  ink.clearRect(0, 0, W, H);
}
function project(x, y, z, margin = 1) {
  x -= cam.x;
  y -= cam.y;
  z -= cam.z;
  let a = sy * x - cy * z,
    d = cs * a + sn * y;
  if (d < 0.08) return null;
  let k = F / d,
    u = W * 0.5 + k * (cy * x + sy * z),
    v = H * 0.5 - k * (cs * y - sn * a);
  if (u < -margin || u > W + margin || v < -margin || v > H + margin) return null;
  return [u, v, k, d];
}
function visible(x, z, rad = 1, limit = 100) {
  let a = x - cam.x,
    b = z - cam.z,
    d = a * sy - b * cy;
  return (
    a * a + b * b < (limit + rad) ** 2 &&
    d > -rad - 2 &&
    abs(a * cy + b * sy) < ((max(0, d) + rad) * W) / (2 * F) + rad + 3
  );
}
function send(tex) {
  if (software) {
    if (tex.dirty) {
      let data = tex.cv.getContext('2d').getImageData(0, 0, tex.cv.width, tex.cv.height).data;
      tex.ptr = tex.ptr || reserve(data.length);
      new Uint8Array(memory.buffer, tex.ptr, data.length).set(data);
      tex.dirty = false;
    }
  } else {
    if (!tex.id) tex.id = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex.id);
    if (tex.dirty) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tex.cv);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      tex.dirty = false;
    }
  }
}
const chunks = [];
let batch = new Map(),
  origin = [0, 0, 1, 0],
  triangles = 0;
function place(x = 0, z = 0, r = 0) {
  origin = [x, z, cos(r), sin(r)];
}
function world(x, y, z) {
  let a = origin;
  return [a[0] + a[2] * x + a[3] * z, y, a[1] + a[2] * z - a[3] * x];
}
// Reuse streaming storage for the crowd, swinging doors and water on every frame.
const arenas = new Map();
let streaming = false;
function stream(tex) {
  let a = batch.get(tex);
  if (a) return a;
  if (streaming) {
    a = arenas.get(tex);
    if (!a) {
      a = { data: new Float32Array(tex ? 65536 : 524288), length: 0 };
      arenas.set(tex, a);
    }
    a.length = 0;
  } else a = [];
  batch.set(tex, a);
  return a;
}
function vertex(a, p, col, u, v) {
  if (!streaming) {
    a.push(p[0], p[1], p[2], col[0], col[1], col[2], u, v);
    return;
  }
  let i = a.length;
  if (i + 8 > a.data.length) {
    let bigger = new Float32Array(a.data.length * 2);
    bigger.set(a.data);
    a.data = bigger;
  }
  let d = a.data;
  d[i] = p[0];
  d[i + 1] = p[1];
  d[i + 2] = p[2];
  d[i + 3] = col[0];
  d[i + 4] = col[1];
  d[i + 5] = col[2];
  d[i + 6] = u;
  d[i + 7] = v;
  a.length = i + 8;
}
function quad(a, b, c, d, q, tex = null, uw = 1, vh = 1, end = null) {
  let ar = stream(tex),
    col = rgb(q),
    bot = end ? rgb(end) : col;
  vertex(ar, a, col, 0, 0);
  vertex(ar, b, col, uw, 0);
  vertex(ar, c, bot, uw, vh);
  vertex(ar, a, col, 0, 0);
  vertex(ar, c, bot, uw, vh);
  vertex(ar, d, bot, 0, vh);
}
function tri(a, b, c, q) {
  const ar = stream(null),
    col = rgb(q);
  vertex(ar, a, col, 0, 0);
  vertex(ar, b, col, 0, 0);
  vertex(ar, c, col, 0, 0);
}
function freeze(x, z, r, limit = 97, room = -1) {
  let group = [];
  for (let [tex, arr] of batch) {
    let a = new Float32Array(arr),
      ptr;
    if (software) {
      ptr = reserve(a.byteLength);
      new Float32Array(memory.buffer, ptr, a.length).set(a);
    } else {
      ptr = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, ptr);
      gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW);
    }
    group.push([ptr, a.length / 8, tex]);
  }
  chunks.push({ x, z, r, limit, room, group });
  batch.clear();
  place();
}
const pool = { water: true };
function submit(ptr, num, tex, live = null) {
  if (num === 0) return;
  triangles += num / 3;
  const isWater = tex === pool;
  if (isWater) tex = null;
  if (software) {
    if (tex) send(tex);
    if (live) {
      if (live.byteLength > 5242880) throw Error('Mesh exceeds streaming buffer');
      new Float32Array(memory.buffer, framePtr, live.length).set(live);
      ptr = framePtr;
    }
    wasm.draw(ptr, num, tex ? tex.ptr : 0, tex ? tex.cv.width : 0, tex ? tex.cv.height : 0);
  } else {
    send(tex || solid);
    gl.uniform1f(uni.water, isWater ? 1 : 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, live ? tempBuffer : ptr);
    if (live) gl.bufferData(gl.ARRAY_BUFFER, live, gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24);
    gl.drawArrays(gl.TRIANGLES, 0, num);
  }
}
function renderWorld() {
  triangles = 0;
  const indoors = inShop(cam.x, cam.z) >= 0;
  for (let c of chunks)
    if (!(indoors && c.tree) && visible(c.x, c.z, c.r, c.limit)) for (let item of c.group) submit(...item);
  for (let [tex, a] of batch) submit(null, a.length / 8, tex, a.data.subarray(0, a.length));
  batch.clear();
  place();
  if (software)
    context.putImageData(
      new ImageData(new Uint8ClampedArray(memory.buffer, screenPtr, sw * sh * 4), sw, sh),
      0,
      0,
    );
}
// Shapes. Vertices are transformed once at construction and colors include dusk lighting.
function box(x, y, z, w, h, d, col, top = 1.12) {
  let u = w / 2,
    v = h / 2,
    l = d / 2;
  let a = world(x - u, y + v, z + l),
    b = world(x + u, y + v, z + l),
    c = world(x + u, y - v, z + l),
    e = world(x - u, y - v, z + l),
    f = world(x - u, y + v, z - l),
    g = world(x + u, y + v, z - l),
    i = world(x + u, y - v, z - l),
    j = world(x - u, y - v, z - l);
  quad(a, b, c, e, col);
  quad(g, f, j, i, tint(col, 0.92));
  quad(f, a, e, j, tint(col, 0.86));
  quad(b, g, i, c, tint(col, 0.73));
  quad(f, g, b, a, tint(col, top));
  quad(c, i, j, e, tint(col, 0.59));
}
function panel(x, y, z, w, h, mat, q = 'ffffff', r = 0) {
  let u = (cos(r) * w) / 2,
    v = (sin(r) * w) / 2;
  quad(
    world(x - u, y + h / 2, z + v),
    world(x + u, y + h / 2, z - v),
    world(x + u, y - h / 2, z - v),
    world(x - u, y - h / 2, z + v),
    q,
    mat,
  );
}
function floorAt(x, y, z, w, d, col, mat = null, u = 1, v = 1) {
  quad(
    world(x - w / 2, y, z - d / 2),
    world(x + w / 2, y, z - d / 2),
    world(x + w / 2, y, z + d / 2),
    world(x - w / 2, y, z + d / 2),
    col,
    mat,
    u,
    v,
  );
}
function tube(a, b, r, col, n = 7, r2 = r, cap = true) {
  let dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2],
    len = hypot(dx, dy, dz) || 1;
  dx /= len;
  dy /= len;
  dz /= len;
  let m = hypot(dx, dz),
    ux = m > 0.00001 ? -dz / m : 1,
    uz = m > 0.00001 ? dx / m : 0;
  let vx = dy * uz,
    vy = dz * ux - dx * uz,
    vz = -dy * ux,
    A,
    B;
  for (let i = 0; i <= n; i++) {
    let t = (TAU * i) / n,
      k = cos(t),
      j = sin(t),
      x = ux * k + vx * j,
      y = vy * j,
      z = uz * k + vz * j;
    let p = world(a[0] + x * r, a[1] + y * r, a[2] + z * r),
      q = world(b[0] + x * r2, b[1] + y * r2, b[2] + z * r2);
    if (i) {
      quad(A, p, q, B, tint(col, 0.885 - 0.155 * x + 0.07 * z + 0.13 * y));
      if (cap) {
        tri(world(...a), p, A, tint(col, 0.74));
        tri(world(...b), B, q, tint(col, 1.1));
      }
    }
    A = p;
    B = q;
  }
}
function cyl(x, y, z, r, h, c, n = 12, r2 = r, cap = true) {
  tube([x, y - h / 2, z], [x, y + h / 2, z], r, c, n, r2, cap);
}
function ball(x, y, z, rx, ry, rz, col, n = 7, rows = 4) {
  let last;
  for (let j = 0; j <= rows; j++) {
    let a = (PI * j) / rows,
      b = sin(a),
      v = cos(a),
      arr = [];
    for (let i = 0; i <= n; i++) {
      let t = (TAU * i) / n,
        u = b * cos(t),
        w = b * sin(t),
        p = world(x + rx * u, y + ry * v, z + rz * w);
      arr.push(p);
      if (i && j) {
        let q = tint(col, 0.87 - 0.115 * u + 0.07 * w + 0.16 * (v + 0.31));
        if (j === 1) tri(last[i], p, arr[i - 1], q);
        else if (j === rows) tri(last[i - 1], last[i], p, q);
        else quad(last[i - 1], last[i], p, arr[i - 1], q);
      }
    }
    last = arr;
  }
}
