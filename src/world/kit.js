import * as THREE from 'three';

const Y = new THREE.Vector3(0, 1, 0);
const a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), mid = new THREE.Vector3();
const q = new THREE.Quaternion(), s = new THREE.Vector3(), e = new THREE.Euler(), m = new THREE.Matrix4();
const col = new THREE.Color();

/** Collects thousands of simple solids, then emits a handful of instanced draw calls. */
export class Kit {
  constructor() { this.b = {}; this.seed = 7; }
  rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  put(shape, zone, mat, color, glow) {
    const k = shape + '|' + zone;
    const t = (this.b[k] ??= { shape, zone, m: [], c: [], g: [] });
    for (let i = 0; i < 16; i++) t.m.push(mat.elements[i]);
    col.set(color); t.c.push(col.r, col.g, col.b); t.g.push(glow || 0);
  }
  /** axis box, centred at x,z with its base on y */
  box(zone, x, y, z, w, h, l, color, o = {}) {
    e.set(o.rx || 0, o.ry || 0, o.rz || 0);
    m.compose(mid.set(x, y + h / 2, z), q.setFromEuler(e), s.set(w, h, l));
    this.put(o.shape || 'box', zone, m, color, o.glow);
  }
  /** bar between two points; round = cylinder */
  bar(zone, p, r, t, color, o = {}) {
    a.fromArray(p); b.fromArray(r); d.subVectors(b, a); const len = d.length();
    q.setFromUnitVectors(Y, d.normalize());
    m.compose(mid.addVectors(a, b).multiplyScalar(.5), q, s.set(t, len, t));
    this.put(o.round ? 'cyl' : 'box', zone, m, color, o.glow);
  }
  ball(zone, x, y, z, r, color, o = {}) {
    m.compose(mid.set(x, y, z), q.identity(), s.set(r, r * (o.sy || 1), r));
    this.put('ball', zone, m, color, o.glow);
  }
}

export const C = {
  steel: '#6d8ccc', steelDark: '#23417f', steelLite: '#a3bbea', concrete: '#bccdef', concreteDark: '#93abdc', white: '#f1f5ff',
  orange: '#ff9a0a', orangeDeep: '#ef7a10', amber: '#ffc02e', navy: '#27336f', asphalt: '#2c4590', pipe: '#86bdf6', glass: '#3a63b8', skin: '#8a5238', leaf: '#2a5aa8', earth: '#7f97cf',
};

/** Double-circuit lattice tower. Returns conductor attachment points. */
export function tower(k, zone, x, z, h = 48, t = .34) {
  const c = C.steelDark, hw = y => { const u = y / h; return u < .62 ? 5.4 * (1 - u / .62) + 1.5 * (u / .62) : 1.5 - (u - .62) / .38 * .9; };
  const lv = [0, .16, .30, .42, .53, .62, .70, .78, .86, .94, 1].map(v => v * h);
  const corner = (y, i) => { const w = hw(y); return [x + (i & 1 ? w : -w), y, z + (i & 2 ? w : -w)]; };
  const faces = [[0, 1], [1, 3], [3, 2], [2, 0]];
  for (let j = 0; j < lv.length - 1; j++) {
    const y0 = lv[j], y1 = lv[j + 1], th = j < 5 ? t : t * .8;
    for (let i = 0; i < 4; i++) k.bar(zone, corner(y0, i), corner(y1, i), th * 1.25, c);
    for (const [p, r] of faces) {
      k.bar(zone, corner(y0, p), corner(y1, r), th * .62, c); k.bar(zone, corner(y0, r), corner(y1, p), th * .62, c);
      k.bar(zone, corner(y1, p), corner(y1, r), th * .62, c);
    }
  }
  const pts = [];
  [[.66, 9.4], [.775, 8.2], [.89, 7]].forEach(([u, r]) => {
    const y = u * h, w = hw(y);
    for (const sd of [1, -1]) {
      const tip = [x, y + .3, z + sd * r];
      for (const ox of [w, -w]) { k.bar(zone, [x + ox, y, z + sd * w], tip, t * .7, c); k.bar(zone, [x + ox, y + 2.6, z + sd * w], tip, t * .6, c); }
      k.bar(zone, [x, y + .2, z + sd * (r + w) / 2], [x, y + 1.6, z + sd * (r + w) / 2], t * .5, c);
      k.bar(zone, tip, [x, y - 3, z + sd * r], .34, C.steelLite, { round: 1 });
      for (let i = 0; i < 5; i++) k.bar(zone, [x, y - .3 - i * .55, z + sd * r], [x, y - .5 - i * .55, z + sd * r], .85, C.steelLite, { round: 1 });
      pts.push([x, y - 3.1, z + sd * r]);
    }
  });
  return pts;
}

/** Sagging span between two points */
export function sag(p, r, drop = 3, n = 14) {
  const o = [];
  for (let i = 0; i <= n; i++) { const u = i / n; o.push([p[0] + (r[0] - p[0]) * u, p[1] + (r[1] - p[1]) * u - drop * 4 * u * (1 - u), p[2] + (r[2] - p[2]) * u]); }
  return o;
}

export function gantry(k, zone, x, z, w = 26, h = 17) {
  for (const sd of [-1, 1]) {
    const zz = z + sd * w / 2, n = 6;
    for (let i = 0; i < 4; i++) k.bar(zone, [x + (i & 1 ? 1 : -1), 0, zz + (i & 2 ? 1 : -1)], [x + (i & 1 ? .45 : -.45), h, zz + (i & 2 ? .45 : -.45)], .26, C.steel);
    for (let j = 0; j < n; j++) { const y0 = j / n * h, y1 = (j + 1) / n * h, a0 = 1 - .55 * j / n, a1 = 1 - .55 * (j + 1) / n;
      k.bar(zone, [x - a0, y0, zz + a0], [x + a1, y1, zz + a1], .15, C.steel); k.bar(zone, [x + a0, y0, zz - a0], [x + a1, y1, zz + a1], .15, C.steel); k.bar(zone, [x - a0, y0, zz - a0], [x - a1, y1, zz + a1], .15, C.steel); }
    k.bar(zone, [x, h, zz], [x, h + 5, zz], .2, C.steel);
  }
  for (const [ox, oy] of [[-.6, 0], [.6, 0], [-.6, 1.2], [.6, 1.2]]) k.bar(zone, [x + ox, h - 1 + oy, z - w / 2], [x + ox, h - 1 + oy, z + w / 2], .22, C.steel);
  const n = 12; for (let i = 0; i < n; i++) { const z0 = z - w / 2 + w * i / n, z1 = z0 + w / n; for (const ox of [-.6, .6]) k.bar(zone, [x + ox, h - 1 + (i % 2 ? 1.2 : 0), z0], [x + ox, h - 1 + (i % 2 ? 0 : 1.2), z1], .13, C.steel); }
}

export function insulator(k, zone, x, y, z, h, r = .5, color = C.orangeDeep) {
  k.bar(zone, [x, y, z], [x, y + h, z], r * .5, color, { round: 1 });
  const n = Math.max(3, Math.round(h / .5)); for (let i = 0; i < n; i++) k.bar(zone, [x, y + (i + .3) * h / n, z], [x, y + (i + .55) * h / n, z], r * 1.5, color, { round: 1 });
}

export function transformer(k, zone, x, z, s = 1) {
  k.box(zone, x, 0, z, 13 * s, .7, 9 * s, C.concrete);
  k.box(zone, x, .7, z, 8 * s, 5.2 * s, 4.6 * s, C.steelLite);
  k.box(zone, x, .7 + 5.2 * s, z, 8.5 * s, .35, 5 * s, C.steel);
  for (const sd of [-1, 1]) for (let i = 0; i < 9; i++) k.box(zone, x - 3.4 * s + i * .85 * s, 1.4, z + sd * 3.2 * s, .3 * s, 3.9 * s, 1.7 * s, i % 3 === 1 ? C.concrete : C.steelLite);
  k.bar(zone, [x - 3 * s, .7 + 7.6 * s, z - 2 * s], [x + 3.4 * s, .7 + 7.6 * s, z - 2 * s], 1.7 * s, C.concrete, { round: 1 });
  k.bar(zone, [x - 2 * s, 5.8 * s, z - 2 * s], [x - 2 * s, 7.6 * s, z - 2 * s], .3, C.steel); k.bar(zone, [x + 2.6 * s, 5.8 * s, z - 2 * s], [x + 2.6 * s, 7.6 * s, z - 2 * s], .3, C.steel);
  const tips = [];
  for (let i = -1; i <= 1; i++) { insulator(k, zone, x + i * 2.5 * s, .7 + 5.5 * s, z + .9 * s, 3.6 * s, .62 * s); tips.push([x + i * 2.5 * s, .7 + 9.2 * s, z + .9 * s]); k.ball(zone, x + i * 2.5 * s, .7 + 9.2 * s, z + .9 * s, .34 * s, C.white); }
  k.box(zone, x + 5 * s, .7, z + 1.4 * s, 1.1 * s, 2.6 * s, 1.6 * s, C.orange);
  return tips;
}

export function person(k, zone, x, y, z, o = {}) {
  const f = o.s || 1, v = o.vest || C.orange;
  k.bar(zone, [x - .17 * f, y, z], [x - .14 * f, y + .85 * f, z], .26 * f, C.navy, { round: 1 }); k.bar(zone, [x + .17 * f, y, z], [x + .14 * f, y + .85 * f, z], .26 * f, C.navy, { round: 1 });
  k.bar(zone, [x, y + .8 * f, z], [x, y + 1.48 * f, z], .56 * f, v, { round: 1 });
  k.bar(zone, [x, y + 1.05 * f, z], [x, y + 1.13 * f, z], .585 * f, C.white, { round: 1 });
  const ar = o.arm ?? .3; k.bar(zone, [x - .3 * f, y + 1.4 * f, z], [x - .36 * f, y + .85 * f, z + ar * f], .17 * f, v, { round: 1 }); k.bar(zone, [x + .3 * f, y + 1.4 * f, z], [x + .36 * f, y + .85 * f, z + ar * f], .17 * f, v, { round: 1 });
  k.ball(zone, x, y + 1.66 * f, z, .16 * f, C.skin, { sy: 1.15 });
  k.ball(zone, x, y + 1.76 * f, z, .2 * f, o.hat || C.amber, { sy: .75 }); k.bar(zone, [x, y + 1.72 * f, z], [x, y + 1.75 * f, z], .5 * f, o.hat || C.amber, { round: 1 });
}

export function crane(k, zone, x, z, h, jib, yaw) {
  const w = 1.1, n = Math.round(h / 3), cs = Math.cos(yaw), sn = Math.sin(yaw), c = C.orange;
  for (let i = 0; i < 4; i++) k.bar(zone, [x + (i & 1 ? w : -w), 0, z + (i & 2 ? w : -w)], [x + (i & 1 ? w : -w), h, z + (i & 2 ? w : -w)], .24, c);
  for (let j = 0; j < n; j++) { const y0 = j / n * h, y1 = (j + 1) / n * h, f = j % 2 ? 1 : -1;
    k.bar(zone, [x - w * f, y0, z + w], [x + w * f, y1, z + w], .14, c); k.bar(zone, [x + w, y0, z - w * f], [x + w, y1, z + w * f], .14, c); k.bar(zone, [x - w * f, y0, z - w], [x + w * f, y1, z - w], .14, c); k.bar(zone, [x - w, y0, z - w * f], [x - w, y1, z + w * f], .14, c); }
  const at = (r, y, o = 0) => [x + cs * r - sn * o, y, z + sn * r + cs * o];
  k.box(zone, x, h, z, 2.6, 2.4, 2.6, C.white, { ry: -yaw });
  k.bar(zone, at(0, h + 2), at(0, h + 9), .5, c);
  for (const o of [-.7, .7]) k.bar(zone, at(-13, h + 2.4, o), at(jib, h + 2.4, o), .22, c);
  k.bar(zone, at(-1, h + 4, 0), at(jib - 1, h + 3.7, 0), .2, c);
  const m2 = Math.round(jib / 2); for (let i = 0; i < m2; i++) { const r0 = i * 2, r1 = r0 + 1, r2 = r0 + 2; for (const o of [-.7, .7]) { k.bar(zone, at(r0, h + 2.4, o), at(r1, h + 3.9, 0), .11, c); k.bar(zone, at(r1, h + 3.9, 0), at(r2, h + 2.4, o), .11, c); } }
  k.bar(zone, at(0, h + 9), at(jib * .72, h + 3.8), .1, C.steel); k.bar(zone, at(0, h + 9), at(-12, h + 2.6), .1, C.steel);
  k.box(zone, ...at(-11.5, h + .4), 3.4, 2.6, 2, C.concrete, { ry: -yaw });
  return at;
}

export function lamp(k, zone, x, z, dir = 1, h = 9.5) {
  k.bar(zone, [x, 0, z], [x, h, z], .2, C.steelLite, { round: 1 }); k.box(zone, x, 0, z, .7, .5, .7, C.concrete);
  k.bar(zone, [x, h, z], [x, h + .9, z + dir * 2.6], .15, C.steelLite, { round: 1 });
  k.box(zone, x, h + .75, z + dir * 3, .55, .16, 1.5, C.white, { rx: -dir * .12 });
  k.box(zone, x, h + .62, z + dir * 3, .42, .12, 1.25, C.white, { glow: 1, rx: -dir * .12 });
  return [x, h + .6, z + dir * 3];
}
