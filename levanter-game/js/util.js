'use strict';
// Shared maths, noise, textures and the geometry builder.
const V3 = THREE.Vector3, PI = Math.PI, TAU = PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const dist2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const pick = (arr, r = Math.random) => arr[Math.floor(r() * arr.length)];
const rand = (a, b) => a + Math.random() * (b - a);
function rng(seed) {
  return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const hash2 = (x, z) => { let h = Math.imul(x, 374761393) + Math.imul(z, 668265263) | 0;
  h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function noise2(x, z, wrap) {
  const xi = Math.floor(x), zi = Math.floor(z), f = x - xi, g = z - zi;
  const w = wrap ? n => ((n % wrap) + wrap) % wrap : n => n;
  const u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return lerp(lerp(hash2(w(xi), w(zi)), hash2(w(xi + 1), w(zi)), u),
    lerp(hash2(w(xi), w(zi + 1)), hash2(w(xi + 1), w(zi + 1)), u), v);
}
const fbm = (x, z, o = 4) => { let s = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { s += a * noise2(x, z); n += a; a *= .5; x = x * 2.03 + 17; z = z * 2.03 + 31; } return s / n; };

function canvasTex(w, h, draw, repeat = true, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4; return t;
}
function speckle(g, w, h, n, alpha, seed = 1) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,255,255'},${r() * alpha})`; const s = 1 + r() * 2.5; g.fillRect(r() * w, r() * h, s, s); }
}

// ---- Shared uniforms -------------------------------------------------------
const U = { glow: { value: .1 }, time: { value: 0 }, top: { value: new THREE.Color() }, hor: { value: new THREE.Color() },
  sunDir: { value: new V3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, night: { value: 0 } };

// Vertex-coloured material; attribute ge = (gloss, emission) lets one draw call mix paint, glass, rubber and lamps.
function vMaterial(opts = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...opts });
  m.onBeforeCompile = s => {
    s.uniforms.uGlow = U.glow;
    s.vertexShader = 'attribute vec2 ge; varying vec2 vGE;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vGE = ge;');
    s.fragmentShader = 'varying vec2 vGE; uniform float uGlow;\n' + s.fragmentShader
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(0.93, 0.13, vGE.x);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vGE.x * 0.3;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vGE.y * uGlow;');
  };
  return m;
}
const MAT = { v: vMaterial(), vDouble: vMaterial({ side: THREE.DoubleSide }) };

// ---- Geometry builder ------------------------------------------------------
const _c = new THREE.Color(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new V3(), _s = new V3();
function mat4(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  return new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new V3(sx, sy, sz));
}
class GB {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.g = []; }
  add(geo, m, color = '#fff', gloss = 0, emis = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (m) g.applyMatrix4(m);
    const P = g.attributes.position.array, N = g.attributes.normal.array, T = g.attributes.uv?.array; _c.set(color);
    for (let i = 0, k = 0; i < P.length; i += 3, k += 2) {
      this.p.push(P[i], P[i + 1], P[i + 2]); this.n.push(N[i], N[i + 1], N[i + 2]);
      this.c.push(_c.r, _c.g, _c.b); this.g.push(gloss, emis); this.u.push(T ? T[k] : 0, T ? T[k + 1] : 0);
    }
    return this;
  }
  box(w, h, d, x, y, z, color, gloss, emis, rx, ry, rz) { return this.add(new THREE.BoxGeometry(w, h, d), mat4(x, y, z, rx, ry, rz), color, gloss, emis); }
  cyl(r1, r2, h, x, y, z, color, gloss, emis, rx, ry, rz, seg = 12) { return this.add(new THREE.CylinderGeometry(r1, r2, h, seg), mat4(x, y, z, rx, ry, rz), color, gloss, emis); }
  ball(r, x, y, z, color, gloss, emis, sx = 1, sy = 1, sz = 1, seg = 10) { return this.add(new THREE.SphereGeometry(r, seg, Math.max(5, seg * .7 | 0)), mat4(x, y, z, 0, 0, 0, sx, sy, sz), color, gloss, emis); }
  // Quad from four corners (counter-clockwise seen from the front), uv spans [u0,v0]-[u1,v1].
  quad(a, b, c, d, color = '#fff', uv = [0, 0, 1, 1], gloss = 0, emis = 0) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    _c.set(color); const V = [a, b, c, a, c, d], [u0, v0, u1, v1] = uv, T = [u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1];
    V.forEach((q, i) => { this.p.push(q[0], q[1], q[2]); this.n.push(nx, ny, nz); this.c.push(_c.r, _c.g, _c.b); this.g.push(gloss, emis); this.u.push(T[i * 2], T[i * 2 + 1]); });
    return this;
  }
  geo() {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3));
    g.setAttribute('uv', f(this.u, 2)); g.setAttribute('ge', f(this.g, 2)); return g;
  }
  mesh(mat = MAT.v, cast = true) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = cast; m.receiveShadow = true; return m; }
}
