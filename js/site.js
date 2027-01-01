/* Shared: navigation, opening, reveals, forms. */
(function () {
  // Set this to the form handler URL on the live host (WordPress endpoint). Empty = open the visitor's email app.
  var FORM_ENDPOINT = '';
  var MAIL = 'info@jhjbuilders.com', CC = 'jhjbuildersinc@gmail.com';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement, body = document.body, reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var J = window.JHJ = { frame: [], reduce: reduce, opened: !$('#op') || root.classList.contains('seen') };

  /* text splitting */
  $$('[data-ln]').forEach(function (el) {
    var i = 0;
    (function walk(n) { [].slice.call(n.childNodes).forEach(function (c) { if (c.nodeType === 3) { var f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(function (w) { if (!w.trim()) { if (w) f.append(' '); return; } var o = document.createElement('span'), s = document.createElement('span'); o.className = 'l'; s.textContent = w; s.style.setProperty('--i', i++); o.append(s); f.append(o); }); c.replaceWith(f); } else walk(c); }); })(el);
  });
  $$('[data-wd]').forEach(function (el) { var t = el.textContent; el.innerHTML = ''; t.split(' ').forEach(function (w) { var s = document.createElement('span'); s.textContent = w; el.append(s, ' '); }); });

  /* smooth scroll */
  var lenis = null;
  if (!reduce && window.Lenis) { lenis = J.lenis = new Lenis({ lerp: .095, wheelMultiplier: .95 }); }
  function to(t) { var e = typeof t === 'string' ? $(t) : t; if (!e) return; lenis ? lenis.scrollTo(e, { duration: 1.6, force: true }) : e.scrollIntoView(); }

  /* menu */
  var dots = $('.dots'), menu = $('#menu');
  function setMenu(o) { menu.classList.toggle('open', o); menu.inert = !o; menu.setAttribute('aria-hidden', !o); dots.setAttribute('aria-expanded', o); if (lenis) o ? lenis.stop() : lenis.start(); if (o) body.dataset.theme = 'dark'; else tick(true); }
  dots.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); dots.focus(); } });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* observers */
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); if (e.target.matches('.nums,.two')) count(e.target); } }); }, { threshold: .16 });
  $$('[data-ln],[data-in],.cmap,.lm,.nums,.two').forEach(function (e) { io.observe(e); });
  // a clipped element reports no area, so watch its parent box as well
  $$('[data-in]').forEach(function (e) { var o = new IntersectionObserver(function (x) { if (x[0].isIntersecting) { e.classList.add('in'); o.disconnect(); } }, { rootMargin: '0px 0px -12% 0px' }); var s = document.createElement('b'); s.style.cssText = 'position:absolute;width:1px;height:1px;pointer-events:none'; e.before(s); o.observe(s); });
  function count(w) { if (reduce) return; $$('[data-n]', w).forEach(function (b) { var n = +b.dataset.n, t0 = performance.now(), d = 1500; b.textContent = '0'; (function f(t) { var p = Math.min(1, Math.max(0, (t - t0) / d)); b.textContent = Math.round(n * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(f); else b.textContent = n; })(t0); }); }

  /* frame loop */
  var secs = $$('[data-t]'), wds = $$('[data-wd]'), chs = $$('.ch'), strips = $$('.strip'), lastY = -1, prevY = 0;
  function tick(force) {
    var y = scrollY, h = innerHeight; if (y === lastY && force !== true) return; lastY = y;
    if (Math.abs(y - prevY) > 6) { body.classList.toggle('up', y < prevY); prevY = y; } body.classList.toggle('scrolled', y > 120);
    if (!menu.classList.contains('open')) { var th = 'dark'; secs.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top <= 60 && r.bottom > 60) th = s.dataset.t; }); body.dataset.theme = th; }
    wds.forEach(function (w) { var r = w.getBoundingClientRect(), p; var st = w.closest('.intro'); if (st) { var q = st.getBoundingClientRect(); p = (h * .5 - q.top) / (h * 1.1); } else p = (h * .8 - r.top) / (r.height + h * .25); var k = w.children, n = Math.round(Math.min(1, Math.max(0, p)) * k.length); for (var i = 0; i < k.length; i++) k[i].classList.toggle('on', reduce || i < n); });
    chs.forEach(function (c, i) { var r = c.getBoundingClientRect(); c.style.setProperty('--p', Math.min(1, Math.max(0, 1 - r.top / h)).toFixed(3)); var nx = chs[i + 1]; if (nx && !reduce) { var q = nx.getBoundingClientRect().top / h; c.style.opacity = Math.min(1, Math.max(.0, q * 1.2)).toFixed(3); } });
    strips.forEach(function (s) { var r = s.parentNode.getBoundingClientRect(); var p = Math.min(1, Math.max(0, (h - r.top) / (h + r.height))), m = s.scrollWidth - innerWidth; s.style.transform = 'translate3d(' + (s.dataset.d < 0 ? -p * m : -(1 - p) * m) + 'px,0,0)'; });
  }
  function loop(t) { if (lenis) lenis.raf(t); tick(); for (var i = 0; i < J.frame.length; i++) J.frame[i](t); requestAnimationFrame(loop); }
  addEventListener('resize', function () { tick(true); }); requestAnimationFrame(loop);
  $$('a[href^="#"]').forEach(function (a) { a.addEventListener('click', function (e) { var t = $(a.getAttribute('href')); if (t) { e.preventDefault(); to(t); } }); });

  /* opening: under 3 s, skippable, once per visit */
  var op = $('#op');
  if (op && !J.opened) {
    root.classList.add('opening'); if (lenis) lenis.stop();
    var svg = $('svg', op), ps = $$('path', svg), done = false, an = [];
    ps.forEach(function (p, i) { var L = p.getTotalLength(); an.push(p.animate([{ strokeDasharray: L, strokeDashoffset: L }, { strokeDasharray: L, strokeDashoffset: 0 }], { duration: 950, delay: i * 70, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'both' })); an.push(p.animate([{ fillOpacity: 0 }, { fillOpacity: 1 }], { duration: 380, delay: 800, fill: 'both' })); });
    var fin = function () { if (done) return; done = true; op.remove(); var s = $('#skip'); s && s.remove(); root.classList.remove('opening'); J.opened = true; if (lenis) lenis.start(); try { sessionStorage.jhjSeen = 1; } catch (e) { } ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (k) { removeEventListener(k, fin); }); };
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (k) { addEventListener(k, fin, { passive: true }); });
    setTimeout(function () {
      if (done) return; var a = svg.getBoundingClientRect(), b = $('.lg svg').getBoundingClientRect(), k = b.width / a.width;
      svg.animate([{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(' + (b.left - innerWidth / 2) + 'px,' + (b.top - innerHeight / 2) + 'px) scale(' + k + ')' }], { duration: 800, easing: 'cubic-bezier(.7,0,.15,1)', fill: 'forwards' });
      op.animate([{ backgroundColor: '#0b0708' }, { backgroundColor: 'rgba(11,7,8,0)' }], { duration: 800, easing: 'ease-in-out', fill: 'forwards' });
      setTimeout(fin, 800);
    }, 1550);
  }

  /* project filter */
  $$('.flt button').forEach(function (b) { b.addEventListener('click', function () { $$('.flt button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); var c = b.dataset.c; $('.pgrid').classList.toggle('f', c !== 'All'); $$('.pgrid li').forEach(function (l) { l.hidden = c !== 'All' && l.dataset.c !== c; }); if (lenis) lenis.resize(); }); });

  /* forms */
  $$('.form').forEach(function (f) {
    function check(i) {
      var m = '', v = (i.value || '').trim(), file = i.type === 'file' && i.files[0];
      if (i.required && !v) m = i.type === 'file' ? 'Please attach a file.' : 'Please fill in this field.';
      else if (i.type === 'email' && v && !/^\S+@\S+\.\S+$/.test(v)) m = 'Please enter a valid email address.';
      else if (i.type === 'tel' && v && v.replace(/\D/g, '').length < 10) m = 'Please enter a full phone number.';
      else if (file && file.size > 10485760) m = 'This file is over 10 MB.';
      var w = i.closest('.fld'); if (!w) return true; w.classList.toggle('bad', !!m); $('.er', w).textContent = m; i.setAttribute('aria-invalid', !!m); return !m;
    }
    var els = $$('input:not(.hp),select,textarea', f), res = $('.res', f);
    els.forEach(function (i) { i.addEventListener('blur', function () { if (i.value) check(i); }); i.addEventListener('change', function () { check(i); }); i.addEventListener('input', function () { if (i.closest('.bad')) check(i); }); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if ($('.hp', f).value) return;
      var bad = els.filter(function (i) { return !check(i); }); if (bad.length) { bad[0].focus(); return; }
      var app = f.dataset.kind === 'application', file = $('input[type=file]', f).files[0];
      var say = function (h, p) { res.innerHTML = '<h3>' + h + '</h3><p>' + p + '</p>'; res.focus(); };
      if (FORM_ENDPOINT) {
        var btn = $('button', f); btn.disabled = true;
        fetch(FORM_ENDPOINT, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } }).then(function (r) { if (!r.ok) throw 0; say('Thank you.', app ? 'Your application has been sent to JHJ Builders.' : 'Your inquiry has been sent to JHJ Builders.'); f.reset(); }).catch(function () { say('That did not send.', 'Please try again, or call (905) 226-3545.'); }).then(function () { btn.disabled = false; });
        return;
      }
      var txt = els.filter(function (i) { return i.type !== 'file' && i.value; }).map(function (i) { return i.name + ': ' + i.value; }).join('\n');
      var sub = (app ? 'Job application: ' : 'Project inquiry: ') + $('[name=Name]', f).value;
      var href = 'mailto:' + MAIL + '?cc=' + CC + '&subject=' + encodeURIComponent(sub) + '&body=' + encodeURIComponent(txt);
      say('One more step: press send in your email app.', 'Your ' + (app ? 'application' : 'inquiry') + ' is written and addressed to ' + MAIL + '. It is sent only when you press send there.' + (file ? ' Please attach your file to that email.' : ''));
      var a = document.createElement('a'); a.className = 'btn'; a.href = href; a.innerHTML = '<span>Open email</span>'; var c = document.createElement('button'); c.type = 'button'; c.className = 'btn'; c.innerHTML = '<span>Copy the text</span>';
      c.onclick = function () { var ok = function () { c.firstChild.textContent = 'Copied'; }, no = function () { c.firstChild.textContent = 'Copy was blocked'; }; try { navigator.clipboard.writeText(txt).then(ok, no); } catch (x) { no(); } };
      var w = document.createElement('div'); w.className = 'bts'; w.append(a, c); res.append(w); a.click();
    });
  });
})();
