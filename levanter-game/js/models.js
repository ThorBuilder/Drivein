'use strict';
// People, apes, vehicles. +Z is forward; each model is one merged geometry.

// ---- People ----------------------------------------------------------------
const B = { hips: 0, spine: 1, head: 2, uaL: 3, laL: 4, uaR: 5, laR: 6, ulL: 7, llL: 8, ulR: 9, llR: 10 };
const BONES = [[-1, 0, .95, 0], [0, 0, 1.12, 0], [1, 0, 1.5, 0], [1, .19, 1.42, 0], [3, .235, 1.15, 0], [1, -.19, 1.42, 0], [5, -.235, 1.15, 0],
  [0, .095, .92, 0], [7, .1, .5, 0], [0, -.095, .92, 0], [9, -.1, .5, 0]];
class SkinBuilder {
  constructor() { this.p = []; this.c = []; this.g = []; this.si = []; this.sw = []; this.ix = []; }
  // rings: [x, y, z, rx, rz, boneA, boneB, weightB]
  tube(rings, color, seg = 10, gloss = 0, cap = true) {
    const base = this.p.length / 3; _c.set(color);
    const put = (x, y, z, r) => { this.p.push(x, y, z); this.c.push(_c.r, _c.g, _c.b); this.g.push(gloss, 0);
      this.si.push(r[5], r[6] ?? r[5], 0, 0); this.sw.push(1 - (r[7] || 0), r[7] || 0, 0, 0); };
    for (const r of rings) for (let i = 0; i < seg; i++) { const a = i / seg * TAU; put(r[0] + Math.cos(a) * r[3], r[1], r[2] + Math.sin(a) * r[4], r); }
    const up = rings[rings.length - 1][1] > rings[0][1];
    const tri = (a, b, c) => up ? this.ix.push(a, c, b) : this.ix.push(a, b, c);
    for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < seg; i++) {
      const a = base + k * seg + i, b = base + k * seg + (i + 1) % seg; tri(a, b, b + seg); tri(a, b + seg, a + seg); }
    if (cap) for (const k of [0, rings.length - 1]) { const r = rings[k], m = this.p.length / 3; put(r[0], r[1], r[2], r);
      for (let i = 0; i < seg; i++) { const a = base + k * seg + i, b = base + k * seg + (i + 1) % seg; k ? tri(a, b, m) : tri(b, a, m); } }
    return this;
  }
  prim(geo, m, color, bone, gloss = 0) {
    const g = geo.clone().applyMatrix4(m), P = g.attributes.position.array, base = this.p.length / 3; _c.set(color);
    for (let i = 0; i < P.length; i += 3) { this.p.push(P[i], P[i + 1], P[i + 2]); this.c.push(_c.r, _c.g, _c.b); this.g.push(gloss, 0); this.si.push(bone, 0, 0, 0); this.sw.push(1, 0, 0, 0); }
    for (const i of g.index.array) this.ix.push(base + i); return this;
  }
  geo() {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('ge', f(this.g, 2));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', f(this.sw, 4));
    g.setIndex(this.ix); g.computeVertexNormals(); return g;
  }
}
function humanGeo(o) {
  const s = new SkinBuilder(), { skin = '#c98d66', top = '#fff', legs = '#334', shoe = '#eee', hair = '#241812', stripe, fem, sleeve = 1, shorts, hat, tie, vest } = o;
  const w = fem ? .9 : 1, box = new THREE.BoxGeometry(1, 1, 1), sph = new THREE.SphereGeometry(1, 12, 9);
  // Torso
  s.tube([[0, .84, 0, .1, .09, 0], [0, .9, 0, .165, .115, 0], [0, .98, 0, .165 * (fem ? 1.05 : 1), .115, 0], [0, 1.04, 0, .15 * w, .105, 0, 1, .5]], legs, 14);
  s.tube([[0, .97, 0, .172, .122, 0], [0, 1.05, 0, .158 * w, .115, 0, 1, .5], [0, 1.14, .004, .155 * w, .115, 1], [0, 1.27, .01, .185 * w, fem ? .145 : .13, 1], [0, 1.37, .004, .195 * w, .125, 1],
    [0, 1.44, 0, .17 * w, .095, 1], [0, 1.485, 0, .075, .07, 1]], top, 14);
  if (stripe) for (const x of [1, -1]) s.prim(box, mat4(x * .085, 1.3, .125, -.05, 0, x * .3, .035, .3, .03), stripe, 1);
  if (tie) s.prim(box, mat4(0, 1.27, .135, -.06, 0, 0, .05, .3, .015), tie, 1);
  if (vest) s.tube([[0, 1.02, 0, .172, .135, 1], [0, 1.27, .01, .2, .15, 1], [0, 1.4, 0, .19, .135, 1]], vest, 14, 0, false);
  // Head and neck
  s.tube([[0, 1.45, 0, .06, .06, 1], [0, 1.52, .005, .055, .058, 2], [0, 1.56, .015, .058, .07, 2]], skin, 10);
  s.tube([[0, 1.545, .035, .035, .04, 2], [0, 1.565, .025, .058, .075, 2], [0, 1.6, .012, .072, .092, 2], [0, 1.65, .004, .078, .1, 2], [0, 1.7, 0, .08, .102, 2], [0, 1.75, -.004, .072, .092, 2], [0, 1.785, -.006, .045, .06, 2]], skin, 14);
  s.prim(sph, mat4(0, 1.645, .108, -.3, 0, 0, .012, .024, .018), skin, 2);
  s.prim(box, mat4(0, 1.597, .098, 0, 0, 0, .04, .008, .012), '#8a4a40', 2);
  for (const x of [1, -1]) {
    s.prim(sph, mat4(x * .03, 1.672, .091, 0, 0, 0, .012, .008, .008), '#f4efe8', 2, .4); s.prim(sph, mat4(x * .03, 1.672, .098, 0, 0, 0, .006, .006, .004), '#1a120c', 2, .6);
    s.prim(box, mat4(x * .031, 1.691, .096, 0, 0, x * -.1, .03, .006, .01), hair, 2); s.prim(sph, mat4(x * .08, 1.655, 0, 0, 0, 0, .012, .024, .018), skin, 2);
  }
  if (hat) { s.tube([[0, 1.715, 0, .088, .112, 2], [0, 1.77, -.005, .09, .112, 2], [0, 1.81, -.005, .07, .09, 2]], hat, 14); s.prim(sph, mat4(0, 1.725, .1, .15, 0, 0, .075, .008, .07), hat, 2, .5);
    if (tie) s.tube([[0, 1.728, 0, .0905, .1145, 2], [0, 1.748, 0, .0915, .1145, 2]], '#f3f3f3', 14); }
  else {
    s.tube([[0, 1.71, -.012, .087, .108, 2], [0, 1.755, -.008, .088, .108, 2], [0, 1.795, -.008, .068, .088, 2], [0, 1.815, -.01, .03, .04, 2]], hair, 14);
    s.prim(sph, mat4(0, fem ? 1.62 : 1.68, -.045, 0, 0, 0, .084, fem ? .15 : .09, .07), hair, 2);
    if (o.mo) s.prim(box, mat4(0, 1.612, .104, 0, 0, 0, .055, .012, .012), hair, 2);
  }
  // Limbs
  for (const [x, U1, L1, H1, K1] of [[1, 3, 4, 7, 8], [-1, 5, 6, 9, 10]]) {
    const cu = sleeve > 0 ? top : skin, cl = sleeve > .8 ? top : skin;
    s.tube([[x * .175, 1.445, 0, .045, .055, 1, U1, .6], [x * .205, 1.4, 0, .058, .062, U1], [x * .22, 1.29, 0, .052, .056, U1], [x * .235, 1.17, 0, .043, .046, U1, L1, .4]], cu, 9);
    s.tube([[x * .235, 1.18, 0, .042, .045, U1, L1, .4], [x * .238, 1.1, .002, .042, .045, L1], [x * .242, .93, .01, .032, .034, L1]], cl, 9);
    s.tube([[x * .242, .935, .01, .024, .027, L1], [x * .244, .87, .015, .022, .042, L1], [x * .24, .8, .025, .014, .03, L1]], skin, 8);
    const lc = shorts ? skin : legs;
    s.tube([[x * .085, .95, 0, .082, .095, 0, H1, .6], [x * .092, .85, 0, .088, .1, H1], [x * .097, .7, 0, .075, .083, H1], [x * .1, .53, .004, .06, .066, H1, K1, .4]], legs, 10);
    s.tube([[x * .1, .54, .004, .058, .065, H1, K1, .4], [x * .1, .46, 0, .055, .062, K1], [x * .1, .34, -.008, .055, .063, K1], [x * .1, .1, 0, shorts ? .034 : .05, shorts ? .038 : .056, K1]], lc, 10);
    s.prim(sph, mat4(x * .1, .05, .045, 0, 0, 0, .047, .052, .125), shoe, K1); s.prim(box, mat4(x * .1, .012, .045, 0, 0, 0, .085, .024, .24), '#d8d4cc', K1);
    if (stripe) { s.prim(box, mat4(x * .262, 1.3, 0, 0, 0, x * .1, .02, .2, .035), stripe, U1); s.prim(box, mat4(x * .178, .72, 0, 0, 0, x * -.03, .014, .32, .035), stripe, H1); s.prim(box, mat4(x * .154, .3, 0, 0, 0, 0, .01, .34, .03), stripe, K1); }
  }
  if (o.skirt) s.tube([[0, 1.02, 0, .165, .12, 0], [0, .85, 0, .2, .16, 0], [0, .6, 0, .24, .2, 0]], o.skirt, 14, 0, false);
  if (o.bag) s.prim(box, mat4(-.25, .95, -.05, 0, 0, 0, .1, .22, .28), o.bag, 1);
  return s.geo();
}
const SKINS = ['#d9a27c', '#c98d66', '#b87a52', '#e2b08c', '#8a5a3c'];
const LOOKS = {
  danny: { top: '#2b6f8f', stripe: '#e9e2cf', legs: '#27313f', hair: '#2a1a10', shoe: '#f2f2f2' },
  carmela: { fem: 1, top: '#8c1f3b', legs: '#c98d66', skirt: '#1d1a22', shoe: '#1d1a22', hair: '#2b1a16', sleeve: .5 },
  kiko: { top: '#e8b33a', legs: '#4d6f8c', hair: '#0e0a08', sleeve: .5, mo: 1, skin: '#b87a52' },
  cop: { top: '#dfe6ee', legs: '#161c2b', hat: '#121827', tie: '#121827', shoe: '#0c0c0f', vest: '#1a2338', skin: '#d9a27c' },
  goonA: { top: '#1c1c20', legs: '#3b3b44', hair: '#15100c', shoe: '#111', skin: '#c98d66' },
  goonB: { top: '#5a1f1f', stripe: '#d8d0b8', legs: '#1f1f26', hair: '#38261a', shoe: '#ddd', skin: '#d9a27c' },
};
{ const r = rng(7), tops = ['#d8d3c6', '#c8443a', '#3b7d6a', '#e8c14f', '#4b6fa8', '#c86f9c', '#f1efe8', '#6b4f8c', '#d9763a', '#31a0a8'], legs = ['#3e5672', '#5c5a52', '#2c2c34', '#b8a888', '#6f86a0'], hair = ['#1c120c', '#3a2516', '#6b4a28', '#8d8880', '#120c0a', '#a8793c'];
  for (let i = 0; i < 14; i++) { const fem = i % 2; LOOKS['p' + i] = { fem, skin: pick(SKINS, r), top: pick(tops, r), legs: pick(legs, r), hair: pick(hair, r), shoe: pick(['#eee', '#222', '#7a4a2a'], r), sleeve: r() < .5 ? .5 : 1, shorts: !fem && r() < .35 };
    if (r() < .3) { LOOKS['p' + i].stripe = pick(['#ff4fa0', '#38e0c8', '#ffe94f'], r); LOOKS['p' + i].legs = LOOKS['p' + i].top; LOOKS['p' + i].sleeve = 1; LOOKS['p' + i].shorts = false; }
    else if (fem && r() < .5) { LOOKS['p' + i].skirt = pick(tops, r); LOOKS['p' + i].legs = LOOKS['p' + i].skin; }
    if (r() < .3) LOOKS['p' + i].bag = pick(['#f2f2f2', '#d64545', '#3a6fb0'], r); } }
const lookGeo = {};
class Human {
  constructor(look) {
    const geo = lookGeo[look] ||= humanGeo(LOOKS[look]);
    this.bones = BONES.map(() => new THREE.Bone());
    BONES.forEach(([par, x, y, z], i) => { const b = this.bones[i]; if (par >= 0) { const q = BONES[par]; b.position.set(x - q[1], y - q[2], z - q[3]); this.bones[par].add(b); } else b.position.set(x, y, z); });
    this.mesh = new THREE.SkinnedMesh(geo, MAT.v); this.mesh.add(this.bones[0]); this.mesh.bind(new THREE.Skeleton(this.bones));
    this.mesh.castShadow = true; this.mesh.frustumCulled = false; this.root = new THREE.Group(); this.root.add(this.mesh); this.phase = Math.random() * 6; this.pose = {}; this.fall = 0; this.punch = 0;
  }
  weapon(kind) {
    if (this.wk === kind) return; this.wk = kind; if (this.gun) { this.bones[6].remove(this.gun); this.gun = null; }
    if (kind === 'pistol' || kind === 'smg') { this.gun = (weaponMesh[kind] ||= gunMesh(kind)).clone(); this.gun.position.set(-.005, -.34, .05); this.gun.rotation.x = PI / 2; this.bones[6].add(this.gun); }
  }
  // mode: walk | sit | ride | swim | aim ; speed in m/s
  animate(dt, speed, mode = 'walk', aimPitch = 0) {
    const b = this.bones, t = performance.now() / 1000, run = smooth(2.6, 5, speed), mv = smooth(.05, 1.2, speed);
    this.phase += dt * (speed < .05 ? 0 : 3.2 + speed * 1.55);
    const s = Math.sin(this.phase), c = Math.cos(this.phase), T = {};
    const set = (i, x = 0, y = 0, z = 0) => T[i] = [x, y, z];
    let hy = .95, k = 14;
    set(0); set(1, .02 + run * .2, 0, 0); set(2, -.02 - run * .12, 0, 0);
    if (mode === 'sit' || mode === 'ride') {
      hy = mode === 'ride' ? .78 : .55; for (const i of [7, 9]) set(i, -1.35, 0, i === 7 ? .16 : -.16); for (const i of [8, 10]) set(i, mode === 'ride' ? 1.35 : 1.2);
      set(1, .12); set(3, -.95, 0, .12); set(5, -.95, 0, -.12); set(4, -.35); set(6, -.35);
    } else if (mode === 'swim') {
      set(0, 1.25); set(2, -.9); set(3, -2 + s * 1.1, 0, .4); set(5, -2 - s * 1.1, 0, -.4); set(4, -.3); set(6, -.3); set(7, s * .45); set(9, -s * .45); set(8, .3); set(10, .3); hy = .3;
    } else {
      const amp = mv * lerp(.5, .95, run);
      set(7, -s * amp - run * .15); set(9, s * amp - run * .15);
      set(8, mv * (Math.max(0, c) * lerp(.75, 1.6, run) + .08 + run * .2)); set(10, mv * (Math.max(0, -c) * lerp(.75, 1.6, run) + .08 + run * .2));
      set(3, s * amp * .8, 0, .07); set(5, -s * amp * .8, 0, -.07); set(4, -.15 - run * 1.25); set(6, -.15 - run * 1.25);
      T[1][1] = s * .12 * mv; T[0][1] = -s * .08 * mv; T[1][0] += Math.sin(t * 1.7 + this.phase) * .012;
      hy = .95 + Math.abs(c) * .035 * mv - .03 * mv; k = 22;
    }
    if (mode === 'aim' || this.aiming) { T[1][1] = .25; set(5, -1.5 - aimPitch, -.25, 0); set(6, -.05); set(3, -1.35 - aimPitch, -.75, 0); set(4, -.45); T[2][0] = -aimPitch * .5; T[2][1] = -.25; }
    if (this.punch > 0) { this.punch -= dt; const q = Math.sin(clamp(this.punch / .3, 0, 1) * PI), r = this.punchR; set(r ? 5 : 3, -1.5 * q, (r ? .3 : -.3) * q, 0); set(r ? 6 : 4, -1.6 + 1.5 * q); set(r ? 3 : 5, -.7); set(r ? 4 : 6, -1.9); T[1][1] = (r ? .5 : -.5) * q; k = 40; }
    if (this.talk) { set(3, -.5 + Math.sin(t * 3.1) * .25, 0, .15); set(4, -.9 + Math.sin(t * 4.3) * .3); T[2][1] = Math.sin(t * 1.3) * .15; T[2][0] = Math.sin(t * 5) * .05; }
    if (this.scared) { set(3, -2.6, 0, .35); set(5, -2.6, 0, -.35); set(4, -.8); set(6, -.8); }
    for (const i in T) { const r = b[i].rotation, q = T[i], f = 1 - Math.exp(-k * dt); r.x = lerp(r.x, q[0], f); r.y = lerp(r.y, q[1], f); r.z = lerp(r.z, q[2], f); }
    b[0].position.y = lerp(b[0].position.y, hy, 1 - Math.exp(-14 * dt));
    this.fall = damp(this.fall, this.down ? 1 : 0, 7, dt);
    this.mesh.rotation.x = -this.fall * PI / 2; this.mesh.position.y = this.fall * .12;
  }
}
const weaponMesh = {};
function gunMesh(kind) {
  const g = new GB(), c = '#23252b';
  if (kind === 'pistol') g.box(.03, .035, .2, 0, .03, .06, c, .6).box(.028, .1, .045, 0, -.03, -.01, '#1a1512', .2, 0, .2);
  else g.box(.04, .055, .3, 0, .03, .06, c, .5).box(.03, .11, .04, 0, -.03, -.02, c, .3, 0, .15).box(.028, .19, .03, 0, -.08, .09, c, .4).cyl(.012, .012, .14, 0, .035, .27, c, .6, 0, PI / 2).box(.02, .03, .18, 0, .03, -.16, c, .3);
  return g.mesh();
}
function apeGeo() {
  const g = new GB(), f = '#8f7350', d = '#6d563a', s = '#c79a86';
  g.ball(.2, 0, .36, -.08, f, 0, 0, .95, 1, 1.35).ball(.17, 0, .45, .16, f, 0, 0, 1, 1.1, 1).ball(.115, 0, .66, .27, f).ball(.075, 0, .635, .345, s, .1, 0, 1, 1, .9);
  for (const x of [1, -1]) { g.ball(.014, x * .035, .67, .405, '#140c06', .7).ball(.03, x * .11, .68, .26, s); g.cyl(.045, .035, .42, x * .1, .2, .24, d).cyl(.06, .035, .36, x * .13, .18, -.2, d, 0, 0, -.2); g.ball(.05, x * .1, .02, .27, s, 0, 0, .8, .5, 1.3).ball(.05, x * .13, .02, -.2, s, 0, 0, .8, .5, 1.5); }
  return g.geo();
}

// ---- Vehicles --------------------------------------------------------------
const VT = {
  hatch: { name: 'Costa 1.1', L: 3.7, W: 1.62, H: 1.38, max: 31, acc: 9, grip: 7, mass: 1, hp: 100, wr: .29, wb: 2.35, belt: .82, hood: .78, cab: [-1.45, .55, -1.05, .02], cols: ['#b3272d', '#d9d6cc', '#2f5d8c', '#e5b93c', '#3f7f63', '#8a8f96'] },
  saloon: { name: 'Bristow 2.0', L: 4.4, W: 1.7, H: 1.4, max: 33, acc: 8.5, grip: 7, mass: 1.2, hp: 115, wr: .31, wb: 2.6, belt: .86, hood: .8, cab: [-1.2, .75, -.75, .15], cols: ['#1f3044', '#7a1f27', '#c9c6bb', '#4b5a4c', '#9aa0a8'] },
  sport: { name: 'Veloce Turbo', L: 4.05, W: 1.76, H: 1.2, max: 44, acc: 15, grip: 8.5, mass: 1.05, hp: 95, wr: .32, wb: 2.45, belt: .76, hood: .66, cab: [-1.25, .55, -.55, -.12], cols: ['#d01818', '#f2c200', '#101014'], pop: 1 },
  van: { name: 'Mercado Van', L: 4.5, W: 1.78, H: 2.0, max: 26, acc: 7, grip: 6, mass: 1.7, hp: 150, wr: .33, wb: 2.75, belt: 1.05, hood: .95, cab: [-2.2, 1.35, -2.18, .85], cols: ['#e8e4d8', '#335c81', '#a33b2e'], van: 1 },
  taxi: { name: 'Rock Taxi', L: 4.6, W: 1.75, H: 1.48, max: 31, acc: 8, grip: 7, mass: 1.3, hp: 120, wr: .32, wb: 2.75, belt: .9, hood: .84, cab: [-1.45, .8, -1.1, .25], cols: ['#f1f1ec'], taxi: 1 },
  police: { name: 'Police 4x4', L: 4.4, W: 1.8, H: 1.95, max: 38, acc: 13, grip: 8.5, mass: 1.7, hp: 170, wr: .38, wb: 2.6, belt: 1.12, hood: 1.08, cab: [-2.05, .7, -2.0, .5], cols: ['#f4f4f2'], police: 1 },
  moped: { name: 'Vespino 50', L: 1.75, W: .6, H: 1.1, max: 25, acc: 8.5, grip: 9, mass: .35, hp: 60, wr: .23, wb: 1.2, bike: 1, cols: ['#d84a3a', '#2fa39a', '#e7e2d2', '#2b3f73'] },
  launch: { name: 'Phantom launch', L: 9, W: 2.5, H: 1.6, max: 40, acc: 13, grip: 1.7, mass: 2, hp: 180, boat: 1, cols: ['#25282e'] },
  customs: { name: 'Customs cutter', L: 10, W: 2.9, H: 2.6, max: 34, acc: 11, grip: 1.8, mass: 3, hp: 260, boat: 1, police: 1, cols: ['#eef0ee'] },
};
const vehGeo = {};
function vehicleGeo(type, color) { return vehGeo[type + color] ||= (VT[type].boat ? boatGeo : VT[type].bike ? mopedGeo : carGeo)(VT[type], color); }
function carGeo(t, col) {
  const g = new GB(), { L, W, H, wr, wb, belt, hood, cab } = t, h = L / 2, y0 = .26, ar = wr + .07, dark = '#1b1c1f';
  // Lower body: side outline with wheel arches, extruded across the width with a soft bevel.
  const s = new THREE.Shape(), arch = z => s.absarc(z, wr + .02, ar, PI + .05, -.05, true), rear = belt - .02;
  s.moveTo(-h + .06, y0); arch(-wb / 2); arch(wb / 2); s.lineTo(h - .05, y0); s.lineTo(h, .45); s.lineTo(h - .03, hood - .1); s.lineTo(h - .16, hood);
  s.lineTo(cab[1] + .02, belt); s.lineTo(cab[0] + .05, rear); s.lineTo(-h + .08, rear - (t.van ? 0 : .02)); s.lineTo(-h, rear - .15); s.lineTo(-h, .45); s.closePath();
  const b = .055, ex = new THREE.ExtrudeGeometry(s, { depth: W - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: .035, bevelSegments: 2, curveSegments: 7 });
  g.add(ex, new THREE.Matrix4().makeRotationY(-PI / 2).premultiply(new THREE.Matrix4().makeTranslation(W / 2 - b, 0, 0)), col, .85);
  g.box(W - .3, .3, L - .6, 0, .38, 0, dark);
  // Cabin: tapered glasshouse, painted roof and pillars.
  const wb2 = W / 2 - .06, wt = W / 2 - (t.van || t.police ? .1 : .2), y1 = belt - .03, y2 = H - .05, [zb, zf, rb, rf] = cab;
  const c = { a: [wb2, y1, zf], b: [-wb2, y1, zf], c: [-wb2, y1, zb], d: [wb2, y1, zb], e: [wt, y2, rf], f: [-wt, y2, rf], g: [-wt, y2, rb], h: [wt, y2, rb] }, gl = '#10161b', side = t.van ? col : gl, sg = t.van ? .8 : 1;
  g.quad(c.b, c.a, c.e, c.f, gl, undefined, 1).quad(c.d, c.c, c.g, c.h, side, undefined, sg).quad(c.a, c.d, c.h, c.e, side, undefined, sg).quad(c.c, c.b, c.f, c.g, side, undefined, sg);
  if (t.van) for (const x of [1, -1]) { const p = (z, y) => { const k = (y - y1) / (y2 - y1); return [x * (lerp(wb2, wt, k) + .012), y, z]; }; const q = [p(zf - .12, y1 + .08), p(.3, y1 + .08), p(.3, y2 - .15), p(rf - .1, y2 - .15)]; x > 0 ? g.quad(...q, gl, undefined, 1) : g.quad(q[1], q[0], q[3], q[2], gl, undefined, 1); }
  g.box(wt * 2 + .06, .07, rf - rb + .08, 0, y2 + .02, (rf + rb) / 2, col, .85);
  const bar = (p, q, w = .07) => { const d = new V3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), l = d.length(); g.add(new THREE.BoxGeometry(w, l, w), new THREE.Matrix4().compose(new V3((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2), new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize()), new V3(1, 1, 1)), col, .8); };
  bar(c.a, c.e); bar(c.b, c.f); bar(c.c, c.g, .1); bar(c.d, c.h, .1);
  const mid = (zb + zf) / 2 - .05; if (!t.van) for (const x of [1, -1]) bar([x * (wb2 + .005), y1, mid], [x * (wt + .005), y2, mid], .06);
  // Bumpers, lamps, grille, plates, trim
  g.box(W + .02, .17, .16, 0, .42, h, t.pop ? col : dark, .3).box(W + .02, .17, .16, 0, .42, -h, t.pop ? col : dark, .3).box(W + .03, .05, wb - ar * 2, 0, .52, 0, dark, .2);
  g.box(W * .5, .13, .04, 0, hood - .17, h + .005, dark, .4);
  for (const x of [1, -1]) {
    g.box(.3, .14, .05, x * (W / 2 - .23), hood - .17, h + .01, '#fff3d2', .9, 1.6).box(.09, .13, .05, x * (W / 2 - .05), hood - .17, h - .01, '#ff9a2a', .6, .3);
    g.box(.2, .22, .05, x * (W / 2 - .14), rear - .24, -h - .01, '#c4141a', .8, .9).box(.06, .1, .14, x * (W / 2 + .07), belt + .06, zf - .12, dark, .4);
    g.box(.012, .02, .14, x * (W / 2 + .003), belt - .1, mid - .2, '#111', .3).box(.008, belt - .4, .012, x * (W / 2 + .002), (belt + .32) / 2, mid, '#111');
  }
  g.box(.44, .1, .02, 0, .42, h + .09, '#f4f4f4').box(.44, .1, .02, 0, .42, -h - .09, '#f3cf2a');
  if (t.taxi) g.box(.5, .13, .18, 0, H + .08, -.1, '#ffd23c', .3, 1.2).box(W + .035, .09, L - 1.2, 0, .68, 0, '#2e6fb5', .5);
  if (t.police) g.box(W + .07, .16, L - .55, 0, .84, 0, '#1d4fa3', .6).box(W + .075, .07, L - .56, 0, .72, 0, '#f0d030', .5, .15).box(1.1, .1, .22, 0, H + .05, -.1, '#2360ff', .8, .4).cyl(.36, .36, .16, 0, 1.0, -h - .1, dark, .1, 0, PI / 2);
  if (t.pop) g.box(W - .2, .04, .28, 0, belt + .16, -h + .15, col, .8).box(.05, .16, .1, .55, belt + .07, -h + .15, col).box(.05, .16, .1, -.55, belt + .07, -h + .15, col);
  return g.geo();
}
function mopedGeo(t, col) {
  const g = new GB(), k = '#1b1b1d';
  g.box(.3, .34, .6, 0, .56, -.38, col, .8).ball(.2, 0, .58, -.62, col, .8, 0, .85, .8, 1.2).box(.27, .09, .62, 0, .79, -.36, k, .2).box(.3, .05, .5, 0, .3, .1, k);
  g.box(.34, .5, .05, 0, .58, .4, col, .8, 0, -.25).cyl(.025, .025, .75, 0, .62, .5, '#999', .8, 0, -.3).box(.6, .04, .04, 0, .98, .38, k).box(.18, .16, .14, 0, .93, .44, col, .8).ball(.07, 0, .93, .52, '#fff3d2', .9, 1.8);
  g.ball(.17, 0, .33, .63, col, .8, 0, .5, .6, 1.3).box(.12, .07, .04, 0, .62, -.87, '#c4141a', .6, 1).box(.16, .12, .02, 0, .47, -.86, '#f3cf2a').cyl(.04, .05, .45, -.17, .28, -.5, '#888', .8, 0, PI / 2);
  for (const x of [1, -1]) g.cyl(.008, .008, .2, x * .24, 1.08, .37, k).ball(.05, x * .25, 1.19, .37, k, .7, 0, 1, .8, .3);
  return g.geo();
}
function boatGeo(t, col) {
  const g = new GB(), { L, W } = t, h = L / 2, cust = t.police;
  // Hull stations bow to stern
  const st = [[h, 0, .95, .85], [h - 1, W * .28, .8, .2], [h - 2.4, W * .43, .68, -.15], [0, W * .48, .58, -.35], [-h, W * .48, .55, -.35]];
  for (let i = 0; i < st.length - 1; i++) { const [z1, w1, y1, k1] = st[i], [z2, w2, y2, k2] = st[i + 1];
    g.quad([w2, y2, z2], [w2 * .75, k2 * .4, z2], [w1 * .75, k1 * .4, z1], [w1, y1, z1], col, undefined, .7).quad([w2 * .75, k2 * .4, z2], [0, k2, z2], [0, k1, z1], [w1 * .75, k1 * .4, z1], cust ? '#8b1f24' : '#15171a', undefined, .6);
    g.quad([-w1, y1, z1], [-w1 * .75, k1 * .4, z1], [-w2 * .75, k2 * .4, z2], [-w2, y2, z2], col, undefined, .7).quad([-w1 * .75, k1 * .4, z1], [0, k1, z1], [0, k2, z2], [-w2 * .75, k2 * .4, z2], cust ? '#8b1f24' : '#15171a', undefined, .6);
    g.quad([-w1, y1 - .12, z1], [-w2, y2 - .12, z2], [w2, y2 - .12, z2], [w1, y1 - .12, z1], cust ? '#c8ccc8' : '#33363c'); }
  g.box(W * .96, .8, .08, 0, .15, -h, col, .5);
  for (const x of [1, -1]) for (let i = 0; i < 4; i++) { const [z1, w1, y1] = st[i], [z2, w2, y2] = st[i + 1], d = new V3(x * (w2 - w1), y2 - y1, z2 - z1), l = d.length(); g.add(new THREE.CylinderGeometry(cust ? .08 : .24, cust ? .08 : .24, l + .15, 9), new THREE.Matrix4().compose(new V3(x * (w1 + w2) / 2, (y1 + y2) / 2, (z1 + z2) / 2), new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize()), new V3(1, 1, 1)), cust ? '#1d4fa3' : '#3b3f47', .3); }
  if (cust) g.box(1.9, 1.5, 2.6, 0, 1.25, .3, col, .6).box(1.95, .55, 2.0, 0, 1.55, .45, '#0f1519', 1).box(2.1, .08, 2.8, 0, 2.02, .3, col, .6).cyl(.04, .04, 1.2, 0, 2.6, -.4, '#999', .5).box(.9, .12, .2, 0, 2.12, .9, '#2360ff', .8, .6).box(W + .02, .2, 5, 0, .35, -1, '#1d4fa3', .5);
  else g.box(.8, .85, .5, 0, .9, -.4, '#e8e6df', .5).box(.75, .4, .05, 0, 1.45, -.2, '#0f1519', 1, 0, -.4).box(.8, .5, .8, 0, .7, -2.3, '#26282d', .2);
  for (const x of cust ? [.5, -.5] : [.65, 0, -.65]) g.box(.38, .55, .55, x, .95, -h - .2, '#17181b', .8).box(.12, .9, .25, x, .2, -h - .25, '#222', .4).box(.39, .06, .4, x, 1.05, -h - .2, '#c23', .6);
  g.box(.12, .1, .12, W * .4, .75, 1.6, '#30ff60', .5, 1.5).box(.12, .1, .12, -W * .4, .75, 1.6, '#ff3030', .5, 1.5);
  return g.geo();
}
const wheelGeo = (() => { const g = new GB(); g.cyl(1, 1, .62, 0, 0, 0, '#141416', .1, 0, 0, 0, PI / 2, 18).cyl(.62, .62, .66, 0, 0, 0, '#9a9da3', .75, 0, 0, 0, PI / 2, 12).cyl(.2, .2, .7, 0, 0, 0, '#3a3c40', .5, 0, 0, 0, PI / 2, 8);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.box(.68, .16, .16, 0, Math.cos(a) * .42, Math.sin(a) * .42, '#34363a', .4); } return g.geo(); })();
function planeGeo() {
  const g = new GB(), w = '#eceff1', b = '#1c4f8a', s = [[-15, .3, 2.6], [-13, .9, 2.4], [-8, 1.8, 1.9], [-3, 1.95, 1.75], [9, 1.95, 1.75], [12, 1.6, 1.65], [14, .8, 1.4], [15, .15, 1.2]];
  for (let i = 0; i < s.length - 1; i++) { const [z1, r1, y1] = s[i], [z2, r2, y2] = s[i + 1]; for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, c = (k + 1) / 14 * TAU, p = (z, r, y, q) => [Math.cos(q) * r, y + 1.9 + Math.sin(q) * r, z];
    g.quad(p(z1, r1, y1, a), p(z1, r1, y1, c), p(z2, r2, y2, c), p(z2, r2, y2, a), Math.sin((a + c) / 2) < -.25 ? b : w, undefined, .6); } }
  for (const x of [1, -1]) { g.box(13, .3, 3.2, x * 7.5, 2.9, -.5, '#c9ced2', .6, 0, 0, x * .35, x * .08).cyl(.85, .7, 3.4, x * 5, 2.2, 1.6, w, .6, 0, PI / 2).box(5, .2, 1.8, x * 2.8, 4.6, -13.4, '#c9ced2', .6, 0, 0, x * .35);
    for (let i = 0; i < 18; i++) g.box(.06, .42, .3, x * 1.93, 4, 7.5 - i, '#1b242c', .9, .8); g.cyl(.45, .45, .4, x * 2.4, .45, -1.5, '#111', 0, 0, 0, 0, PI / 2); g.box(.2, 1.6, .3, x * 2.4, 1.3, -1.5, '#777'); }
  g.box(.3, 5.5, 2.8, 0, 7.2, -13.6, b, .6, 0, -.45).box(1.9, .5, .6, 0, 4.3, 12.9, '#10181e', 1, 0, .5).cyl(.4, .4, .3, 0, .4, 10.5, '#111', 0, 0, 0, 0, PI / 2).box(.2, 1.6, .3, 0, 1.2, 10.5, '#777');
  return g.geo();
}
