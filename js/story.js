/* Our Story: five chapters build one house. */
import { createWorld } from './world.js';
import { STORY } from './storykeys.js';
import { bind, clamp, dprFor } from './bind.js';
const J = window.JHJ, tale = document.getElementById('tale'), cv = document.getElementById('sgl'), ch = [...tale.querySelectorAll('.bt')].map(e => ({ e, a: +e.dataset.a, b: +e.dataset.b })), pr = [...tale.querySelectorAll('.prg li')];
const mob = () => innerWidth < 900; let world = null; try { world = createWorld(cv, { mobile: mob(), kind: 'story' }); } catch (e) { tale.classList.add('nogl'); }
const top = () => tale.getBoundingClientRect().top + scrollY, run = () => tale.offsetHeight - innerHeight;
// one soft building sound as each part lands
const HITS = [[.03, 'pencil'], [.165, 'stone'], [.262, 'stone'], [.285, 'stone'], [.307, 'stone'], [.33, 'stone'], [.388, 'wood'], [.56, 'wood'], [.6, 'stone'], [.72, 'glow'], [.895, 'wood'], [.945, 'glow']]; let lp = -1;
bind(world, () => {
  const m = mob(), h = innerHeight, T = top(), R = run(); let low = 0;
  if (world) {
    world.resize(innerWidth, h, dprFor(m));
    if (m) { let b = 0; ch.forEach(c => { const p = c.e.lastElementChild; b = Math.max(b, p.offsetTop + p.offsetHeight); }); const e = clamp(1 - (b + 16) / h, .26, .62); world.U.uEdge.value = e; low = clamp(.5 - e, 0, .3); }
  }
  return STORY.map(k => ({ y: T + R * k.at, s: m ? { ...k.m, oy: k.m.oy + low * .6, pz: k.m.pz * (1 + low * 1.6) } : k.s }));
}, () => { const r = tale.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }, y => {
  const p = (y - top()) / run();
  ch.forEach(({ e, a, b }) => { const i = clamp((p - a) / .03), o = clamp((b - p) / .03), v = Math.min(i, o); e.style.opacity = v.toFixed(3); e.style.transform = `translate3d(0,${((1 - i) * 40 - (1 - o) * 40).toFixed(1)}px,0)`; e.style.visibility = v ? 'visible' : 'hidden'; });
  const at = [0, .22, .45, .69, .86, 1.0001]; pr.forEach((l, i) => l.firstChild.style.setProperty('--p', clamp((p - at[i]) / (at[i + 1] - at[i])).toFixed(3)));
  if (lp >= 0) HITS.forEach(([t, k]) => { if (lp < t && p >= t) J.sound && J.sound.hit(k); }); lp = Math.max(0, p);
});
if (location.hash) addEventListener('load', () => { const t = document.getElementById(location.hash.slice(1)); if (t) { const y = t.getBoundingClientRect().top + scrollY + (t.id === 'chapter-1' ? 0 : innerHeight * .5); J.lenis ? J.lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); } });
