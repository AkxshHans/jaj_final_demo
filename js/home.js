/* Home page: binds scroll to the monument, project ruler, service cards. */
import { createWorld } from './world.js';
import { KEYS } from './keys.js';
const J = window.JHJ, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const cv = $('#gl'), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = t => t * t * (3 - 2 * t);
let world = null, stops = [], mobile = innerWidth < 900, cur = null;
try { world = createWorld(cv, { mobile }); } catch (e) { document.documentElement.classList.add('nogl'); }

const top = el => el.getBoundingClientRect().top + scrollY;
let film, serv, work, wl, cards, lis, frs, bts, rul, rails, opaque;
function measure() {
  mobile = innerWidth < 900; const h = innerHeight;
  stops = KEYS.map(k => { const e = document.getElementById(k.id), t = top(e), r = Math.max(0, e.offsetHeight - h); return { y: k.id === 'foot' ? t + r * k.at : t + r * k.at, s: mobile ? k.m : k.s }; });
  if (world) world.resize(innerWidth, h, Math.min(devicePixelRatio || 1, mobile ? 1.5 : innerWidth > 1700 ? 1.25 : 1.5));
  // phones: keep the artwork below the buttons, whatever the screen height
  if (mobile && world) {
    const b = $('.hero .bts'), e = clamp(1 - (b.getBoundingClientRect().bottom - $('.hero').getBoundingClientRect().top + 14) / h, .28, .62), low = clamp(.55 - e, 0, .3);
    world.U.uEdge.value = e; stops.forEach(k => { k.s = { ...k.s, oy: k.s.oy + (k.s.sc ? low * .75 : 0), pz: k.s.pz * (1 + (k.s.sc ? low * 1.3 : 0)), py: k.s.py * (1 + (k.s.sc && k.s.paper ? low * 1.3 : 0)) }; });
  }
  cur = null;
}
film = $('#film'); serv = $('#services'); work = $('#work'); cards = $$('.cards li'); lis = $$('.wr li'); frs = $$('.fr'); rul = $('.rul b'); rails = $$('.rail span');
bts = $$('.bt').map(e => ({ e, a: +e.dataset.a, b: +e.dataset.b })); opaque = ['work', 'details', 'story', 'bfilm'].map(i => document.getElementById(i)).concat($('.cred'));

const ticks = rails.map((r, i) => { const t = document.createElement('i'); t.style.top = 118 + i * 24 + 'px'; r.parentNode.append(t); return t; });
function state(y) {
  let i = 0; while (i < stops.length - 1 && stops[i + 1].y <= y) i++;
  const a = stops[i], b = stops[Math.min(i + 1, stops.length - 1)], t = b.y > a.y ? sm(clamp((y - a.y) / (b.y - a.y))) : 1, o = {};
  for (const k in a.s) o[k] = (k === 'crane' || k === 'props') ? (t < .5 ? a.s[k] : b.s[k]) : a.s[k] + (b.s[k] - a.s[k]) * t;
  return o;
}
let wi = -1, lastDraw = 0, mx = 0, my = 0, ex = 0, ey = 0;
if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });

function dom() {
  const h = innerHeight, fr = film.getBoundingClientRect(), p = -fr.top / (fr.height - h);
  bts.forEach(({ e, a, b }) => { const i = clamp((p - a) / .05), o = clamp((b - p) / .05), v = Math.min(i, o); e.style.opacity = v.toFixed(3); e.style.transform = `translate3d(0,${((1 - i) * 46 - (1 - o) * 46).toFixed(1)}px,0)`; e.style.visibility = v ? 'visible' : 'hidden'; });
  // services
  const sr = serv.getBoundingClientRect();
  if (sr.top < h && sr.bottom > 0) {
    const q = clamp(-sr.top / (sr.height - h)) * (cards.length - 1), near = Math.round(q), f = near + Math.sign(q - near) * Math.pow(Math.abs(q - near) * 2, 2.2) / 2, gap = innerWidth * (mobile ? .8 : .27);
    cards.forEach((c, i) => { const d = i - f, a = Math.abs(d), sc = a < 1 ? 1 - a * .42 : .58 - Math.min(.16, (a - 1) * .08); c.style.transform = `translate3d(${(d * gap * (a > 1 ? .86 + .14 / a : 1)).toFixed(1)}px,${(Math.sin(i * 2.4) * h * .13 * Math.min(1, a)).toFixed(1)}px,0) scale(${sc.toFixed(3)})`; c.style.filter = a > .5 ? `blur(${Math.min(5, (a - .5) * 1.6).toFixed(1)}px)` : 'none'; c.style.opacity = clamp(3.4 - a).toFixed(2); c.style.zIndex = 20 - Math.round(a); c.classList.toggle('on', a < .4); });
  }
  // project ruler
  const wr = work.getBoundingClientRect();
  if (!mobile && wr.top < h && wr.bottom > 0) {
    let n = 0, best = 1e9; lis.forEach((l, i) => { const r = l.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - h / 2); if (d < best) { best = d; n = i; } });
    if (n !== wi) { frs.forEach((f, i) => { f.classList.toggle('was', i === wi); f.classList.toggle('on', i === n); }); lis.forEach((l, i) => l.classList.toggle('on', i === n)); rul.textContent = String(n + 1).padStart(2, '0'); wi = n; }
  }
  let on = 'top'; rails.forEach(r => { const e = document.getElementById(r.dataset.for); if (e.getBoundingClientRect().top < h * .5) on = r.dataset.for; }); rails.forEach(r => r.classList.toggle('on', r.dataset.for === on)); ticks.forEach((k, i) => k.classList.toggle('on', rails[i].dataset.for === on));
}
let ly = -1;
J.frame.push(t => {
  const y = scrollY, h = innerHeight; if (y !== ly) { dom(); ly = y; }
  if (!world || document.hidden) return;
  for (const o of opaque) { const r = o.getBoundingClientRect(); if (r.top <= 0 && r.bottom >= h) { cur = null; return; } }
  const g = state(y); let mv = 0;
  if (!cur || J.reduce) { mv = !cur || Object.keys(g).some(k => Math.abs(g[k] - cur[k]) > 1e-4) ? 1 : 0; cur = g; } else for (const k in g) { const d = g[k] - cur[k]; if (Math.abs(d) > 1e-4) { cur[k] += d * .16; mv = Math.max(mv, Math.abs(d)); } }
  cur.crane = g.crane; cur.props = g.props;
  ex += (mx - ex) * .05; ey += (my - ey) * .05;
  if (mv < .002 && (J.reduce ? lastDraw : t - lastDraw < 32)) return;           // idle: 30 fps for clouds and crane sway
  lastDraw = t || 1; const s = J.reduce ? cur : { ...cur, px: cur.px + ex * 2.4, py: Math.max(1.2, cur.py - ey * 1.2) };
  world.render(s, J.reduce ? 3 : t / 1000);
});
measure(); dom();
let rw = innerWidth, to; addEventListener('resize', () => { if (innerWidth === rw && matchMedia('(hover:none)').matches) return; rw = innerWidth; clearTimeout(to); to = setTimeout(() => { measure(); dom(); }, 120); });
addEventListener('load', () => { measure(); if (location.hash) { const e = document.getElementById(location.hash.slice(1)); e && scrollTo(0, top(e)); } });
document.fonts && document.fonts.ready.then(measure);
window.__home = { world, measure };
