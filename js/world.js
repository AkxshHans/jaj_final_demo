/* JHJ Builders: the gold house, built by scroll and printed in halftone and hatch.
   kind 'home'  : stone base, scaffold, crane, house lowered into place
   kind 'story' : the same house built part by part, one part per chapter */
import * as THREE from './three.module.min.js';

const S = 0.02, CX = 663, BASE = 618;
const pt = (x, y) => [(x - CX) * S, (BASE - y) * S];
const ROOF = [[668,25],[936,222],[827,222],[668,107],[390,306],[390,230]];
const HH = [[402,320],[501,249],[501,369],[795,369],[795,241],[893,241],[893,618],[795,618],[795,449],[501,449],[501,618],[402,618]];
const WIN = [[621,191],[673,191],[621,242],[673,242]];

function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

/* generic towers with lit windows (no real landmark) */
export function towers(list, seed = 5) {
  const r = rng(seed), g = new THREE.Group(), mats = [];
  const tex = (n) => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#4b1119'; x.fillRect(0, 0, 64, 128); for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const on = r() < n; x.fillStyle = on ? '#ffd98a' : '#2c0a10'; x.fillRect(i * 16 + 5, j * 16 + 4, 6, 9); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; };
  const em = [tex(.3), tex(.45), tex(.22)];
  list.forEach(([x, z, w, h, kind = 0], k) => {
    const t = new THREE.Group(), m = new THREE.MeshLambertMaterial({ map: em[k % 3], emissiveMap: em[k % 3], emissive: 0xffffff, emissiveIntensity: .5 }); mats.push(m);
    const plain = new THREE.MeshLambertMaterial({ color: 0x5a1820 });
    const blk = (bw, bh, y, bd = bw) => { const b = new THREE.BoxGeometry(bw, bh, bd), u = b.attributes.uv; for (let i = 0; i < u.count; i++) { const top = i >= 8 && i < 16; u.setXY(i, top ? 0 : u.getX(i) * Math.max(1, Math.round(bw / 3)), top ? 0 : u.getY(i) * Math.max(1, Math.round(bh / 9))); } const me = new THREE.Mesh(b, m); me.position.y = y + bh / 2; me.castShadow = me.receiveShadow = true; t.add(me); };
    const cyl = (r0, r1, bh, y, seg = 12) => { const me = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, bh, seg), plain); me.position.y = y + bh / 2; me.castShadow = true; t.add(me); };
    if (kind === 1) { blk(w, h * .62, 0); blk(w * .74, h * .26, h * .62); blk(w * .46, h * .12, h * .88); cyl(.06, .16, h * .16, h); }
    else if (kind === 2) { blk(w, h * .94, 0); cyl(0, w * .7, h * .14, h * .94, 4); }
    else if (kind === 3) { blk(w, h, 0, w * .7); blk(w * .5, h * .07, h, w * .4); }
    else if (kind === 4) { blk(w * .8, h * .9, 0); cyl(w * .12, w * .42, h * .1, h * .9, 20); cyl(.05, .1, h * .12, h); }
    else { blk(w, h, 0); blk(w * .3, h * .05, h); }
    t.position.set(x, 0, z); t.rotation.y = (r() - .5) * .5; g.add(t);
  });
  return { group: g, mats };
}
export { THREE, rng };

export function createWorld(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene(), kind = opts.kind || 'home', alberta = kind !== 'city';
  const cam = new THREE.PerspectiveCamera(38, 1, 1, 420);

  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x6b4a34, 1.5));
  const sun = new THREE.DirectionalLight(0xfff0d2, 3.1);
  sun.position.set(-22, 32, 26); sun.castShadow = true;
  sun.shadow.mapSize.set(opts.mobile ? 1024 : 2048, opts.mobile ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -14, near: 5, far: 95 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);

  /* ---- textures ---- */
  function blocks(base, line, rows, vary) {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const g = c.getContext('2d'), r = rng(77), h = 512 / rows;
    for (let y = 0; y < rows; y++) {
      const off = (y % 2) * 64, w = 128;
      for (let x = -1; x < 5; x++) {
        const k = 1 - r() * vary;
        g.fillStyle = `rgb(${base.map(v => Math.round(v * k)).join()})`;
        g.fillRect(x * w + off, y * h, w, h);
      }
    }
    g.strokeStyle = line; g.lineWidth = 3;
    for (let y = 0; y < rows; y++) {
      g.beginPath(); g.moveTo(0, y * h + 1); g.lineTo(512, y * h + 1); g.stroke();
      for (let x = 0; x < 5; x++) { const X = x * 128 + (y % 2) * 64; g.beginPath(); g.moveTo(X, y * h); g.lineTo(X, y * h + h); g.stroke(); }
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }
  const stoneT = blocks([240, 228, 206], 'rgba(96,72,50,.75)', 8, .13); stoneT.repeat.set(1 / 5, 1 / 5);
  const goldT = blocks([226, 176, 66], 'rgba(112,70,12,.55)', 4, .07); goldT.repeat.set(1 / 6, 1 / 6);
  const tileT = blocks([214, 198, 170], 'rgba(90,66,46,.7)', 4, .1); tileT.repeat.set(12, 5);

  const clip1 = new THREE.Plane(new THREE.Vector3(0, -1, 0), 4);
  const sc1 = clip1.clone();
  const stone = c => new THREE.MeshLambertMaterial({ map: stoneT, clippingPlanes: [c], clipShadows: true, side: THREE.DoubleSide });
  const gold = new THREE.MeshPhongMaterial({ map: goldT, specular: 0xfff0b8, shininess: 26 });
  const lam = (c, o) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o));

  const extr = (pts, d, m, z = 0) => {
    const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...pt(...p))));
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 1 });
    g.translate(0, 0, -d / 2 + z);
    const me = new THREE.Mesh(g, m); me.castShadow = me.receiveShadow = true; return me;
  };

  const site = new THREE.Group(); scene.add(site);
  const D = 4.6, PL = kind === 'home' ? 1.3 : .04, POD = kind === 'home' ? 2.7 : 0;   // depth, step height, stone base
  const H = new THREE.Group(); H.position.y = PL + POD; site.add(H);
  const wallsM = gold.clone(); wallsM.clippingPlanes = [clip1]; wallsM.clipShadows = true;
  const walls = extr(HH, D - .5, kind === 'story' ? wallsM : gold), roof = new THREE.Group(); H.add(walls, roof);
  roof.add(extr(ROOF, D + .5, gold));
  const glass = lam(0xfff3d6, { emissive: 0xffd98a, emissiveIntensity: .65 });
  const back = lam(0x3a0c13);
  const gable = extr([[505,255],[668,128],[791,222],[791,365],[505,365]], .3, back, -1.1); roof.add(gable);
  WIN.forEach(([x, y]) => roof.add(extr([[x,y],[x+39,y],[x+39,y+39],[x,y+39]], .3, glass, -.85)));

  /* ---- plinth, ground ---- */
  const box = (w, h, d, m, x, y, z, p = site) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; p.add(b); return b; };
  const pm = new THREE.MeshLambertMaterial({ map: tileT });
  if (kind === 'home') {
    box(20, .5, 9.6, pm, 0, 1.05, 0); box(22.4, .45, 12, pm, 0, .6, 0); box(25, .4, 14.6, pm, 0, .2, 0);
    const pg = new THREE.BoxGeometry(14.6, POD, 6.4), u = pg.attributes.uv; for (let i = 0; i < u.count; i++) { const sd = i < 8; u.setXY(i, u.getX(i) * (sd ? 6.4 : 14.6), u.getY(i) * (i >= 8 && i < 16 ? 6.4 : POD)); }
    const pod = new THREE.Mesh(pg, stone(clip1)); pod.position.y = PL + POD / 2; pod.castShadow = pod.receiveShadow = true; site.add(pod);
  }
  const ground = new THREE.Mesh(new THREE.CircleGeometry(190, 64), lam(opts.ground || 0x8d7c48)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; site.add(ground);
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(56, 34), lam(0xc4ae82)); yard.rotation.x = -Math.PI / 2; yard.position.y = .02; yard.receiveShadow = true; site.add(yard); yard.visible = alberta;
  const land = new THREE.Group(); site.add(land);

  /* ---- mountains ---- */
  const ridge = (R, h, col, seed) => {
    const r = rng(seed), n = 120, pos = [], idx = [];
    for (let i = 0; i <= n; i++) {
      const a = Math.PI * (1.02 + 1.0 * i / n) - .03, e = Math.sin(Math.PI * i / n) * .35 + .65;
      const y = h * e * (.35 + .65 * Math.abs(Math.sin(i * .37 + seed) * Math.cos(i * .13))) * (i % 2 ? 1 : .72 + r() * .2);
      pos.push(Math.cos(a) * R, 0, Math.sin(a) * R, Math.cos(a) * R * .99, y, Math.sin(a) * R * .99);
      if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const gg = g.toNonIndexed(); gg.computeVertexNormals();
    land.add(new THREE.Mesh(gg, lam(col, { side: THREE.DoubleSide, flatShading: true })));
  };
  if (alberta) { ridge(182, 30, 0x8e4d4a, 9); ridge(150, 15, 0x7d6a45, 4); }

  /* ---- instancing helper: list of [from, to, radius] ---- */
  const V = (x, y, z) => new THREE.Vector3(x, y, z), up = V(0, 1, 0);
  function rods(list, mat, seg = 5) {
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, seg), mat, list.length), m = new THREE.Matrix4(), q = new THREE.Quaternion();
    list.forEach(([a, b, r], i) => { const d = b.clone().sub(a), L = d.length(); q.setFromUnitVectors(up, d.normalize()); m.compose(a.clone().add(b).multiplyScalar(.5), q, V(r, L, r)); im.setMatrixAt(i, m); });
    im.castShadow = im.receiveShadow = true; im.frustumCulled = false; return im;
  }

  /* ---- scaffolding ---- */
  function scaffold(x0, x1, top, plane) {
    const mat = lam(0x7a5230, { clippingPlanes: [plane], clipShadows: true }), pl = lam(0xb98a54, { clippingPlanes: [plane], clipShadows: true });
    const L = [], g = new THREE.Group(), zs = [3.6, 4.7], nx = Math.round((x1 - x0) / 2), dx = (x1 - x0) / nx;
    for (const s of [1, -1]) for (let i = 0; i <= nx; i++) { const x = x0 + i * dx; for (const z of zs) L.push([V(x, 0, z * s), V(x, top + .9, z * s), .075]); }
    for (let y = 2; y <= top; y += 2) for (const s of [1, -1]) {
      for (const z of zs) { L.push([V(x0 - .3, y, z * s), V(x1 + .3, y, z * s), .06]); L.push([V(x0 - .3, y + .8, zs[1] * s), V(x1 + .3, y + .8, zs[1] * s), .045]); }
      for (let i = 0; i <= nx; i++) L.push([V(x0 + i * dx, y, zs[0] * s), V(x0 + i * dx, y, zs[1] * s), .05]);
      box(x1 - x0 + .6, .09, 1.1, pl, (x0 + x1) / 2, y + .08, (zs[0] + zs[1]) / 2 * s, g);
      const k = (y / 2) % nx; L.push([V(x0 + k * dx, y - 2, zs[1] * s), V(x0 + (k + 1) * dx, y, zs[1] * s), .05]);
    }
    for (let y = 0; y < top - 1; y += 2) { const a = x0 + .3, z = zs[1] + .15; for (const o of [0, .5]) L.push([V(a + o, y, z + .3), V(a + o, y + 2.3, z), .045]); for (let r = .3; r < 2.2; r += .36) L.push([V(a, y + r, z + .3 - r * .13), V(a + .5, y + r, z + .3 - r * .13), .03]); }
    g.add(rods(L, mat)); g.position.y = PL; site.add(g); return g;
  }
  const S1 = kind === 'home' ? scaffold(-8.4, 8.4, 6, sc1) : null;

  /* ---- tower crane ---- */
  const crane = new THREE.Group(); crane.position.set(15.5, 0, -8); site.add(crane); crane.visible = false;
  const cm = lam(0x201512), ch = 25, CL = [], w = .55;
  for (const [a, b] of [[-w, -w], [w, -w], [w, w], [-w, w]]) CL.push([V(a, 0, b), V(a, ch, b), .09]);
  for (let y = 0; y < ch; y += 1.25) { const f = (y / 1.25) % 2 ? 1 : -1; for (const s of [w, -w]) { CL.push([V(-w * f, y, s), V(w * f, y + 1.25, s), .05]); CL.push([V(s, y, -w * f), V(s, y + 1.25, w * f), .05]); CL.push([V(-w, y, s), V(w, y, s), .045]); CL.push([V(s, y, -w), V(s, y, w), .045]); } }
  crane.add(rods(CL, cm)); box(2.6, .8, 2.6, lam(0xa99877), 0, .4, 0, crane);
  const jib = new THREE.Group(); jib.position.y = ch; crane.add(jib);
  const JL = [], jl = 24;
  JL.push([V(-7, 0, -.4), V(jl, 0, -.4), .07], [V(-7, 0, .4), V(jl, 0, .4), .07], [V(0, 1.2, 0), V(jl, 1, 0), .07], [V(0, 0, 0), V(0, 4.2, 0), .1], [V(0, 4.2, 0), V(jl * .72, 1, 0), .035], [V(0, 4.2, 0), V(-6.5, 0, 0), .035]);
  for (let x = 0; x < jl; x += 1.2) { JL.push([V(x, 0, -.4), V(x + .6, 1.1, 0), .035], [V(x + .6, 1.1, 0), V(x + 1.2, 0, -.4), .035], [V(x, 0, .4), V(x + .6, 1.1, 0), .035], [V(x + .6, 1.1, 0), V(x + 1.2, 0, .4), .035]); }
  jib.add(rods(JL, cm)); box(1.8, 1.5, 1.3, lam(0xa99877), -6, -.5, 0, jib); box(1.1, 1.3, 1, lam(0xe2b042), 1, -.8, .7, jib);
  const hookX = .1, reach = Math.hypot(15.5 - hookX, 8), ang0 = Math.atan2(-(0 + 8), hookX - 15.5);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1, 5), cm); jib.add(cable);
  const slings = new THREE.Group(); H.add(slings);
  const apex = pt(668, 25)[1]; slings.add(rods([[V(hookX, apex + 2.4, 0), V(hookX - 2.9, apex - 2, 0), .04], [V(hookX, apex + 2.4, 0), V(hookX + 2.9, apex - 2, 0), .04]], cm));

  /* ---- spruces ---- */
  const r = rng(31), tr = [], spots = [[-19,-5,7],[-22,1,9],[-25,-7,11],[-28,4,8],[21,-6,8],[24,1,10],[28,-4,12],[31,5,8],[-17,-13,10],[20,-15,9],[-34,-10,12],[36,-9,11],[-23,10,5],[26,11,6]];
  for (let i = 0; i < 90; i++) { const a = r() * 6.283, d = 44 + r() * 70; if (Math.sin(a) > .35 && d < 80) continue; spots.push([Math.cos(a) * d, Math.sin(a) * d, 6 + r() * 9]); }
  const cone = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 9), lam(0x5d5a2a, { flatShading: true }), spots.length * 4), M = new THREE.Matrix4(), Q = new THREE.Quaternion();
  spots.forEach(([x, z, h], i) => { for (let k = 0; k < 4; k++) { const s = h * (.25 - k * .05); Q.setFromAxisAngle(up, k + i); M.compose(V(x, h * (.3 + k * .2), z), Q, V(s, h * .36, s)); cone.setMatrixAt(i * 4 + k, M); } });
  cone.castShadow = cone.receiveShadow = true; cone.frustumCulled = false; if (alberta) land.add(cone);
  if (alberta) land.add(rods(spots.map(([x, z, h]) => [V(x, 0, z), V(x, h * .3, z), h * .025]), lam(0x4a2f1c)));

  /* ---- yard props ---- */
  const props = new THREE.Group(); if (kind === 'home') site.add(props);
  const sm = new THREE.MeshLambertMaterial({ map: stoneT }), wood = lam(0xa9793f), red = lam(0xa3142a), ink = lam(0x1c1414);
  for (let i = 0; i < 9; i++) box(1.1, .55, .8, sm, -14.2 + (i % 3) * 1.2, .45 + Math.floor(i / 3) * .58, 9.4, props);
  box(3.8, .16, 1.1, wood, -13, .1, 9.4, props);
  for (let i = 0; i < 6; i++) box(6.5, .26, .26, red, 12, .2 + Math.floor(i / 3) * .36, 9.6 + (i % 3) * .45, props);
  const truck = new THREE.Group(); truck.position.set(19.5, 0, 8.4); truck.rotation.y = -.5; props.add(truck);
  box(5.2, .3, 2, ink, 0, .95, 0, truck); box(1.5, 1.7, 2, red, 1.9, 1.9, 0, truck); box(.5, .7, 1.7, lam(0xf3e3c2), 2.5, 2.2, 0, truck); box(3.3, 1, 2, wood, -.7, 1.55, 0, truck);
  for (const x of [-1.8, 1.8]) for (const z of [-1, 1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(.52, .52, .36, 14), ink); wh.rotation.x = Math.PI / 2; wh.position.set(x, .52, z); wh.castShadow = true; truck.add(wh); }

  /* ---- story: the house, part by part ---- */
  let ST = null;
  if (kind === 'story') {
    const slabM = gold.clone(); slabM.map = goldT.clone(); slabM.map.repeat.set(4, .5);
    const slab = box(13.4, .9, 6.4, slabM, 0, .45, 0);
    // dotted drawing lines: front and back outline, joined at the corners
    const dash = [], out = (pts, z) => pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], a = V(...pt(...p), z), b = V(...pt(...q), z), n = Math.max(1, Math.round(a.distanceTo(b) / .42)); for (let k = 0; k < n; k++) dash.push([a.clone().lerp(b, k / n), a.clone().lerp(b, (k + .55) / n), .035]); });
    const z = D / 2 - .1; out(HH, z); out(ROOF, z + .4); out(HH, -z); out(ROOF, -z - .4);
    const dimY = -.55; for (let k = 0; k < 26; k++) dash.push([V(-5.3 + k * .41, dimY, z + 1.6), V(-5.3 + k * .41 + .3, dimY, z + 1.6), .035]);
    dash.push([V(-5.3, dimY - .3, z + 1.6), V(-5.3, dimY + .3, z + 1.6), .035], [V(5.3, dimY - .3, z + 1.6), V(5.3, dimY + .3, z + 1.6), .035]);
    const lines = rods(dash, new THREE.MeshBasicMaterial({ color: 0xfff1da })); lines.castShadow = false; lines.position.y = .95; site.add(lines);
    const colM = gold.clone(), cols = [-4.25, -1.45, 1.45, 4.25].map(x => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(.42, .48, 3.1, 18), colM); c.position.y = 1.55; c.castShadow = c.receiveShadow = true; g.add(c); box(1.25, .22, 1.25, colM, 0, .11, 0, g); box(1.25, .22, 1.25, colM, 0, 3.05, 0, g); g.position.set(x, .9, 0); site.add(g); return g; });
    const beam = box(10.6, 1.2, 3.2, new THREE.MeshLambertMaterial({ map: stoneT }), 0, 4.9, 0); beam.material.map = stoneT;
    // path from the city to the prairie
    const A = V(-46, 15, -20), B = V(-.5, 13.4, 0), np = 44, dot = new THREE.InstancedMesh(new THREE.SphereGeometry(.2, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff1da }), np), MM = new THREE.Matrix4();
    for (let k = 0; k < np; k++) { const t = k / (np - 1), p = A.clone().lerp(B, t); p.y += Math.sin(t * Math.PI) * 9; MM.makeTranslation(p.x, p.y, p.z); dot.setMatrixAt(k, MM); } dot.frustumCulled = false; site.add(dot);
    const city = towers([[-52,-22,5,24,1],[-45,-20,4.6,17,0],[-58,-26,6,15,3],[-40,-23,4.2,21,2],[-63,-20,5,20,4],[-48,-30,6,29,1],[-36,-30,5,13,0],[-55,-34,5,22,2],[-68,-28,6,13,3],[-42,-33,5,18,4]], 9); site.add(city.group);
    // hard hat, resting on the ground
    const hat = new THREE.Group(), hm = lam(0xfff4de); const dome = new THREE.Mesh(new THREE.SphereGeometry(.95, 26, 14, 0, 6.2832, 0, 1.5708), hm); dome.scale.set(1, .86, 1.16); const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.24, .1, 30), hm); brim.scale.z = 1.28; brim.position.z = .16; const rib = new THREE.Mesh(new THREE.BoxGeometry(.26, .2, 2), hm); rib.position.y = .78; hat.add(dome, brim, rib); hat.children.forEach(m => m.castShadow = m.receiveShadow = true); hat.position.set(3.4, .1, 7); hat.rotation.y = .6; site.add(hat);
    const warm = new THREE.PointLight(0xffdcae, 0, 40, 1.6); warm.position.set(0, 3.4, 4.6); site.add(warm);
    ST = { slab, lines, n: dash.length, cols, beam, dot, np, city, hat, warm };
  }
  const ext = opts.extend ? opts.extend({ THREE, scene, site, box, rods, V, lam, goldT, stoneT, sun }) : null;

  /* ---- print pass ---- */
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: opts.mobile ? 2 : 4 });
  rt.depthTexture = new THREE.DepthTexture(4, 4); rt.depthTexture.type = THREE.UnsignedIntType;
  const U = {
    tC: { value: rt.texture }, tD: { value: rt.depthTexture }, uR: { value: new THREE.Vector2() }, uS: { value: 1 }, uT: { value: 0 },
    uPaper: { value: 0 }, uNight: { value: 0 }, uCloud: { value: 1 }, uA: { value: new THREE.Vector2() }, uTop: { value: new THREE.Color() }, uBot: { value: new THREE.Color() }, uScr: { value: 0 }, uMob: { value: opts.mobile ? 1 : 0 }, uEdge: { value: .6 }, uGrid: { value: 0 }, uSun: { value: new THREE.Vector3(0, 0, 0) }, uGlow: { value: new THREE.Vector3() }, uN: { value: cam.near }, uF: { value: cam.far }
  };
  const post = new THREE.ShaderMaterial({
    uniforms: U, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `
precision highp float; varying vec2 v;
uniform sampler2D tC,tD; uniform vec2 uR,uA; uniform float uS,uT,uPaper,uNight,uCloud,uN,uF,uScr,uMob,uEdge,uGrid; uniform vec3 uSun,uGlow; uniform vec3 uTop,uBot;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
float lin(float d){float z=d*2.-1.;return 2.*uN*uF/(uF+uN-z*(uF-uN));}
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
float dotg(vec2 px,float cell,float ang){float s=sin(ang),c=cos(ang);vec2 q=mat2(c,-s,s,c)*px/cell;return length(fract(q)-.5);}
void main(){
  vec2 px=gl_FragCoord.xy/uS; vec2 e=1./uR*uS; float asp=uR.x/uR.y;
  float d=texture2D(tD,v).r; float sky=step(.99999,d); float z=lin(d);
  vec3 c=srgb(texture2D(tC,v).rgb);
  c=c/(1.+max(max(c.r,max(c.g,c.b))-1.,0.));
  float zx=lin(texture2D(tD,v+vec2(e.x,0.)).r),zx2=lin(texture2D(tD,v-vec2(e.x,0.)).r),zy=lin(texture2D(tD,v+vec2(0.,e.y)).r),zy2=lin(texture2D(tD,v-vec2(0.,e.y)).r);
  float edge=smoothstep(.012,.05,(abs(zx+zx2-2.*z)+abs(zy+zy2-2.*z))/z)*(1.-smoothstep(90.,170.,z));
  float L=dot(c,vec3(.3,.59,.11));
  // painted print
  float ln=abs(fract((px.x+px.y)/4.2)-.5)*2.;
  float ln2=abs(fract((px.x-px.y)/4.2)-.5)*2.;
  float t1=smoothstep(.62,.12,L), t2=smoothstep(.3,.02,L);
  float hat=max(smoothstep(1.-t1*.62-.16,1.-t1*.62+.1,ln)*step(.02,t1),smoothstep(1.-t2*.5-.16,1.-t2*.5+.1,ln2)*step(.02,t2));
  vec3 ink=mix(vec3(.13,.03,.045),uTop*.35,.35);
  float far=smoothstep(40.,175.,z);
  vec3 art=mix(c*1.06,uBot,far*.62);
  art=mix(art,mix(art*.34,ink,.45),hat*(.62-far*.4));
  art=mix(art,ink,edge*.75);
  // sky
  vec2 sp=vec2((v.x-.5)*asp,v.y)+uA;
  vec3 s=mix(uBot,uTop,smoothstep(-.1,1.05,v.y));
  s*=.965+.07*fbm(px*.011+7.)+.02*(h1(floor(px))-.5);
  vec3 s0=s;
  // sun: flat gold disc, thinning to dots at the foot
  if(uSun.z>0.){vec2 sd=vec2((v.x-uSun.x)*asp,v.y-uSun.y);float rr=length(sd)/uSun.z;float fd=smoothstep(.25,-1.,sd.y/uSun.z);float in1=1.-smoothstep(.985,1.,rr);float dd=step(dotg(px,6.,.5),.62-fd*.42);s=mix(s,vec3(.89,.68,.25),in1*mix(1.,dd,step(.08,fd)));}
  vec2 gg=abs(fract(px/46.)-.5);s=mix(s,vec3(1.,.88,.78),(1.-smoothstep(.0,.014,.5-max(gg.x,gg.y)))*uGrid);
  vec2 q=sp*vec2(1.25,2.5)+vec2(uT*.006,0.);
  float f=fbm(q+fbm(q*1.7)*.35), sh=fbm(q+vec2(.07,-.12)+fbm(q*1.7)*.35);
  float dens=smoothstep(.47,.74,f)*uCloud*max(uMob,smoothstep(.05,.17,v.x));
  float dt=dotg(px,5.2,.5);
  float on=1.-smoothstep(dens*.95-.09,dens*.95+.04,dt); on*=step(.02,dens);
  vec3 cl=mix(vec3(.96,.91,.82),mix(uBot,vec3(.86,.72,.6),.45),smoothstep(.05,-.1,f-sh)*.8);
  vec3 skyc=mix(s,cl,on*(1.-uNight*.72));
  float star=step(.9972,h1(floor(px/3.)+floor(uA*200./3.)*0.))*uNight*smoothstep(.1,.6,v.y);
  skyc+=star*vec3(1.,.9,.7)*(.35+.5*h1(floor(px/3.)+3.));
  float lit=smoothstep(.84,.95,L)*step(c.b,c.r*.92)*step(c.r*.5,c.b);
  float gr=length(vec2((v.x-uGlow.x)*asp,v.y-uGlow.y)),ga=uGlow.z>0.?exp(-gr*gr*9.)*uGlow.z:0.;
  vec3 nt=mix(vec3(.5,.36,.42),vec3(.95,.9,.6),min(1.,uGlow.z*exp(-gr*gr*5.)));
  vec3 A=mix(art*mix(vec3(1.),nt,uNight*(1.-lit)),skyc,sky);
  if(uGlow.z>0.){float gd=1.-smoothstep(ga*.8-.1,ga*.8+.08,dotg(px,5.2,.5));A=mix(A,A*1.16+vec3(.22,.15,.07)*ga,.75);A=mix(A,vec3(.98,.8,.5),gd*ga*.34*sky);}
  // the scene dissolves into dots where the text sits
  float sx=uMob>.5?v.y:(uScr>0.?1.-v.x:v.x);
  float sa=smoothstep(uMob>.5?uEdge-.13:.43,uMob>.5?uEdge+.02:.66,sx+(fbm(px*.007)-.5)*.14)*abs(uScr);
  float so=1.-smoothstep(sa*.98-.07,sa*.98+.05,dotg(px,5.2,.5)); so*=step(.02,sa);
  A=mix(A,s0*.94,so);
  // ink on paper
  vec3 pap=vec3(.937,.886,.792)*(.955+.06*fbm(px*.008)+.035*(ns(px*.9)-.5)); 
  pap-=step(.9965,h1(floor(px/2.)))*.16;
  float gx=min(abs(fract(px.x/96.)-.5),abs(fract(px.y/96.)-.5));
  pap=mix(pap,vec3(.62,.45,.36),(1.-smoothstep(0.,.008,abs(gx-.0)))*.16);
  vec3 cw=mix(vec3(L),c,.72); vec3 wash=mix(pap,pap*mix(vec3(1.),cw*1.2,.6),1.-smoothstep(45.,120.,z));
  float hp=smoothstep(1.-t1*.5-.14,1.-t1*.5+.1,ln)*step(.02,t1);
  vec3 P=mix(wash,vec3(.23,.07,.08),max(hp*.6,edge*.85)*(1.-smoothstep(50.,130.,z)));
  P=mix(P,pap,max(sky,so));
  // halftone dissolve between the two
  float th=(v.y*.55+fbm(px*.006+3.)*.55-.1)*.8+dotg(px,6.,.5)*.38-.02;
  float m=smoothstep(th-.02,th+.02,uPaper*1.25-.06);
  vec3 o=mix(A,P,m);
  gl_FragColor=vec4(o,1.);
}`
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post); quad.frustumCulled = false;
  const qs = new THREE.Scene(); qs.add(quad); const qc = new THREE.Camera();

  let W = 0, Hh = 0, last = '', T = V(0, 0, 0), PV = V(0, 0, 0), SV = V(0, 0, 0);
  const api = {
    renderer, scene, cam, U,
    resize(w, h, dpr) {
      W = w; Hh = h; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
      const a = Math.round(w * dpr), b = Math.round(h * dpr); rt.setSize(a, b); U.uR.value.set(a, b); U.uS.value = dpr; cam.aspect = w / h;
    },
    /* s: plain numeric state, see KEYS in home.js */
    render(s, time) {
      cam.fov = s.fov; cam.position.set(s.px, s.py, s.pz); T.set(s.tx, s.ty, s.tz);
      cam.setViewOffset(W, Hh, -s.ox * W, -s.oy * Hh, W, Hh);
      cam.updateProjectionMatrix(); cam.lookAt(T); cam.updateMatrixWorld();
      clip1.constant = kind === 'story' ? .9 + s.wa * 7.9 : PL + s.b1 * (POD + .1);
      sc1.constant = PL + s.s1;
      if (S1) S1.visible = s.s1 > .1;
      H.visible = alberta;
      const hang = Math.max(0, 1 - s.h) * 6.2; H.position.y = PL + POD + hang;
      const free = Math.max(0, s.h - 1);                    // h 1..2 : hook released, crane swings away
      H.rotation.y = s.h < 1 ? Math.sin(time * .5) * .035 * Math.min(1, hang) : 0;
      slings.visible = s.h < 1.02;
      jib.rotation.y = -ang0 + 0 + free * 1.25;
      const hy = PL + POD + hang + apex + 2.4 + free * 7, len = Math.max(.5, ch - hy);
      cable.scale.y = len; cable.position.set(reach, -len / 2, 0);
      crane.visible = s.crane > .5; props.visible = s.props > .5;
      if (ST) {
        H.position.y = .9; H.rotation.y = 0; slings.visible = false; crane.visible = false;
        walls.visible = s.wa > .01; roof.visible = s.rf > .01; roof.position.y = (1 - s.rf) * 15; glass.emissiveIntensity = s.wl * .9; glass.color.setScalar(.12 + s.wl * .88);
        ST.slab.visible = s.sl > .01; ST.slab.position.y = .45 + (1 - s.sl) * 7; ST.slab.rotation.y = (1 - s.sl) * .16;
        ST.lines.count = Math.round(ST.n * s.dl); ST.lines.visible = s.dl > .002;
        ST.cols.forEach((c, i) => { const q = Math.min(1, Math.max(0, s.co * 4 - i)); c.scale.y = Math.max(.001, q * q * (3 - 2 * q)); c.visible = q > .01; });
        ST.beam.visible = s.bm > .01 && s.wa < .97; ST.beam.position.y = 4.62 + (1 - s.bm) * 9;
        ST.dot.count = Math.round(ST.np * s.pa); ST.dot.visible = s.pa > .01; ST.city.group.visible = s.sk > .01; ST.city.group.position.y = (s.sk - 1) * 32;
        land.scale.y = Math.max(.001, s.tr); land.visible = s.tr > .01; ST.hat.visible = s.hh > .5; ST.warm.intensity = s.gl * 95;
      }
      if (ext) ext.update(s, time);
      U.uGrid.value = s.gd || 0;
      const P3 = (v) => { PV.copy(v).project(cam); return PV; };
      if (s.sun > 0) { SV.set(s.sx, s.sy, s.sz); const q = P3(SV); U.uSun.value.set(q.x * .5 + .5, q.y * .5 + .5, q.z < 1 ? s.sun : 0); } else U.uSun.value.z = 0;
      if (s.gl > .01) { SV.set(0, 4.2, 0); const q = P3(SV); U.uGlow.value.set(q.x * .5 + .5, q.y * .5 + .5, s.gl); } else U.uGlow.value.z = 0;
      U.uPaper.value = s.paper; U.uNight.value = s.night; U.uCloud.value = s.cloud; U.uScr.value = s.sc; U.uT.value = time;
      U.uTop.value.setRGB(s.r1, s.g1, s.bl1); U.uBot.value.setRGB(s.r2, s.g2, s.bl2);
      const dx = s.tx - s.px, dz = s.tz - s.pz, dy = s.ty - s.py;
      U.uA.value.set(Math.atan2(dx, -dz) * 1.1, Math.atan2(dy, Math.hypot(dx, dz)) * .9);
      const k = [s.b1, s.s1, s.h, s.wa, s.rf, s.sl, s.co, s.bm, s.tr, s.sk, crane.visible, props.visible].map(x => (+x || 0).toFixed(2)).join();
      if (k !== last) { renderer.shadowMap.needsUpdate = true; last = k; }
      renderer.setRenderTarget(rt); renderer.render(scene, cam);
      renderer.setRenderTarget(null); renderer.render(qs, qc);
    }
  };
  return api;
}
