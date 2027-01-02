/* Camera and build states for the home page. Each stop is tied to a section id and a position inside it (0 to 1). */
export const RED = { r1: .3, g1: .03, bl1: .075, r2: .6, g2: .09, bl2: .14 };
export const DUSK = { r1: .1, g1: .03, bl1: .045, r2: .42, g2: .06, bl2: .1 };
export const NIGHT = { r1: .035, g1: .025, bl1: .03, r2: .24, g2: .035, bl2: .07 };
const base = { fov: 38, ox: 0, oy: 0, b1: 1, s1: 0, h: 2, crane: 0, props: 0, paper: 0, night: 0, cloud: 1, sc: 1, ...RED };
const k = (id, at, o, m) => ({ id, at, s: { ...base, ...o }, m: { ...base, ...o, ...m } });
const on = { crane: 1, props: 1 };
export const KEYS = [
  k('top', 0, { ...on, px: -13, py: 2.6, pz: 34, tx: .5, ty: 11, tz: 0, ox: .18, b1: .3, s1: 5, h: 0 }, { px: -12, pz: 52, ox: 0, oy: .235, ty: 9.6 }),
  k('film', 0, { ...on, px: -15, py: 2.4, pz: 32, tx: -.5, ty: 10.6, tz: 0, ox: .18, b1: .3, s1: 5, h: 0 }, { px: -12, pz: 50, ox: 0, oy: .225 }),
  k('film', .18, { ...on, px: -17, py: 3, pz: 27, tx: -1, ty: 9.8, tz: 0, ox: .22, b1: .75, s1: 6.6, h: 0 }, { px: -17, pz: 30, ox: 0, oy: .13 }),
  k('film', .32, { ...on, px: -12, py: 4.6, pz: 29, tx: 0, ty: 10.2, tz: 0, ox: .22, b1: 1, s1: 6.6, h: 0 }, { px: -12, pz: 32, ox: 0, oy: .13 }),
  k('film', .46, { ...on, px: 14, py: 3, pz: 31, tx: 1, ty: 10.6, tz: 0, ox: .22, b1: 1, s1: 4, h: .25 }, { px: 15, pz: 36, ox: 0, oy: .13 }),
  k('film', .58, { ...on, px: 18, py: 13, pz: 25, tx: 1, ty: 10, tz: 0, ox: .22, s1: 1.5, h: .55 }, { px: 16, pz: 34, ox: 0, oy: .13 }),
  k('film', .7, { ...on, px: 5, py: 9, pz: 31, tx: 0, ty: 9.6, tz: 0, ox: .2, s1: 0, h: .85 }, { pz: 42, ox: 0, oy: .12 }),
  k('film', .82, { ...on, px: -10, py: 3.4, pz: 31, tx: 0, ty: 9.4, tz: 0, ox: .2, h: 1 }, { pz: 42, ox: 0, oy: .12 }),
  k('film', 1, { ...on, sc: 0, px: 0, py: 3, pz: 38, tx: 0, ty: 8.4, tz: 0, oy: .17, h: 2 }, { pz: 60, oy: .2, sc: 1 }),
  k('intro', .25, { ...on, px: -28, py: 16, pz: 28, tx: 0, ty: 7.4, tz: 0, fov: 30, ox: .25, paper: 1, h: 2 }, { px: -33, py: 20, pz: 37, ox: 0, oy: .24 }),
  k('intro', 1, { ...on, px: -19, py: 23, pz: 30, tx: 0, ty: 6.8, tz: 0, fov: 30, ox: .25, paper: 1, h: 2 }, { px: -27, py: 28, pz: 42, ox: 0, oy: .24 }),
  k('numbers', 0, { props: 1, px: 3, py: 52, pz: 17, tx: 0, ty: 2, tz: 0, ox: -.28, sc: -1, paper: 1 }, { py: 66, ox: 0, oy: .25, sc: 1 }),
  k('numbers', 1, { props: 1, px: -1, py: 49, pz: 13, tx: 0, ty: 2, tz: 0, ox: -.28, sc: -1, paper: 1 }, { py: 62, ox: 0, oy: .25, sc: 1 }),
  k('where', 0, { sc: 0, ox: -.26, px: -6, py: 3, pz: 44, tx: 0, ty: 23, tz: 0, fov: 40, night: 1, cloud: .5, ...NIGHT }, { pz: 70, ty: 32, ox: 0 }),
  k('where', 1, { sc: 0, ox: -.26, px: 2, py: 3, pz: 44, tx: 0, ty: 21, tz: 0, fov: 40, night: 1, cloud: .5, ...NIGHT }, { pz: 70, ty: 32, ox: 0 }),
  k('inquire', .3, { sc: 0, oy: .38, px: 13, py: 2.4, pz: 36, tx: 0, ty: 9, tz: 0, fov: 40, ox: -.24, night: .85, cloud: .15, ...NIGHT }, { pz: 60, ox: 0, oy: .34 }),
  k('inquire', 1, { sc: 0, cloud: .2, oy: .36, px: 9, py: 3, pz: 34, tx: 0, ty: 8, tz: 0, fov: 40, ox: -.2, night: .4, ...DUSK }, { pz: 60, ox: 0, oy: .34 }),
  k('foot', .4, { sc: 0, px: 0, py: 3.2, pz: 52, tx: 0, ty: 7.6, tz: 0, oy: .01 }, { pz: 64, oy: -.07 }),
  k('foot', 1, { sc: 0, px: 0, py: 3.2, pz: 52, tx: 0, ty: 7.6, tz: 0, oy: .01 }, { pz: 64, oy: -.07 })
];
