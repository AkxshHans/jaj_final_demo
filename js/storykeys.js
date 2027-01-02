/* Our Story: five chapters, each adding one part of the house. at = position inside the whole story, 0 to 1. */
import { RED, DUSK, NIGHT } from './keys.js';
const base = { fov: 38, ox: .2, oy: 0, b1: 1, s1: 0, h: 2, crane: 0, props: 0, paper: 0, night: 0, cloud: 0, sc: 1, tr: 0, gd: 0, dl: 0, sl: 0, co: 0, bm: 0, wa: 0, rf: 0, wl: 0, pa: 0, sk: 0, hh: 0, gl: 0, sun: 0, sx: -50, sy: 46, sz: -70, ...RED };
const k = (at, o, m) => ({ at, s: { ...base, ...o }, m: { ...base, ...o, ox: 0, oy: .2, ...m } });
const c1 = { dl: 1, sl: 1 }, c2 = { ...c1, co: 1, bm: 1 }, c3 = { ...c2, wa: 1 };
export const STORY = [
  k(0, { px: -7, py: 6.5, pz: 27, tx: 0, ty: 5.4, tz: 0, gd: .2 }, { pz: 46 }),
  k(.1, { px: -5, py: 6.5, pz: 27, tx: 0, ty: 5.4, tz: 0, gd: .2, dl: 1 }, { pz: 46 }),
  k(.17, { ...c1, px: -6, py: 5, pz: 25, tx: 0, ty: 5, tz: 0, gd: .17 }, { pz: 44 }),
  k(.24, { ...c1, px: -9, py: 3, pz: 21, tx: 0, ty: 3.6, tz: 0, gd: .1 }, { pz: 38 }),
  k(.33, { ...c1, co: 1, px: -10, py: 2.6, pz: 17, tx: 0, ty: 3.4, tz: 0, cloud: .5 }, { pz: 34 }),
  k(.39, { ...c2, px: -11, py: 3.2, pz: 18, tx: 0, ty: 3.6, tz: 0, cloud: .6 }, { pz: 35 }),
  k(.45, { ...c2, px: -7, py: 4, pz: 21, tx: 0, ty: 4, tz: 0, cloud: .6, tr: .3 }, { pz: 38 }),
  k(.52, { ...c2, px: 13, py: 11, pz: 52, tx: -19, ty: 9, tz: -6, fov: 42, ox: .2, tr: 1, sk: 1, pa: .1, sun: .1, sc: .9 }, { px: -6, py: 15, pz: 150, tx: -22, sy: 27 }),
  k(.6, { ...c3, px: 15, py: 9, pz: 50, tx: -18, ty: 9, tz: -6, fov: 42, ox: .2, tr: 1, sk: 1, pa: 1, sun: .1, sc: .9 }, { px: -6, py: 14, pz: 146, tx: -22, sy: 27 }),
  k(.66, { ...c3, px: 12, py: 6, pz: 40, tx: -8, ty: 7, tz: 0, tr: 1, sk: 1, pa: 1, sun: .1, ...DUSK }, { pz: 64, tx: -12 }),
  k(.74, { ...c3, px: 9, py: 2.6, pz: 24, tx: 1.6, ty: 4.6, tz: 0, tr: 1, hh: 1, gl: 1, night: 1, ...NIGHT }, { pz: 42 }),
  k(.81, { ...c3, px: 7, py: 2.2, pz: 22, tx: 2, ty: 4.4, tz: 0, tr: 1, hh: 1, gl: 1, night: 1, ...NIGHT }, { pz: 40 }),
  k(.9, { ...c3, dl: 0, rf: 1, px: -7, py: 3, pz: 27, tx: 0, ty: 6.6, tz: 0, tr: 1, gl: .5, night: .8, ...NIGHT }, { pz: 46 }),
  k(.95, { ...c3, dl: 0, rf: 1, wl: 1, px: -5, py: 3, pz: 27, tx: 0, ty: 6.6, tz: 0, tr: 1, gl: .75, night: .8, ...NIGHT }, { pz: 46 }),
  k(1, { ...c3, dl: 0, rf: 1, wl: 1, px: -3, py: 3, pz: 29, tx: 0, ty: 6.6, tz: 0, tr: 1, gl: .8, night: .7, ...DUSK }, { pz: 48 })
];
