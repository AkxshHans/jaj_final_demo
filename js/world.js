/* JHJ Builders: the monument. A J-H-J building raised by scroll, printed in halftone and hatch. */
import * as THREE from './three.module.min.js';

const S = 0.02, CX = 562, BASE = 618;
const pt = (x, y) => [(x - CX) * S, (BASE - y) * S];
const J1A = [[134,182],[422,182],[368,222],[368,556],[297,618],[148,618],[269,520],[269,262],[134,262]];
const J1B = [[22,434],[125,434],[125,540],[209,540],[115,618],[22,618]];
const ROOF = [[668,25],[936,222],[827,222],[668,107],[390,306],[390,230]];
const HH = [[402,320],[501,249],[501,369],[795,369],[795,241],[893,241],[893,522],[795,522],[795,449],[501,449],[501,618],[402,618]];
const J2 = [[944,239],[1102,239],[1102,556],[1035,618],[795,618],[795,548],[966,548],[1005,517],[1005,313],[944,313]];
const WIN = [[621,191],[673,191],[621,242],[673,242]];

function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

export function createWorld(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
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
  const clip2 = clip1.clone(), sc1 = clip1.clone(), sc2 = clip1.clone();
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
  const D = 4.6, PL = 1.3;                       // depth, plinth height
  const mon = new THREE.Group(); mon.position.y = PL; site.add(mon);
  const m1 = stone(clip1), m2 = stone(clip2);
  mon.add(extr(J1A, D, m1), extr(J1B, D, m1), extr(J2, D, m2));
  const H = new THREE.Group(); mon.add(H);
  H.add(extr(HH, D - .5, gold), extr(ROOF, D + .5, gold));
  const back = lam(0x3a0c13);
  const gable = extr([[505,255],[668,128],[791,222],[791,365],[505,365]], .3, back, -1.1); H.add(gable);
  WIN.forEach(([x, y]) => H.add(extr([[x,y],[x+39,y],[x+39,y+39],[x,y+39]], .3, lam(0xfff3d6, { emissive: 0xffd98a, emissiveIntensity: .65 }), -.85)));

  /* ---- plinth, ground ---- */
  const box = (w, h, d, m, x, y, z, p = site) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; p.add(b); return b; };
  const pm = new THREE.MeshLambertMaterial({ map: tileT });
  box(27, .5, 9.6, pm, 0, 1.05, 0); box(29.4, .45, 12, pm, 0, .6, 0); box(32, .4, 14.6, pm, 0, .2, 0);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(190, 64), lam(0x8d7c48)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; site.add(ground);
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(56, 34), lam(0xc4ae82)); yard.rotation.x = -Math.PI / 2; yard.position.y = .02; yard.receiveShadow = true; site.add(yard);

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
    site.add(new THREE.Mesh(gg, lam(col, { side: THREE.DoubleSide, flatShading: true })));
  };
  ridge(182, 30, 0x8e4d4a, 9); ridge(150, 15, 0x7d6a45, 4);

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
    const L = [], g = new THREE.Group(), zs = [D / 2 + .5, D / 2 + 1.7], nx = Math.round((x1 - x0) / 2), dx = (x1 - x0) / nx;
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
  const S1 = scaffold(-11.4, -2.9, 8, sc1), S2 = scaffold(7.2, 11.6, 8, sc2);

  /* ---- tower crane ---- */
  const crane = new THREE.Group(); crane.position.set(15.5, 0, -8); site.add(crane);
  const cm = lam(0x201512), ch = 25, CL = [], w = .55;
  for (const [a, b] of [[-w, -w], [w, -w], [w, w], [-w, w]]) CL.push([V(a, 0, b), V(a, ch, b), .09]);
  for (let y = 0; y < ch; y += 1.25) { const f = (y / 1.25) % 2 ? 1 : -1; for (const s of [w, -w]) { CL.push([V(-w * f, y, s), V(w * f, y + 1.25, s), .05]); CL.push([V(s, y, -w * f), V(s, y + 1.25, w * f), .05]); CL.push([V(-w, y, s), V(w, y, s), .045]); CL.push([V(s, y, -w), V(s, y, w), .045]); } }
  crane.add(rods(CL, cm)); box(2.6, .8, 2.6, lam(0xa99877), 0, .4, 0, crane);
  const jib = new THREE.Group(); jib.position.y = ch; crane.add(jib);
  const JL = [], jl = 24;
  JL.push([V(-7, 0, -.4), V(jl, 0, -.4), .07], [V(-7, 0, .4), V(jl, 0, .4), .07], [V(0, 1.2, 0), V(jl, 1, 0), .07], [V(0, 0, 0), V(0, 4.2, 0), .1], [V(0, 4.2, 0), V(jl * .72, 1, 0), .035], [V(0, 4.2, 0), V(-6.5, 0, 0), .035]);
  for (let x = 0; x < jl; x += 1.2) { JL.push([V(x, 0, -.4), V(x + .6, 1.1, 0), .035], [V(x + .6, 1.1, 0), V(x + 1.2, 0, -.4), .035], [V(x, 0, .4), V(x + .6, 1.1, 0), .035], [V(x + .6, 1.1, 0), V(x + 1.2, 0, .4), .035]); }
  jib.add(rods(JL, cm)); box(1.8, 1.5, 1.3, lam(0xa99877), -6, -.5, 0, jib); box(1.1, 1.3, 1, lam(0xe2b042), 1, -.8, .7, jib);
  const hookX = 2.12, reach = Math.hypot(15.5 - hookX, 8), ang0 = Math.atan2(-(0 + 8), hookX - 15.5);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1, 5), cm); jib.add(cable);
  const slings = new THREE.Group(); H.add(slings);
  const apex = pt(668, 25)[1]; slings.add(rods([[V(hookX, apex + 2.4, 0), V(hookX - 2.9, apex - 2, 0), .04], [V(hookX, apex + 2.4, 0), V(hookX + 2.9, apex - 2, 0), .04]], cm));

  /* ---- spruces ---- */
  const r = rng(31), tr = [], spots = [[-19,-5,7],[-22,1,9],[-25,-7,11],[-28,4,8],[21,-6,8],[24,1,10],[28,-4,12],[31,5,8],[-17,-13,10],[20,-15,9],[-34,-10,12],[36,-9,11],[-23,10,5],[26,11,6]];
  for (let i = 0; i < 90; i++) { const a = r() * 6.283, d = 44 + r() * 70; if (Math.sin(a) > .35 && d < 80) continue; spots.push([Math.cos(a) * d, Math.sin(a) * d, 6 + r() * 9]); }
  const cone = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 9), lam(0x5d5a2a, { flatShading: true }), spots.length * 4), M = new THREE.Matrix4(), Q = new THREE.Quaternion();
  spots.forEach(([x, z, h], i) => { for (let k = 0; k < 4; k++) { const s = h * (.25 - k * .05); Q.setFromAxisAngle(up, k + i); M.compose(V(x, h * (.3 + k * .2), z), Q, V(s, h * .36, s)); cone.setMatrixAt(i * 4 + k, M); } });
  cone.castShadow = cone.receiveShadow = true; cone.frustumCulled = false; site.add(cone);
  site.add(rods(spots.map(([x, z, h]) => [V(x, 0, z), V(x, h * .3, z), h * .025]), lam(0x4a2f1c)));

  /* ---- yard props ---- */
  const props = new THREE.Group(); site.add(props);
  const sm = new THREE.MeshLambertMaterial({ map: stoneT }), wood = lam(0xa9793f), red = lam(0xa3142a), ink = lam(0x1c1414);
  for (let i = 0; i < 9; i++) box(1.1, .55, .8, sm, -14.2 + (i % 3) * 1.2, .45 + Math.floor(i / 3) * .58, 9.4, props);
  box(3.8, .16, 1.1, wood, -13, .1, 9.4, props);
  for (let i = 0; i < 6; i++) box(6.5, .26, .26, red, 12, .2 + Math.floor(i / 3) * .36, 9.6 + (i % 3) * .45, props);
  const truck = new THREE.Group(); truck.position.set(19.5, 0, 8.4); truck.rotation.y = -.5; props.add(truck);
  box(5.2, .3, 2, ink, 0, .95, 0, truck); box(1.5, 1.7, 2, red, 1.9, 1.9, 0, truck); box(.5, .7, 1.7, lam(0xf3e3c2), 2.5, 2.2, 0, truck); box(3.3, 1, 2, wood, -.7, 1.55, 0, truck);
  for (const x of [-1.8, 1.8]) for (const z of [-1, 1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(.52, .52, .36, 14), ink); wh.rotation.x = Math.PI / 2; wh.position.set(x, .52, z); wh.castShadow = true; truck.add(wh); }

  /* ---- print pass ---- */
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: opts.mobile ? 2 : 4 });
  rt.depthTexture = new THREE.DepthTexture(4, 4); rt.depthTexture.type = THREE.UnsignedIntType;
  const U = {
    tC: { value: rt.texture }, tD: { value: rt.depthTexture }, uR: { value: new THREE.Vector2() }, uS: { value: 1 }, uT: { value: 0 },
    uPaper: { value: 0 }, uNight: { value: 0 }, uCloud: { value: 1 }, uA: { value: new THREE.Vector2() }, uTop: { value: new THREE.Color() }, uBot: { value: new THREE.Color() }, uScr: { value: 0 }, uMob: { value: opts.mobile ? 1 : 0 }, uEdge: { value: .6 }, uN: { value: cam.near }, uF: { value: cam.far }
  };
  const post = new THREE.ShaderMaterial({
    uniforms: U, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `
precision highp float; varying vec2 v;
uniform sampler2D tC,tD; uniform vec2 uR,uA; uniform float uS,uT,uPaper,uNight,uCloud,uN,uF,uScr,uMob,uEdge; uniform vec3 uTop,uBot;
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
  vec3 A=mix(art*mix(vec3(1.),vec3(.5,.36,.42),uNight*(1.-lit)),skyc,sky);
  // the scene dissolves into dots where the text sits
  float sx=uMob>.5?v.y:(uScr>0.?1.-v.x:v.x);
  float sa=smoothstep(uMob>.5?uEdge-.13:.43,uMob>.5?uEdge+.02:.66,sx+(fbm(px*.007)-.5)*.14)*abs(uScr);
  float so=1.-smoothstep(sa*.98-.07,sa*.98+.05,dotg(px,5.2,.5)); so*=step(.02,sa);
  A=mix(A,s*.94,so);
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

  let W = 0, Hh = 0, last = '', T = V(0, 0, 0);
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
      cam.updateProjectionMatrix(); cam.lookAt(T);
      clip1.constant = PL + s.b1 * 9.0; clip2.constant = PL + s.b2 * 8.0;
      sc1.constant = PL + s.s1; sc2.constant = PL + s.s2;
      S1.visible = s.s1 > .1; S2.visible = s.s2 > .1;
      const hang = Math.max(0, 1 - s.h) * 6.2; H.position.y = hang;
      const free = Math.max(0, s.h - 1);                    // h 1..2 : hook released, crane swings away
      H.rotation.y = s.h < 1 ? Math.sin(time * .5) * .035 * Math.min(1, hang) : 0;
      slings.visible = s.h < 1.02;
      jib.rotation.y = -ang0 + 0 + free * 1.25;
      const hy = PL + hang + apex + 2.4 + free * 7, len = Math.max(.5, ch - hy);
      cable.scale.y = len; cable.position.set(reach, -len / 2, 0);
      crane.visible = s.crane > .5; props.visible = s.props > .5;
      U.uPaper.value = s.paper; U.uNight.value = s.night; U.uCloud.value = s.cloud; U.uScr.value = s.sc; U.uT.value = time;
      U.uTop.value.setRGB(s.r1, s.g1, s.bl1); U.uBot.value.setRGB(s.r2, s.g2, s.bl2);
      const dx = s.tx - s.px, dz = s.tz - s.pz, dy = s.ty - s.py;
      U.uA.value.set(Math.atan2(dx, -dz) * 1.1, Math.atan2(dy, Math.hypot(dx, dz)) * .9);
      const k = [s.b1, s.b2, s.s1, s.s2, s.h, crane.visible, props.visible].map(x => (+x).toFixed(2)).join();
      if (k !== last) { renderer.shadowMap.needsUpdate = true; last = k; }
      renderer.setRenderTarget(rt); renderer.render(scene, cam);
      renderer.setRenderTarget(null); renderer.render(qs, qc);
    }
  };
  return api;
}
