/* Ties a world to scroll stops: [{ y, s }], eased and drawn only when needed. */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = t => t * t * (3 - 2 * t);
export { clamp };
export function bind(world, getStops, visible, each) {
  const J = window.JHJ; let stops = [], cur = null, last = 0, mx = 0, my = 0, ex = 0, ey = 0, ly = -1;
  const step = new Set(['hh', 'crane', 'props']);
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  const measure = () => { stops = getStops(); cur = null; ly = -1; };
  const state = y => { let i = 0; while (i < stops.length - 1 && stops[i + 1].y <= y) i++; const a = stops[i], b = stops[Math.min(i + 1, stops.length - 1)], t = b.y > a.y ? sm(clamp((y - a.y) / (b.y - a.y))) : 1, o = {}; for (const k in a.s) o[k] = step.has(k) ? (t < .5 ? a.s[k] : b.s[k]) : a.s[k] + (b.s[k] - a.s[k]) * t; return o; };
  J.frame.push(t => {
    const y = scrollY; if (y !== ly) { each && each(y); ly = y; }
    if (!world || document.hidden || !visible()) { cur = null; return; }
    const g = state(y); let mv = 0;
    if (!cur || J.reduce) { mv = !cur || Object.keys(g).some(k => Math.abs(g[k] - cur[k]) > 1e-4) ? 1 : 0; cur = g; } else for (const k in g) { if (step.has(k)) { cur[k] = g[k]; continue; } const d = g[k] - cur[k]; if (Math.abs(d) > 1e-4) { cur[k] += d * .14; mv = Math.max(mv, Math.abs(d)); } }
    ex += (mx - ex) * .05; ey += (my - ey) * .05;
    if (mv < .002 && (J.reduce ? last : t - last < 32)) return;
    last = t || 1; world.render(J.reduce ? cur : { ...cur, px: cur.px + ex * 2, py: Math.max(1.2, cur.py - ey) }, J.reduce ? 3 : t / 1000);
  });
  let rw = innerWidth, to; addEventListener('resize', () => { if (innerWidth === rw && matchMedia('(hover:none)').matches) return; rw = innerWidth; clearTimeout(to); to = setTimeout(measure, 120); });
  addEventListener('load', measure); document.fonts && document.fonts.ready.then(measure); measure();
  return { measure };
}
export const dprFor = m => Math.min(devicePixelRatio || 1, m ? 1.5 : innerWidth > 1700 ? 1.25 : 1.5);
