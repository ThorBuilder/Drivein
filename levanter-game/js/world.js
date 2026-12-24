'use strict';
// The Rock: terrain, roads, buildings, landmarks, sea and sky. x is east, z is south. Metres, about one third scale.

// ---- Base relief -----------------------------------------------------------
// Each row: z, west coast, foot of west slope, foot height, ridge x, ridge height, foot of east slope, east coast
const PROF = [[-1100, -330, -100, 3, 0, 3, 120, 260], [-545, -330, -130, 3.4, 20, 4, 150, 262], [-505, -335, -130, 4, 45, 12, 168, 262], [-468, -345, -125, 8, 64, 150, 180, 268],
  [-400, -345, -108, 12, 78, 196, 188, 285], [-250, -345, -108, 13, 84, 182, 200, 300], [-150, -345, -108, 13, 86, 192, 206, 318], [0, -345, -108, 13, 90, 206, 204, 292], [150, -335, -122, 14, 92, 232, 200, 262],
  [260, -300, -130, 14, 88, 200, 192, 250], [380, -262, -135, 15, 72, 122, 184, 240], [480, -236, -138, 16, 50, 64, 172, 226], [700, -178, -122, 16, 0, 34, 110, 160], [810, -100, -70, 12, 0, 15, 50, 92], [868, -45, -30, 3, 0, 3, 20, 40], [900, -10, -5, -6, 0, -6, 5, 10], [1000, -10, -5, -12, 0, -12, 5, 10]];
const prof = new Array(7);
function profAt(z) {
  let i = 0; while (i < PROF.length - 2 && z > PROF[i + 1][0]) i++;
  const a = PROF[i], b = PROF[i + 1], t = smooth(a[0], b[0], z); for (let k = 0; k < 7; k++) prof[k] = lerp(a[k + 1], b[k + 1], t); return prof;
}
function baseH(x, z) {
  const [xW, xT, hT, xR, hR, xE0, xE] = profAt(z), shore = Math.min(3, hR); let h;
  if (x < xW) h = lerp(shore, -9, clamp((xW - x) / 22, 0, 1));
  else if (x < xT) h = lerp(shore, hT, smooth(xW + 50, xT, x));
  else if (x < xR) { const t = (x - xT) / (xR - xT); h = hT + (hR - hT) * (t * .85 + t * t * .15); }
  else if (x < xE0) { const t = (x - xR) / (xE0 - xR); h = lerp(hR, Math.min(5, hR), Math.pow(t, .8)); }
  else if (x < xE) h = lerp(Math.min(5, hR), -.4, Math.pow((x - xE0) / (xE - xE0), 2.2));
  else h = lerp(-.4, -9, clamp((x - xE) / 55, 0, 1));
  const m = smooth(14, 45, h); if (m > 0) h += m * ((fbm(x * .024, z * .024) - .5) * 26 + (noise2(x * .11, z * .11) - .5) * 5);
  return h;
}
const slopeX = (z, h) => { let a = -140, b = 80; for (let i = 0; i < 24; i++) { const m = (a + b) / 2, [, xT, hT, xR, hR] = profAt(z), t = clamp((m - xT) / (xR - xT), 0, 1); hT + (hR - hT) * (t * .85 + t * t * .15) < h ? a = m : b = m; } return a; };

// ---- Road network ----------------------------------------------------------
const N = { frontier: [-60, -885], rwN: [-60, -765], rwS: [-60, -635], dial: [-68, -555], landport: [-150, -462], casemates: [-185, -400], waterport: [-285, -430],
  M1: [-180, -300], M2: [-180, -180], M3: [-180, -60], M4: [-180, 60], L1: [-232, -300], L2: [-232, -180], L3: [-232, -60], L4: [-232, 60], Q1: [-285, -300], Q2: [-285, -180], Q3: [-285, -60], Q4: [-285, 60], marina: [-285, -120], pierN: [-331, -120],
  K1: [-128, -300], K2: [-128, -180], K3: [-128, -60], K4: [-130, 60], S: [-222, 160], R2: [-212, 330], R3: [-186, 520], R4: [-128, 700], europa: [0, 806], E3: [128, 660], E2: [196, 440], E1: [226, 150], catalan: [240, -150], eastB: [212, -500], devil: [70, -552],
  H1: [-142, 210], H2: [-150, 420], apes: [slopeX(-40, 58), -40], caves: [slopeX(-20, 142), -20], top: [slopeX(118, 184), 118] };
const S4 = (z, h) => [slopeX(z, h), z];
const E = [ // from, to, half width, kind, via points
  ['frontier', 'rwN', 5.5, 'road'], ['rwN', 'rwS', 5.5, 'runway'], ['rwS', 'dial', 5.5, 'road'], ['dial', 'landport', 5.5, 'road', [-95, -505]], ['landport', 'casemates', 5, 'town'], ['landport', 'waterport', 5.5, 'town', [-220, -462]],
  ['casemates', 'waterport', 5, 'town', [-235, -408]], ['casemates', 'M1', 4.5, 'main'], ['M1', 'M2', 4.5, 'main'], ['M2', 'M3', 4.5, 'main'], ['M3', 'M4', 4.5, 'main'], ['casemates', 'L1', 4.5, 'town', [-218, -355]], ['L1', 'L2', 4.5, 'town'], ['L2', 'L3', 4.5, 'town'], ['L3', 'L4', 4.5, 'town'],
  ['waterport', 'Q1', 5.5, 'quay'], ['Q1', 'Q2', 5.5, 'quay'], ['Q2', 'marina', 5.5, 'quay'], ['marina', 'Q3', 5.5, 'quay'], ['marina', 'pierN', 4.5, 'spur'], ['Q3', 'Q4', 5.5, 'quay'], ['landport', 'K1', 4.5, 'town', [-118, -420], [-116, -350]], ['K1', 'K2', 4.5, 'town'], ['K2', 'K3', 4.5, 'town'], ['K3', 'K4', 4.5, 'town'],
  ...[1, 2, 3, 4].flatMap(i => [['Q' + i, 'L' + i, 4.2, 'cross'], ['L' + i, 'M' + i, 4.2, 'cross'], ['M' + i, 'K' + i, 4.2, 'cross']]),
  ['Q4', 'S', 5.5, 'road', [-262, 120]], ['M4', 'S', 4.8, 'road', [-190, 118]], ['K4', 'H1', 4.8, 'road'], ['S', 'R2', 5.2, 'coast'], ['H1', 'R2', 4.5, 'road', [-172, 270]], ['R2', 'R3', 5.2, 'coast'], ['H1', 'H2', 4.8, 'villa', [-138, 320]], ['H2', 'R3', 4.8, 'villa'], ['R3', 'R4', 5.2, 'coast', [-156, 620]], ['R4', 'europa', 5.2, 'coast', [-66, 778]],
  ['europa', 'E3', 5.2, 'coast', [70, 755]], ['E3', 'E2', 5.2, 'coast', [170, 560]], ['E2', 'E1', 5.2, 'coast', [213, 300]], ['E1', 'catalan', 5.2, 'coast', [236, 0]], ['catalan', 'eastB', 5.2, 'coast', [232, -320]], ['eastB', 'devil', 5.5, 'ware', [150, -546]], ['devil', 'dial', 5.5, 'ware'],
  ['H1', 'apes', 4.2, 'hill', S4(130, 26), S4(50, 42)], ['apes', 'caves', 4.2, 'hill', S4(-120, 72), S4(-210, 88), S4(-262, 100), S4(-268, 112), S4(-222, 120), S4(-120, 130)], ['caves', 'top', 4.2, 'hill', S4(50, 162)]];
const KIND = { main: { walk: 2.4 }, town: { walk: 2 }, cross: { walk: 1.6 }, spur: { walk: 1.6 }, quay: { walk: 2.6 }, ware: { walk: 2 }, villa: { walk: 1.8 }, coast: { walk: 0 }, road: { walk: 1.8 }, hill: { walk: 0 }, runway: { walk: 0 } };
const nodes = {}, edges = [], STEP = 4;
const SEGCELL = 16, segGrid = new Map();
function buildRoads() {
  for (const k in N) { const [x, z] = N[k]; let s = 0, n = 0; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { s += baseH(x + i * 4, z + j * 4); n++; } nodes[k] = { id: k, x, z, y: Math.max(3.05, s / n), e: [] }; }
  for (const k of ['frontier', 'rwN', 'rwS', 'dial']) nodes[k].y = 3.1;
  for (const [a, b, hw, kind, ...via] of E) {
    const P = [[nodes[a].x, nodes[a].z], ...via, [nodes[b].x, nodes[b].z]].map(p => new V3(p[0], 0, p[1]));
    const curve = P.length > 2 ? new THREE.CatmullRomCurve3(P, false, 'centripetal') : new THREE.LineCurve3(P[0], P[1]);
    const len = curve.getLength(), n = Math.max(2, Math.round(len / STEP)); curve.arcLengthDivisions = 400; curve.updateArcLengths();
    const pts = curve.getSpacedPoints(n), y = pts.map(p => Math.max(3.05, baseH(p.x, p.z))); y[0] = nodes[a].y; y[n] = nodes[b].y; if (kind === 'runway') y.fill(3.1);
    for (let it = 0; it < (kind === 'hill' ? 500 : 60); it++) for (let i = 1; i < n; i++) y[i] = y[i] * .4 + (y[i - 1] + y[i + 1]) * .3;
    for (let i = 0; i <= n; i++) y[i] = lerp(nodes.casemates.y, y[i], smooth(32, 52, dist2(pts[i].x, pts[i].z, -206, -392)));
    const e = { i: edges.length, a, b, hw, kind, walk: KIND[kind].walk, n, step: len / n, len, x: pts.map(p => p.x), z: pts.map(p => p.z), y }; edges.push(e); nodes[a].e.push(e); nodes[b].e.push(e);
    for (let i = 0; i < n; i++) for (let gx = Math.floor((Math.min(e.x[i], e.x[i + 1]) - 22) / SEGCELL); gx <= Math.floor((Math.max(e.x[i], e.x[i + 1]) + 22) / SEGCELL); gx++) for (let gz = Math.floor((Math.min(e.z[i], e.z[i + 1]) - 22) / SEGCELL); gz <= Math.floor((Math.max(e.z[i], e.z[i + 1]) + 22) / SEGCELL); gz++) { const k = gx * 10007 + gz; let l = segGrid.get(k); if (!l) segGrid.set(k, l = []); l.push([e, i]); }
  }
}
// Nearest road within ~22 m. Result object is reused: copy what you keep.
const NR = { d: 1e9, y: 0, e: null, s: 0, side: 0 };
function nearRoad(x, z, out = NR) {
  out.d = 1e9; out.e = null; const l = segGrid.get(Math.floor(x / SEGCELL) * 10007 + Math.floor(z / SEGCELL)); if (!l) return out; let best = 1e9;
  for (const [e, i] of l) { const ax = e.x[i], az = e.z[i], dx = e.x[i + 1] - ax, dz = e.z[i + 1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1), qx = x - ax - dx * t, qz = z - az - dz * t, d = Math.hypot(qx, qz);
    if (d - e.hw < best) { best = d - e.hw; out.d = d; out.y = lerp(e.y[i], e.y[i + 1], t); out.e = e; out.s = (i + t) * e.step; } }
  return out;
}
function anyRoad(x, z) { const r = nearRoad(x, z); if (r.e) return { e: r.e, s: r.s, d: r.d }; let b = 1e9, o = null; for (const e of edges) for (let i = 0; i <= e.n; i += 2) { const d = dist2(x, z, e.x[i], e.z[i]); if (d < b) { b = d; o = { e, s: i * e.step, d }; } } return o; }
const EP = { x: 0, y: 0, z: 0, tx: 0, tz: 0 };
function edgeAt(e, s, out = EP) { const f = clamp(s / e.step, 0, e.n - .001), i = Math.floor(f), t = f - i; out.x = lerp(e.x[i], e.x[i + 1], t); out.y = lerp(e.y[i], e.y[i + 1], t); out.z = lerp(e.z[i], e.z[i + 1], t); const dx = e.x[i + 1] - e.x[i], dz = e.z[i + 1] - e.z[i], l = Math.hypot(dx, dz); out.tx = dx / l; out.tz = dz / l; return out; }
const D = {}, NXT = {};
function buildRoutes() {
  const ids = Object.keys(nodes); for (const s of ids) { const d = D[s] = {}, p = {}, q = new Set(ids); ids.forEach(i => d[i] = 1e9); d[s] = 0; NXT[s] = {};
    while (q.size) { let u = null; for (const i of q) if (u === null || d[i] < d[u]) u = i; q.delete(u); for (const e of nodes[u].e) { const v = e.a === u ? e.b : e.a; if (d[u] + e.len < d[v]) { d[v] = d[u] + e.len; p[v] = e; } } } NXT[s] = p; }
}
// Road route between two points, as a list of [x, z] about 8 m apart.
function route(ax, az, bx, bz) {
  const A = anyRoad(ax, az), Bb = anyRoad(bx, bz), out = []; const run = (e, s0, s1) => { const n = Math.max(1, Math.round(Math.abs(s1 - s0) / 8)); for (let i = 1; i <= n; i++) { edgeAt(e, lerp(s0, s1, i / n)); out.push([EP.x, EP.z]); } };
  if (A.e === Bb.e) { run(A.e, A.s, Bb.s); return out; }
  let best = 1e9, na, nb; for (const u of [A.e.a, A.e.b]) for (const v of [Bb.e.a, Bb.e.b]) { const c = (u === A.e.a ? A.s : A.e.len - A.s) + D[u][v] + (v === Bb.e.a ? Bb.s : Bb.e.len - Bb.s); if (c < best) { best = c; na = u; nb = v; } }
  const path = []; let v = nb; while (v !== na) { const e = NXT[na][v]; path.unshift([e, v]); v = e.a === v ? e.b : e.a; }
  run(A.e, A.s, na === A.e.a ? 0 : A.e.len); for (const [e, to] of path) e.b === to ? run(e, 0, e.len) : run(e, e.len, 0); run(Bb.e, nb === Bb.e.a ? 0 : Bb.e.len, Bb.s); out.len = best; return out;
}

// ---- Terrain grid ----------------------------------------------------------
const TX = -600, TZ = -1100, TC = 6, TW = 170, TH = 342; let H;
const PADS = [], PLATS = [];
const pad = (x, z, r, y) => PADS.push({ x, z, r, y });
const plat = (x0, z0, x1, z1, y, col = '#a59c8c', bottom = -10) => PLATS.push({ x0, z0, x1, z1, y, col, bottom });
// Lowest road surface whose bed covers this point, so junctions never get buried
function lowestRoad(x, z) { let lo = 1e9; const l = segGrid.get(Math.floor(x / SEGCELL) * 10007 + Math.floor(z / SEGCELL)); if (l) for (const [e, i] of l) { const ax = e.x[i], az = e.z[i], dx = e.x[i + 1] - ax, dz = e.z[i + 1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1); if (dist2(x, z, ax + dx * t, az + dz * t) < e.hw + 6.2) lo = Math.min(lo, lerp(e.y[i], e.y[i + 1], t)); } return lo; }
function buildHeights() {
  const y = k => nodes[k].y;
  pad(-206, -392, 30, y('casemates')); pad(-58, -372, 13, baseH(-58, -372)); pad(-152, 172, 14, y('H1') + .5); pad(slopeX(118, 184) + 16, 122, 17, y('top')); pad(4, 836, 22, 10); pad(-110, -40, 1, 13); pad(nodes.apes.x + 13, -40, 12, y('apes')); pad(nodes.caves.x + 12, -20, 11, y('caves')); pad(262, -150, 14, 4);
  plat(-570, -724, 290, -676, 3.1, '#6b6b69'); plat(-540, -452, -345, -440, 3, '#a59c8c'); plat(-552, -330, -536, -60, 3.4); plat(-520, 92, -330, 106, 3.2); plat(-536, 48, -520, 106, 3.2);
  for (const z of [-352, -240, -120, 0]) plat(-420, z - 3, -338, z + 3, 2.2, '#8d8577');
  H = new Float32Array((TW + 1) * (TH + 1));
  for (let j = 0; j <= TH; j++) for (let i = 0; i <= TW; i++) {
    const x = TX + i * TC, z = TZ + j * TC; let h = baseH(x, z);
    for (const p of PADS) { const d = dist2(x, z, p.x, p.z), w = 1 - smooth(p.r, p.r + 14, d); if (w > 0) h = lerp(h, p.y, w); }
    const r = nearRoad(x, z); if (r.e) { const w = 1 - smooth(r.e.hw + 6, r.e.hw + 16, r.d); if (w > 0) h = lerp(h, r.y - .3, w); }
    h = Math.min(h, lowestRoad(x, z) - .3);
    if (z > -735 && z < -665 && x > -330 && x < 262) h = 2.6; H[j * (TW + 1) + i] = h;
  }
}
function terrH(x, z) {
  if (x < -900) return clamp((-955 - x) * .09, -9, 40);
  const fx = (x - TX) / TC, fz = (z - TZ) / TC; if (fx < 0 || fz < 0 || fx >= TW || fz >= TH) return -10;
  const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * (TW + 1) + i, a = H[k], b = H[k + 1], c = H[k + TW + 1], d = H[k + TW + 2];
  return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
let onRoad = null;
function ground(x, z) {
  let h = terrH(x, z); onRoad = null;
  for (const p of PLATS) if (x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1 && p.y > h) h = p.y;
  if (Math.abs(x + 206) < 31 && Math.abs(z + 392) < 31 && dist2(x, z, -206, -392) < 30.8) { onRoad = nodes.casemates.e[0]; return nodes.casemates.y + .05; }
  const r = nearRoad(x, z); if (r.e) { const w = r.e.hw + r.e.walk; if (r.d < w) { h = r.y + (r.d > r.e.hw ? .14 : .02); onRoad = r.d < r.e.hw ? r.e : null; } else if (r.d < w + 1.5) h = lerp(r.y, h, (r.d - w) / 1.5); }
  return h;
}

// ---- Colliders: rotated boxes in a hash grid -------------------------------
const OC = 24, obbGrid = new Map(), obbs = []; let obbStamp = 0;
function addObb(x, z, hw, hd, rot, y0, y1, tag) {
  const o = { x, z, hw, hd, c: Math.cos(rot), s: Math.sin(rot), y0, y1, tag, q: 0 }; obbs.push(o); const r = Math.hypot(hw, hd) + 3;
  for (let i = Math.floor((x - r) / OC); i <= Math.floor((x + r) / OC); i++) for (let j = Math.floor((z - r) / OC); j <= Math.floor((z + r) / OC); j++) { const k = i * 10007 + j; let l = obbGrid.get(k); if (!l) obbGrid.set(k, l = []); l.push(o); } return o;
}
const localX = (o, x, z) => (x - o.x) * o.c - (z - o.z) * o.s, localZ = (o, x, z) => (x - o.x) * o.s + (z - o.z) * o.c;
const HIT = { x: 0, z: 0, nx: 0, nz: 0, o: null };
// Push a circle out of any box it overlaps. Returns true on contact and fills HIT.
function pushOut(x, z, r, y0, y1) {
  let hit = false; HIT.x = x; HIT.z = z; const l = obbGrid.get(Math.floor(x / OC) * 10007 + Math.floor(z / OC)); if (!l) return false;
  for (const o of l) { if (y1 < o.y0 || y0 > o.y1) continue; const lx = localX(o, HIT.x, HIT.z), lz = localZ(o, HIT.x, HIT.z), cx = clamp(lx, -o.hw, o.hw), cz = clamp(lz, -o.hd, o.hd); let dx = lx - cx, dz = lz - cz, d = Math.hypot(dx, dz); if (d >= r) continue;
    if (d < 1e-4) { const px = o.hw - Math.abs(lx), pz = o.hd - Math.abs(lz); if (px < pz) { dx = Math.sign(lx) || 1; dz = 0; d = -px; } else { dz = Math.sign(lz) || 1; dx = 0; d = -pz; } } else { dx /= d; dz /= d; }
    const p = r - d, wx = dx * o.c + dz * o.s, wz = -dx * o.s + dz * o.c; HIT.x += wx * p; HIT.z += wz * p; HIT.nx = wx; HIT.nz = wz; HIT.o = o; hit = true; }
  return hit;
}
const inBox = (x, y, z, m = 0) => { const l = obbGrid.get(Math.floor(x / OC) * 10007 + Math.floor(z / OC)); if (l) for (const o of l) if (y < o.y1 && y > o.y0 && Math.abs(localX(o, x, z)) < o.hw + m && Math.abs(localZ(o, x, z)) < o.hd + m) return true; return false; };
// Distance a ray travels before a wall or hillside.
function rayWorld(x, y, z, dx, dy, dz, max, step = 1, m = 0) { for (let t = step; t < max; t += step) { const px = x + dx * t, py = y + dy * t, pz = z + dz * t; if (inBox(px, py, pz, m) || py < terrH(px, pz) - .2) return t; } return max; }
const clearSight = (a, b) => { const d = Math.hypot(b.x - a.x, b.z - a.z); return d < 1 || rayWorld(a.x, a.y + 1.5, a.z, (b.x - a.x) / d, (b.y - a.y) / d, (b.z - a.z) / d, d, 1.5) >= d; };
function boxesOverlap(o, x, z, hw, hd, rot) {
  const c = Math.cos(rot), s = Math.sin(rot), ax = [[o.c, -o.s], [o.s, o.c], [c, -s], [s, c]], dx = x - o.x, dz = z - o.z;
  for (const [ux, uz] of ax) { const ra = o.hw * Math.abs(o.c * ux - o.s * uz) + o.hd * Math.abs(o.s * ux + o.c * uz), rb = hw * Math.abs(c * ux - s * uz) + hd * Math.abs(s * ux + c * uz); if (Math.abs(dx * ux + dz * uz) > ra + rb) return false; } return true;
}

// ---- Textures --------------------------------------------------------------
const TEX = {};
function makeTextures() {
  TEX.asphalt = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#4b4c4e'; g.fillRect(0, 0, w, h); speckle(g, w, h, 5000, .16); g.fillStyle = 'rgba(20,20,22,.18)'; g.fillRect(50, 0, 34, h); g.fillRect(172, 0, 34, h); g.fillStyle = '#d5d2c6'; g.fillRect(125, 20, 6, 120); g.fillRect(9, 0, 4, h); g.fillRect(243, 0, 4, h); });
  TEX.plainRoad = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#4e4f50'; g.fillRect(0, 0, w, h); speckle(g, w, h, 5000, .16); });
  TEX.setts = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#6d5f55'; g.fillRect(0, 0, w, h); const r = rng(4); for (let y = 0; y < 16; y++) for (let x = -1; x < 9; x++) { const v = 118 + r() * 46; g.fillStyle = `rgb(${v + 14},${v - 4},${v - 18})`; g.fillRect(x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 14); } speckle(g, w, h, 1500, .12); });
  TEX.pave = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#8f897f'; g.fillRect(0, 0, w, h); const r = rng(9); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const v = 168 + r() * 22; g.fillStyle = `rgb(${v},${v - 5},${v - 14})`; g.fillRect(x * 64 + 1, y * 64 + 1, 62, 62); } speckle(g, w, h, 700, .14); });
  TEX.detail = canvasTex(256, 256, (g, w, h) => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = 150 + 70 * noise2(x / 32, y / 32, 8) + 55 * noise2(x / 8, y / 8, 32) - 20 + 40 * (noise2(x / 2, y / 2, 128) - .5), k = (y * w + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255; } g.putImageData(im, 0, 0); });
  // Water normals from tileable noise
  const n = 256, hgt = (x, y) => noise2(x / 16, y / 16, 16) + .5 * noise2(x / 8, y / 8, 32) + .25 * noise2(x / 4, y / 4, 64), a = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = (y * n + x) * 4; a[k] = clamp(128 + (hgt(x - 1, y) - hgt(x + 1, y)) * 300, 0, 255); a[k + 1] = clamp(128 + (hgt(x, y - 1) - hgt(x, y + 1)) * 300, 0, 255); a[k + 2] = 255; a[k + 3] = 255; }
  TEX.wave = new THREE.DataTexture(a, n, n); TEX.wave.wrapS = TEX.wave.wrapT = THREE.RepeatWrapping; TEX.wave.magFilter = THREE.LinearFilter; TEX.wave.minFilter = THREE.LinearMipmapLinearFilter; TEX.wave.generateMipmaps = true; TEX.wave.needsUpdate = true;
  TEX.glow = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }, false);
  TEX.cloud = canvasTex(256, 128, (g, w, h) => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = x / w * 2 - 1, dy = y / h * 2 - 1, e = 1 - Math.sqrt(dx * dx + dy * dy), v = fbm(x / 26, y / 20, 5), k = (y * w + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = 255 * clamp((e * 1.5 + v - .85) * 1.3, 0, 1) * smooth(0, .25, e); } g.putImageData(im, 0, 0); }, false);
  // Facades: 4 x 4 window bays, one bay about 3 m
  const S = 1024, q = S / 4, win = (style) => { const lit = document.createElement('canvas'); lit.width = lit.height = 256; const lg = lit.getContext('2d'); lg.fillStyle = '#000'; lg.fillRect(0, 0, 256, 256); const r = rng(style * 31 + 5);
    const map = canvasTex(S, S, (g) => {
      const im = g.createImageData(S, S); for (let i = 0; i < S * S; i++) { const x = i % S, y = i / S | 0, v = 214 + 34 * noise2(x / 64, y / 64, 16) + 9 * noise2(x / 4, y / 4, 256) - 8 * noise2(x / 24, y / 256, 4); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = Math.min(255, v); im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0);
      if (style === 3) { for (let x = 0; x < S; x += 16) { g.fillStyle = 'rgba(0,0,0,.13)'; g.fillRect(x, 0, 6, S); } speckle(g, S, S, 900, .1); }
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
        const x = i * q, y = j * q; g.fillStyle = 'rgba(70,55,40,.2)'; g.fillRect(x, y + q - 8, q, 5); const on = r() < .42, warm = pick(['#ffd890', '#ffc56a', '#fff0c8', '#a8c8ff'], r);
        const pane = (px, py, pw, ph) => { const gr = g.createLinearGradient(0, py, 0, py + ph); gr.addColorStop(0, '#5d7281'); gr.addColorStop(.5, '#2b3942'); gr.addColorStop(1, '#172026'); g.fillStyle = gr; g.fillRect(px, py, pw, ph); if (r() < .5) { g.fillStyle = 'rgba(235,228,212,.55)'; g.fillRect(px, py, pw * .3, ph); g.fillRect(px + pw * .7, py, pw * .3, ph); } if (on) { lg.fillStyle = warm; lg.globalAlpha = .55 + r() * .45; lg.fillRect(px / 4, py / 4, pw / 4, ph / 4); lg.globalAlpha = 1; } };
        if (style === 0) { // Genoese shutters
          g.fillStyle = '#efe9da'; g.fillRect(x + 82, y + 44, 92, 150); pane(x + 90, y + 52, 76, 134); g.fillStyle = '#efe9da'; g.fillRect(x + 125, y + 52, 6, 134); g.fillRect(x + 90, y + 104, 76, 5);
          const open = r() < .75, col = '#2f5a45', sh = (sx, sw) => { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(sx + 4, y + 54, sw, 144); g.fillStyle = col; g.fillRect(sx, y + 48, sw, 144); g.fillStyle = 'rgba(0,0,0,.3)'; for (let k = 0; k < 20; k++) g.fillRect(sx + 5, y + 54 + k * 6.8, sw - 10, 3); }; if (open) { sh(x + 38, 44); sh(x + 174, 44); } else { sh(x + 84, 43); sh(x + 129, 43); }
          g.fillStyle = '#d9d1bf'; g.fillRect(x + 76, y + 194, 104, 9); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x + 76, y + 203, 104, 6);
        } else if (style === 1) { // Garrison sash windows with stone surrounds
          g.fillStyle = '#d8ccb2'; g.fillRect(x + 66, y + 30, 124, 176); g.fillStyle = '#f7f3ea'; g.fillRect(x + 78, y + 44, 100, 152); pane(x + 86, y + 52, 84, 136); g.fillStyle = '#f7f3ea'; for (const k of [27, 55]) g.fillRect(x + 86 + k, y + 52, 4, 136); g.fillRect(x + 86, y + 115, 84, 8); for (const k of [30, 98]) g.fillRect(x + 86, y + 52 + k, 84, 4); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 66, y + 206, 124, 6); g.fillStyle = '#c6b897'; g.fillRect(x + 112, y + 24, 32, 20);
        } else if (style === 2) { // Estate block with strip balconies
          g.fillStyle = 'rgba(30,34,40,.5)'; g.fillRect(x, y + 22, q, 160); pane(x + 22, y + 36, 100, 140); pane(x + 142, y + 36, 92, 90); g.fillStyle = '#eee'; g.fillRect(x + 70, y + 36, 5, 140); g.fillStyle = '#d6d2c8'; g.fillRect(x, y + 142, q, 62); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x, y + 204, q, 9); g.fillRect(x, y + 142, 4, 62);
          if (r() < .4) { ['#d65a4a', '#f0efe8', '#4a7fb0'].forEach((c, k) => { g.fillStyle = c; g.fillRect(x + 140 + k * 26, y + 120, 20, 34); }); }
        } else if (j === 1 && i % 2) { pane(x + 40, y + 70, 176, 70); g.fillStyle = '#777'; for (let k = 0; k < 5; k++) g.fillRect(x + 40 + k * 43, y + 70, 4, 70); }
      } }); const em = new THREE.CanvasTexture(lit); em.wrapS = em.wrapT = THREE.RepeatWrapping; em.colorSpace = THREE.SRGBColorSpace; return { map, em }; };
  TEX.fac = [0, 1, 2, 3].map(win);
  const shops = [['BAR CARMELA', '#7d1626', '#ffe9b8'], ['MARBLE ARCH ELECTRONICS', '#12357a', '#ffe14a'], ['LEVANT TOBACCO', '#0f4a35', '#f3e3b0'], ['CASA PEPE', '#a2391f', '#fff1d6'], ['ROCK VIDEO CLUB', '#281a52', '#ff62b8'], ['DUTY FREE PERFUMES', '#e9dfd0', '#2b2b2b'], ['THE ANGRY FRIAR', '#1c2430', '#e8c35a'], ['HI-FI CENTRE', '#d8d8d8', '#c21818'], ['CALENTITA KIOSK', '#e6a52c', '#5b1d0d'], ['GARRISON BOOKS', '#3b2a1c', '#ecd9ac'], ['SPORTS & SHELLSUITS', '#18a08c', '#fff'], ['JOYERIA DEL SUR', '#101014', '#e7cf85'], ['FISH & CHIPS', '#1f63a8', '#fff'], ['SPIRITS • WHISKY', '#5c1a5e', '#fbe3ff'], ['FARMACIA', '#e8f3ec', '#0d7a43'], ['PHOTO 1 HOUR', '#f2c811', '#c01515']];
  const shop = (night) => canvasTex(2048, 1024, (g, w, h) => { const r = rng(21), cw = 512, ch = 256; shops.forEach(([name, bg, fg], k) => { const x = (k % 4) * cw, y = (k >> 2) * ch; g.fillStyle = night ? '#000' : bg; g.fillRect(x, y, cw, ch);
    const gr = g.createLinearGradient(0, y + 70, 0, y + 236); gr.addColorStop(0, night ? '#ffdf9a' : '#4a5a64'); gr.addColorStop(1, night ? '#a8743a' : '#1b252b'); for (const [wx, ww] of [[18, 180], [314, 180]]) { g.fillStyle = gr; g.fillRect(x + wx, y + 70, ww, 160); for (let i = 0; i < 14; i++) { g.fillStyle = `hsla(${r() * 360},55%,${night ? 45 : 58}%,.85)`; const bw = 10 + r() * 24, bh = 12 + r() * 40; g.fillRect(x + wx + 6 + r() * (ww - 40), y + (r() < .5 ? 150 : 226) - bh, bw, bh); } }
    g.fillStyle = night ? '#6b4a26' : '#20262a'; g.fillRect(x + 212, y + 66, 88, 190); if (!night) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 222, y + 76, 68, 110); }
    g.fillStyle = night ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.08)'; g.fillRect(x, y + 4, cw, 54); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 40; do { g.font = `700 ${fs}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`; fs -= 2; } while (g.measureText(name).width > cw - 40); g.fillText(name, x + cw / 2, y + 33); }); }, false);
  TEX.shop = shop(false); TEX.shopN = shop(true);
}
const lights = []; // materials whose emission follows the night
const wallMat = [], CH = 240; let shopMat, roadMats, terrMat;

// ---- Building kit ----------------------------------------------------------
const tiles = new Map();
const tile = (x, z, k) => { const key = Math.floor(x / CH) + ',' + Math.floor(z / CH) + ',' + k; let t = tiles.get(key); if (!t) tiles.set(key, t = { k, gb: new GB() }); return t.gb; };
const PASTEL = ['#f0dcae', '#e9c3a0', '#f3ead6', '#dfa98c', '#e8d49c', '#cfdcd4', '#f1d1c4', '#c9d5e0', '#e6b872', '#f5efe2', '#d8bfa2'];
function building(x, z, w, d, rot, floors, o = {}) {
  const c = Math.cos(rot), s = Math.sin(rot), W = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c], hw = w / 2, hd = d / 2, fh = o.fh || 3.2;
  let lo = 1e9, hi = -1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) { const p = W(a * hw, b * hd), g = ground(p[0], p[1]); lo = Math.min(lo, g); hi = Math.max(hi, g); }
  const fp = W(0, hd + 1), y0 = o.y ?? clamp(ground(fp[0], fp[1]) + .12, lo, lo + 5), y1 = y0 + floors * fh, st = o.style ?? 0, col = o.color || '#f3ead6', g = tile(x, z, 'w' + st), v = tile(x, z, 'v');
  const cr = [[-hw, hd], [hw, hd], [hw, -hd], [-hw, -hd]], wid = [w, d, w, d], bays = o.bay || 3.1;
  for (let i = 0; i < 4; i++) { const a = W(...cr[i]), b = W(...cr[(i + 1) % 4]), n = Math.max(1, Math.round(wid[i] / bays)) / 4, off = ((x * 7 + z * 3 + i) | 0) % 4 / 4; g.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], col, [off, 0, off + n, floors / 4]); if (y0 - lo > .1) v.quad([a[0], lo - 1.5, a[1]], [b[0], lo - 1.5, b[1]], [b[0], y0, b[1]], [a[0], y0, a[1]], '#9b907f'); }
  const bx = (bw, bh, bd, lx, y, lz, cc, gl = 0, em = 0) => { const p = W(lx, lz); v.box(bw, bh, bd, p[0], y, p[1], cc, gl, em, 0, rot); };
  if (o.hip) { const e = .6, rh = Math.min(w, d) * .3, A = [[-hw - e, hd + e], [hw + e, hd + e], [hw + e, -hd - e], [-hw - e, -hd - e]].map(p => W(...p)), long = w >= d, r = long ? [W(-(hw - hd * .8), 0), W(hw - hd * .8, 0)] : [W(0, hd - hw * .8), W(0, -(hd - hw * .8))], T = '#a9573a', yt = y1 + rh, P = p => [p[0], y1, p[1]], R = p => [p[0], yt, p[1]];
    if (long) { v.quad(P(A[0]), P(A[1]), R(r[1]), R(r[0]), T).quad(P(A[2]), P(A[3]), R(r[0]), R(r[1]), T).quad(P(A[1]), P(A[2]), R(r[1]), R(r[1]), T).quad(P(A[3]), P(A[0]), R(r[0]), R(r[0]), T); triFix(v, [P(A[1]), P(A[2]), R(r[1])], T); triFix(v, [P(A[3]), P(A[0]), R(r[0])], T); }
    else { v.quad(P(A[1]), P(A[2]), R(r[1]), R(r[0]), T).quad(P(A[3]), P(A[0]), R(r[0]), R(r[1]), T); triFix(v, [P(A[0]), P(A[1]), R(r[0])], T); triFix(v, [P(A[2]), P(A[3]), R(r[1])], T); } }
  else {
    const p = cr.map(q => W(...q)); v.quad([p[0][0], y1 - .1, p[0][1]], [p[1][0], y1 - .1, p[1][1]], [p[2][0], y1 - .1, p[2][1]], [p[3][0], y1 - .1, p[3][1]], '#9a7a66');
    bx(w + .5, .28, .5, 0, y1, hd, '#e9e2d2'); bx(w + .5, .28, .5, 0, y1, -hd, '#e9e2d2'); bx(.5, .28, d, hw, y1, 0, '#e9e2d2'); bx(.5, .28, d, -hw, y1, 0, '#e9e2d2');
    const r = hash2(x | 0, z | 0); if (r < .55) bx(2.4, 2.2, 2.2, hw * .3, y1 + 1.1, -hd * .3, col); if (r > .35) { bx(1.1, 1, 1.1, -hw * .4, y1 + .5, 0, '#5a6a72', .3); bx(.05, 2.6, .05, -hw * .5, y1 + 1.3, hd * .3, '#777'); bx(1.1, .04, .04, -hw * .5, y1 + 2.4, hd * .3, '#777'); }
  }
  if (o.shop) { const n = Math.max(1, Math.round(w / 8)), sw = (w - .6) / n; for (let i = 0; i < n; i++) { const k = o.shopId ?? 1 + Math.floor(hash2(x * 3 + i | 0, z | 0) * 15), a = W(-hw + .3 + i * sw, hd + .07), b = W(-hw + .3 + (i + 1) * sw - .15, hd + .07), u = (k % 4) / 4, vv = 1 - (k >> 2) / 4; tile(x, z, 's').quad([a[0], y0 - .1, a[1]], [b[0], y0 - .1, b[1]], [b[0], y0 + 3.25, b[1]], [a[0], y0 + 3.25, a[1]], '#fff', [u, vv - .25, u + .25, vv]);
    if (hash2(i + 5, x | 0) < .55) { const m = W(-hw + .3 + (i + .5) * sw, hd + .6), cc = pick(['#b8322a', '#2e6b4f', '#2b4f86', '#d9a02c'], () => hash2(i, z | 0)); v.box(sw - .8, .06, 1.25, m[0], y0 + 2.75, m[1], cc, 0, 0, .35, rot); } } }
  if (o.balc) for (let f = 1; f < floors; f++) for (const lx of w > 11 ? [-hw * .5, hw * .5] : [0]) if (hash2(lx + f * 7 + x | 0, z | 0) < .7) { bx(2.3, .12, .8, lx, y0 + f * fh + .05, hd + .4, '#d8cfbd'); bx(2.3, .05, .05, lx, y0 + f * fh + .95, hd + .78, '#20262a', .3); for (let k = 0; k < 8; k++) bx(.03, .9, .03, lx - 1.12 + k * .32, y0 + f * fh + .5, hd + .78, '#20262a', .3); }
  addObb(x, z, hw, hd, rot, lo - 3, y1 + (o.hip ? 2 : .2), 'b'); return { x, z, y0, y1, W, front: W(0, hd + 1.5) };
}
function triFix(g, [a, b, c], col) { g.quad(a, b, c, c, col); const n = g.n.length; const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; for (let i = n - 18; i < n; i += 3) { g.n[i] = x / l; g.n[i + 1] = y / l; g.n[i + 2] = z / l; } }
const KEEP = []; // circles kept free of buildings
const keepOut = (x, z, r) => KEEP.push([x, z, r]);
function canBuild(x, z, w, d, rot, gap = 2) {
  for (const [kx, kz, r] of KEEP) if (dist2(x, z, kx, kz) < r + Math.max(w, d) * .45) return false;
  const c = Math.cos(rot), s = Math.sin(rot); for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const lx = i * w / 4, lz = j * d / 4, px = x + lx * c + lz * s, pz = z - lx * s + lz * c, r = nearRoad(px, pz); if (r.e && r.d < r.e.hw + r.e.walk + (gap - 1.8)) return false; if (terrH(px, pz) < 1.6) return false; }
  const l = obbGrid.get(Math.floor(x / OC) * 10007 + Math.floor(z / OC)) || []; for (const o of l) if (boxesOverlap(o, x, z, w / 2 + .1, d / 2 + .1, rot)) return false; return true;
}
function lineStreet(e, r) {
  const k = e.kind, prob = { main: 1, town: 1, cross: .9, quay: .75, ware: .85, villa: .75, coast: .16, road: .3 }[k]; if (!prob) return;
  for (const side of [1, -1]) { let s = 6; while (s < e.len - 5) {
    const w = k === 'quay' ? 16 + r() * 10 : k === 'ware' ? 16 + r() * 12 : k === 'villa' || k === 'coast' ? 10 + r() * 4 : 9 + r() * 7, d = k === 'ware' ? 15 : k === 'quay' ? 12 : 11 + r() * 3; edgeAt(e, s + w / 2);
    const rx = -EP.tz, rz = EP.tx, off = (e.hw + e.walk + d / 2 + (k === 'villa' || k === 'coast' ? 2.5 : .25)) * side, x = EP.x + rx * off, z = EP.z + rz * off, rot = Math.atan2(-rx * side, -rz * side);
    if (r() < prob && s + w < e.len + 4 && canBuild(x, z, w, d, rot)) {
      if (k === 'ware') building(x, z, w, d, rot, 2 + (r() * 1.4 | 0), { style: 3, color: pick(['#b9c1c2', '#c7b896', '#8fa3ad', '#b88b74'], r), fh: 3.4, shop: r() < .3 });
      else if (k === 'quay') building(x, z, w, d, rot, 5 + (r() * 4 | 0), { style: 2, color: pick(['#f0e6d2', '#e7c9ae', '#dfe3e2', '#ecd9a8'], r) });
      else if (k === 'villa' || k === 'coast' || k === 'road') building(x, z, w, d, rot, 2 + (r() * 1.6 | 0), { style: r() < .5 ? 1 : 0, color: pick(PASTEL, r), hip: 1 });
      else building(x, z, w, d, rot, 3 + (r() * 2.6 | 0), { style: r() < .72 ? 0 : 1, color: pick(PASTEL, r), shop: k === 'main' || r() < .3, balc: r() < .6, hip: r() < .22 });
      s += w + (k === 'villa' || k === 'coast' ? 6 + r() * 14 : k === 'quay' ? 8 : .3);
    } else s += 4; } }
}

// ---- World assembly --------------------------------------------------------
const PLACE = {}; const INST = {}; let scene, sea, sky, sun, hemi, moonK = 0, clouds, barriers = [], gondolas = [], lampPos = [], plane, gulls;
function buildWorld(sc) {
  scene = sc; makeTextures(); buildRoads(); buildRoutes(); buildHeights();
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: .95, ...o });
  TEX.fac.forEach((f, i) => { const m = std({ map: f.map, emissiveMap: f.em, emissive: '#fff', emissiveIntensity: 0, vertexColors: true }); wallMat[i] = m; lights.push([m, .9]); });
  shopMat = std({ map: TEX.shop, emissiveMap: TEX.shopN, emissive: '#fff', emissiveIntensity: 0, vertexColors: true, roughness: .6 }); lights.push([shopMat, 1.1]);
  buildTerrain(); buildRoadMeshes(); landmarks();
  const r = rng(1995); for (const e of [...edges].sort((a, b) => 'main town cross quay ware villa road coast hill runway'.indexOf(a.kind) - 'main town cross quay ware villa road coast hill runway'.indexOf(b.kind))) lineStreet(e, r);
  furniture(r); plants(r); buildSea(); buildSky(); backdrop();
  for (const t of tiles.values()) { const mat = t.k[0] === 'w' ? wallMat[+t.k[1]] : t.k === 's' ? shopMat : MAT.v, m = t.gb.mesh(mat); if (t.k[0] !== 'v') m.geometry.deleteAttribute('ge'); scene.add(m); } tiles.clear();
}
function buildTerrain() {
  terrMat = new THREE.MeshStandardMaterial({ vertexColors: true, map: TEX.detail, roughness: 1 }); const col = new THREE.Color(), tmp = new THREE.Color(), C = s => new THREE.Color(s);
  const rock = C('#c3bcae'), rock2 = C('#9c9486'), green = C('#5c6b39'), green2 = C('#7b7a45'), sand = C('#d9c08e'), town = C('#a89d8b'), dust = C('#a89f78'), sheet = C('#cfc9b8'), deep = C('#4f5a52');
  const paint = (x, z, h, sl) => { const n = fbm(x * .05, z * .05, 3); if (h < 1.7) col.copy(sand).lerp(deep, smooth(0, -5, h)); else if (z < -480) col.copy(dust).lerp(town, n); else if (x < -100 && z < 190) col.copy(town); else { col.copy(green).lerp(green2, smooth(.35, .7, n)); tmp.copy(rock).lerp(rock2, smooth(.3, .7, noise2(x * .2, h * .12))); col.lerp(tmp, smooth(.95, 1.45, sl + (n - .5) * 1.1)); }
    if (x > 105 && x < 196 && z > -215 && z < 40 && h > 22 && h < 150) { col.copy(sheet); if ((z / 6 | 0) % 6 === 0) col.multiplyScalar(.85); } return col; };
  const T = 34; for (let bj = 0; bj < TH; bj += T) for (let bi = 0; bi < TW; bi += T) {
    const w = Math.min(T, TW - bi), h = Math.min(T, TH - bj), P = [], Cc = [], Uv = [], Nn = [], I = []; let max = -99;
    for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) { const gi = bi + i, gj = bj + j, x = TX + gi * TC, z = TZ + gj * TC, at = (a, b) => H[clamp(b, 0, TH) * (TW + 1) + clamp(a, 0, TW)], y = at(gi, gj); max = Math.max(max, y); P.push(x, y, z); Uv.push(x / 9, z / 9 + y / 14);
      const nx = (at(gi - 1, gj) - at(gi + 1, gj)) / (2 * TC), nz = (at(gi, gj - 1) - at(gi, gj + 1)) / (2 * TC), l = Math.hypot(nx, 1, nz); Nn.push(nx / l, 1 / l, nz / l); paint(x, z, y, Math.hypot(nx, nz)); Cc.push(col.r, col.g, col.b); }
    if (max < -5) continue; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = j * (w + 1) + i; I.push(a, a + w + 1, a + 1, a + 1, a + w + 1, a + w + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Uv, 2)); g.setIndex(I);
    const m = new THREE.Mesh(g, terrMat); m.receiveShadow = true; scene.add(m);
  }
  const pg = new GB(); for (const p of PLATS) pg.box(p.x1 - p.x0, p.y - p.bottom, p.z1 - p.z0, (p.x0 + p.x1) / 2, (p.y + p.bottom) / 2, (p.z0 + p.z1) / 2, p.col);
  const w = '#e8e8e4'; for (let x = -540; x < 270; x += 24) if (Math.abs(x + 60) > 12) pg.box(12, .02, .7, x, 3.12, -700, w); for (const x of [-558, 262]) for (let i = -4; i < 5; i++) if (i) pg.box(16, .02, 2, x, 3.12, -700 + i * 4.4, w); for (const z of [-722, -678]) pg.box(840, .02, .5, -140, 3.12, z, w); scene.add(pg.mesh());
}
function buildRoadMeshes() {
  const g = { asphalt: new GB(), setts: new GB(), plainRoad: new GB(), pave: new GB() };
  const strip = (b, e, o0, o1, dy, uv, i0, i1, k) => { let v = 0; for (let i = i0; i < i1; i++) { const f = j => { const p = Math.max(0, j - 1), q = Math.min(e.n, j + 1), dx = e.x[q] - e.x[p], dz = e.z[q] - e.z[p], l = Math.hypot(dx, dz); return [-dz / l, dx / l]; }, [ax, az] = f(i), [bx, bz] = f(i + 1), P = (j, nx, nz, o) => [e.x[j] + nx * o, e.y[j] + dy, e.z[j] + nz * o]; const v1 = v + e.step / uv; b.quad(P(i, ax, az, o0), P(i, ax, az, o1), P(i + 1, bx, bz, o1), P(i + 1, bx, bz, o0), '#fff', [k ? (o1 - o0) / uv : 1, v, 0, v1]); v = v1; } };
  for (const e of edges) {
    const b = e.kind === 'main' ? g.setts : e.kind === 'cross' || e.kind === 'spur' || e.kind === 'hill' ? g.plainRoad : g.asphalt; if (e.kind === 'main') strip(b, e, -e.hw, e.hw, .02, 5, 0, e.n, 1); else strip(b, e, -e.hw, e.hw, .02, 9, 0, e.n);
    if (e.walk) { const cut = Math.ceil(8 / e.step); for (const s of [1, -1]) { const a = s > 0 ? e.hw : -e.hw - e.walk, c = s > 0 ? e.hw + e.walk : -e.hw; strip(g.pave, e, a, c, .15, 2, cut, e.n - cut, 1);
      for (let i = cut; i < e.n - cut; i++) { const q = j => { const p = Math.max(0, j - 1), r = Math.min(e.n, j + 1), dx = e.x[r] - e.x[p], dz = e.z[r] - e.z[p], l = Math.hypot(dx, dz); return [e.x[j] - dz / l * e.hw * s, e.z[j] + dx / l * e.hw * s]; }, A = q(i), Bq = q(i + 1), lo = [[A[0], e.y[i] - .05, A[1]], [Bq[0], e.y[i + 1] - .05, Bq[1]], [Bq[0], e.y[i + 1] + .15, Bq[1]], [A[0], e.y[i] + .15, A[1]]]; s < 0 ? g.pave.quad(...lo, '#bbb') : g.pave.quad(lo[1], lo[0], lo[3], lo[2], '#bbb'); } } }
  }
  for (const k in nodes) { const n = nodes[k], hw = Math.max(...n.e.map(e => e.hw)); g.plainRoad.add(new THREE.CircleGeometry(hw + 1.6, 20), mat4(n.x, n.y + .045, n.z, -PI / 2), '#fff'); }
  const pd = nodes.casemates; g.pave.add(new THREE.CircleGeometry(31, 32), mat4(-206, pd.y + .05, -392, -PI / 2, 0, 0, 1), '#e8dcc6'); const uv = g.pave.u; for (let i = uv.length - 32 * 6; i < uv.length; i++) uv[i] *= 28;
  for (const k in g) { const m = g[k].mesh(new THREE.MeshStandardMaterial({ map: TEX[k], roughness: k === 'asphalt' || k === 'plainRoad' ? .82 : .9, vertexColors: true }), false); m.geometry.deleteAttribute('ge'); scene.add(m); }
}
const vt = (x, z) => tile(x, z, 'v');
function landmarks() {
  const S = '#cfc3a8', S2 = '#b5a88c';
  // Moorish Castle: Tower of Homage
  { const [x, z] = [-58, -372], y = terrH(x, z), g = vt(x, z), c = '#c9b590'; g.box(17, 26, 15, x, y + 9, z, c, 0, 0, 0, .2); for (let i = 0; i < 6; i++) for (const s of [1, -1]) { const lx = -7.4 + i * 3, r = .2; g.box(1.5, 1.6, 1, x + lx * Math.cos(r) + s * 7 * Math.sin(r), y + 22.8, z - lx * Math.sin(r) + s * 7 * Math.cos(r), c, 0, 0, 0, r); } g.box(12, 12, 10, x - 12, y - 2, z + 8, S2, 0, 0, 0, .2).cyl(.08, .08, 9, x, y + 26, z, '#ddd'); flag(x, y + 28.5, z); addObb(x, z, 8.5, 7.5, .2, y - 5, y + 24, 'l'); addObb(x - 12, z + 8, 6, 5, .2, y - 8, y + 4, 'l'); keepOut(x, z, 18); PLACE.castle = [x, z]; for (let i = 0; i < 5; i++) { const wx = x - 14 - i * 6, wz = z - 18 - i * 6, wy = terrH(wx, wz); g.box(8, 9, 2, wx, wy + 1.5, wz, S2, 0, 0, 0, .8); addObb(wx, wz, 4, 1, .8, wy - 4, wy + 6, 'l'); } }
  // Europa Point lighthouse
  { const x = 6, z = 842, y = terrH(x, z), g = vt(x, z); g.cyl(2.5, 3.3, 15, x, y + 7, z, '#f6f4ee', .1, 0, 0, 0, 0, 20).cyl(2.86, 3.02, 3.2, x, y + 8, z, '#c92a22', .1, 0, 0, 0, 0, 20).cyl(3.4, 3.1, .5, x, y + 14.6, z, '#eee').cyl(1.5, 1.5, 2.4, x, y + 16, z, '#ffe9a8', .8, 2.5).cyl(.1, 1.8, 1.4, x, y + 17.9, z, '#7a1c18', .3).box(11, 4, 7, x + 8, y + 2, z - 3, '#f4f1e8').box(11.6, .3, 7.6, x + 8, y + 4.1, z - 3, '#a9573a'); addObb(x, z, 3, 3, 0, 0, y + 17, 'l'); addObb(x + 8, z - 3, 5.5, 3.5, 0, 0, y + 4, 'l'); keepOut(x, z, 30); PLACE.lighthouse = [-14, 822]; }
  // Casemates: barracks and the car-park square of the time
  { const y = nodes.casemates.y; for (const [x, z, w, r] of [[-217, -432, 44, .32], [-241, -376, 26, 1.45]]) { const g = vt(x, z), c = Math.cos(r), s = Math.sin(r); g.box(w, 9, 9, x, y + 3.5, z, '#d8c7a0', 0, 0, 0, r); for (let i = 0; i < w / 4 - 1; i++) { const lx = -w / 2 + 3 + i * 4; g.box(2.2, 3, .1, x + lx * c + 4.52 * s, y + 1.5, z - lx * s + 4.52 * c, '#3b2f25', .1, 0, 0, r).box(1.1, 1.5, .1, x + lx * c + 4.52 * s, y + 5.6, z - lx * s + 4.52 * c, '#25313a', .9, .5, 0, r); } g.box(w + .6, .4, 9.6, x, y + 8.1, z, '#a08d6a', 0, 0, 0, r); addObb(x, z, w / 2, 4.5, r, y - 4, y + 8, 'l'); } keepOut(-206, -392, 31); PLACE.casemates = [-204, -388]; }
  // City gates over Main Street
  for (const [x, z, y] of [[-183, -348, 0], [-181, 34, 0]]) { const g = vt(x, z), yy = ground(x, z); for (const s of [1, -1]) { g.box(5, 7, 4, x + s * 8.2, yy + 3, z, S); addObb(x + s * 8.2, z, 2.5, 2, 0, yy - 3, yy + 7, 'l'); } g.box(21, 2.2, 4, x, yy + 6.8, z, S).box(3, 2.4, .3, x, yy + 6.9, z + 2.1, '#8c2f2a', .2); keepOut(x + 8, z, 3); keepOut(x - 8, z, 3); }
  // Sea-front bastion walls and defensive guns
  for (let z = -330; z < 90; z += 14) { const g = vt(-258, z); if (nearRoad(-258, z).d > 13.5) { g.box(2.2, 6, 14.2, -258, 5, z, S2); addObb(-258, z, 1.1, 7.1, 0, 0, 8, 'l'); } }
  // Rock Hotel
  { const b = building(-104, 268, 52, 13, PI / 2 + PI, 6, { style: 2, color: '#fbf8ef' }); vt(-104, 268).box(.4, 2.4, 22, -111.2, b.y1 + 1.4, 268, '#1f5b8c', .4, 1.4); keepOut(-104, 268, 20); PLACE.hotel = [-112, 268]; }
  // Cathedral and convent-style fronts are ordinary town houses; Bar Carmela is fixed
  { const e = edges.find(q => q.a === 'M1' && q.b === 'M2'); edgeAt(e, 46); const x = EP.x + (e.hw + e.walk + 6.3), b = building(x, EP.z, 14, 12, -PI / 2, 3, { style: 0, color: '#e8b872', shop: 1, shopId: 0, balc: 1 }); PLACE.bar = [x - 7.6, EP.z]; }
  // Airport terminal, tower and RAF hangars
  { building(-130, -640, 40, 14, 0, 2, { style: 2, color: '#e6e9ea', fh: 3.6 }); const g = vt(-165, -640), y = 3; g.box(6, 16, 6, -165, y + 8, -640, '#d9dcdc').box(8, 3.2, 8, -165, y + 17.2, -640, '#18242b', 1, .3).box(8.6, .4, 8.6, -165, y + 19, -640, '#eee'); addObb(-165, -640, 3, 3, 0, 0, 20, 'l'); keepOut(-130, -640, 30);
    for (const x of [30, 85, 140]) { const h = vt(x, -636), z = -630; h.box(44, 9, 26, x, y + 4.5, z, '#7f8c83').cyl(13, 13, 44, x, y + 8.6, z, '#6d7a72', .2, 0, 0, 0, PI / 2, 20).box(34, 8, .3, x, y + 4, z - 13.1, '#5c6861'); addObb(x, z, 22, 13, 0, 0, 18, 'l'); keepOut(x, z, 26); } PLACE.airport = [-120, -655]; }
  // Frontier
  { const g = vt(-60, -898); for (let x = -330; x < 262; x += 8) if (Math.abs(x + 60) > 9) g.box(.12, 3.4, .12, x, 4.6, -900, '#6f7a70'); for (const y of [3.6, 4.8, 6]) for (const [a, b] of [[-330, -69], [-51, 262]]) g.box(b - a, .06, .06, (a + b) / 2, y, -900, '#7d887e'); g.box(22, .5, 12, -60, 8.4, -896, '#e8e8e2').box(.6, 5, .6, -70, 5.6, -896, '#ddd').box(.6, 5, .6, -50, 5.6, -896, '#ddd').box(16, .18, .18, -60, 4.2, -893, '#d23a2e', .3).box(10, 1.2, .3, -60, 9.2, -889.8, '#1d3f7a', .2, .6); addObb(-60, -899, 300, 3, 0, -5, 40, 'l'); keepOut(-60, -885, 14); }
  // Cable car stations and gondolas
  { const a = [-152, 172], t = [slopeX(118, 184) + 22, 128]; const y = terrH(...a), y2 = terrH(...t); const g = vt(...a); g.box(10, 6, 9, a[0], y + 3, a[1], '#e9e6da').box(10.2, 1, 9.2, a[0], y + 5.8, a[1], '#c8322b', .2, .3); addObb(a[0], a[1], 5, 4.5, 0, y - 3, y + 6, 'l'); const h = vt(...t); h.box(13, 7, 11, t[0], y2 + 3, t[1], '#dcd8ca').box(13.4, 1.4, 11.4, t[0], y2 + 5.2, t[1], '#20313b', 1, .4); addObb(t[0], t[1], 6.5, 5.5, 0, y2 - 4, y2 + 6.6, 'l'); keepOut(...a, 14); keepOut(...t, 16);
    const p0 = new V3(a[0] + 5, y + 7.5, a[1]), p1 = new V3(t[0] - 7, y2 + 7.5, t[1]), mx = (p0.x + p1.x) / 2, mz = (p0.z + p1.z) / 2, my = Math.max((p0.y + p1.y) / 2, terrH(mx, mz) + 26), mid = new V3(mx, my, mz), py = terrH(mx, mz); vt(mx, mz).cyl(.8, 1.6, my - py + 1, mx, (my + py) / 2, mz, '#9aa29f').box(.6, .6, 8, mx, my + .6, mz, '#777');
    const line = (A, Bb, o) => { const d = new V3().subVectors(Bb, A), l = d.length(); h.add(new THREE.CylinderGeometry(.05, .05, l, 4), new THREE.Matrix4().compose(new V3().addVectors(A, Bb).multiplyScalar(.5).add(new V3(0, 0, o)), new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize()), new V3(1, 1, 1)), '#222'); }; for (const o of [2.4, -2.4]) { line(p0, mid, o); line(mid, p1, o); }
    for (const o of [2.4, -2.4]) { const q = new GB().box(2.2, 2.2, 2.6, 0, -2.8, 0, '#c8322b', .7).box(2.25, .9, 2.65, 0, -2.5, 0, '#15212a', 1, .2).box(.12, 2, .12, 0, -.9, 0, '#555').box(.8, .3, .2, 0, .05, 0, '#444').mesh(); scene.add(q); gondolas.push({ m: q, o, p: [p0, mid, p1], t: o > 0 ? 0 : 1, dir: o > 0 ? 1 : -1 }); } PLACE.cableLow = [a[0] - 1, a[1] + 7]; PLACE.cableTop = [t[0] - 9, t[1] - 8]; }
  // O'Hara's Battery gun on the ridge, St Michael's Cave mouth
  { const x = 92, z = 170, y = terrH(x, z), g = vt(x, z); g.cyl(5, 5.5, 3, x, y + 1, z, S2).box(3, 3, 5, x, y + 3.8, z, '#5d6a5c', .2).cyl(.35, .5, 13, x, y + 5.6, z + 8, '#4d594d', .3, 0, PI / 2 - .2); const cx = nodes.caves.x + 20, cz = -20, cy = nodes.caves.y; vt(cx, cz).box(5, 6, 9, cx, cy + 2, cz, S2).box(.3, 3.6, 4, cx - 2.6, cy + 1.8, cz, '#15110d'); addObb(cx, cz, 2.5, 4.5, 0, cy - 3, cy + 5, 'l'); keepOut(cx, cz, 10); PLACE.caves = [nodes.caves.x + 9, cz]; }
  // Catalan Bay village
  { const r = rng(12); for (let i = 0; i < 46; i++) { const x = 256 + r() * 34, z = -222 + r() * 130, w = 7 + r() * 3, rot = -PI / 2 + (r() - .5) * .3; if (terrH(x, z) > 1.7 && dist2(x, z, 262, -150) > 15 && canBuild(x, z, w, 8, rot, 2.4)) building(x, z, w, 8, rot, 2 + (r() * 2 | 0), { style: 0, color: pick(['#e8a0a0', '#f1cf6b', '#8fc3c9', '#f5efe2', '#e58f5e', '#a9c98c', '#d8a6cc'], r) }); } keepOut(262, -150, 13); PLACE.village = [262, -150]; }
  // Harbour: cranes, containers, warehouse, petrol station, garage, hospital, police station
  for (const [x, z] of [[-500, -446], [-420, -446], [-528, 60]]) { const g = vt(x, z), c = '#d9a522'; g.box(1, 14, 1, x, 10, z, c, .3).box(3, 2.5, 3, x, 16, z, c, .3).box(1, 1, 24, x, 20, z + 7, c, .3, 0, -.45).box(.06, 9, .06, x, 20, z + 17, '#333'); addObb(x, z, .8, .8, 0, 0, 18, 'l'); }
  { const r = rng(3); for (let i = 0; i < 12; i++) { const x = -480 + i * 9 + r() * 2, z = 96; if (r() < .7) for (let k = 0; k < 1 + r() * 2; k++) { vt(x, z).box(6, 2.5, 2.4, x, 4.45 + k * 2.55, z - .5, pick(['#a33a2c', '#2d5f8a', '#3f7a55', '#c98a2b'], r), .2); if (!k) addObb(x, z - .5, 3, 1.2, 0, 2, 7, 'l'); } } }
  const fixed = (key, x, z, w, d, rot, fl, o, txt, tc) => { const b = building(x, z, w, d, rot, fl, o); PLACE[key] = [b.front[0], b.front[1]]; const s = canvasTex(512, 96, (g) => { g.fillStyle = tc[0]; g.fillRect(0, 0, 512, 96); g.fillStyle = tc[1]; g.font = '700 62px "Barlow Condensed","Arial Narrow",Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, 52); }, false), m = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.5), new THREE.MeshStandardMaterial({ map: s, emissive: '#fff', emissiveMap: s, emissiveIntensity: .1 })); lights.push([m.material, .8, .08]); const p = b.W(0, d / 2 + .12); m.position.set(p[0], b.y0 + 3.8, p[1]); m.rotation.y = rot; scene.add(m); keepOut(b.front[0], b.front[1], 3); return b; };
  fixed('police', -218, -240, 14, 14, -PI / 2, 3, { style: 1, color: '#e7dcc0' }, 'POLICE', ['#12357a', '#fff']);
  fixed('hospital', -166, -120, 26, 14, PI / 2 + PI, 4, { style: 1, color: '#f2ede0' }, 'HOSPITAL', ['#f4f4f4', '#c01c1c']);
  fixed('spray', 20, -536.5, 18, 13, PI, 2, { style: 3, color: '#d9a13b', fh: 3.4 }, 'PEPE\'S RESPRAY', ['#c01c1c', '#ffe23c']);
  fixed('garage', -311, -238, 18, 13, PI / 2, 2, { style: 3, color: '#9fb0b5', fh: 3.4 }, 'LEVANT IMPORTS', ['#0f4a35', '#f3e3b0']);
  fixed('guns', 150, -528, 16, 11, PI, 2, { style: 3, color: '#8b6f5a', fh: 3.4 }, 'SURPLUS STORES', ['#33402a', '#e8dfae']);
  PLACE.dock = [-344, -120]; PLACE.pier = [-400, -120]; PLACE.beach = [246, -470]; PLACE.apes = [nodes.apes.x + 12, -40]; PLACE.kiosk = [-196, -372]; PLACE.top = [nodes.top.x + 10, 112]; PLACE.southport = [-190, 66];
  { const [x, z] = PLACE.kiosk, y = ground(x, z), g = vt(x, z); g.cyl(1.7, 1.7, 2.6, x, y + 1.3, z, '#e6a52c', .2, 0, 0, 0, 0, 8).cyl(.2, 2.5, 1.2, x, y + 3.2, z, '#b8322a', 0, 0, 0, 0, 0, 8).box(1.6, .9, .1, x, y + 1.6, z + 1.62, '#ffe0a0', .2, 1.3); addObb(x, z, 1.5, 1.5, 0, y - 1, y + 3, 'l'); }
  // Moored yachts and the freighter
  { const r = rng(44); for (const z0 of [-352, -240, -120, 0]) for (let x = -412; x < -350; x += 9) for (const s of [1, -1]) if (r() < .72 && !(z0 === -120 && x < -385)) { const z = z0 + s * 7.5, g = vt(x, z), l = 5 + r() * 3, c = pick(['#f4f4f0', '#f4f4f0', '#dfe8ee', '#234a78'], r); g.ball(1, x, .35, z, c, .6, 0, 1.3, .8, l * .55, 9).box(1.6, .7, l * .4, x, 1.2, z, '#f7f5ee', .5).box(1.65, .3, l * .3, x, 1.25, z, '#17242c', 1); if (r() < .6) g.cyl(.05, .07, 9, x, 5, z, '#d8d8d8', .5, 0, 0, 0, 0, 5).box(.1, .1, l * .45, x, 2.2, z - l * .2 * s, '#24508a'); addObb(x, z, 1.4, l * .55, 0, -3, 1.6, 'boat'); }
    const x = -760, z = 380, g = vt(x, z); g.box(12, 9, 64, x, 1.5, z, '#7a2a22', .2).box(12.1, 1.4, 64.1, x, 5.6, z, '#1f2428', .2).cyl(6, 6, 9, x, 1.5, z + 32, '#7a2a22', .2, 0, 0, 0, 0, 16).box(10, 9, 9, x, 10, z - 24, '#e9e4d6', .2).box(10.2, 1.4, 5, x, 13, z - 21.4, '#12202a', 1, .6).cyl(1.3, 1.5, 5, x, 16.5, z - 26, '#c9a227').box(.5, 11, .5, x, 11, z, '#d8b23a').box(.5, 11, .5, x, 11, z + 18, '#d8b23a').box(8, 2.6, 8, x, 7, z + 9, '#5a6a58'); addObb(x, z, 6, 38, 0, -5, 15, 'l'); PLACE.freighter = [x + 16, z]; }
}
function flag(x, y, z) { const t = canvasTex(96, 64, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 96, 64); g.fillStyle = '#d0202a'; g.fillRect(0, 44, 96, 20); g.fillRect(26, 22, 44, 18); g.fillRect(40, 10, 16, 14); g.fillRect(28, 15, 8, 8); g.fillRect(60, 15, 8, 8); g.fillStyle = '#e8b923'; g.fillRect(46, 40, 4, 16); }, false), m = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.8), new THREE.MeshStandardMaterial({ map: t, side: 2 })); m.position.set(x + 2.2, y, z); m.rotation.y = .3; scene.add(m); }

function instanced(key, gb, list, cast = true, colors) { const m = new THREE.InstancedMesh(gb.geo ? gb.geo() : gb, MAT.v, Math.max(1, list.length)); m.count = list.length; list.forEach((q, i) => { m.setMatrixAt(i, q); if (colors) m.setColorAt(i, _c.set(colors[i])); }); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); INST[key] = m; return m; }
// Low stone walls wherever a hill or coast road has a drop beside it
function roadWalls() {
  for (const e of edges) { if (e.kind !== 'hill' && e.kind !== 'coast') continue; for (const side of [1, -1]) for (let s = 13; s < e.len - 13; s += 4) { edgeAt(e, s + 2); const o = (e.hw + .9) * side, nx = -EP.tz, nz = EP.tx, x = EP.x + nx * o, z = EP.z + nz * o, f = (e.hw + 11) * side; if (terrH(EP.x + nx * f, EP.z + nz * f) > EP.y - 1.8 || PADS.some(p => dist2(p.x, p.z, x, z) < p.r + 1) || nearRoad(x, z).d < e.hw - .3) continue; const rot = Math.atan2(EP.tx, EP.tz), y = EP.y, a = Math.atan2(e.y[Math.min(e.n, (s / e.step | 0) + 1)] - e.y[s / e.step | 0], e.step); tile(x, z, 'v').box(.45, 1.5, 4.3, x, y + .1, z, '#c2b89f', 0, 0, -a, rot); addObb(x, z, .25, 2.15, rot, y - 2, y + .95, 'r'); } }
}
function furniture(r) {
  roadWalls();
  const lamps = [], boxes = [], bins = [], cones = [];
  for (const e of edges) { if (e.kind === 'runway' || e.kind === 'hill') continue; const gap = e.kind === 'main' ? 22 : 34, off = e.hw + (e.walk ? .5 : 1.2); let side = 1; for (let s = 14; s < e.len - 10; s += gap) { edgeAt(e, s); const nx = -EP.tz * side, nz = EP.tx * side, x = EP.x + nx * off, z = EP.z + nz * off; lamps.push(mat4(x, EP.y + .1, z, 0, Math.atan2(-nx, -nz))); lampPos.push({ x, y: EP.y, z, lx: x - nx * 1.6, lz: z - nz * 1.6, i: lamps.length - 1, up: true });
      if (e.walk && r() < .16) { const s2 = s + 6; if (s2 < e.len - 12) { edgeAt(e, s2); const bx = EP.x + nx * (e.hw + e.walk - .7), bz = EP.z + nz * (e.hw + e.walk - .7); boxes.push(mat4(bx, EP.y + .12, bz, 0, Math.atan2(-nx, -nz))); addObb(bx, bz, .45, .45, 0, EP.y - 1, EP.y + 2.4, 'p'); } } else if (e.walk && r() < .4) { edgeAt(e, s + 3); bins.push(mat4(EP.x + nx * (e.hw + .6), EP.y + .12, EP.z + nz * (e.hw + .6))); } side *= -1; } }
  instanced('lamp', new GB().cyl(.05, .09, 5.2, 0, 2.6, 0, '#2a3330', .4, 0, 0, 0, 0, 7).box(.07, .07, 1.7, 0, 5.15, .8, '#2a3330', .4).box(.3, .12, .55, 0, 5.1, 1.6, '#ffd79a', .3, 3), lamps);
  // Red phone box
  const pb = new GB(), rd = '#c4161c'; pb.box(.9, .12, .9, 0, .06, 0, '#7d0f13').box(.92, .35, .92, 0, 2.28, 0, rd, .5).box(.7, .12, .93, 0, 2.25, 0, '#f7f0d8', .3, .8).ball(.45, 0, 2.45, 0, rd, .5, 0, 1, .3, 1); for (const a of [1, -1]) for (const b of [1, -1]) pb.box(.1, 2.1, .1, a * .4, 1.1, b * .4, rd, .5); pb.box(.76, 2, .76, 0, 1.1, 0, '#2c3a40', 1, .15); for (let i = 0; i < 6; i++) pb.box(.86, .03, .86, 0, .4 + i * .3, 0, rd, .4); instanced('phone', pb, boxes);
  instanced('pillar', new GB().cyl(.24, .24, 1.3, 0, .65, 0, '#c4161c', .5).cyl(.3, .3, .12, 0, 1.34, 0, '#c4161c', .5).ball(.27, 0, 1.38, 0, '#c4161c', .5, 0, 1, .4, 1).cyl(.27, .27, .15, 0, .08, 0, '#111').box(.26, .05, .03, 0, 1.12, .24, '#111'), bins);
  // Lamp light pools: additive discs, only drawn at night
  const m = new THREE.MeshBasicMaterial({ map: TEX.glow, color: '#ffb45e', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), im = new THREE.InstancedMesh(new THREE.PlaneGeometry(13, 13), m, lampPos.length); lampPos.forEach((l, i) => im.setMatrixAt(i, mat4(l.lx, l.y + .2, l.lz, -PI / 2))); im.frustumCulled = false; im.renderOrder = 2; scene.add(im); INST.pool = im;
  // Runway barriers
  for (const z of [-742, -658]) { const g = new GB().box(12, .16, .1, -6, 1, 0, '#f2f2f2', .3); for (let i = 0; i < 6; i++) g.box(1, .17, .11, -1.5 - i * 2, 1, 0, '#d0202a', .3, .4); const b = g.mesh(), p = nodes.rwN; b.position.set(p.x + 6, 3.1, z); b.rotation.z = -1.35; scene.add(b); barriers.push(b); }
  // Beach umbrellas and palms are placed in plants()
}
function plants(r) {
  const palms = [], pines = [], bushes = [], tint = [], um = [], uc = [];
  const free = (x, z, m = 2) => { const q = nearRoad(x, z); return !(q.e && q.d < q.e.hw + q.e.walk + m) && !inBox(x, terrH(x, z) + 1, z, 1.5) && !KEEP.some(k => dist2(x, z, k[0], k[1]) < k[2] * .8); };
  for (let i = 0; i < 4200; i++) { const x = -300 + r() * 560, z = -470 + r() * 1300, h = terrH(x, z); if (h < 6 || (x < -108 && z < 180) || !free(x, z)) continue; const sl = Math.hypot(terrH(x + 3, z) - terrH(x - 3, z), terrH(x, z + 3) - terrH(x, z - 3)) / 6; if (sl > 1.5 || (x > 100 && x < 198 && z > -220 && z < 45)) continue;
    const s = .5 + r() * .75; if (r() < .13 && sl < 1.1) { pines.push(mat4(x, h - .3, z, 0, r() * 6, 0, .8 + r() * .6)); } else { bushes.push(mat4(x, h + s * .15, z, 0, r() * 6, 0, s * 1.5, s, s * 1.4)); tint.push(pick(['#8c9a5a', '#6f8148', '#a3a060', '#5f7343', '#b0a56a'], r)); } }
  for (const e of edges) if (['quay', 'coast', 'road'].includes(e.kind)) for (let s = 20; s < e.len - 14; s += 26) { edgeAt(e, s); for (const k of [1, -1]) { const o = e.hw + e.walk + 1.6, x = EP.x - EP.tz * o * k, z = EP.z + EP.tx * o * k; if (r() < .5 && terrH(x, z) > 1.5 && !inBox(x, EP.y + 2, z, 1.8) && nearRoad(x, z).d > 6) { palms.push(mat4(x, terrH(x, z) - .1, z, 0, r() * 6, 0, .85 + r() * .4)); addObb(x, z, .25, .25, 0, 0, terrH(x, z) + 6, 'p'); } } }
  for (const [x0, z0, n] of [[250, -470, 26], [252, -400, 16], [292, -150, 14]]) for (let i = 0; i < n; i++) { const x = x0 + r() * 16 - 6, z = z0 + (r() - .5) * 70, h = terrH(x, z); if (h > .4 && h < 3 && free(x, z)) { um.push(mat4(x, h, z, .06, r() * 6, 0)); uc.push(pick(['#e8483c', '#f2c230', '#2f86c4', '#f2f2ee', '#38a878'], r)); } }
  const leaf = new GB(); leaf.cyl(.13, .2, 6, 0, 3, 0, '#8a7456', 0, 0, .03, 0, 0, 7); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, c = Math.cos(a), s = Math.sin(a), w = .32, pts = [[0, 6], [1.1, 6.55], [2.1, 6.2], [2.8, 5.2]]; for (let k = 0; k < 3; k++) { const [d0, h0] = pts[k], [d1, h1] = pts[k + 1], w0 = k === 0 ? .1 : w, w1 = k === 2 ? .03 : w, P = (d, h, o) => [c * d - s * o, h, s * d + c * o]; leaf.quad(P(d0, h0, -w0), P(d1, h1, -w1), P(d1, h1, w1), P(d0, h0, w0), '#5d7a3a').quad(P(d0, h0, w0), P(d1, h1, w1), P(d1, h1, -w1), P(d0, h0, -w0), '#48632e'); } } instanced('palm', leaf, palms);
  const blob = (sq, seed) => { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .78 + .44 * noise2(x * 2.3 + seed + 9, y * 2.3 + z * 1.7 + 9); p.setXYZ(i, x * k, y * k * sq, z * k); g.attributes.normal.setXYZ(i, x, y * 1.2, z); } return g; };
  instanced('pine', new GB().cyl(.12, .2, 4, 0, 2, 0, '#6b5540', 0, 0, 0, 0, .05, 6).add(blob(.5, 1), mat4(0, 4.6, 0, 0, 0, 0, 2.3), '#4a5f33').add(blob(.5, 5), mat4(.9, 5.5, .4, 0, 0, 0, 1.4), '#5b7040').add(blob(.5, 3), mat4(-.8, 3.9, -.6, 0, 0, 0, 1.3), '#42562e'), pines);
  { const gb = new GB().add(blob(.72, 7), null, '#fff'); for (let i = 0; i < gb.c.length; i += 3) { const k = .55 + .45 * smooth(-.6, .5, gb.p[i + 1]) + .12 * hash2(i, 3); gb.c[i] *= k; gb.c[i + 1] *= k; gb.c[i + 2] *= k; } instanced('bush', gb, bushes, false, tint); }
  instanced('brolly', new GB().cyl(.03, .03, 2.2, 0, 1.1, 0, '#ddd', .3, 0, 0, 0, 0, 5).cyl(.05, 1.4, .55, 0, 2.2, 0, '#fff', 0, 0, 0, 0, 0, 9).box(.6, .06, 1.7, 1.2, .3, 0, '#fff'), um, true, uc);
}
function buildSea() {
  const w = 256, h = 512, a = new Uint8Array(w * h * 4); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let y = terrH(-1000 + i / w * 1500, -1100 + j / h * 2050); const k = (j * w + i) * 4; a[k] = clamp((y + 10) * 20, 0, 255); a[k + 3] = 255; } const dt = new THREE.DataTexture(a, w, h); dt.magFilter = dt.minFilter = THREE.LinearFilter; dt.needsUpdate = true;
  const P = [0, 0, 0], I = [], A = 72, R = 46; for (let j = 1; j <= R; j++) { const r = Math.pow(j / R, 3.4) * 5200 + j * 1.6; for (let i = 0; i < A; i++) P.push(Math.cos(i / A * TAU) * r, 0, Math.sin(i / A * TAU) * r); } for (let i = 0; i < A; i++) I.push(0, 1 + (i + 1) % A, 1 + i); for (let j = 0; j < R - 1; j++) for (let i = 0; i < A; i++) { const p = 1 + j * A + i, q = 1 + j * A + (i + 1) % A; I.push(p, q, p + A, q, q + A, p + A); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
  sea = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: 2, uniforms: { uT: U.time, uTop: U.top, uHor: U.hor, uSun: U.sunDir, uSunC: U.sunCol, uNight: U.night, nrm: { value: TEX.wave }, dep: { value: dt } },
    vertexShader: `uniform float uT; varying vec3 wp; void main(){ vec4 w = modelMatrix*vec4(position,1.); w.y += (sin(w.x*.21+uT*1.1)+sin(w.z*.17-uT*.9+w.x*.06))*.16; wp=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float uT,uNight; uniform vec3 uTop,uHor,uSun,uSunC; uniform sampler2D nrm,dep; varying vec3 wp;
      void main(){ vec3 V=cameraPosition-wp; float D=length(V); V/=D; float far=clamp(D/700.,0.,1.);
      vec2 n=(texture2D(nrm,wp.xz*.045+vec2(uT*.02,uT*.013)).xy+texture2D(nrm,wp.zx*.019-vec2(uT*.011,uT*.017)).xy+texture2D(nrm,wp.xz*.006+vec2(uT*.004)).xy)/1.5-1.;
      vec3 N=normalize(vec3(n.x*mix(.55,.22,far),1.,n.y*mix(.55,.22,far))); vec3 R=reflect(-V,N); R.y=abs(R.y);
      float F=.03+.97*pow(1.-max(dot(N,V),0.),5.); F=min(F,.75); vec3 sky=mix(uHor,uTop,pow(clamp(R.y,0.,1.),.5));
      float h=-6.; vec2 duv=(wp.xz-vec2(-1000.,-1100.))/vec2(1500.,2050.); if(duv.x>0.&&duv.x<1.&&duv.y>0.&&duv.y<1.) h=texture2D(dep,duv).r*12.75-10.;
      float shal=smoothstep(-7.,-.4,h); float L=dot(uHor,vec3(.4)); vec3 body=mix(vec3(.004,.045,.085),vec3(.05,.30,.30),shal)*(L*1.6+.04);
      vec3 c=mix(body,sky,F); float s=max(dot(R,uSun),0.); c+=uSunC*(pow(s,420.)*5.+pow(s,60.)*.22);
      float foam=smoothstep(-1.5,-.15,h+sin(uT*.9+wp.x*.12+wp.z*.1)*.35)*smoothstep(-.02,.22,n.x+n.y+.12); c=mix(c,vec3(L*1.7+.05),foam*.7);
      c=mix(c,uHor,smoothstep(500.,3600.,D)); gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); sea.frustumCulled = false; scene.add(sea);
}
const waveH = (x, z) => (Math.sin(x * .21 + U.time.value * 1.1) + Math.sin(z * .17 - U.time.value * .9 + x * .06)) * .16;
function buildSky() {
  sky = new THREE.Mesh(new THREE.SphereGeometry(4500, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uT: U.time, uTop: U.top, uHor: U.hor, uSun: U.sunDir, uSunC: U.sunCol, uNight: U.night, nrm: { value: TEX.cloudNoise = TEX.detail } },
    vertexShader: `varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,
    fragmentShader: `uniform float uT,uNight; uniform vec3 uTop,uHor,uSun,uSunC; uniform sampler2D nrm; varying vec3 d;
      float h(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); }
      void main(){ vec3 v=normalize(d); float y=max(v.y,0.); vec3 c=mix(uHor,uTop,pow(y,.48)); float s=max(dot(v,uSun),0.);
      c+=uSunC*(pow(s,1800.)*18.+pow(s,24.)*.16+pow(s,5.)*.07);
      if(v.y>.02){ vec2 q=v.xz/(v.y+.12); float n=texture2D(nrm,q*.09+uT*.0006).r*.6+texture2D(nrm,q*.23-uT*.0009).r*.4; float k=smoothstep(.735,.9,n)*smoothstep(.02,.2,v.y); vec3 cc=mix(uHor*1.15+uSunC*.12,uHor*.7,smoothstep(.8,.95,n)); c=mix(c,cc,k*.75);
      vec3 g=floor(v*210.); float st=step(.9975,h(g))*uNight*(1.-k); c+=st*vec3(.8,.85,1.)*h(g+1.); vec3 m=normalize(vec3(-.45,.55,.5)); c+=smoothstep(.9994,.9996,dot(v,m))*uNight*vec3(1.1,1.05,.95)+pow(max(dot(v,m),0.),60.)*uNight*.05; }
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); sky.frustumCulled = false; sky.renderOrder = -1; scene.add(sky);
  // The Levanter: a banner cloud off the ridge, streaming west
  clouds = []; const m = new THREE.SpriteMaterial({ map: TEX.cloud, transparent: true, opacity: .62, depthWrite: false, fog: true }); for (let i = 0; i < 13; i++) { const s = new THREE.Sprite(m); s.scale.set(230, 74, 1); clouds.push({ s, z: -400 + i * 48, o: i * .37 % 1 }); scene.add(s); } clouds.mat = m;
  hemi = new THREE.HemisphereLight('#cfe4f5', '#8d7f68', 1); scene.add(hemi);
  sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); const c = sun.shadow.camera; c.left = c.bottom = -62; c.right = c.top = 62; c.near = 10; c.far = 420; sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; scene.add(sun, sun.target);
}
function backdrop() {
  // La Linea, the hills behind Algeciras and Jebel Musa across the Strait
  const g = new GB(), r = rng(8); for (let i = 0; i < 90; i++) { const x = -330 + r() * 590, z = -925 - r() * 150, h = 6 + r() * 14; g.box(10 + r() * 12, h, 10 + r() * 8, x, 3 + h / 2, z, pick(['#efe9dc', '#e2d4bc', '#f4f2ec', '#d8b99a'], r)); } g.box(900, 1, 1200, 0, 2.4, -1700, '#a89f78');
  const ridge = (x0, z0, x1, z1, hh, n, col, seed) => { let p = null; for (let i = 0; i <= n; i++) { const t = i / n, h = Math.sin(t * PI) ** .6 * hh * (.45 + fbm(t * 9 + seed, seed, 4) * 1.1), q = [lerp(x0, x1, t), h, lerp(z0, z1, t)]; if (p) { const a = [p[0], -5, p[2]], b = [q[0], -5, q[2]]; g.quad(a, b, q, p, col).quad(b, a, p, q, col); } p = q; } };
  const m = g.mesh(MAT.v, false); m.receiveShadow = false; scene.add(m);
  const far = new GB(), g0 = g; const R = (...a) => { const keep = [g0.p, g0.n, g0.c, g0.u, g0.g]; g0.p = far.p; g0.n = far.n; g0.c = far.c; g0.u = far.u; g0.g = far.g; ridge(...a);[g0.p, g0.n, g0.c, g0.u, g0.g] = keep; };
  R(-1100, 3600, 1900, 3300, 620, 60, '#fff', 3); R(-3200, -1700, -2500, 1700, 420, 50, '#fff', 8); R(-2600, -3000, 1500, -3200, 380, 50, '#fff', 5);
  const fm = new THREE.Mesh(far.geo(), new THREE.MeshBasicMaterial({ fog: false, color: '#89a' })); fm.frustumCulled = false; scene.add(fm); backdrop.mat = fm.material;
  const sp = new THREE.PlaneGeometry(560, 2200, 14, 40); sp.rotateX(-PI / 2); sp.translate(-1230, 0, 0); const q = sp.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i); q.setY(i, terrH(x, z) + Math.max(0, -1010 - x) * .22 * fbm(x * .01, z * .008)); } sp.computeVertexNormals(); const s = new THREE.Mesh(sp, new THREE.MeshStandardMaterial({ map: TEX.detail, color: '#b5a877', roughness: 1 })); scene.add(s);
  const b = new GB(); for (let i = 0; i < 34; i++) { const z = -420 + r() * 900, x = -1050 - r() * 110; b.box(12, 8 + r() * 10, 12, x, terrH(x, z) + 6, z, pick(['#f4f0e6', '#e8d8bc'], r), 0, .1); } scene.add(b.mesh(MAT.v, false)); PLACE.spain = [-940, 60];
}

// ---- Time of day -----------------------------------------------------------
const K = { top: ['#02040c', '#2c4a7c', '#2b6cb8'].map(s => new THREE.Color(s)), hor: ['#0b1224', '#f0905a', '#b4d2e6'].map(s => new THREE.Color(s)), sun: ['#000', '#ff8a48', '#fff0d8'].map(s => new THREE.Color(s)) };
const mix3 = (out, k, d, n) => out.copy(k[1]).lerp(k[2], d).lerp(k[0], n);
let dayF = 1, nightF = 0;
function setTime(h) {
  const a = (h - 6) / 12 * PI, el = Math.sin(a), sd = U.sunDir.value.set(Math.cos(a), el * .85, .5).normalize(); dayF = smooth(.04, .42, el); nightF = 1 - smooth(-.22, .05, el);
  mix3(U.top.value, K.top, dayF, nightF); mix3(U.hor.value, K.hor, dayF, nightF); mix3(U.sunCol.value, K.sun, dayF, nightF); U.night.value = nightF; U.glow.value = lerp(.12, 2.1, smooth(.35, 0, el));
  scene.fog.color.copy(U.hor.value); backdrop.mat.color.copy(U.hor.value).lerp(U.top.value, .38).multiplyScalar(.93);
  const lit = smooth(.3, -.02, el); for (const [m, k, b = 0] of lights) m.emissiveIntensity = b + k * lit; INST.pool.material.opacity = lit * .8; INST.pool.visible = lit > .02;
  const moon = nightF > .5; sun.userData.dir = (sun.userData.dir || new V3()); if (moon) sun.userData.dir.set(-.45, .7, .5).normalize(); else sun.userData.dir.copy(sd).setY(Math.max(sd.y, .12)).normalize();
  sun.color.set(moon ? '#9db8ff' : '#fff'); if (!moon) sun.color.lerpColors(K.sun[1], K.sun[2], dayF); sun.intensity = moon ? 1.3 * smooth(.5, .9, nightF) : 3.3 * smooth(-.1, .2, el);
  hemi.color.copy(U.hor.value).lerp(U.top.value, .4); hemi.color.lerp(_c.set('#fff'), .35 * dayF).lerp(_c.set('#51658f'), nightF); hemi.groundColor.set('#a08f74').multiplyScalar(lerp(.3, 1, 1 - nightF)); hemi.intensity = lerp(1.9, 1.5, dayF) + nightF * 1.6;
  clouds.mat.color.copy(U.hor.value).lerp(_c.set('#fff'), .7 * dayF).multiplyScalar(nightF > .5 ? 1.6 : 1);
}
function worldTick(dt, cam) {
  U.time.value += dt; sea.position.set(cam.x, 0, cam.z); for (const c of clouds) { const t = (U.time.value * .008 + c.o) % 1; c.s.position.set(80 - t * 260, 228 + Math.sin(c.z) * 12 - t * 18, c.z); const k = .7 + t * .7; c.s.scale.set(230 * k, 74 * k, 1); c.s.material = clouds.mat; }
  for (const g of gondolas) { g.t += g.dir * dt / 46 * (g.wait > 0 ? 0 : 1); if (g.wait > 0) g.wait -= dt; if (g.t > 1) { g.t = 1; g.dir = -1; g.wait = 8; } if (g.t < 0) { g.t = 0; g.dir = 1; g.wait = 8; } const [a, b, c] = g.p, t = g.t * 2; g.m.position.lerpVectors(t < 1 ? a : b, t < 1 ? b : c, t < 1 ? t : t - 1); g.m.position.z += g.o; g.m.position.y -= Math.sin((t % 1) * PI) * 3; }
}
