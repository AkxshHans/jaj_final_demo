/* Camera and build states. Each stop is tied to a section id and a position inside it (0 to 1). */
const RED = { r1: .3, g1: .03, bl1: .075, r2: .6, g2: .09, bl2: .14 };
const DUSK = { r1: .1, g1: .03, bl1: .045, r2: .42, g2: .06, bl2: .1 };
const NIGHT = { r1: .035, g1: .025, bl1: .03, r2: .24, g2: .035, bl2: .07 };
const base = { fov: 38, ox: 0, oy: 0, b1: 1, b2: 1, s1: 0, s2: 0, h: 2, crane: 0, props: 0, paper: 0, night: 0, cloud: 1, sc: 1, ...RED };
const k = (id, at, o, m) => ({ id, at, s: { ...base, ...o }, m: { ...base, ...o, ...m } });
const build = { crane: 1, props: 1 };
export const KEYS = [
  k('top', 0, { ...build, px: -13, py: 2.6, pz: 31, tx: 1, ty: 9.6, tz: 0, ox: .17, b1: .42, b2: .3, s1: 6, s2: 5, h: 0 }, { px: -12, pz: 56, tx: .5, ox: 0, oy: .235, ty: 8.5 }),
  k('film', 0, { ...build, px: -15, py: 2.4, pz: 27, tx: -1, ty: 8.4, tz: 0, ox: .17, b1: .42, b2: .3, s1: 6, s2: 5, h: 0 }, { px: -12, pz: 54, tx: .5, ox: 0, oy: .225 }),
  k('film', .17, { ...build, px: -18, py: 4.5, pz: 17, tx: -7, ty: 5.6, tz: 0, ox: .235, b1: .85, b2: .3, s1: 9.6, s2: 5, h: 0 }, { px: -17, pz: 26, ox: 0, oy: .13 }),
  k('film', .3, { ...build, px: -15, py: 7, pz: 18, tx: -6.5, ty: 6, tz: 0, ox: .235, b1: 1, b2: .3, s1: 9.6, s2: 5, h: 0 }, { px: -14, pz: 27, ox: 0, oy: .13 }),
  k('film', .44, { ...build, px: 15, py: 3, pz: 19, tx: 8, ty: 5, tz: 0, ox: .235, b1: 1, b2: .8, s1: 4, s2: 9.6, h: .05 }, { px: 15, pz: 28, ox: 0, oy: .13 }),
  k('film', .55, { ...build, px: 18, py: 6, pz: 18, tx: 7.5, ty: 5.6, tz: 0, ox: .235, b1: 1, b2: 1, s1: 0, s2: 9.6, h: .1 }, { px: 17, pz: 28, ox: 0, oy: .13 }),
  k('film', .67, { ...build, px: 7, py: 17, pz: 24, tx: 2, ty: 10, tz: 0, ox: .17, s2: 3, h: .45 }, { pz: 38, ox: 0, oy: .12 }),
  k('film', .8, { ...build, px: -9, py: 4, pz: 27, tx: 1, ty: 8, tz: 0, ox: .17, h: 1 }, { pz: 42, ox: 0, oy: .12 }),
  k('film', 1, { ...build, sc: 0, px: 0, py: 3.4, pz: 37, tx: 0, ty: 7.6, tz: 0, oy: .17, h: 2 }, { pz: 64, oy: .2, sc: 1 }),
  k('intro', .25, { ...build, px: -27, py: 15, pz: 27, tx: 0, ty: 5.5, tz: 0, fov: 30, ox: .25, paper: 1, h: 2 }, { px: -36, py: 20, pz: 40, ox: 0, oy: .24 }),
  k('intro', 1, { ...build, px: -19, py: 21, pz: 30, tx: 0, ty: 5, tz: 0, fov: 30, ox: .25, paper: 1, h: 2 }, { px: -30, py: 28, pz: 46, ox: 0, oy: .24 }),
  k('numbers', 0, { props: 1, px: 3, py: 50, pz: 13, tx: 0, ty: 0, tz: 0, fov: 38, ox: -.24, sc: -1, paper: 1 }, { py: 78, ox: 0, oy: .25, sc: 1 }),
  k('numbers', 1, { props: 1, px: -1, py: 47, pz: 7, tx: 0, ty: 0, tz: 0, fov: 38, ox: -.24, sc: -1, paper: 1 }, { py: 76, ox: 0, oy: .25, sc: 1 }),
  k('services', .08, { sc: 0, cloud: .3, px: -5, py: 1.4, pz: 31, tx: 0, ty: 25, tz: 0, fov: 52 }, { pz: 44, sc: 0 }),
  k('services', 1, { sc: 0, cloud: .35, px: 5, py: 1.4, pz: 30, tx: 0, ty: 25, tz: 0, fov: 52, ...DUSK }, { pz: 44, sc: 0 }),
  k('where', 0, { sc: 0, ox: -.26, px: -6, py: 3, pz: 48, tx: 0, ty: 23, tz: 0, fov: 40, night: 1, cloud: .7, ...NIGHT }, { pz: 76, ty: 30, ox: 0 }),
  k('where', 1, { sc: 0, ox: -.26, px: 2, py: 3, pz: 48, tx: 0, ty: 21, tz: 0, fov: 40, night: 1, cloud: .7, ...NIGHT }, { pz: 76, ty: 30, ox: 0 }),
  k('inquire', .3, { sc: 0, oy: .28, px: 13, py: 2.4, pz: 36, tx: 0, ty: 9, tz: 0, fov: 40, ox: -.24, night: .85, cloud: .2, ...NIGHT }, { pz: 60, ox: 0, oy: .3 }),
  k('inquire', 1, { sc: 0, cloud: .3, oy: .26, px: 9, py: 3, pz: 33, tx: 0, ty: 8, tz: 0, fov: 40, ox: -.2, night: .4, ...DUSK }, { pz: 60, ox: 0, oy: .3 }),
  k('foot', .4, { sc: 0, px: 0, py: 3.2, pz: 46, tx: 0, ty: 7.4, tz: 0, oy: -.03 }, { pz: 74, oy: -.07 }),
  k('foot', 1, { sc: 0, px: 0, py: 3.2, pz: 46, tx: 0, ty: 7.4, tz: 0, oy: -.03 }, { pz: 74, oy: -.07 })
];
