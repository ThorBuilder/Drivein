'use strict';
// Simulation: player, vehicles, traffic, pedestrians, police, combat, wildlife.
const G = { mode: 'title', cash: 40, heat: 0, wanted: 0, seen: 0, clock: 10, vehicles: [], peds: [], pickups: [], apes: [], shake: 0, stats: { packets: [] }, traffic: 13, crowd: 20, freezeTime: false };
const IN = { mx: 0, my: 0, run: 0, jump: 0, fire: 0, gas: 0, brake: 0, hand: 0, horn: 0, act: 0, lookX: 0, lookY: 0, touch: false };
const CAM = { yaw: 0, pitch: .16, idle: 9, dist: 4, pos: new V3(), look: new V3() };
let P; // the player
const WEAP = { fist: { name: 'Fists', rate: .38 }, pistol: { name: 'Pistol', rate: .3, dmg: 34, range: 60, spread: .012 }, smg: { name: 'SMG', rate: .095, dmg: 17, range: 50, spread: .035 } };

// ---- Particles: one draw call, premultiplied so fire adds and smoke covers --
const FX = { n: 420, i: 0, a: [] };
function initFx() {
  const g = new THREE.BufferGeometry(); for (const [k, s] of [['position', 3], ['col', 4], ['size', 1]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(FX.n * s), s).setUsage(THREE.DynamicDrawUsage));
  FX.pts = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { t: { value: TEX.glow }, h: { value: 800 } },
    vertexShader: 'attribute vec4 col; attribute float size; varying vec4 c; uniform float h; void main(){ c=col; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=min(size*h/max(-p.z,.1),260.); }',
    fragmentShader: 'uniform sampler2D t; varying vec4 c; void main(){ float a=texture2D(t,gl_PointCoord).a; gl_FragColor=vec4(c.rgb*a,c.a*a); }' })); FX.pts.frustumCulled = false; FX.pts.renderOrder = 5; scene.add(FX.pts);
  for (let i = 0; i < FX.n; i++) FX.a.push({ l: 0 });
}
function puff(x, y, z, vx, vy, vz, life, size, grow, r, g, b, opaque, grav = 0) { const p = FX.a[FX.i = (FX.i + 1) % FX.n]; Object.assign(p, { x, y, z, vx, vy, vz, l: life, L: life, s: size, grow, r, g, b, o: opaque, grav }); }
const smoke = (x, y, z, d = .3) => puff(x, y, z, rand(-.4, .4), rand(1, 2.2), rand(-.4, .4), rand(1, 2), .7, 1.4, d, d, d, .55);
const fire = (x, y, z) => puff(x + rand(-.4, .4), y, z + rand(-.4, .4), rand(-.3, .3), rand(1.5, 3), rand(-.3, .3), rand(.3, .7), rand(.7, 1.3), -.5, 1.6, .62, .12, .1);
const spark = (x, y, z, n = 6, r = 2, g = 1.3, b = .5) => { for (let i = 0; i < n; i++) puff(x, y, z, rand(-4, 4), rand(1, 5), rand(-4, 4), rand(.15, .4), .1, 0, r, g, b, 0, 12); };
const splash = (x, z, n = 5, s = 1) => { const k = .35 + dayF * .6; for (let i = 0; i < n; i++) puff(x + rand(-1, 1) * s, .2, z + rand(-1, 1) * s, rand(-1, 1) * s, rand(1, 3) * s, rand(-1, 1) * s, rand(.4, .9), .5 * s, 1, k, k, k, .7, 6); };
function fxTick(dt) {
  const { position: p, col: c, size: s } = FX.pts.geometry.attributes; for (let i = 0; i < FX.n; i++) { const q = FX.a[i]; if (q.l > 0) { q.l -= dt; q.vy -= q.grav * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.s += q.grow * dt; const f = Math.max(0, q.l / q.L), a = q.o * f; p.setXYZ(i, q.x, q.y, q.z); s.setX(i, Math.max(0, q.s)); const k = q.o > .3 ? a : f; c.setXYZW(i, q.r * k, q.g * k, q.b * k, a); } else s.setX(i, 0); } p.needsUpdate = c.needsUpdate = s.needsUpdate = true;
}

// ---- Vehicles --------------------------------------------------------------
let wheelInst; const WHEELS = 220;
class Vehicle {
  constructor(type, x, z, yaw = 0, color) {
    this.t = VT[type]; this.type = type; this.color = color || pick(this.t.cols); this.x = x; this.z = z; this.y = this.t.boat ? 0 : ground(x, z); this.yaw = yaw; this.vx = this.vz = this.vy = 0; this.pitch = this.roll = 0; this.th = this.st = this.hb = 0; this.spin = 0; this.steer = 0; this.hp = this.t.hp; this.stuck = 0;
    this.g = new THREE.Group(); this.g.rotation.order = 'YXZ'; this.m = new THREE.Mesh(vehicleGeo(type, this.color), MAT.v); this.m.castShadow = true; this.m.receiveShadow = true; this.g.add(this.m); scene.add(this.g); G.vehicles.push(this); this.sync();
  }
  get f() { return this.vx * Math.sin(this.yaw) + this.vz * Math.cos(this.yaw); }
  get speed() { return Math.hypot(this.vx, this.vz); }
  seat(h) { this.rider = h; this.g.add(h.root); h.root.rotation.set(0, 0, 0); if (this.t.boat) h.root.position.set(0, .45, this.t.police ? -1.4 : -1.05); else h.root.position.set(0, .12, -.36); }
  unseat() { if (this.rider) { this.g.remove(this.rider.root); this.rider = null; } }
  damage(d, by) { if (this.dead) return; this.hp -= d * (this.armor || 1); if (this.god) this.hp = Math.max(this.hp, 20); if (this.hp <= 0) { this.hp = 0; this.fuse ??= this.type === 'moped' ? .1 : 3; } if (by === P && this.t.police) crime(14); }
  explode() {
    if (this.dead) return; this.dead = true; explosion(this.x, this.y + .8, this.z, this); this.m.geometry = vehicleGeo(this.type, '#1a1715'); this.m.material = MAT.burnt ||= new THREE.MeshStandardMaterial({ color: '#1c1917', roughness: 1 }); this.vy = 5; this.air = true; this.ai = null; this.lamp && (this.lamp.visible = false);
    if (this.rider && this.rider !== P.human) this.unseat(); if (P.veh === this) { exitVehicle(true); hurtPlayer(200); } this.deadT = 0;
  }
  sync() { this.g.position.set(this.x, this.y, this.z); this.g.rotation.set(this.pitch, this.yaw, this.roll); }
  update(dt) {
    const t = this.t, sy = Math.sin(this.yaw), cy = Math.cos(this.yaw); let vf = this.vx * sy + this.vz * cy, vr = -this.vx * cy + this.vz * sy;
    if (this.dead) { this.th = 0; this.hb = 1; this.deadT += dt; if (this.deadT < 9 && Math.random() < dt * 22) { fire(this.x, this.y + .7, this.z); smoke(this.x, this.y + 1.4, this.z, .06); } }
    else if (this.fuse !== undefined) { this.fuse -= dt; if (Math.random() < dt * 40) fire(this.x + sy * 1.3, this.y + 1, this.z + cy * 1.3); if (this.fuse <= 0) this.explode(); }
    else if (this.hp < t.hp * .4 && Math.random() < dt * 12) smoke(this.x + sy * t.L * .35, this.y + 1, this.z + cy * t.L * .35, this.hp < t.hp * .2 ? .06 : .35);
    const th = this.air && !t.boat ? 0 : this.th;
    if (!t.boat) { const surf = this.offroad ? .72 : 1; vf += th * t.acc * (th * vf < 0 ? 2.3 : 1 - clamp(Math.abs(vf) / (th < 0 ? 9 : t.max * surf), 0, 1)) * dt; if (!th) vf *= Math.exp(-dt * .35); vf -= Math.sign(vf) * Math.min(Math.abs(vf), (this.parked || !this.driver ? 7 : .5) * dt); if (this.hb) vf -= Math.sign(vf) * Math.min(Math.abs(vf), 9 * dt); if (!this.air) vf += Math.sin(this.pitch) * 9.8 * .45 * (this.driver ? 1 : 0) * dt; }
    else { vf += th * t.acc * (1 - clamp(Math.abs(vf) / (th < 0 ? 7 : t.max), 0, 1)) * dt; vf *= Math.exp(-dt * .28); }
    const slip = this.hb && !t.boat ? 1.5 : t.grip * (this.offroad ? .75 : 1); if (!this.air || t.boat) vr *= Math.exp(-slip * dt); this.drift = Math.abs(vr);
    this.steer = damp(this.steer, this.st, 9, dt); const k = t.boat ? clamp(vf / 12, -.6, 1) * 1.05 / (1 + Math.abs(vf) * .012) : clamp(vf / 7, -1, 1) * (t.bike ? 2.5 : 2.05) / (1 + Math.abs(vf) * (this.hb ? .02 : .052)); if (!this.air || t.boat) this.yawV = damp(this.yawV || 0, -this.steer * k * (this.hb ? 1.35 : 1), 12, dt); this.yaw += this.yawV * dt;
    // Velocity keeps world direction so quick turns slide
    this.vx = vf * sy - vr * cy; this.vz = vf * cy + vr * sy; this.x += this.vx * dt; this.z += this.vz * dt; this.collide(dt);
    const s2 = Math.sin(this.yaw), c2 = Math.cos(this.yaw);
    if (t.boat) {
      const wy = waveH(this.x, this.z), pl = clamp(vf / t.max, 0, 1); this.y = damp(this.y, wy + pl * .25, 6, dt); this.pitch = damp(this.pitch, -.1 * smooth(0, .5, pl) + Math.sin(U.time.value * 3 + this.x) * .025 * (1 + pl * 2), 4, dt); this.roll = damp(this.roll, this.steer * pl * .3 + Math.sin(U.time.value * 1.4 + this.z) * .03, 4, dt);
      if (Math.abs(vf) > 4 && Math.random() < dt * Math.abs(vf) * 2.2) { splash(this.x - s2 * t.L * .55, this.z - c2 * t.L * .55, 2, .9 + pl); if (pl > .3) splash(this.x + s2 * t.L * .2, this.z + c2 * t.L * .2, 1, 1.4); }
    } else {
      const a = t.wb / 2, w = t.bike ? .15 : t.W / 2, gf = ground(this.x + s2 * a, this.z + c2 * a), gb = ground(this.x - s2 * a, this.z - c2 * a), gr = ground(this.x - c2 * w, this.z + s2 * w), gl = ground(this.x + c2 * w, this.z - s2 * w), gy = Math.max((gf + gb) / 2, (gl + gr) / 2 - .1); this.offroad = !onRoad;
      if (gy < -1.1) { this.sink = (this.sink || 0) + dt; if (this.sink < .1) { splash(this.x, this.z, 26, 2); AU.play('splash', this); } this.y = damp(this.y, -1.2 - this.sink * .5, 3, dt); this.vx *= Math.exp(-3 * dt); this.vz *= Math.exp(-3 * dt); this.pitch = damp(this.pitch, .35, 1, dt); if (this.sink > 1.2 && P.veh === this) exitVehicle(true); if (this.sink > 5) this.gone = true; this.sync(); return; }
      if (this.y > gy + .25 || this.air) { this.vy -= 20 * dt; this.y += this.vy * dt; this.air = true; if (this.y <= gy) { if (this.vy < -9) { this.damage(-this.vy * 1.5); AU.play('crash', this, .6); if (P.veh === this) G.shake = .4; } this.y = gy; this.vy = 0; this.air = false; } } else { const oy = this.y; this.y = damp(this.y, gy, 22, dt); this.vy = clamp((this.y - oy) / dt, -4, 9) * .8; }
      const lean = t.bike ? this.steer * clamp(vf / 12, 0, 1) * .5 : -vr * .012 - this.steer * clamp(vf / 25, 0, 1) * -.05; if (!this.air) { this.pitch = damp(this.pitch, Math.atan2(gb - gf, t.wb) - th * .02, 14, dt); this.roll = damp(this.roll, Math.atan2(gl - gr, w * 2) * (t.bike ? .2 : 1) * -1 + lean, 12, dt); }
      this.spin += vf * dt / t.wr; if (this.drift > 4.5 && !this.air && Math.random() < dt * 30) smoke(this.x - s2 * a, this.y + .15, this.z - c2 * a, .55);
    }
    this.sync();
  }
  collide(dt) {
    const t = this.t, s = Math.sin(this.yaw), c = Math.cos(this.yaw), r = t.W / 2, o = t.L / 2 - r;
    for (const k of t.bike ? [0] : [o, 0, -o]) { const px = this.x + s * k, pz = this.z + c * k;
      let blocked = pushOut(px, pz, r, this.y + .5, this.y + 1.3); if (blocked && HIT.o.tag === 'p' && this.speed < 2) blocked = true;
      if (blocked) { this.x += HIT.x - px; this.z += HIT.z - pz; this.bump(HIT.nx, HIT.nz, k); }
      const gy = ground(px + this.vx * dt * 2, pz + this.vz * dt * 2);
      if (t.boat ? gy > -.75 : gy - this.y > 1.25 && !this.air) { const e = 1.5, gx = ground(px + e, pz) - ground(px - e, pz), gz = ground(px, pz + e) - ground(px, pz - e), l = Math.hypot(gx, gz); if (l > .05) { this.x -= gx / l * Math.max(.05, this.speed * dt); this.z -= gz / l * Math.max(.05, this.speed * dt); this.bump(-gx / l, -gz / l, k); } } }
    if (Math.abs(this.x) > 1035 || Math.abs(this.z) > 1090) { this.x = clamp(this.x, -1035, 1035); this.z = clamp(this.z, -1090, 1090); this.vx *= -.3; this.vz *= -.3; }
    // Lamp posts snap
    if (this.speed > 3 && !t.boat) for (const l of lampPos) if (l.up && Math.abs(l.x - this.x) < 4 && dist2(l.x, l.z, this.x + s * o, this.z + c * o) < r + .15) { l.up = false; INST.lamp.setMatrixAt(l.i, mat4(l.x, l.y + .15, l.z, PI / 2 - .05, this.yaw, 0)); INST.lamp.instanceMatrix.needsUpdate = true; INST.pool.setMatrixAt(l.i, mat4(0, -50, 0, 0, 0, 0, 0)); INST.pool.instanceMatrix.needsUpdate = true; spark(l.x, l.y + 1, l.z, 12); this.vx *= .72; this.vz *= .72; this.damage(6); AU.play('crash', this, .6); if (P.veh === this) crime(4); }
  }
  bump(nx, nz, k) {
    const vn = this.vx * nx + this.vz * nz; if (vn >= 0) return; const hit = -vn; this.vx -= vn * nx * 1.25; this.vz -= vn * nz * 1.25; const side = -Math.cos(this.yaw) * nx + Math.sin(this.yaw) * nz; this.yawV = (this.yawV || 0) - side * Math.sign(k) * Math.min(hit * .12, 1.2);
    if (hit > 4) { this.damage((hit - 4) * (this.driver === P ? .8 : .5)); AU.play('crash', this, clamp(hit / 16, .2, 1)); spark(this.x - nx * this.t.W * .6, this.y + .6, this.z - nz * this.t.W * .6, 5); if (P.veh === this) { G.shake = Math.min(.6, hit * .03); if (hit > 16) hurtPlayer((hit - 16) * 1.5); } }
  }
  remove() { this.unseat(); scene.remove(this.g); this.blue && scene.remove(this.blue); const i = G.vehicles.indexOf(this); if (i >= 0) G.vehicles.splice(i, 1); }
}
function vehicleContacts() {
  const V = G.vehicles; for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) { const a = V[i], b = V[j]; if (Math.abs(a.x - b.x) > 11 || Math.abs(a.z - b.z) > 11 || Math.abs(a.y - b.y) > 2.5) continue;
    const oa = a.t.bike ? [0] : [a.t.L / 2 - a.t.W / 2, 0, a.t.W / 2 - a.t.L / 2], ob = b.t.bike ? [0] : [b.t.L / 2 - b.t.W / 2, 0, b.t.W / 2 - b.t.L / 2], R = (a.t.W + b.t.W) / 2;
    for (const p of oa) for (const q of ob) { const dx = b.x + Math.sin(b.yaw) * q - a.x - Math.sin(a.yaw) * p, dz = b.z + Math.cos(b.yaw) * q - a.z - Math.cos(a.yaw) * p, d = Math.hypot(dx, dz); if (d >= R || d < .01) continue; const nx = dx / d, nz = dz / d, m = a.t.mass + b.t.mass, wa = b.t.mass / m, wb = a.t.mass / m, pen = R - d; a.x -= nx * pen * wa; a.z -= nz * pen * wa; b.x += nx * pen * wb; b.z += nz * pen * wb;
      const rv = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz; if (rv < 0) { const J = -rv * 1.25; a.vx -= nx * J * wa; a.vz -= nz * J * wa; b.vx += nx * J * wb; b.vz += nz * J * wb; const hit = -rv; a.yawV = (a.yawV || 0) + rand(-.05, .05) * hit; b.yawV = (b.yawV || 0) + rand(-.05, .05) * hit; if (hit > 4) { a.damage((hit - 4) * wa * (a === P.veh ? .7 : 1.2), b.driver); b.damage((hit - 4) * wb * (b === P.veh ? .7 : 1.2), a.driver); AU.play('crash', a, clamp(hit / 16, .2, 1)); spark((a.x + b.x) / 2, a.y + .6, (a.z + b.z) / 2, 6); if (a === P.veh || b === P.veh) { G.shake = Math.min(.5, hit * .025); const o = a === P.veh ? b : a; if (o.ai) { o.ai.angry = 3; const me = P.veh, k = me === a ? 1 : -1; if (o.t.police) { if ((me.vx * nx + me.vz * nz) * k > 5 + Math.abs(o.vx * nx + o.vz * nz)) crime(16); } else if (hit > 9) crime(3); } } } } } }
}
function drawWheels() {
  let n = 0; const put = (v, x, z, st) => { const r = v.t.wr; _e.set(v.spin, st, 0, 'YXZ'); _q.setFromEuler(_e); _p.set(x, r, z); _s.set(v.t.bike ? .13 : .34, r, r); _m.compose(_p, _q, _s); wheelInst.setMatrixAt(n++, _m.premultiply(v.g.matrixWorld)); };
  for (const v of G.vehicles) { if (v.t.boat || v.dead || n > WHEELS - 4) continue; v.g.updateMatrixWorld(); const a = v.t.wb / 2, w = v.t.W / 2 - .1, st = -v.steer * .5; if (v.t.bike) { put(v, 0, a, st); put(v, 0, -a, 0); } else { put(v, w, a, st); put(v, -w, a, st); put(v, w, -a, 0); put(v, -w, -a, 0); } } wheelInst.count = n; wheelInst.instanceMatrix.needsUpdate = true;
}

// ---- Traffic ---------------------------------------------------------------
const CRUISE = { spur: 5, main: 5.5, town: 9, cross: 7, quay: 13, ware: 13, villa: 10, coast: 14, road: 12, hill: 9, runway: 14 };
function trafficAI(v, dt) {
  const a = v.ai, t = { x: 0, z: 0 }, e = a.e; edgeAt(e, a.s); const along = ((v.x - EP.x) * EP.tx + (v.z - EP.z) * EP.tz); a.s += along * .6;
  const look = 5 + v.speed * .55; let le = e, ls = a.s + a.dir * look, ld = a.dir; const over = a.dir > 0 ? ls - e.len : -ls;
  if (over > 0) { a.next ||= nextEdge(e, a.dir); le = a.next.e; ld = a.next.dir; ls = ld > 0 ? over : le.len - over; }
  if (a.dir > 0 ? a.s >= e.len - .5 : a.s <= .5) { const n = a.next || nextEdge(e, a.dir); a.e = n.e; a.dir = n.dir; a.s = n.dir > 0 ? .6 : n.e.len - .6; a.next = null; }
  edgeAt(le, ls); t.x = EP.x - EP.tz * ld * 2.1; t.z = EP.z + EP.tx * ld * 2.1;
  const dA = angDiff(v.yaw, Math.atan2(t.x - v.x, t.z - v.z)); v.st = clamp(-dA * 1.9, -1, 1); let want = CRUISE[le.kind] * (a.fast || 1); want *= 1 - clamp(Math.abs(dA) * .9, 0, .65); if (a.panic > 0) { a.panic -= dt; want *= 1.9; }
  // Brake for whatever is ahead
  const s = Math.sin(v.yaw), c = Math.cos(v.yaw), reach = 5 + v.speed * .9; let block = 0; const chk = (x, z, r) => { const dx = x - v.x, dz = z - v.z, f = dx * s + dz * c; if (f > 0 && f < reach + v.t.L / 2 && Math.abs(dx * c - dz * s) < r) block = Math.max(block, 1 - (f - v.t.L / 2 - 1.5) / reach); };
  for (const o of G.vehicles) if (o !== v) chk(o.x, o.z, 1.7); if (!P.veh) chk(P.x, P.z, 1.5); for (const p of G.peds) if (!p.down) chk(p.x, p.z, 1.1);
  if (PL.closed && le.kind === 'runway' && e.kind !== 'runway') block = 1;
  if (block > 0 && !(a.panic > 0)) { want *= clamp(1 - block * 1.3, 0, 1); a.wait = (a.wait || 0) + dt; if (a.wait > 3 && v.speed < 1) { if (Math.random() < .4) AU.play('horn', v, .5); a.wait = 0; } } const f = v.f; v.th = clamp((want - f) * .5, -1, 1); if (want < .4 && f < 1) { v.th = 0; v.hb = 1; } else v.hb = 0;
  if (v.speed < .5 && want > 2) v.stuck += dt; else v.stuck = Math.max(0, v.stuck - dt); if (v.stuck > 2) { v.th = -.8; v.st *= -1; if (v.stuck > 3.4) v.stuck = 0; }
}
function nextEdge(e, dir) { const n = nodes[dir > 0 ? e.b : e.a], o = n.e.filter(q => q !== e && q.kind !== 'hill' && q.kind !== 'spur' || (q !== e && q.kind === 'hill' && Math.random() < .3)), q = o.length ? pick(o) : e; return { e: q, dir: q === e ? -dir : q.a === n.id ? 1 : -1 }; }
function pursuit(v, dt, tx, tz, max, stop = 0) {
  const a = v.ai, d = dist2(v.x, v.z, tx, tz); let gx = tx, gz = tz; if (v.t.boat) { if (!a.wp || (a.rt -= dt) < 0) { a.rt = .8; a.wp = seaPoint(v, tx, tz); } gx = a.wp[0]; gz = a.wp[1]; }
  else if (d > 26 && !(d < 60 && a.los)) { a.rt = (a.rt || 0) - dt; if (!a.path || a.rt < 0) { a.path = route(v.x, v.z, tx, tz); a.rt = 1.2 + Math.random() * .5; a.los = d < 60 && clearSight(v, { x: tx, y: ground(tx, tz), z: tz }); } while (a.path.length > 1 && dist2(a.path[0][0], a.path[0][1], v.x, v.z) < 7 + v.speed * .35) a.path.shift(); if (a.path.length) [gx, gz] = a.path[0]; } else { a.rt = (a.rt || 0) - dt; if (a.rt < 0) { a.rt = .7; a.los = clearSight(v, { x: tx, y: ground(tx, tz), z: tz }); } }
  const dA = angDiff(v.yaw, Math.atan2(gx - v.x, gz - v.z)); v.st = clamp(-dA * 2.2, -1, 1); let want = max * (1 - clamp(Math.abs(dA) * .75, 0, .75)); if (d < stop) want = 0; v.th = clamp((want - v.f) * .4, -1, 1); v.hb = Math.abs(dA) > 1.1 && v.speed > 11 && !v.t.boat || (want === 0 && v.speed < 3) ? 1 : 0;
  if (v.speed < 1 && want > 2) v.stuck += dt; else v.stuck = Math.max(0, v.stuck - dt * 2); if (v.stuck > 1.2) { v.th = -1; v.st *= -1; v.hb = 0; if (v.stuck > 2.6) v.stuck = 0; } return d;
}
// Sea navigation: flood fill on a 20 m grid of open water, then cut corners to the farthest visible cell.
const SG = { c: 20, w: 72, h: 100, x: -1000, z: -1100 };
const seaCell = (x, z) => clamp((x - SG.x) / SG.c | 0, 0, SG.w - 1) + clamp((z - SG.z) / SG.c | 0, 0, SG.h - 1) * SG.w, seaX = k => SG.x + (k % SG.w + .5) * SG.c, seaZ = k => SG.z + ((k / SG.w | 0) + .5) * SG.c;
const seaFree = (x, z, m = 3) => ground(x, z) < -1 && ground(x + m, z) < -1 && ground(x - m, z) < -1 && ground(x, z + m) < -1 && ground(x, z - m) < -1 && !inBox(x, .6, z, m);
const seaClear = (ax, az, bx, bz) => { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 6); for (let i = 1; i < n; i++) if (!seaFree(lerp(ax, bx, i / n), lerp(az, bz, i / n), 2.5)) return false; return true; };
function seaRoute(ax, az, bx, bz) {
  if (!SG.ok) { SG.ok = new Uint8Array(SG.w * SG.h); for (let k = 0; k < SG.ok.length; k++) SG.ok[k] = seaFree(seaX(k), seaZ(k), 7) ? 1 : 0; }
  const near = (x, z) => { let b = -1, bd = 1e9; const c = seaCell(x, z); for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const k = c + i + j * SG.w; if (!SG.ok[k]) continue; const d = dist2(x, z, seaX(k), seaZ(k)) + (seaClear(x, z, seaX(k), seaZ(k)) ? 0 : 60); if (d < bd) { bd = d; b = k; } } return b; };
  const s = near(ax, az), t = near(bx, bz); if (s < 0 || t < 0) return [[bx, bz]]; const from = new Int32Array(SG.ok.length).fill(-1), Q = [t]; from[t] = t;
  for (let q = 0; q < Q.length && from[s] < 0; q++) { const k = Q[q], x = k % SG.w; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const n = k + i + j * SG.w; if (x + i < 0 || x + i >= SG.w || n < 0 || n >= SG.ok.length || !SG.ok[n] || from[n] >= 0) continue; from[n] = k; Q.push(n); } }
  const out = [[seaX(s), seaZ(s)]]; if (from[s] >= 0) for (let k = s; k !== t;) { k = from[k]; out.push([seaX(k), seaZ(k)]); } out.push([bx, bz]); return out;
}
function seaPoint(v, tx, tz) { if (seaClear(v.x, v.z, tx, tz)) return [tx, tz]; const r = seaRoute(v.x, v.z, tx, tz); let b = r[0]; for (let i = 1; i < Math.min(r.length, 12); i++) if (seaClear(v.x, v.z, r[i][0], r[i][1])) b = r[i]; return b; }
const inView = (x, z) => Math.abs(angDiff(CAM.yaw, Math.atan2(x - CAM.pos.x, z - CAM.pos.z))) < .9;
const clearOf = (x, z, r) => !G.vehicles.some(v => dist2(v.x, v.z, x, z) < r) && dist2(P.x, P.z, x, z) > r;
function spawnRoadCar(type, near, far, ai) {
  for (let k = 0; k < 24; k++) { const e = pick(edges), s = rand(6, e.len - 6); if (e.kind === 'runway' || e.kind === 'spur') continue; edgeAt(e, s); const d = dist2(EP.x, EP.z, P.x, P.z); if (d < near || d > far || (d < 95 && inView(EP.x, EP.z)) || !clearOf(EP.x, EP.z, 11)) continue; if (ai === 'traffic' && e.kind === 'hill' && Math.random() < .5) continue;
    let dir = Math.random() < .5 ? 1 : -1; if (ai === 'cop') { const n = route(EP.x, EP.z, P.x, P.z); if (n[1]) { edgeAt(e, s); dir = Math.sign((n[1][0] - EP.x) * EP.tx + (n[1][1] - EP.z) * EP.tz) || 1; } edgeAt(e, s); }
    const v = new Vehicle(type, EP.x - EP.tz * dir * 2.1, EP.z + EP.tx * dir * 2.1, Math.atan2(EP.tx * dir, EP.tz * dir)); v.y = EP.y + .05; v.driver = 'npc'; v.ai = { kind: ai, e, s, dir }; v.vx = Math.sin(v.yaw) * 7; v.vz = Math.cos(v.yaw) * 7; if (v.t.bike) v.seat(new Human('p' + (2 * (Math.random() * 7 | 0)))); return v; } return null;
}
// Standing vehicles that exist only while you are near
const SPOTS = []; function initSpots() {
  const s = (type, x, z, yaw, color) => SPOTS.push({ type, x, z, yaw, color }); const c = PLACE.casemates; for (let i = 0; i < 6; i++) s(pick(['hatch', 'saloon', 'van', 'hatch', 'moped'], () => hash2(i, 3)), c[0] - 14 + i * 5.2, c[1] - 11, .1); s('moped', c[0] + 6, c[1] + 12, 1); s('moped', PLACE.bar[0] - 1.5, PLACE.bar[1] + 9, 0);
  s('saloon', -322, -205, 0); s('van', -322, -262, 0); s('hatch', -110, -660, PI / 2); s('taxi', -96, -656, PI / 2); s('taxi', -84, -664, PI / 2); s('hatch', 243, -440, 0); s('moped', 243, -470, 1); s('hatch', 258, -158, 1); s('saloon', -12, 815, 1.4); s('sport', -118, 246, 0); s('hatch', PLACE.apes[0] - 4, -34, 0); s('moped', PLACE.top[0] - 2, 120, 0); s('van', 48, -547.8, PI / 2); s('hatch', 262, -141, 1.4); s('police', -228.4, -262, 0); s('launch', -404, -112, PI); s('launch', -512, 70, PI); s('launch', 332, -180, 0); s('moped', PLACE.cableLow[0] - 3, PLACE.cableLow[1] + 4, 0);
}
let spawnT = 0;
function population(dt) {
  if ((spawnT -= dt) > 0) return; spawnT = .35;
  for (const s of SPOTS) { const d = dist2(s.x, s.z, P.x, P.z); if (!s.v && d < 170 && d > (s.fresh ? 60 : 0) && clearOf(s.x, s.z, 3)) { s.v = new Vehicle(s.type, s.x, s.z, s.yaw, s.color); s.v.parked = true; s.fresh = true; } else if (s.v && (s.v.gone || s.v.used || !G.vehicles.includes(s.v))) s.v = null; else if (s.v && d > 230 && s.v !== P.veh) { s.v.remove(); s.v = null; } }
  for (const v of [...G.vehicles]) { if (v === P.veh || v.keep) continue; const d = dist2(v.x, v.z, P.x, P.z); if (v.gone || (v.ai && d > (v.ai.kind === 'cop' ? 230 : 190)) || (!v.ai && !v.parked && d > 260) || (v.dead && (d > 90 || v.deadT > 40)) || (v.ai?.kind === 'cop' && !G.wanted && d > 70 && !inView(v.x, v.z))) v.remove(); }
  const tr = G.vehicles.filter(v => v.ai?.kind === 'traffic').length, boat = P.veh?.t.boat; if (tr < G.traffic && !boat) spawnRoadCar(pick(['hatch', 'hatch', 'hatch', 'saloon', 'saloon', 'taxi', 'van', 'moped', 'moped', 'sport']), 50, 165, 'traffic');
  const civ = G.peds.filter(p => p.kind === 'civ').length; if (civ < G.crowd * (nightF > .5 ? .6 : 1) && !boat) spawnCiv(); for (const p of [...G.peds]) { if (p.keep) continue; const d = dist2(p.x, p.z, P.x, P.z); if (d > 105 || (p.down && p.downT > 14 && (d > 30 || p.downT > 30)) || (p.kind === 'cop' && !G.wanted && d > 40)) p.remove(); }
  policeSpawn();
}

// ---- Pedestrians -----------------------------------------------------------
class Ped {
  constructor(look, x, z, kind = 'civ') { Object.assign(this, { x, z, y: ground(x, z), kind, yaw: Math.random() * TAU, hp: kind === 'cop' ? 90 : kind === 'goon' ? 80 : 50, vx: 0, vz: 0, vy: 0, sp: 0, cool: rand(.5, 1.5), walk: rand(1.15, 1.7) }); this.human = new Human(look); scene.add(this.human.root); G.peds.push(this); this.sync(); }
  sync() { this.human.root.position.set(this.x, this.y, this.z); this.human.root.rotation.y = this.yaw; }
  remove() { scene.remove(this.human.root); this.human.mesh.skeleton.dispose(); const i = G.peds.indexOf(this); if (i >= 0) G.peds.splice(i, 1); }
  hurt(d, by, fx = 0, fz = 0, up = 0) {
    if (this.god || (this.down && this.hp <= 0)) return; this.hp -= d; spark(this.x, this.y + 1.2, this.z, 4, .5, .02, .02); this.vx += fx; this.vz += fz; if (up) { this.vy = up; this.flying = true; }
    if (this.hp <= 0) { this.die(by); } else if (up || d > 24 && Math.random() < .4) { this.down = this.human.down = true; this.downT = 0; } if (this.kind === 'civ') { this.flee = 9; this.human.scared = Math.random() < .5; } if (by === P) crime(this.kind === 'cop' ? 26 : this.kind === 'goon' ? 0 : 9, true);
  }
  die(by) { this.down = this.human.down = true; this.downT = 0; this.human.scared = false; AU.play('grunt', this); if (by === P) { if (this.kind === 'cop') crime(45, true); else if (this.kind === 'civ') crime(24, true); addPickup('cash', this.x + rand(-1, 1), this.z + rand(-1, 1), 10 + Math.random() * 40 | 0); if (this.kind !== 'civ') addPickup(this.armed || 'pistol', this.x + rand(-1, 1), this.z + rand(-1, 1), 14); } }
  move(tx, tz, sp, dt, face = true) {
    const dx = tx - this.x, dz = tz - this.z, d = Math.hypot(dx, dz); if (d < .15) sp = 0; this.sp = damp(this.sp, sp, 8, dt); if (d > .1 && face) this.yaw += angDiff(this.yaw, Math.atan2(dx, dz)) * (1 - Math.exp(-9 * dt)); if (sp === 0) return; const s = this.sp * dt / (d || 1), nx = this.x + dx * s, nz = this.z + dz * s, g = ground(nx, nz); if (g - this.y > .9 || g < -.6) { this.dir && (this.dir *= -1); return; } this.x = nx; this.z = nz; if (pushOut(this.x, this.z, .34, this.y + .3, this.y + 1.5)) { this.x = HIT.x; this.z = HIT.z; }
  }
  update(dt) {
    const pd = dist2(this.x, this.z, P.x, P.z); this.sp = damp(this.sp, 0, 3, dt);
    if (this.flying || Math.abs(this.vx) + Math.abs(this.vz) > .1) { this.x += this.vx * dt; this.z += this.vz * dt; const k = this.flying ? .4 : 6; this.vx *= Math.exp(-k * dt); this.vz *= Math.exp(-k * dt); if (pushOut(this.x, this.z, .34, this.y + .2, this.y + 1.4)) { this.x = HIT.x; this.z = HIT.z; this.vx *= -.3; this.vz *= -.3; } }
    const g = Math.max(ground(this.x, this.z), -1.2); if (this.flying) { this.vy -= 18 * dt; this.y += this.vy * dt; if (this.y <= g) { this.y = g; this.flying = false; } } else this.y = damp(this.y, g, 16, dt);
    if (this.down) { this.downT += dt; if (this.hp > 0 && this.downT > 2.6) { this.down = this.human.down = false; } }
    else if (this.script) this.script(this, dt); else if (this.kind === 'civ') this.civ(dt); else if (this.kind !== 'npc') this.fight(dt, pd);
    this.human.animate(dt, this.down ? 0 : this.sp); this.sync(); this.human.mesh.visible = pd < 120;
  }
  civ(dt) {
    if (this.flee > 0) { this.flee -= dt; const a = Math.atan2(this.x - P.x, this.z - P.z) + Math.sin(this.walk * 40) * .6; this.move(this.x + Math.sin(a) * 6, this.z + Math.cos(a) * 6, 5.2, dt); if (this.flee <= 0) { this.human.scared = false; const r = anyRoad(this.x, this.z); if (r.e.walk) { this.e = r.e; this.s = r.s; } } return; }
    if (this.idle > 0) { this.idle -= dt; return; } const e = this.e; if (!e) return; const look = this.s + this.dir * 2.5; if (look > e.len - 3 || look < 3) { const n = nodes[this.dir > 0 ? e.b : e.a], o = n.e.filter(q => q.walk && q !== e), q = pick(o.length ? o : [e]); this.e = q; this.dir = q === e ? -this.dir : q.a === n.id ? 1 : -1; this.s = this.dir > 0 ? 4 : q.len - 4; return; }
    edgeAt(e, look); const o = (e.hw + e.walk * .55 + this.lane) * this.side, tx = EP.x - EP.tz * o, tz = EP.z + EP.tx * o; edgeAt(e, this.s); this.s += ((this.x - EP.x) * EP.tx + (this.z - EP.z) * EP.tz) * .5; this.move(tx, tz, this.walk, dt);
    if (Math.random() < dt * .01) this.idle = rand(2, 7); if (P.armed > 0 && dist2(this.x, this.z, P.x, P.z) < 32) { this.flee = rand(6, 11); this.human.scared = Math.random() < .4; if (Math.random() < .5) AU.play('scream', this, .5); }
    for (const v of G.vehicles) if (v.speed > 7 && dist2(v.x + v.vx * .7, v.z + v.vz * .7, this.x, this.z) < 2.6) { const sd = Math.sign((this.x - v.x) * Math.cos(v.yaw) - (this.z - v.z) * Math.sin(v.yaw)) || 1; this.vx += Math.cos(v.yaw) * sd * 6 * dt * 10; this.vz -= Math.sin(v.yaw) * sd * 6 * dt * 10; }
  }
  fight(dt, pd) {
    const cop = this.kind === 'cop'; if (cop && !G.wanted) { this.human.aiming = false; this.move(this.x + Math.sin(this.yaw) * 4, this.z + Math.cos(this.yaw) * 4, 1.2, dt); return; } if (G.mode !== 'play') return; if (this.hold && pd > this.hold) return; this.hold = 0;
    const armed = this.armed && (!cop || G.wanted > 2), see = (this.lt = (this.lt || 0) - dt) < 0 ? (this.lt = .35, this.see = pd < 55 && clearSight(this, P)) : this.see; if (see && cop) G.seen = 0;
    const want = armed && see ? (this.kind === 'goon' ? 13 : 11) : 1.3; if (pd > want) { const f = pd > 40 && !see; let tx = P.x, tz = P.z; if (f) { if (!this.path || (this.pt -= dt) < 0) { this.path = route(this.x, this.z, P.x, P.z); this.pt = 2.5; } while (this.path.length > 1 && dist2(this.path[0][0], this.path[0][1], this.x, this.z) < 3) this.path.shift(); if (this.path[0]) [tx, tz] = this.path[0]; } this.move(tx, tz, pd > want + 4 ? 5.4 : 3, dt); } else this.yaw += angDiff(this.yaw, Math.atan2(P.x - this.x, P.z - this.z)) * (1 - Math.exp(-10 * dt));
    this.human.weapon(armed ? this.armed : null); this.human.aiming = armed && see && pd < 34; this.cool -= dt;
    if (armed && see && pd < 38 && this.cool < 0) { this.cool = this.armed === 'smg' ? (this.burst = ((this.burst || 0) + 1) % 5) ? .11 : 1.5 : rand(.8, 1.6); const hit = Math.random() < clamp(.5 - pd * .011 - (P.sp > 5 ? .2 : 0) - (P.veh ? .15 : 0), .08, .7); shotFx(this, P.x + rand(-1, 1) * (hit ? .1 : 1.2), P.y + 1.1, P.z + rand(-1, 1) * (hit ? .1 : 1.2), this.armed); if (hit) P.veh && !P.veh.t.bike ? (P.veh.damage(5), Math.random() < .3 && hurtPlayer(4)) : hurtPlayer(this.armed === 'smg' ? 4 : 7, this); }
    else if (!armed && pd < 1.8 && !P.veh && this.cool < 0) { this.cool = 1; if (!cop || P.fighting > 0) { this.human.punch = .3; this.human.punchR = Math.random() < .5; hurtPlayer(7, this); AU.play('punch', this); } }
    if (cop && G.wanted < 4 && pd < (P.veh ? 3.6 : 1.9) && (P.veh ? P.veh.speed < 1.5 : !(P.fighting > 0))) { P.bust = (P.bust || 0) + dt * 1.6; if (P.bust > (P.veh ? 2.4 : 1.3)) busted(); }
  }
}
function spawnCiv() { const home = anyRoad(P.x, P.z).e, block = [home, home, home, ...nodes[home.a].e, ...nodes[home.b].e]; for (let k = 0; k < 14; k++) { const e = pick(k % 3 ? block : edges); if (!e.walk) continue; const w = { main: 1, town: .7, cross: .5, quay: .4, villa: .2, ware: .2, road: .2 }[e.kind]; if (Math.random() > w) continue; const s = rand(6, e.len - 6); edgeAt(e, s); const d = dist2(EP.x, EP.z, P.x, P.z); if (d < 20 || d > 80 || (d < 42 && inView(EP.x, EP.z))) continue; const side = Math.random() < .5 ? 1 : -1, o = (e.hw + e.walk * .55) * side, p = new Ped('p' + (Math.random() * 14 | 0), EP.x - EP.tz * o, EP.z + EP.tx * o); Object.assign(p, { e, s, side, dir: Math.random() < .5 ? 1 : -1, lane: rand(-.45, .45) }); return p; } }
function runOver() {
  for (const v of G.vehicles) { if (v.speed < 3.5 || v.t.boat) continue; const s = Math.sin(v.yaw), c = Math.cos(v.yaw); for (const p of G.peds) { if (p.flying || p.y > v.y + 2 || (p.down && p.hp <= 0)) continue; const dx = p.x - v.x, dz = p.z - v.z; if (Math.abs(dx * s + dz * c) < v.t.L / 2 + .25 && Math.abs(dx * c - dz * s) < v.t.W / 2 + .25) { if (p.keep && p.god) continue; const sp = v.speed; p.hurt(sp * 4.2, v.driver === P ? P : null, v.vx * .75, v.vz * .75, Math.min(6, sp * .32)); AU.play('thud', p); v.vx *= .93; v.vz *= .93; if (v === P.veh) G.shake = .15; } }
    if (!P.veh && v.ai && G.mode === 'play' && !(P.inv > 0)) { const dx = P.x - v.x, dz = P.z - v.z; if (Math.abs(dx * s + dz * c) < v.t.L / 2 + .2 && Math.abs(dx * c - dz * s) < v.t.W / 2 + .2 && P.y < v.y + 1.4) { hurtPlayer(v.speed * 2); P.kx = v.vx * .8; P.kz = v.vz * .8; P.vy = 3; P.air = true; P.inv = 1; AU.play('thud', P); } } }
}

// ---- Police ----------------------------------------------------------------
const HEAT = [0, 10, 45, 110, 220, 380];
function crime(n, force) { if (G.noCrime || G.mode !== 'play') return; if (!force && !G.peds.some(p => p.kind !== 'goon' && !p.down && dist2(p.x, p.z, P.x, P.z) < 45) && !G.vehicles.some(v => v.t.police && v.ai && dist2(v.x, v.z, P.x, P.z) < 60)) return; G.heat += n; let w = 0; for (let i = 1; i < 6; i++) if (G.heat >= HEAT[i]) w = i; if (w > G.wanted) setWanted(w); else if (G.wanted) G.seen = Math.min(G.seen, 2); }
function setWanted(w) { if (w > G.wanted) { AU.play('alert'); G.seen = 0; } G.wanted = w; G.heat = w ? Math.max(G.heat, HEAT[w]) : 0; if (!w) { G.heat = 0; G.seen = 0; } }
function policeSpawn() {
  if (!G.wanted || G.mode !== 'play') return; const boat = P.veh?.t.boat || (P.swim && P.x < -345), cars = G.vehicles.filter(v => v.ai?.kind === 'cop' && !v.dead && !!v.t.boat === !!boat), foot = G.peds.filter(p => p.kind === 'cop' && !p.down);
  if (boat) { if (cars.length < Math.min(3, Math.ceil(G.wanted / 2))) for (let k = 0; k < 14; k++) { const a = Math.random() * TAU, x = P.x + Math.sin(a) * 130, z = P.z + Math.cos(a) * 130; if (Math.abs(x) < 940 && ground(x, z) < -3 && !inBox(x, .5, z, 8)) { const v = new Vehicle('customs', x, z, a + PI); v.driver = 'npc'; v.ai = { kind: 'cop' }; v.seat(new Human('cop')); break; } } return; }
  if (cars.length < [0, 1, 2, 3, 4, 5][G.wanted]) spawnRoadCar('police', 65, 150, 'cop'); if (G.wanted < 3 && !P.veh && foot.length < 1 && Math.random() < .2) for (let k = 0; k < 10; k++) { const a = Math.random() * TAU, x = P.x + Math.sin(a) * 38, z = P.z + Math.cos(a) * 38; if (!inView(x, z) && Math.abs(ground(x, z) - P.y) < 5 && nearRoad(x, z).d < 8 && !inBox(x, ground(x, z) + 1, z, .5)) { mkCop(x, z); break; } }
}
function mkCop(x, z) { const c = new Ped('cop', x, z, 'cop'); c.armed = G.wanted > 3 && Math.random() < .5 ? 'smg' : 'pistol'; return c; }
function copCar(v, dt) {
  const d = dist2(v.x, v.z, P.x, P.z); if (!G.wanted) { if (v.t.boat) { v.gone = true; v.th = 0; return; } const r = anyRoad(v.x, v.z); v.ai = { kind: 'traffic', e: r.e, s: r.s, dir: 1 }; return; }
  const slow = !P.veh || P.veh.speed < 3; if (d < 45 && (v.lt = (v.lt || 0) - dt) < 0) { v.lt = .5; v.see = clearSight(v, P); } if (d < 45 && v.see) G.seen = 0; if (d < 14) G.seen = Math.min(G.seen, 1);
  if (v.t.boat) { const lead = d < 24 ? .8 : Math.min(d / 30, 2.5), pv = P.veh || P, o = d < 40 ? 8 * (v.side ||= Math.random() < .5 ? 1 : -1) : 0; pursuit(v, dt, P.x + (pv.vx || 0) * lead + Math.cos(P.yaw) * o, P.z + (pv.vz || 0) * lead - Math.sin(P.yaw) * o, d < 18 ? Math.min(v.t.max, (pv.speed ?? 0) + 1 + G.wanted) : v.t.max * (.8 + G.wanted * .04)); if (d < 60 && v.see && (v.gt = (v.gt || 2) - dt) < 0 && G.wanted > 1) { v.gt = rand(.5, 1.4); shotFx(v, P.x + rand(-1, 1), P.y + .8, P.z + rand(-1, 1), 'smg'); if (Math.random() < .35) P.veh?.damage(4); } if (d < 7 && P.swim) busted(); return; }
  if (v.deployed) { v.th = 0; v.hb = 1; v.st = 0; if (d > 55 && !G.peds.some(p => p.car === v && !p.down && dist2(p.x, p.z, v.x, v.z) < 6)) v.deployed = false; return; }
  const cops = G.peds.filter(p => p.kind === 'cop' && !p.down).length; if (d < 15 && slow && v.speed < 8 && cops < 6 && !v.empty) { v.deployed = true; v.empty = true; for (const s of [1, -1]) { const c = mkCop(v.x + Math.cos(v.yaw) * 1.6 * s, v.z - Math.sin(v.yaw) * 1.6 * s); c.car = v; } AU.play('door', v); return; }
  // Low wanted levels shadow and nudge; high ones ram
  const top = v.t.max * (.5 + G.wanted * .08); const o = d < 30 && G.wanted < 4 && !slow ? 2.6 * (v.side ||= Math.random() < .5 ? 1 : -1) : 0; pursuit(v, dt, P.x + Math.cos(P.yaw) * o, P.z - Math.sin(P.yaw) * o, d < 16 && !slow ? Math.min(top, P.veh.speed + 1 + G.wanted * 1.4) : top, slow ? 11 : 0);
}
function policeTick(dt) {
  if (P.bust > 0) P.bust -= dt * .8; if (P.fighting > 0) P.fighting -= dt; if (P.armed > 0) P.armed -= dt; if (!G.wanted) { G.heat = Math.max(0, G.heat - dt * .7); return; } G.seen += dt; if (G.seen > 6 + G.wanted * 3 && !G.lockWanted) { setWanted(0); UI.toast('You lost them'); AU.play('clear'); }
}

// ---- Combat ----------------------------------------------------------------
function shotFx(from, x, y, z, kind) {
  const h = from.human, yaw = h ? from.yaw : Math.atan2(x - from.x, z - from.z), mx = from.x + Math.sin(yaw) * .75 - Math.cos(yaw) * .2, mz = from.z + Math.cos(yaw) * .75 + Math.sin(yaw) * .2, my = from.y + 1.42; for (let i = 0; i < 3; i++) puff(mx, my, mz, rand(-1, 1), rand(-1, 1), rand(-1, 1), .06, .45, 0, 3, 2, .8, 0);
  const d = Math.hypot(x - mx, y - my, z - mz); for (let t = 1; t < d; t += 2.2) puff(lerp(mx, x, t / d), lerp(my, y, t / d), lerp(mz, z, t / d), 0, 0, 0, .05, .06, 0, 1.4, 1.1, .6, 0); AU.play(kind, from);
}
function explosion(x, y, z, src) {
  AU.play('boom', { x, z }); for (let i = 0; i < 46; i++) { const a = Math.random() * TAU, s = rand(2, 9); puff(x, y, z, Math.cos(a) * s, rand(2, 9), Math.sin(a) * s, rand(.4, 1), rand(1.5, 3), 1, 2, .8, .15, .1, 4); } for (let i = 0; i < 16; i++) puff(x + rand(-2, 2), y + 1, z + rand(-2, 2), rand(-1, 1), rand(2, 5), rand(-1, 1), rand(2, 4), 2.5, 1.6, .05, .05, .05, .8); const d = dist2(x, z, P.x, P.z); if (d < 60) G.shake = Math.max(G.shake, 1 - d / 60);
  for (const p of G.peds) { const q = dist2(x, z, p.x, p.z); if (q < 8) p.hurt(130 - q * 14, null, (p.x - x) * 2, (p.z - z) * 2, 6); else if (q < 45 && p.kind === 'civ') p.flee = 9; } for (const v of G.vehicles) if (v !== src) { const q = dist2(x, z, v.x, v.z); if (q < 8) { v.damage(110 - q * 12); v.vx += (v.x - x) * 1.2; v.vz += (v.z - z) * 1.2; } } if (d < 8 && !P.veh) hurtPlayer(95 - d * 10);
}
function findTarget(range) {
  let best = null, bs = 1e9; const test = (o, hostile, y) => { const d = dist2(o.x, o.z, P.x, P.z); if (d > range || d < .3) return; const a = Math.abs(angDiff(CAM.yaw, Math.atan2(o.x - P.x, o.z - P.z))); if (a > (hostile ? 1.2 : .3)) return; const s = d * .6 + a * 26 - (hostile ? 30 : 0); if (s < bs && clearSight(P, o)) { bs = s; best = { o, y: o.y + y, hostile }; } };
  for (const p of G.peds) if (!p.down && !p.god) test(p, p.kind === 'cop' ? G.wanted > 0 : p.kind === 'goon', 1.15); for (const v of G.vehicles) if (v !== P.veh && !v.dead && v.ai?.kind === 'cop' && G.wanted > 2) test(v, false, .9); return best;
}
function playerFire(dt) {
  P.cool -= dt; P.aimT -= dt; const w = P.weapon, W = WEAP[w]; if (!IN.fire || P.cool > 0 || P.swim || (P.veh && (w === 'fist' || !(P.veh.t.bike || P.veh.t.boat || true)))) return; P.cool = W.rate;
  if (w === 'fist') {
    P.human.punch = .3; P.human.punchR = !P.human.punchR; P.fighting = 2; AU.play('swing', P); let b = null, bd = 2.3; for (const p of G.peds) if (!p.down && !p.god && Math.abs(p.y - P.y) < 1.5) { const d = dist2(p.x, p.z, P.x, P.z); if (d < bd) { bd = d; b = p; } } if (b) { P.yaw = Math.atan2(b.x - P.x, b.z - P.z); const s = Math.sin(P.yaw), c = Math.cos(P.yaw); b.hurt(19, P, s * 3.4, c * 3.4); AU.play('punch', P); } return;
  }
  if (!(P.ammo[w] > 0)) { P.weapon = 'fist'; P.human.weapon(null); UI.dirty = true; return; } P.ammo[w]--; P.armed = 5; P.fighting = 4; P.aimT = 1.1; crime(3); UI.dirty = true;
  const t = findTarget(W.range), ox = P.x, oy = P.y + 1.45, oz = P.z; let dx, dy, dz; if (t) { const d = dist2(t.o.x, t.o.z, ox, oz); dx = (t.o.x - ox) / d; dz = (t.o.z - oz) / d; dy = (t.y - oy) / d; } else { dx = Math.sin(CAM.yaw); dz = Math.cos(CAM.yaw); dy = -Math.sin(CAM.pitch - .12); }
  dx += rand(-1, 1) * W.spread; dz += rand(-1, 1) * W.spread; if (!P.veh) P.yaw = Math.atan2(dx, dz); P.aimPitch = Math.atan(dy); let max = rayWorld(ox, oy, oz, dx, dy, dz, W.range, .7), hit = null;
  for (const p of G.peds) { if (p.down) continue; const f = (p.x - ox) * dx + (p.z - oz) * dz; if (f > 0 && f < max && Math.hypot(ox + dx * f - p.x, oz + dz * f - p.z) < .48 && Math.abs(oy + dy * f - p.y - 1) < 1.1) { max = f; hit = p; } } for (const v of G.vehicles) { if (v === P.veh) continue; const f = (v.x - ox) * dx + (v.z - oz) * dz; if (f > 0 && f < max && Math.hypot(ox + dx * f - v.x, oz + dz * f - v.z) < 1.3 && oy + dy * f < v.y + v.t.H && oy + dy * f > v.y) { max = f; hit = v; } }
  const hx = ox + dx * max, hy = oy + dy * max, hz = oz + dz * max; shotFx(P, hx, hy, hz, w); if (hit instanceof Ped) hit.hurt(W.dmg, P, dx * 1.5, dz * 1.5); else { spark(hx, hy, hz, 4); if (hit) { hit.damage(W.dmg * .55, P); if (hit.ai) hit.ai.panic = 6; } }
}
function hurtPlayer(d) { if (G.mode !== 'play' || P.god) return; P.hp -= d; P.hurtT = 1; P.lastHurt = 0; UI.hurt(); if (P.hp <= 0) { P.hp = 0; wasted(); } }
function wasted() { if (G.mode !== 'play') return; G.mode = 'dead'; if (P.veh) exitVehicle(true); P.human.down = true; AU.play('wasted'); UI.big('Wasted', 'bad'); MS.playerDown(); setTimeout(() => respawn('hospital', Math.min(G.cash, 60)), 3600); }
function busted() { if (G.mode !== 'play') return; G.mode = 'dead'; P.human.scared = true; if (P.veh) { P.veh.th = 0; P.veh.hb = 1; } AU.play('wasted'); UI.big('Busted', 'cop'); MS.playerDown(); setTimeout(() => { P.ammo = { pistol: 0, smg: 0 }; P.weapon = 'fist'; P.human.weapon(null); respawn('police', Math.round(Math.min(G.cash * .2, 200))); }, 3600); }
function respawn(where, fee) { if (P.veh) exitVehicle(true); setWanted(0); G.lockWanted = false; for (const p of [...G.peds]) if (p.kind === 'cop') p.remove(); for (const v of [...G.vehicles]) if (v.ai?.kind === 'cop') v.remove(); P.human.down = P.human.scared = false; P.human.fall = 0; P.hp = 100; P.bust = 0; P.kx = P.kz = 0; G.cash -= fee; const [x, z] = PLACE[where]; teleport(x, z, where === 'police' ? -PI / 2 : -PI / 2); G.mode = 'play'; UI.dirty = true; UI.fade(); if (fee) UI.toast(where === 'police' ? `Fined £${fee}` : `Hospital bill £${fee}`); save(); }
function teleport(x, z, yaw = P.yaw) { if (P.veh) exitVehicle(true); P.x = x; P.z = z; P.y = ground(x, z); P.vy = 0; P.swim = false; P.yaw = CAM.yaw = yaw; P.cable = null; CAM.snap = true; }

// ---- Player ----------------------------------------------------------------
function makePlayer() { P = { x: 0, y: 0, z: 0, vx: 0, vz: 0, vy: 0, yaw: 0, sp: 0, hp: 100, weapon: 'fist', ammo: { pistol: 0, smg: 0 }, cool: 0, aimT: 0, human: new Human('danny'), kx: 0, kz: 0, lastHurt: 9, inv: 0 }; scene.add(P.human.root); }
function nearestVehicle() { let b = null, bd = 1e9; for (const v of G.vehicles) { if (v.dead || v.fuse !== undefined || v.locked || v.sink) continue; const s = Math.sin(v.yaw), c = Math.cos(v.yaw), dx = P.x - v.x, dz = P.z - v.z, fx = Math.max(0, Math.abs(dx * s + dz * c) - v.t.L / 2), fz = Math.max(0, Math.abs(dx * c - dz * s) - v.t.W / 2), d = Math.hypot(fx, fz); if (d < (v.t.boat ? 6.5 : 2.4) && d < bd && Math.abs(v.y - P.y) < 4) { bd = d; b = v; } } return b; }
function enterVehicle(v) {
  if (v.driver && v.driver !== P) { const out = v.t.police ? mkCop(v.x + Math.cos(v.yaw) * 2, v.z - Math.sin(v.yaw) * 2) : new Ped('p' + (Math.random() * 14 | 0), v.x + Math.cos(v.yaw) * 2, v.z - Math.sin(v.yaw) * 2); out.flee = 9; out.down = out.human.down = true; out.downT = 1; if (v.rider) v.unseat(); v.driver = P; crime(v.t.police ? 50 : 12, true); } else if (v.t.police) crime(30, true); else if (v.parked && !v.own) crime(5);
  v.driver = P; v.ai = null; v.parked = false; v.used = true; v.own = true; P.veh = v; P.swim = false; scene.remove(P.human.root); if (v.t.bike || v.t.boat) v.seat(P.human); AU.play(v.t.boat ? 'splash' : 'door', v, .6); CAM.idle = 9; UI.vehicle(v.t.name); UI.dirty = true; MS.entered?.(v); G.last = v; if (!v.t.bike && !v.t.boat && AU.station < 0) AU.setStation(G.station ?? 0); else if (v.t.bike || v.t.boat) AU.setStation(-1);
}
function exitVehicle(force) {
  const v = P.veh; if (!v) return; if (!force && v.speed > 9 && !v.t.boat) { UI.toast('Slow down to get out'); return; } let pos = null; const c = Math.cos(v.yaw), s = Math.sin(v.yaw); const try1 = (x, z, any) => { const g = ground(x, z); if (inBox(x, g + 1, z, .4) || (!any && (g < -.6 || Math.abs(g - v.y) > (v.t.boat ? 4 : 1.6)))) return false; pos = [x, z, g]; return true; };
  const w = v.t.W / 2 + .6; if (v.t.boat) { out: for (let r = 1; r < 9; r += 1) for (let a = 0; a < 12; a++) if (try1(v.x + Math.sin(a / 12 * TAU) * r, v.z + Math.cos(a / 12 * TAU) * r)) break out; } else try1(v.x + c * w, v.z - s * w) || try1(v.x - c * w, v.z + s * w) || try1(v.x - s * (v.t.L / 2 + .6), v.z - c * (v.t.L / 2 + .6)) || try1(v.x + s * (v.t.L / 2 + .6), v.z + c * (v.t.L / 2 + .6)); if (!pos) { pos = [v.x + c * w, v.z - s * w]; pos[2] = ground(pos[0], pos[1]); }
  v.unseat(); v.driver = null; v.th = v.st = 0; v.hb = 0; P.veh = null; P.x = pos[0]; P.z = pos[1]; P.y = Math.max(pos[2], -1.2); P.vy = 0; P.vx = P.vz = 0; P.yaw = v.yaw; P.sp = 0; scene.add(P.human.root); G.station = AU.station; AU.setStation(-1); AU.play('door', v, .6); UI.dirty = true;
}
function playerTick(dt) {
  P.lastHurt += dt; P.inv -= dt; if (P.lastHurt > 8 && P.hp < 50) P.hp = Math.min(50, P.hp + dt * 3);
  if (P.cable) { const g = P.cable.g; P.x = g.m.position.x; P.y = g.m.position.y - 3.8; P.z = g.m.position.z; P.sp = 0; P.human.root.position.set(P.x, P.y, P.z); P.human.animate(dt, 0); if (g.wait > 7 && P.cable.t > 5) { const up = g.t > .5; P.cable = null; teleport(...(up ? PLACE.cableTop : PLACE.cableLow), up ? 2.4 : 2); } else P.cable.t += dt; return; }
  if (P.veh) {
    const v = P.veh, st = G.mode === 'play'; v.th = st ? clamp((IN.gas ? 1 : 0) - (IN.brake ? 1 : 0), -1, 1) : 0; v.st = st ? clamp(IN.mx, -1, 1) : 0; v.hb = st ? IN.hand : 1; if (IN.horn && !P.hornT) { AU.play('horn', v); P.hornT = .5; } P.hornT = Math.max(0, (P.hornT || 0) - dt) || 0; P.x = v.x; P.y = v.y; P.z = v.z; P.vx = v.vx; P.vz = v.vz; P.yaw = v.yaw; P.sp = v.speed; if (v.rider === P.human) P.human.animate(dt, 0, v.t.boat ? 'sit0' : 'ride'); if (v.t.boat) P.human.phase = 0; playerFire(dt); return;
  }
  const act = G.mode === 'play'; let mx = act ? IN.mx : 0, my = act ? IN.my : 0; const m = Math.min(1, Math.hypot(mx, my)); if (m > .05) { mx /= Math.max(m, .001); my /= Math.max(m, .001); }
  const aiming = P.aimT > 0, top = P.swim ? (IN.run ? 3.4 : 2.4) : aiming ? 2.6 : IN.run ? 7 : lerp(1.2, 4.7, smooth(.25, .95, m)), want = m > .12 ? top : 0, fx = Math.sin(CAM.yaw), fz = Math.cos(CAM.yaw), dx = fx * my - fz * mx, dz = fz * my + fx * mx;
  const k = 1 - Math.exp(-(P.air ? 1.5 : 11) * dt); P.vx += (dx * want - P.vx) * k; P.vz += (dz * want - P.vz) * k; P.kx *= Math.exp(-3 * dt); P.kz *= Math.exp(-3 * dt); P.sp = Math.hypot(P.vx, P.vz); if (want && !aiming) P.yaw += angDiff(P.yaw, Math.atan2(dx, dz)) * (1 - Math.exp(-12 * dt));
  const step = (sx, sz) => { const nx = P.x + sx, nz = P.z + sz, g = ground(nx, nz), run = Math.hypot(sx, sz); if (!P.air && g - P.y > Math.max(.34, run * 1.5) && !(P.swim && g < 4.6)) return false; if (P.air && g > P.y + .5) return false; if (P.swim && g > -.2 && g < 4.6) { P.y = g; P.swim = false; } P.x = nx; P.z = nz; return true; }; const sx = (P.vx + P.kx) * dt, sz = (P.vz + P.kz) * dt; if (sx || sz) step(sx, sz) || step(sx, 0) || step(0, sz);
  if (pushOut(P.x, P.z, .36, P.y + .4, P.y + 1.6)) { P.x = HIT.x; P.z = HIT.z; } for (const v of G.vehicles) if (!v.t.boat && Math.abs(v.y - P.y) < 1.5) { const s = Math.sin(v.yaw), c = Math.cos(v.yaw), ex = P.x - v.x, ez = P.z - v.z, f = ex * s + ez * c, r = ex * c - ez * s, hl = v.t.L / 2 + .3, hw = v.t.W / 2 + .3; if (Math.abs(f) < hl && Math.abs(r) < hw) { if (hl - Math.abs(f) < hw - Math.abs(r)) { const q = Math.sign(f) * hl - f; P.x += s * q; P.z += c * q; } else { const q = Math.sign(r) * hw - r; P.x += c * q; P.z -= s * q; } } }
  P.x = clamp(P.x, -1030, 1030); P.z = clamp(P.z, -1080, 1080); const g = ground(P.x, P.z);
  if (g < -1 && (P.y <= -.5 || P.swim)) { if (!P.swim) { splash(P.x, P.z, 14); AU.play('splash', P); P.swim = true; P.air = false; } P.y = waveH(P.x, P.z) - .42; P.vy = 0; if (P.sp > 1 && Math.random() < dt * 6) splash(P.x, P.z, 1, .5); }
  else { P.swim = false; if (act && IN.jump && !P.air) { P.vy = 5.4; P.air = true; IN.jump = 0; } if (P.air || P.y > g + .45) { P.air = true; P.vy -= 15 * dt; P.y += P.vy * dt; if (P.y <= g) { if (P.vy < -11) hurtPlayer((-P.vy - 11) * 9); P.y = g; P.vy = 0; P.air = false; } } else P.y = damp(P.y, g, 20, dt); }
  playerFire(dt); P.human.aiming = aiming; if (P.sp > 1 && !P.air && !P.swim) { P.stepT = (P.stepT || 0) - dt * P.sp; if (P.stepT < 0) { P.stepT = 2; AU.play('step', P, .25); } } P.human.animate(dt, P.sp, P.swim ? 'swim' : aiming ? 'aim' : 'walk', P.aimPitch || 0); if (P.air) { P.human.bones[7].rotation.x = -.7; P.human.bones[8].rotation.x = .9; } P.human.root.position.set(P.x, P.y, P.z); P.human.root.rotation.y = P.yaw;
}
// What the action button would do right now
function context() {
  if (G.mode !== 'play' || P.cable) return null; if (P.veh) return { t: 'Get out', f: () => exitVehicle() }; const near = (k, r) => dist2(P.x, P.z, ...PLACE[k]) < r; if (MS.action) { const a = MS.action(); if (a) return a; }
  if (near('kiosk', 4.5)) return { t: 'Eat calentita £5', f: () => { if (G.cash < 5) return UI.toast('Not enough cash'); if (P.hp >= 100) return UI.toast('You\'re full'); G.cash -= 5; P.hp = 100; AU.play('cash'); UI.dirty = true; } }; if (near('guns', 6)) return P.ammo.pistol < 60 ? { t: 'Pistol ammo £60', f: () => buy('pistol', 60, 36) } : { t: 'SMG and ammo £200', f: () => buy('smg', 200, 90) };
  for (const [k, end] of [['cableLow', 0], ['cableTop', 1]]) if (near(k, 7)) { const g = gondolas.find(q => q.wait > 1 && Math.round(q.t) === end); return g ? { t: 'Ride cable car', f: () => { P.cable = { g, t: 0 }; UI.toast(end ? 'Going down' : 'Going up. Enjoy the view.'); } } : { t: 'Cable car: wait', f: () => UI.toast('The next car is on its way') }; }
  const v = nearestVehicle(); if (v) return { t: v.t.boat ? 'Board' : v.driver ? 'Steal' : 'Get in', f: () => enterVehicle(v) }; return null;
}
function buy(k, cost, n) { if (G.cash < cost) return UI.toast('Not enough cash'); G.cash -= cost; P.ammo[k] += n; P.weapon = k; P.human.weapon(k); AU.play('cash'); UI.dirty = true; save(); }
function cycleWeapon() { const o = ['fist', 'pistol', 'smg'].filter(w => w === 'fist' || P.ammo[w] > 0); P.weapon = o[(o.indexOf(P.weapon) + 1) % o.length]; P.human.weapon(P.weapon === 'fist' ? null : P.weapon); UI.dirty = true; }

// ---- Pickups, hidden packets, respray --------------------------------------
const pickMesh = {};
function addPickup(kind, x, z, n, keep) { const m = (pickMesh[kind] ||= (() => { const g = new GB(); if (kind === 'cash') for (let i = 0; i < 3; i++) g.box(.3, .05, .16, 0, .5 + i * .06, i * .02, '#5fae6a', .2, .7, 0, i * .3); else if (kind === 'packet') g.box(.42, .26, .26, 0, .6, 0, '#c9a24a', .2, .5).box(.44, .06, .28, 0, .6, 0, '#b3272d', .2, .5); else if (kind === 'health') g.box(.36, .36, .36, 0, .6, 0, '#fff', .3, .4).box(.38, .1, .2, 0, .6, 0, '#d0202a', .3, .8).box(.2, .1, .38, 0, .6, 0, '#d0202a', .3, .8); else { const q = gunMesh(kind).geometry; g.add(q, mat4(0, .7, 0, 0, 0, .3, 2.2), '#cfd6dd', .6, .5); } return g; })()).mesh(); m.position.set(x, Math.max(ground(x, z), 0), z); scene.add(m); const p = { kind, x, z, n, m, t: 0, keep }; G.pickups.push(p); return p; }
const PACKETS = [[-58, -350], [-14, 850], [-544, -200], [262, -166], [262, -430], [-165, -649], [-100, 300], [-460, 99], [96, 158], [-215, -415], [-340, -5], [60, -740]];
function pickupTick(dt) {
  for (const p of [...G.pickups]) { p.t += dt; p.m.rotation.y += dt * 2.4; p.m.visible = p.keep || p.t < 20 || p.t % .4 < .2; const got = G.mode === 'play' && dist2(p.x, p.z, P.x, P.z) < (P.veh ? 2.4 : 1.3) && Math.abs(p.m.position.y - P.y) < 3; if (got) { AU.play('cash', null, .7); if (p.kind === 'cash') G.cash += p.n; else if (p.kind === 'health') P.hp = 100; else if (p.kind === 'packet') { G.stats.packets.push(p.n); G.cash += 100; UI.toast(`Hidden packet ${G.stats.packets.length} of ${PACKETS.length}: £100`); if (G.stats.packets.length === PACKETS.length) { G.cash += 2000; UI.big('All packets found', 'good', '£2,000 bonus'); } save(); } else { const had = P.ammo[p.kind] > 0; P.ammo[p.kind] += p.n; if (!had && P.weapon === 'fist') { P.weapon = p.kind; P.human.weapon(p.kind); } } UI.dirty = true; } if (got || (!p.keep && p.t > 26)) { scene.remove(p.m); G.pickups.splice(G.pickups.indexOf(p), 1); } }
  if (P.veh && !P.veh.t.boat && P.veh.speed < 4 && dist2(P.x, P.z, ...PLACE.spray) < 5.5 && !(G.sprayT > 0)) { G.sprayT = 8; if (G.cash < 50) UI.toast('A respray costs £50'); else if (G.wanted && G.seen < 1.2 && G.vehicles.some(v => v.t.police && v.ai && dist2(v.x, v.z, P.x, P.z) < 30)) UI.toast('Not with the police watching!'); else { G.cash -= 50; const v = P.veh; v.hp = v.t.hp; if (!v.t.police && !v.t.taxi) { v.color = pick(['#b3272d', '#2f5d8c', '#3f7f63', '#e5b93c', '#d9d6cc', '#5a3d7a', '#e07a2f']); v.m.geometry = vehicleGeo(v.type, v.color); } setWanted(0); UI.fade(); AU.play('spray'); UI.toast('Resprayed and repaired'); UI.dirty = true; } } G.sprayT = Math.max(0, (G.sprayT || 0) - dt);
}

// ---- Apes ------------------------------------------------------------------
let apeG; function addApe(x, z) { apeG ||= apeGeo(); const m = new THREE.Mesh(apeG, MAT.v); m.castShadow = true; scene.add(m); const a = { x, z, hx: x, hz: z, y: ground(x, z), m, yaw: Math.random() * 6, st: 'idle', t: rand(1, 5), sp: 0 }; G.apes.push(a); return a; }
function apeTick(dt) {
  for (const a of G.apes) { const d = dist2(a.x, a.z, P.x, P.z); a.m.visible = d < 170; if (d > 170) continue; a.t -= dt; let tx = a.x, tz = a.z, sp = 0;
    if (a.script) { [tx, tz, sp] = a.script(a, d, dt); } else if (a.st === 'idle') { if (a.t < 0) { a.t = rand(2, 7); a.gx = a.hx + rand(-6, 6); a.gz = a.hz + rand(-6, 6); } if (a.gx !== undefined) { tx = a.gx; tz = a.gz; sp = dist2(a.x, a.z, tx, tz) > .5 ? 1.5 : 0; } if (d < 8 && !P.veh && G.cash > 5 && !(a.cd > 0) && G.mode === 'play') a.st = 'rob'; } else if (a.st === 'rob') { tx = P.x; tz = P.z; sp = 6.4; if (d < 1 && G.cash >= 5) { a.loot = Math.min(G.cash, 10 + Math.random() * 40 | 0); G.cash -= a.loot; a.st = 'run'; a.t = 7; AU.play('ape', a); UI.toast(`An ape stole £${a.loot}! Catch it.`); UI.dirty = true; } if (d > 16 || P.veh || G.cash < 5) a.st = 'idle'; } else { const q = Math.atan2(a.x - P.x, a.z - P.z) + Math.sin(a.t * 2) * .5; tx = a.x + Math.sin(q) * 5; tz = a.z + Math.cos(q) * 5; sp = 5.6; if (d < 1.25 && a.t < 6) { G.cash += a.loot; UI.toast(`Got your £${a.loot} back`); a.loot = 0; a.t = 0; UI.dirty = true; } if (a.t < 0) { a.st = 'idle'; a.cd = 30; } } a.cd = Math.max(0, (a.cd || 0) - dt);
    if (sp) { const y = Math.atan2(tx - a.x, tz - a.z); a.yaw += angDiff(a.yaw, y) * (1 - Math.exp(-10 * dt)); const nx = a.x + Math.sin(a.yaw) * sp * dt, nz = a.z + Math.cos(a.yaw) * sp * dt, g = ground(nx, nz); if (g > 1 && Math.abs(g - ground(a.x, a.z)) < sp * dt * 1.2 + .1 && !inBox(nx, g + .4, nz, .3)) { a.x = nx; a.z = nz; } else a.yaw += 1.5 * dt * 6; a.ph = (a.ph || 0) + dt * sp * 2.2; } else a.ph = 0; a.y = damp(a.y, ground(a.x, a.z), 14, dt); a.m.position.set(a.x, a.y + Math.abs(Math.sin(a.ph)) * .16, a.z); a.m.rotation.set(Math.sin(a.ph * 2) * .14, a.yaw, 0); }
}

// ---- Aircraft --------------------------------------------------------------
const PL = { t: -35, closed: false }; function initPlane() { PL.m = new THREE.Mesh(planeGeo(), MAT.v); PL.m.castShadow = true; scene.add(PL.m); PL.m.visible = false; }
function planeTick(dt) {
  PL.t += dt; const t = PL.t; let x, y = 3.1, yaw = PI / 2, pit = 0, on = t > 0 && t < 62; PL.closed = t > -6 && t < 56 && !PL.off; if (t < 16) { const k = t / 16; x = lerp(-1500, -430, k); y = 3.1 + (1 - k) * 105; pit = -.03 - .04 * k; } else if (t < 28) { const k = (t - 16) / 12; x = lerp(-430, 210, 1 - (1 - k) ** 2); } else if (t < 38) { x = 210; yaw = lerp(PI / 2, -PI / 2, smooth(29, 37, t)); } else { const q = t - 38; x = 210 - q * q * 2.6; yaw = -PI / 2; const c = Math.max(0, q - 13.5); y = 3.1 + c * c * 2.2; pit = -Math.min(.22, c * .12); } if (t > 62) PL.t = -rand(70, 120);
  PL.m.visible = on; if (on) { PL.v = PL.x === undefined ? 0 : Math.abs(x - PL.x) / Math.max(dt, .001); PL.m.position.set(x, y, -700); PL.m.rotation.set(pit, yaw, 0, 'YXZ'); PL.x = x; if (y < 8 && Math.abs(P.z + 700) < 5 && Math.abs(P.x - x) < 17 && PL.v > 4 && G.mode === 'play') { P.veh ? P.veh.explode() : hurtPlayer(200); } } for (const b of barriers) b.rotation.z = damp(b.rotation.z, PL.closed ? 0 : -1.35, 2, dt);
}

// ---- Camera ----------------------------------------------------------------
function cameraTick(dt, cam) {
  CAM.idle += dt; if (IN.lookX || IN.lookY) { CAM.yaw -= IN.lookX; CAM.pitch = clamp(CAM.pitch + IN.lookY, -.55, 1.25); if (Math.abs(IN.lookX) + Math.abs(IN.lookY) > .002) CAM.idle = 0; IN.lookX = IN.lookY = 0; }
  if (CAM.scene) { const c = CAM.scene; c.t += dt; const a = c.a + c.t * .035; cam.position.set(c.x + Math.sin(a) * c.r, c.y + c.h, c.z + Math.cos(a) * c.r); const gy = ground(cam.position.x, cam.position.z) + .5; if (cam.position.y < gy) cam.position.y = gy; cam.fov = cam.aspect < 1 ? 58 : 44; cam.updateProjectionMatrix(); cam.lookAt(c.x, c.y + (c.ly ?? 1.45), c.z); CAM.pos.copy(cam.position); CAM.snap = true; return; }
  const v = P.veh, por = cam.aspect < 1; let dist = P.cable ? 9 : v ? v.t.L * .75 + 3.6 + v.speed * .05 : P.aimT > 0 ? 3 : 4, hgt = v ? 1.35 + v.t.H * .25 : 1.62; if (por) dist *= 1.18; if (v && CAM.idle > 1.1 && v.speed > 2) { const back = v.f < -1.5; CAM.yaw += angDiff(CAM.yaw, back ? v.yaw + PI : v.yaw) * (1 - Math.exp(-(1.6 + v.speed * .06) * dt)); CAM.pitch = damp(CAM.pitch, .17 + v.pitch * .5, 1.8, dt); }
  if (P.aimT > 0 && IN.touch) { const t = findTarget(50); if (t?.hostile && CAM.idle > .3) CAM.yaw += angDiff(CAM.yaw, Math.atan2(t.o.x - P.x, t.o.z - P.z)) * (1 - Math.exp(-3.5 * dt)); } else if (!v && P.sp > 2 && CAM.idle > .8 && IN.touch) CAM.yaw -= IN.mx * .9 * dt;
  const cp = Math.cos(CAM.pitch), dx = -Math.sin(CAM.yaw) * cp, dy = Math.sin(CAM.pitch), dz = -Math.cos(CAM.yaw) * cp, side = v ? 0 : P.aimT > 0 ? .55 : .25, tx = P.x - Math.cos(CAM.yaw) * side, ty = P.y + hgt, tz = P.z + Math.sin(CAM.yaw) * side; const free = P.cable ? dist : Math.max(.7, rayWorld(tx, ty, tz, dx, dy, dz, dist + .3, .3, .15) - .3); CAM.dist = free < CAM.dist ? free : damp(CAM.dist, Math.min(free, dist), 5, dt);
  _p.set(tx + dx * CAM.dist, ty + dy * CAM.dist, tz + dz * CAM.dist); const gy = Math.max(ground(_p.x, _p.z) + .35, .5); if (_p.y < gy) _p.y = gy; CAM.pos.copy(_p); cam.position.copy(_p); CAM.snap = false; if (G.shake > 0) { G.shake = Math.max(0, G.shake - dt * 1.3); const s = G.shake * .35; cam.position.x += rand(-s, s); cam.position.y += rand(-s, s) * .6; } cam.lookAt(tx, ty + (v ? .15 : 0), tz); const fov = (por ? 74 : 58) + (v ? clamp(v.speed / 40, 0, 1) * 12 : IN.run && P.sp > 5 ? 4 : 0) - (P.aimT > 0 && !v ? 8 : 0); cam.fov = damp(cam.fov, fov, 4, dt); cam.updateProjectionMatrix();
}

// ---- Step ------------------------------------------------------------------
let headlight; function initGame() {
  initFx(); initPlane(); wheelInst = new THREE.InstancedMesh(wheelGeo, MAT.v, WHEELS); wheelInst.frustumCulled = false; wheelInst.castShadow = true; scene.add(wheelInst); makePlayer(); initSpots(); PACKETS.forEach(([x, z], i) => { if (!G.stats.packets.includes(i)) addPickup('packet', x, z, i, true); }); for (let i = 0; i < 5; i++) addApe(PLACE.apes[0] + rand(-7, 7), PLACE.apes[1] + rand(-8, 8)); for (let i = 0; i < 3; i++) addApe(PLACE.top[0] + rand(-4, 8), PLACE.top[1] + rand(-6, 6)); headlight = new THREE.SpotLight('#ffe9c0', 0, 60, .5, .7, 1.2); scene.add(headlight, headlight.target); addPickup('health', PLACE.lighthouse[0] - 4, PLACE.lighthouse[1] + 6, 1, true);
}
function gameTick(dt) {
  if (!G.freezeTime) G.clock = (G.clock + dt / 45) % 24; playerTick(dt); for (const v of [...G.vehicles]) { if (v.ai && !v.dead) v.ai.kind === 'cop' ? copCar(v, dt) : v.ai.kind === 'traffic' ? trafficAI(v, dt) : v.ai.tick?.(v, dt); if (v.parked && v.speed < .05 && !v.t.boat) { v.vx = v.vz = 0; if (!v.settled) { v.update(dt); v.settled = (v.sc = (v.sc || 0) + 1) > 40; } } else { v.settled = false; v.sc = 0; v.update(dt); } }
  vehicleContacts(); runOver(); for (const p of [...G.peds]) p.update(dt); policeTick(dt); population(dt); pickupTick(dt); apeTick(dt); planeTick(dt); fxTick(dt); drawWheels();
  for (const v of G.vehicles) if (v.t.police && v.ai && !v.dead) { const on = v.ai.kind === 'cop'; if (on && !v.blue) { v.blue = new THREE.Sprite(blueMat ||= new THREE.SpriteMaterial({ map: TEX.glow, color: '#3a6bff', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); scene.add(v.blue); } if (v.blue) { v.blue.visible = on && (U.time.value * 5 + v.color.length + v.x * .01) % 1 < .5; v.blue.position.set(v.x, v.y + v.t.H + .25, v.z); v.blue.scale.setScalar(3.4); } } else if (v.blue) v.blue.visible = false;
  const v = P.veh, on = v && U.glow.value > .6; headlight.intensity = on ? 90 : 0; if (on) { const s = Math.sin(v.yaw), c = Math.cos(v.yaw); headlight.position.set(v.x + s * v.t.L * .45, v.y + 1, v.z + c * v.t.L * .45); headlight.target.position.set(v.x + s * 16, v.y - .2, v.z + c * 16); }
}
let blueMat;
