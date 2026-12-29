import * as THREE from 'three';
import * as S from './shaders.js';
import { Kit, C, tower, sag, gantry, insulator, transformer, person, crane, lamp } from './kit.js';

/* Route runs along +x. The camera follows the live conductor from the
   400 kV line (x < 100) to the street (x > 640). */
export const VIEWS = {
  //        camera              looks at            fov  night  head
  line:    { p: [92, 6, 44],    t: [-80, 30, -30],  f: 47, n: 0,   h: -30 },
  station: { p: [226, 17, 62],  t: [172, 9, -6],    f: 42, n: .06, h: 206 },
  solar:   { p: [352, 20, 30],  t: [288, 1, -34],   f: 44, n: .14, h: 316 },
  road:    { p: [436, 9.5, 69],   t: [427, 4.2, 22],  f: 41, n: .28, h: 424 },
  build:   { p: [541, 7, 50],   t: [503, 21, -28],  f: 46, n: .45, h: 532 },
  meter:   { p: [605, 3.9, 21.5], t: [599.2, 2.2, 8.6], f: 44, n: .72, h: 603 },
  street:  { p: [664, 6.2, 33], t: [752, 8.5, 8],   f: 46, n: 1,   h: 900 },
  meters:  { p: [606.4, 3.1, 14.6], t: [600.6, 2.35, 6.6], f: 42, n: .62, h: 620 },
  over:    { p: [286, 30, 84],  t: [150, 13, -22],  f: 40, n: .1,  h: 240 },
  city:    { p: [622, 25, 66],  t: [742, 15, 2],    f: 40, n: .86, h: 900 },
  crew:    { p: [476, 2.9, 41.5], t: [468.4, 2.5, 28],  f: 40, n: .30, h: 470 },
};
export const JOURNEY = ['line', 'station', 'solar', 'road', 'build', 'meter', 'street'];

// seven-segment digits for the meter displays
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
function seven(k, zone, cx, cy, z, str) {
  const w = .05, h = .07, t = .014, step = .092, x0 = cx - (str.length - 1) * step / 2;
  const P = { a: [0, h, 1], g: [0, 0, 1], d: [0, -h, 1], f: [-w / 2, h / 2, 0], b: [w / 2, h / 2, 0], e: [-w / 2, -h / 2, 0], c: [w / 2, -h / 2, 0] };
  [...str].forEach((n, i) => { for (const s of SEG[n]) { const [ox, oy, flat] = P[s]; k.box(zone, x0 + i * step + ox, cy + oy - (flat ? t : h) / 2, z, flat ? w : t, flat ? t : h, .01, C.navy); } });
}

function build(k) {
  const wires = [], live = [];
  // 1. transmission line
  const T = [-440, -360, -280, -200, -120, -40, 40];
  let prev = null;
  T.forEach((x, i) => { const pts = tower(k, 'a' + (i > 4 ? 2 : 1), x, 0, 50); if (prev) pts.forEach((p, j) => (j === 0 ? live : wires).push(j === 0 ? sag(prev[j], p, 4) : sag(prev[j], p, 4))); prev = pts; });
  const last = prev; prev = null;
  [-420, -330, -240, -150, -60, 30, 120].forEach((x, i) => { const pts = tower(k, 'b' + (i > 3 ? 2 : 1), x, -92, 44, .32); if (prev) pts.forEach((p, j) => wires.push(sag(prev[j], p, 4))); prev = pts; });

  // 2. substation
  const z2 = 's';
  gantry(k, z2, 118, 0, 30, 18); gantry(k, z2, 150, 0, 30, 15); gantry(k, z2, 214, 0, 30, 13); gantry(k, z2, 150, -34, 30, 15); gantry(k, z2, 214, -34, 30, 13);
  last.forEach((p, j) => { const g = [118, 18, (j < 2 ? 1 : j < 4 ? .5 : .1) * (j % 2 ? -10 : 10)]; (j === 0 ? live : wires).push(sag(p, g, 3)); });
  k.box(z2, 172, 0, -12, 136, .12, 86, '#8ba3d8');
  for (const zz of [10, 5, 1, -5, -10]) wires.push(sag([118, 17, zz], [150, 14, zz], .8, 6), sag([150, 14, zz], [214, 12, zz], 1.4, 8));
  for (const zz of [-24, -30, -36, -42]) wires.push(sag([150, 14, zz], [214, 12, zz], 1.4, 8));
  live.push(sag([118, 18, 10], [150, 14, 10], .8, 6));
  const tr = transformer(k, z2, 180, 8, 1.15); transformer(k, z2, 180, -16, 1.15); transformer(k, z2, 202, -36, 1);
  live.push(sag([150, 14, 10], tr[0], .6, 6), sag(tr[2], [214, 12, 10], .8, 6));
  for (const x of [128, 135, 142, 158, 164]) for (const zz of [8, 0, -8, -26, -34, -42]) { k.box(z2, x, .1, zz, .5, 2.6, .5, C.steel); insulator(k, z2, x, 2.7, zz, x % 2 ? 3 : 2.4, .5, x === 142 || x === 164 ? C.orangeDeep : C.steelLite); k.ball(z2, x, x % 2 ? 6 : 5.4, zz, .26, C.white); }
  for (const zz of [8, 0, -8]) { k.bar(z2, [128, 6, zz], [135, 6, zz], .14, C.white, { round: 1 }); k.bar(z2, [135, 6, zz], [142, 5.3, zz], .14, C.white, { round: 1 }); k.bar(z2, [158, 5.4, zz], [164, 5.4, zz], .14, C.white, { round: 1 }); }
  k.box(z2, 212, .1, -58, 26, 5.4, 11, C.white); k.box(z2, 212, 5.5, -58, 27.4, .5, 12.4, C.steel); for (let i = 0; i < 6; i++) k.box(z2, 202.5 + i * 3.8, 2.2, -52.42, 2, 1.8, .1, C.glass, { glow: .9 });
  for (let x = 104; x <= 240; x += 4) { k.box(z2, x, 0, 31, .16, 2.5, .16, C.steelLite); } for (const y of [.9, 1.7, 2.4]) k.bar(z2, [104, y, 31], [240, y, 31], .07, C.steelLite);
  person(k, z2, 193, .1, 20, { hat: C.white }); person(k, z2, 195, .1, 21, { arm: -.2 });

  // 3. 11 kV feeder poles along the road
  const P = []; for (let x = 246; x <= 582; x += 28) P.push(x);
  let pp = [214, 12, 10]; P.forEach((x) => { const zz = 11; k.bar('p' + (x > 420 ? 2 : 1), [x, 0, zz], [x, 12.4, zz], .42, C.steelDark, { round: 1 }); k.box('p' + (x > 420 ? 2 : 1), x, 11, zz, .22, .22, 4.4, C.steelDark); k.box('p' + (x > 420 ? 2 : 1), x, 9.6, zz, .22, .22, 3, C.steelDark);
    for (const o of [-2, 0, 2]) { insulator(k, 'p' + (x > 420 ? 2 : 1), x, 11.2, zz + o, .9, .3, C.orangeDeep); }
    const top = [x, 12.2, zz + 2]; live.push(sag(pp, top, 1.1, 8)); if (pp[0] > 220) for (const o of [0, -2]) wires.push(sag([pp[0], 12.2, zz + o], [x, 12.2, zz + o], 1.1, 8)); pp = top; });
  live.push([[582, 12.2, 13], [582.6, 11, 12.2], [582.8, 6, 11.6], [583, .35, 11.6], [586, .3, 12]]);

  // 4. road, carriageway in progress
  k.box('r1', 330, 0, 27, 176, .16, 15, C.asphalt); k.box('r1', 424, 0, 27, 14, .16, 15, '#20366f'); k.box('r1', 480, 0, 27, 100, .1, 15, '#9db4e4'); k.box('r2', 795, 0, 21, 320, .16, 24, '#22377c');
  for (let x = 246; x < 408; x += 8) k.box('r1', x, .1, 27, 3.6, .1, .28, C.white);
  for (const zz of [19.9, 34.1]) k.box('r1', 326, .1, zz, 170, .1, .2, C.amber);
  for (const zz of [19.2, 34.8]) k.box('r1', 386, 0, zz, 288, .42, .5, C.concrete);
  // paver
  const q = 'm'; k.box(q, 428, .9, 27, 7.4, 1.9, 4.2, C.orange); k.box(q, 431, .5, 27, 3.6, 2.4, 6.6, C.orangeDeep); k.box(q, 423.6, .25, 27, 1.7, 1.2, 12.6, C.navy); k.box(q, 423.6, 1.4, 27, .5, .5, 12, C.amber);
  k.box(q, 427, 4.9, 27, 5.4, .22, 4.6, C.white); for (const [ox, oz] of [[-2.3, -2], [2.3, -2], [-2.3, 2], [2.3, 2]]) k.bar(q, [427 + ox, 2.8, 27 + oz], [427 + ox, 4.9, 27 + oz], .14, C.navy); k.box(q, 426.4, 2.8, 27, 1, 1.1, 2.6, C.navy);
  for (const o of [-1.9, 1.9]) k.box(q, 428.6, .12, 27 + o, 5.8, 1.1, .8, C.navy);
  // tipper feeding it
  k.box(q, 442.5, 1.3, 27, 9.4, .5, 3.2, C.navy); k.box(q, 440.2, 2.9, 27, 7, 2.6, 3.7, C.steelLite, { rz: -.24 }); k.box(q, 448, 1.4, 27, 2.6, 3, 3.3, C.orange); k.box(q, 449, 3, 27, .8, 1.1, 2.9, C.glass);
  for (const x of [438.6, 440.8, 447.6]) for (const o of [-1.6, 1.6]) k.bar(q, [x, .85, 27 + o - .35], [x, .85, 27 + o + .35], 1.7, C.navy, { round: 1 });
  // tandem roller
  k.bar(q, [406, .95, 24.8], [406, .95, 29.2], 2, C.concreteDark, { round: 1 }); k.bar(q, [411.6, .95, 24.8], [411.6, .95, 29.2], 2, C.concreteDark, { round: 1 });
  k.box(q, 408.8, 1.5, 27, 6.4, 1.2, 2.5, C.orange); k.box(q, 408.8, 4.3, 27, 3, .18, 2.6, C.white); for (const [ox, oz] of [[-1.3, -1.1], [1.3, -1.1], [-1.3, 1.1], [1.3, 1.1]]) k.bar(q, [408.8 + ox, 2.6, 27 + oz], [408.8 + ox, 4.3, 27 + oz], .1, C.navy);
  person(k, q, 408.8, 2.1, 27, { s: .9 });
  person(k, q, 419.6, .16, 31.6, { arm: .5 }); person(k, q, 420.4, .16, 23, { hat: C.white }); person(k, q, 416, .16, 32.4, { vest: C.amber, hat: C.orange });
  for (let x = 398; x < 470; x += 6) { k.box(q, x, .1, 36.2, .6, .08, .6, C.navy); k.bar(q, [x, .1, 36.2], [x, .85, 36.2], .26, C.orange, { round: 1 }); }
  // pipes waiting to be laid + open trench
  for (let r = 0; r < 4; r++) for (let i = 0; i < 5 - r; i++) k.bar(q, [444, .85 + r * 1.42, 38.8 + i * 1.64 + r * .82], [456, .85 + r * 1.42, 38.8 + i * 1.64 + r * .82], 1.6, r % 2 ? C.pipe : '#8fc0fa', { round: 1 });
  k.box(q, 430, 0, 42.5, 26, .11, 3.4, '#1a2c66'); k.bar(q, [417, .35, 42.5], [436, .35, 42.5], 1.3, C.pipe, { round: 1 }); for (let i = 0; i < 5; i++) k.ball(q, 415 + i * 2.6, 0, 45.8 + (i % 2) * .4, 1.2 + (i % 3) * .25, C.earth, { sy: .5 });

  // 5. buildings under construction
  const bz = 'c', gx = 6, floors = 9, fh = 3.7;
  for (let f = 0; f <= floors; f++) { const top = f > 7; const wd = top ? 24 : 30; k.box(bz, 502 + (top ? -3 : 0), f * fh, -34, wd, .5, 20, f === floors ? C.white : C.concrete); if (f < floors) for (let i = 0; i <= (top ? 4 : 5); i++) for (const zz of [-43, -34, -25]) k.box(bz, 487.6 + i * 5.76, f * fh + .4, zz, .8, fh - .4, .8, C.concreteDark); }
  for (let i = 0; i <= 4; i++) for (const zz of [-43, -34, -25]) for (const [ox, oz] of [[-.25, -.25], [.25, .25], [.25, -.25], [-.25, .25]]) k.bar(bz, [487.6 + i * 5.76 + ox, floors * fh, zz + oz], [487.6 + i * 5.76 + ox, floors * fh + 3.2, zz + oz], .1, C.orange);
  for (let f = 0; f < 4; f++) for (let i = 0; i < 5; i++) if ((i * 7 + f * 3) % 4) { k.box(bz, 490.5 + i * 5.76, f * fh + .5, -24.9, 4.9, 1.1, .25, C.white); k.box(bz, 490.5 + i * 5.76, f * fh + 1.6, -24.9, 4.9, 2.1, .12, C.glass, { glow: (i + f) % 3 ? .0 : .8 }); }
  for (let f = 4; f < 9; f++) k.bar(bz, [486, f * fh + 1.4, -24], [f > 7 ? 511 : 517, f * fh + 1.4, -24], .1, C.amber);
  k.box(bz, 517.9, 0, -34, .4, 30, 4, C.orange); for (let i = 0; i < 10; i++) k.bar(bz, [518.6, i * 3, -35.6], [518.6, i * 3 + 3, -32.4], .14, C.orange);
  const at = crane(k, bz, 526, -42, 52, 40, Math.PI * 1.06);
  const hk = at(26, 0); k.bar(bz, [hk[0], 54, hk[2]], [hk[0], 43, hk[2]], .09, C.navy); k.box(bz, hk[0], 41.6, hk[2], 5, .7, 1.4, C.amber);
  crane(k, 'c2', 452, -96, 44, 34, .5);
  for (let f = 0; f < 7; f++) k.box('c2', 432, f * 4, -98, 26, .5, 18, C.concrete); for (let i = 0; i < 5; i++) for (const zz of [-106, -90]) k.box('c2', 420.6 + i * 5.7, 0, zz, .8, 26, .8, C.concreteDark);
  // warehouse frame, partly clad
  for (let i = 0; i < 7; i++) { const x = 446 + i * 5; k.bar(bz, [x, 0, -14], [x, 6.6, -14], .44, C.orangeDeep); k.bar(bz, [x, 0, -34], [x, 6.6, -34], .44, C.orangeDeep); k.bar(bz, [x, 6.6, -14], [x, 9.4, -24], .44, C.orangeDeep); k.bar(bz, [x, 9.4, -24], [x, 6.6, -34], .44, C.orangeDeep); }
  for (let j = 0; j < 5; j++) { const u = j / 4; k.bar(bz, [446, 6.6 + 2.8 * u, -14 - 10 * u], [476, 6.6 + 2.8 * u, -14 - 10 * u], .16, C.steelLite); }
  k.box(bz, 453, 7.9, -19.1, 15, .14, 10.6, C.white, { rx: .273 }); k.box(bz, 461, 0, -34.2, 30, 6.6, .16, C.white); 
  for (let i = 0; i < 6; i++) k.box(bz, 480, .1 + i * .5, -12, 7, .4, 3.4, i % 2 ? C.amber : C.concrete);
  for (let i = 0; i < 12; i++) k.bar(bz, [522, .4 + (i % 3) * .3, -14 + i * .25], [536, .4 + (i % 3) * .3, -14 + i * .25], .16, C.orangeDeep);
  person(k, bz, 512, .1, -12, { s: 1 }); person(k, bz, 514, .1, -11, { hat: C.white, arm: .6 }); person(k, bz, 498, floors * fh + .5, -26, {}); person(k, bz, 506, floors * fh + .5, -28, { vest: C.amber, hat: C.orange });
  // site crew by the kerb
  [[468, 30], [469.7, 28.6], [471.6, 30.4], [466.4, 27.4], [464.2, 29.8], [473.6, 28.2]].forEach(([x, z], i) => person(k, q, x, .12, z, { hat: [C.amber, C.white, C.amber, C.orange, C.amber, C.white][i], vest: i % 3 === 2 ? C.amber : C.orange, arm: [.5, .1, -.2, .4, .1, .3][i], s: 1.05 }));
  k.box(q, 470, .12, 31.4, 2.4, .9, 1.1, C.concrete); k.box(q, 470, 1.02, 31.4, 1.9, .05, .8, C.white);

  // 6. finished block: meters, distribution transformer, underground cable
  const h = 'h'; k.box(h, 602, 0, -8, 26, 30, 28, '#a9bfec'); k.box(h, 602, 30, -8, 27, .8, 29, C.white); k.box(h, 602, 0, 6.1, 26.4, .7, .5, C.concreteDark);
  for (let f = 1; f < 8; f++) for (let i = 0; i < 7; i++) k.box(h, 591.6 + i * 3.5, f * 3.7 + .9, 6.05, 2, 2, .12, C.glass, { glow: (i * 5 + f * 3) % 7 < 3 ? .95 : 0 });
  k.box(h, 607.6, 0, 6.1, 3.4, 4.2, .2, C.glass, { glow: .55 }); k.box(h, 607.6, 4.2, 7, 5, .3, 2.4, C.orange);
  // meter board
  k.box(h, 600, .95, 6.18, 7.2, 2.9, .3, C.white); k.box(h, 600, 3.95, 6.5, 7.8, .16, 1.1, C.orange);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const x = 597.1 + i * 1.16, y = 1.35 + j * 1.25; k.box(h, x, y, 6.42, .82, 1, .26, C.steel); k.box(h, x, y + .5, 6.57, .6, .32, .06, C.navy); k.box(h, x, y + .54, 6.6, .5, .24, .04, C.white, { glow: 1 }); seven(k, 'hm', x, y + .66, 6.625, String(10482 + i * 7351 + j * 23917).slice(-5)); k.bar(h, [x - .2, y + .2, 6.55], [x - .2, y + .2, 6.6], .16, C.orangeDeep, { round: 1 }); k.box(h, x, y + .34, 6.56, .56, .05, .03, C.steelLite); k.box(h, x + .2, y + .17, 6.57, .07, .07, .05, C.white, { glow: 1 }); }
  for (let i = 0; i < 6; i++) k.bar(h, [597.1 + i * 1.16, .05, 6.45], [597.1 + i * 1.16, 1, 6.45], .12, C.navy, { round: 1 });
  // compact substation on plinth
  k.box(h, 588.4, 0, 9.4, 4.6, .5, 3.4, C.concrete); k.box(h, 588.4, .5, 9.4, 4, 2.6, 2.7, C.orange); k.box(h, 588.4, 3.1, 9.4, 4.4, .24, 3.1, C.white); for (let i = 0; i < 3; i++) k.box(h, 587.1 + i * 1.3, .8, 10.78, 1.1, 2, .06, C.orangeDeep);
  // open trench with three cables
  k.box(h, 598, .02, 13.4, 22, .1, 2.6, '#16245a'); k.box(h, 598, 0, 14.9, 22, .35, .3, C.concrete); k.box(h, 598, 0, 11.9, 22, .35, .3, C.concrete);
  for (const [o, c] of [[-.6, C.orangeDeep], [.6, C.steelLite]]) k.bar(h, [587, .34, 13.4 + o], [609, .34, 13.4 + o], .3, c, { round: 1 });
  live.push([[586, .3, 12], [587.4, .4, 13.2], [592, .42, 13.4], [598, .42, 13.4], [606, .42, 13.4], [612, .4, 13.2], [622, .3, 11], [640, .3, 8.6]]);
  person(k, h, 603.9, .1, 8.2, { arm: -.75, s: 1.08, hat: C.amber });

  // 7. the street
  const lamps = []; for (let x = 640; x <= 900; x += 26) { lamps.push(lamp(k, 'l', x, 8.2, 1)); lamps.push(lamp(k, 'l', x + 13, 34, -1)); }
  let pl = [640, .3, 8.6]; for (let x = 666; x <= 900; x += 26) { live.push([pl, [x, .3, 8.6]]); pl = [x, .3, 8.6]; }
  for (let x = 640; x < 900; x += 7) k.box('l', x, .1, 14.6, 3, .1, .22, C.white), k.box('l', x, .1, 27.4, 3, .1, .22, C.white);
  k.box('l', 770, .1, 21, 270, .75, .9, C.concrete); for (const zz of [8.9, 33.2]) k.box('l', 770, 0, zz, 270, .34, .4, C.concrete);
  // cctv mast on the median
  { const X = 688, Z = 21; k.bar('l', [X, .8, Z], [X, 9.6, Z], .3, C.white, { round: 1 }); k.box('l', X, .8, Z, 1, 1.7, .8, C.orange); k.box('l', X, 8.6, Z, .2, .2, 4.4, C.white);
    for (const [o, yw] of [[-1.9, .55], [0, 0], [1.9, -.55]]) { k.box('l', X - .35, 8.95 + (o ? 0 : .7), Z + o, 2.1, .74, .8, C.white, { ry: yw, rz: .16 }); k.box('l', X - .3, 9.7 + (o ? 0 : .7), Z + o, 2.4, .1, .95, C.orange, { ry: yw, rz: .16 }); k.ball('l', X - 1.36 * Math.cos(yw) , 9.14 + (o ? 0 : .7), Z + o + Math.sin(yw) * 1.05, .24, C.amber, { glow: 1 }); } }
  // blocks along the street
  const wall = ['#8fa9de', '#7e9ad6', '#a4baea', '#6f8bcb'];
  const block = (zone, x, z, w, hh, dd, face) => { k.box(zone, x, 0, z, w, hh, dd, wall[Math.floor(k.rnd() * 4)]); k.box(zone, x, hh, z, w + .6, .5, dd + .6, C.white); const nx = Math.floor(w / 3.2), ny = Math.floor(hh / 3.6); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) k.box(zone, x - w / 2 + (i + .5) * w / nx, j * 3.6 + 1, z + face * (dd / 2 + .04), 1.6, 1.8, .1, C.glass, { glow: k.rnd() < .5 ? .7 + k.rnd() * .3 : 0 });
    const nz = Math.floor(dd / 3.4); for (let i = 0; i < nz; i++) for (let j = 0; j < ny; j++) k.box(zone, x - w / 2 - .04, j * 3.6 + 1, z - dd / 2 + (i + .5) * dd / nz, .1, 1.8, 1.7, C.glass, { glow: k.rnd() < .42 ? .75 : 0 }); };
  [[704, 16, 22], [724, 18, 34], [746, 19, 26], [770, 20, 46], [796, 20, 30], [822, 22, 54], [850, 22, 38], [880, 24, 62]].forEach(([x, w, hh], i) => block(i < 4 ? 'k1' : 'k2', x, -12 - (i % 2) * 3, w, hh, 18, 1));
  [[716, 16, 16], [740, 20, 24], [768, 20, 34], [798, 22, 28], [830, 22, 44], [864, 24, 52]].forEach(([x, w, hh], i) => block(i < 3 ? 'k1' : 'k2', x, 54, w, hh, 18, -1));

  // far skyline + ridge
  for (let i = 0; i < 64; i++) { const x = 380 + k.rnd() * 760, hh = 18 + k.rnd() * k.rnd() * 95; k.box('far', x, 0, -190 - k.rnd() * 190, 12 + k.rnd() * 16, hh, 14, '#93addf'); }
  for (let i = 0; i < 26; i++) { const x = 950 + k.rnd() * 160; k.box('far', x, 0, -80 + i * 10, 14 + k.rnd() * 14, 30 + k.rnd() * 90, 14, '#86a2dc', { glow: 0 }); }
  // trees
  const tree = (x, z, r) => { k.bar('t', [x, 0, z], [x, r * 1.5, z], r * .22, C.navy, { round: 1 }); k.ball('t', x, r * 1.9, z, r, C.leaf); k.ball('t', x + r * .6, r * 1.6, z + r * .2, r * .7, C.leaf); k.ball('t', x - r * .55, r * 1.65, z - r * .2, r * .75, C.leaf); };
  for (let i = 0; i < 90; i++) { const x = -420 + k.rnd() * 1040, z = -110 - k.rnd() * 130; tree(x, z, 2.6 + k.rnd() * 3.4); }
  for (const [x, z] of [[96, -44], [62, -58], [20, -46], [-14, 44], [-70, 40], [-150, 38], [250, 46], [262, 50], [382, 44], [560, -20], [566, 0], [622, -4], [628, 2], [690, 4], [716, 4], [742, 4], [768, 4], [794, 4]]) tree(x, z, 2.2 + k.rnd() * 1.4);
  return { wires, live, lamps };
}

function solarField() {
  const mats = [], legs = []; const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(.38, 0, 0)), s = new THREE.Vector3(11.4, .16, 4.8), p = new THREE.Vector3();
  for (let r = 0; r < 13; r++) for (let i = 0; i < 13; i++) { if (i === 6) continue; const x = 226 + i * 12.4, z = -8 - r * 8.6; if (x > 382) continue; p.set(x, 2.1, z); mats.push(new THREE.Matrix4().compose(p, q, s)); legs.push([x, z]); }
  return { mats, legs };
}

export function createWorld(canvas, { mobile = false, still = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: still });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // shaders already work in display space
  const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(46, 1, .5, 2600);
  const sun = new THREE.Vector3(-.93, .115, -.42).normalize();
  const U = { uNight: { value: 0 }, uSun: { value: sun }, uFog: { value: .0021 }, uHead: { value: -30 }, uTime: { value: 0 }, uShadowDir: { value: new THREE.Vector3(1.7, 0, .78) }, uMin: { value: .0016 }, uRad: { value: .1 } };
  const mk = (v, f, o = {}) => new THREE.ShaderMaterial({ vertexShader: v, fragmentShader: f, uniforms: U, ...o });

  const sky = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), mk(S.skyVert, S.skyFrag, { side: THREE.BackSide, depthWrite: false })); sky.frustumCulled = false; sky.renderOrder = -2; scene.add(sky);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(4400, 4400).rotateX(-Math.PI / 2), mk(S.groundVert, S.groundFrag)); ground.position.x = 250; scene.add(ground);

  const k = new Kit(); const { wires, live, lamps } = build(k); const sf = solarField();
  sf.legs.forEach(([x, z]) => { for (const o of [-4, 0, 4]) k.bar('v', [x + o, 0, z], [x + o, 2.1, z], .16, C.steelLite); });
  const geo = { box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(.5, .5, 1, still ? 20 : mobile ? 7 : 10), ball: new THREE.SphereGeometry(1, still ? 28 : mobile ? 9 : 14, still ? 18 : mobile ? 6 : 9) };
  const solid = mk(S.solidVert, S.solidFrag), shade = mk(S.shadowVert, S.shadowFrag, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const panelMat = mk(S.solidVert, S.solidFrag, { defines: { PANEL: 1 } });
  const inst = (base, n, mats, cols, glows, mat, shadow) => {
    const g = base.clone(); g.setAttribute('aCol', new THREE.InstancedBufferAttribute(new Float32Array(cols), 3)); g.setAttribute('aGlow', new THREE.InstancedBufferAttribute(new Float32Array(glows), 1));
    const im = new THREE.InstancedMesh(g, mat, n); im.instanceMatrix.array.set(mats); im.computeBoundingSphere(); im.matrixAutoUpdate = false; scene.add(im);
    if (shadow) { const sh = new THREE.InstancedMesh(g, shade, n); sh.instanceMatrix = im.instanceMatrix; sh.boundingSphere = im.boundingSphere.clone(); sh.boundingSphere.radius += 60; sh.matrixAutoUpdate = false; sh.renderOrder = 1; scene.add(sh); }
  };
  let count = 0;
  for (const t of Object.values(k.b)) { count += t.g.length; inst(geo[t.shape], t.g.length, t.m, t.c, t.g, solid, !['far', 'k2', 'hm'].includes(t.zone)); }
  inst(geo.box, sf.mats.length, sf.mats.flatMap(m => m.elements), sf.mats.flatMap(() => [.12, .25, .7]), sf.mats.map(() => 0), panelMat, true);

  // conductors that are not energised
  { const v = []; wires.forEach(w => { for (let i = 0; i < w.length - 1; i++) v.push(...w[i], ...w[i + 1]); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: new THREE.Color(.07, .15, .42), transparent: true, opacity: .75 })); l.frustumCulled = false; scene.add(l); }
  // live conductor
  { const sides = 6, pos = [], nor = [], cen = [], us = [], idx = []; let u = 0;
    const A = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    live.forEach(line => { const base = cen.length / 3; line.forEach((p, i) => { const p0 = line[Math.max(0, i - 1)], p1 = line[Math.min(line.length - 1, i + 1)]; A.set(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]).normalize(); if (i) u += Math.hypot(p[0] - p0[0], p[1] - p0[1], p[2] - p0[2]);
      N.crossVectors(A, Math.abs(A.y) > .9 ? new THREE.Vector3(1, 0, 0) : up).normalize(); B.crossVectors(N, A);
      for (let s = 0; s < sides; s++) { const an = s / sides * Math.PI * 2, c = Math.cos(an), n = Math.sin(an); pos.push(...p); cen.push(...p); nor.push(N.x * c + B.x * n, N.y * c + B.y * n, N.z * c + B.z * n); us.push(u); }
      if (i) for (let s = 0; s < sides; s++) { const a0 = base + (i - 1) * sides + s, a1 = base + (i - 1) * sides + (s + 1) % sides, b0 = a0 + sides, b1 = a1 + sides; idx.push(a0, b0, a1, a1, b0, b1); } }); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aCenter', new THREE.Float32BufferAttribute(cen, 3)); g.setAttribute('aU', new THREE.Float32BufferAttribute(us, 1)); g.setIndex(idx);
    const me = new THREE.Mesh(g, mk(S.lineVert, S.lineFrag, { side: THREE.DoubleSide })); me.frustumCulled = false; scene.add(me); }

  // lamp pools and halos
  const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  { const g = new THREE.PlaneGeometry(1, 1); const n = lamps.length;
    const pool = new THREE.InstancedMesh(g, mk(`varying vec2 vUv; varying float vX; void main(){ vUv=uv-.5; vec4 w=instanceMatrix*vec4(position,1.); vX=w.x; gl_Position=projectionMatrix*viewMatrix*w; }`, `precision highp float; varying vec2 vUv; varying float vX; uniform float uNight,uHead; void main(){ float r=length(vUv)*2.; float a=pow(max(1.-r,0.),1.6)*smoothstep(0.,8.,uHead-vX)*smoothstep(.3,1.,uNight); gl_FragColor=vec4(vec3(1.,.60,.20)*a*.62,1.); }`, add), n);
    const halo = new THREE.InstancedMesh(g, mk(`varying vec2 vUv; varying float vX; void main(){ vUv=uv-.5; vec4 c=viewMatrix*instanceMatrix*vec4(0.,0.,0.,1.); vX=(instanceMatrix*vec4(0.,0.,0.,1.)).x; c.xy+=position.xy*9.; gl_Position=projectionMatrix*c; }`, `precision highp float; varying vec2 vUv; varying float vX; uniform float uNight,uHead; void main(){ float r=length(vUv)*2.; float a=(pow(max(1.-r,0.),3.)*.75+pow(max(1.-r,0.),14.))*smoothstep(0.,8.,uHead-vX)*smoothstep(.2,1.,uNight); gl_FragColor=vec4(vec3(1.,.66,.28)*a,1.); }`, add), n);
    const m = new THREE.Matrix4(), r = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
    lamps.forEach((p, i) => { pool.setMatrixAt(i, m.compose(new THREE.Vector3(p[0], .24, p[2]), r, new THREE.Vector3(26, 22, 1))); halo.setMatrixAt(i, m.makeTranslation(p[0], p[1], p[2])); });
    pool.frustumCulled = halo.frustumCulled = false; pool.renderOrder = 3; halo.renderOrder = 4; scene.add(pool, halo); }
  // evening traffic
  { const v = [], c = [], id = []; const strip = (z, y, col, x0, x1, w) => { const b = v.length / 3; v.push(x0, y, z - w, x1, y, z - w, x1, y, z + w, x0, y, z + w); for (let i = 0; i < 4; i++) c.push(...col, i === 0 || i === 3 ? 0 : 1); id.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    for (const [z, x0, x1] of [[12.4, 700, 860], [13.6, 720, 900], [16.6, 690, 830], [17.8, 705, 900]]) strip(z, .8, [1, .46, .10], x0, x1, .07); for (const [z, x0, x1] of [[25, 688, 860], [26.2, 700, 900], [29.4, 715, 880], [30.6, 695, 900]]) strip(z, .8, [.80, .90, 1], x0, x1, .07);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(c, 4)); g.setIndex(id);
    const me = new THREE.Mesh(g, mk(`attribute vec4 aC; varying vec4 vC; varying float vX; void main(){ vC=aC; vX=position.x; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`, `precision highp float; varying vec4 vC; varying float vX; uniform float uNight,uTime; void main(){ float f=.55+.45*sin(vX*.05-uTime*(vC.r>vC.b?-3.:3.)); gl_FragColor=vec4(vC.rgb*f*sin(vC.a*3.14159)*1.1*smoothstep(.55,1.,uNight),1.); }`, { ...add, side: THREE.DoubleSide })); me.frustumCulled = false; me.renderOrder = 3; scene.add(me); }

  // camera path through the journey stops
  const curve = (key) => new THREE.CatmullRomCurve3(JOURNEY.map(n => new THREE.Vector3(...VIEWS[n][key])), false, 'centripetal');
  const cp = curve('p'), ct = curve('t'), tv = new THREE.Vector3(); let W = 1, H = 1, shift = [0, 0], N = JOURNEY.length - 1;
  const lens = (f) => { const asp = W / H; cam.fov = asp < 1 ? Math.min(74, f * (1.62 - .42 * asp)) : f * (asp < 1.45 ? 1.1 : 1); cam.aspect = asp; if (shift[0] || shift[1]) cam.setViewOffset(W, H, shift[0] * W, shift[1] * H, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix(); };
  const mix = (a, b, t) => a + (b - a) * t;
  const api = {
    renderer, count,
    size(w, h, dpr, sx = 0, sy = 0) { W = w; H = h; shift = [sx, sy]; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); U.uMin.value = 1.5 / h; },
    shift(x, y) { shift = [x, y]; },
    /** s: 0..6 along the journey */
    go(s, drift = [0, 0]) { s = Math.min(N, Math.max(0, s)); const i = Math.min(N - 1, Math.floor(s)); let u = s - i; u = u * u * (3 - 2 * u); const v0 = VIEWS[JOURNEY[i]], v1 = VIEWS[JOURNEY[i + 1]];
      cp.getPoint((i + u) / N, cam.position); ct.getPoint((i + u) / N, tv); cam.position.x += drift[0] * 2.2; cam.position.y += drift[1] * 1.1; cam.lookAt(tv);
      U.uNight.value = mix(v0.n, v1.n, u); U.uHead.value = mix(v0.h, v1.h, u); lens(mix(v0.f, v1.f, u)); },
    view(name) { const v = VIEWS[name]; cam.position.set(...v.p); cam.lookAt(tv.set(...v.t)); U.uNight.value = v.n; U.uHead.value = v.h; lens(v.f); },
    draw(t = 0) { U.uTime.value = t; renderer.render(scene, cam); },
    info: () => renderer.info.render,
  };
  return api;
}
