/* Shared: navigation, opening, reveals, forms. */
(function () {
  var CFG = window.JHJ_CONFIG, FORM_ENDPOINT = CFG.formEndpoint, MAIL = CFG.mail, CC = CFG.cc;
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
    var svg = $('svg', op), ts = $$('text', svg), done = false, gated = root.classList.contains('gating');
    ts.forEach(function (p, i) { p.animate([{ strokeDasharray: '260', strokeDashoffset: 260 }, { strokeDasharray: '260', strokeDashoffset: 0 }], { duration: 1050, delay: i * 180, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both' }); p.animate([{ fillOpacity: 0 }, { fillOpacity: 1 }], { duration: 420, delay: 760 + i * 80, fill: 'both' }); });
    setTimeout(function () { if (!done && J.sound) J.sound.hit('deep'); }, 1100);
    var fin = function () { if (done) return; done = true; op.remove(); var s = $('#skip'); s && s.remove(); root.classList.remove('opening'); J.opened = true; if (lenis && !gated) lenis.start(); try { sessionStorage.jhjSeen = 1; } catch (e) { } ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (k) { removeEventListener(k, fin); }); };
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (k) { addEventListener(k, fin, { passive: true }); });
    setTimeout(function () {
      if (done) return; var a = svg.getBoundingClientRect(), b = $(gated ? '#gate .gm' : '.lg svg').getBoundingClientRect(), k = b.width / a.width;
      svg.animate([{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(' + (b.left - innerWidth / 2) + 'px,' + (b.top - innerHeight / 2) + 'px) scale(' + k + ')' }], { duration: 800, easing: 'cubic-bezier(.7,0,.15,1)', fill: 'forwards' });
      op.animate([{ backgroundColor: '#0b0708' }, { backgroundColor: 'rgba(11,7,8,0)' }], { duration: 800, easing: 'ease-in-out', fill: 'forwards' });
      setTimeout(fin, 800);
    }, 1550);
  }

  /* project filter, also set from a link such as work/#restaurants */
  var fb = $$('.flt button');
  function filter(c) { var ok = fb.some(function (x) { return x.dataset.c === c; }); if (!ok) c = ''; fb.forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.c === c); }); $('.pgrid').classList.toggle('f', !!c); $$('.pgrid li').forEach(function (l) { l.hidden = !!c && l.dataset.c !== c; }); if (lenis) lenis.resize(); return ok && c; }
  if (fb.length) {
    fb.forEach(function (b) { b.addEventListener('click', function () { filter(b.dataset.c); try { history.replaceState(null, '', b.dataset.c ? '#' + b.dataset.c : location.pathname); } catch (e) { } }); });
    var fh = function () { if (location.hash && filter(location.hash.slice(1))) setTimeout(function () { var y = $('.ph0').getBoundingClientRect().top + scrollY - 110; lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); }, 60); };
    fh(); addEventListener('load', fh); addEventListener('hashchange', fh);
  }

  /* services browser: point or click on desktop, one open at a time on phones */
  $$('.sv').forEach(function (sv) {
    var li = $$('li', sv).filter(function (l) { return l.parentNode === sv; }), tm, wide = function () { return innerWidth >= 900; };
    function open(l, toggle) { var was = l.classList.contains('on'); li.forEach(function (x) { var o = x === l && !(toggle && was); x.classList.toggle('on', o); $('button', x).setAttribute('aria-expanded', o); $('.pn', x).inert = !o; }); setTimeout(function () { if (lenis) lenis.resize(); }, 600); }
    li.forEach(function (l, i) {
      l.style.setProperty('--d', i % 2 ? '100% 0 0' : '0 0 100%'); if (i) $('.pn', l).inert = true;
      var b = $('button', l); b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && wide()) { clearTimeout(tm); tm = setTimeout(function () { if (!l.classList.contains('on')) open(l); }, 90); } }); b.addEventListener('pointerleave', function () { clearTimeout(tm); });
      b.addEventListener('click', function () { clearTimeout(tm); open(l, !wide()); });
    });
  });

  /* story pictures on the home page */
  $$('.stp').forEach(function (s) { var im = $$('.sph img', s), a = $$('ol a', s), n = 0, hold = false, go = function (i) { n = i; im.forEach(function (x, k) { x.classList.toggle('on', k === i); }); a.forEach(function (x, k) { x.classList.toggle('on', k === i); }); }; a.forEach(function (x, i) { ['pointerenter', 'focus'].forEach(function (k) { x.addEventListener(k, function () { hold = true; go(i); }); }); x.addEventListener('pointerleave', function () { hold = false; }); }); go(0); if (!reduce) setInterval(function () { var r = s.getBoundingClientRect(); if (!hold && !document.hidden && r.top < innerHeight * .6 && r.bottom > innerHeight * .4) go((n + 1) % im.length); }, 3200); });

  /* call panel: x, tap outside, Esc or the phone's Back button close it */
  var cp = $('#call');
  if (cp && cp.showModal) {
    var pushed = false, last;
    var shut = function () { if (cp.open) cp.close(); };
    $$('[data-call]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); last = b; if (menu.classList.contains('open')) setMenu(false); cp.showModal(); if (lenis) lenis.stop(); try { history.pushState({ call: 1 }, ''); pushed = true; } catch (x) { } }); });
    cp.addEventListener('click', function (e) { if (e.target === cp) shut(); }); $('.cx', cp).addEventListener('click', shut);
    cp.addEventListener('close', function () { if (lenis) lenis.start(); if (pushed) { pushed = false; history.back(); } last && last.focus({ preventScroll: true }); });
    addEventListener('popstate', function () { if (pushed) { pushed = false; shut(); } });
  }

  /* country switch (private build) */
  $$('.sw [data-country]').forEach(function (a) { a.addEventListener('click', function () { try { localStorage.jhjCountry = a.dataset.country; } catch (e) { } }); });

  /* WhatsApp button steps aside for forms and the open menu */
  var fab = $('.fab'); if (fab) { var fs = $$('.form'); J.frame.push(function () { var h = innerHeight, hide = menu.classList.contains('open') || root.classList.contains('gating') || root.classList.contains('opening') || fs.some(function (f) { var r = f.getBoundingClientRect(), q = fab.getBoundingClientRect(); return r.top < q.bottom && r.bottom > q.top && r.right > q.left - 6; }); fab.classList.toggle('hide', hide); }); }

  /* styled list over a real select, so the form still works without it */
  function listbox(sel) {
    var w = document.createElement('div'), b = document.createElement('button'), u = document.createElement('ul'), cur = -1, lab = sel.closest('.fld').querySelector('label'), id = sel.id;
    w.className = 'sel'; b.type = 'button'; b.id = id + '-btn'; b.setAttribute('role', 'combobox'); b.setAttribute('aria-haspopup', 'listbox'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', id + '-list'); lab.id = id + '-lab'; lab.htmlFor = b.id; b.setAttribute('aria-labelledby', lab.id + ' ' + b.id);
    u.id = id + '-list'; u.setAttribute('role', 'listbox'); u.setAttribute('aria-labelledby', lab.id); u.hidden = true; u.setAttribute('data-lenis-prevent', '');
    function items() { return $$('li', u); }
    function sync() { var o = sel.options[sel.selectedIndex]; b.textContent = o ? o.textContent : ''; b.classList.toggle('none', !sel.value); items().forEach(function (l) { l.setAttribute('aria-selected', l.dataset.v === sel.value); }); }
    function fill() { u.innerHTML = ''; $$('option', sel).forEach(function (o, i) { if (!o.value) return; var l = document.createElement('li'); l.id = id + '-o' + i; l.setAttribute('role', 'option'); l.dataset.v = o.value; l.textContent = o.textContent; l.addEventListener('pointermove', function () { mark(items().indexOf(l)); }); l.addEventListener('click', function () { pick(l); }); u.append(l); }); sync(); }
    function mark(i) { var L = items(); cur = Math.max(0, Math.min(L.length - 1, i)); L.forEach(function (l, k) { l.classList.toggle('at', k === cur); }); b.setAttribute('aria-activedescendant', L[cur].id); L[cur].scrollIntoView({ block: 'nearest' }); }
    function show(o) { u.hidden = !o; b.setAttribute('aria-expanded', o); w.closest('.fld').classList.toggle('openl', o); if (o) { var k = items().findIndex(function (l) { return l.dataset.v === sel.value; }); mark(k < 0 ? 0 : k); } else b.removeAttribute('aria-activedescendant'); }
    function pick(l) { sel.value = l.dataset.v; show(false); b.focus({ preventScroll: true }); sel.dispatchEvent(new Event('change', { bubbles: true })); }
    var typed = '', tt;
    b.addEventListener('click', function () { show(u.hidden); });
    b.addEventListener('keydown', function (e) {
      var o = !u.hidden, k = e.key;
      if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); o ? mark(cur + (k === 'ArrowDown' ? 1 : -1)) : show(true); }
      else if (o && (k === 'Home' || k === 'End')) { e.preventDefault(); mark(k === 'Home' ? 0 : 99); }
      else if (o && (k === 'Enter' || k === ' ')) { e.preventDefault(); pick(items()[cur]); }
      else if (o && k === 'Escape') { e.stopPropagation(); show(false); }
      else if (k === 'Tab') show(false);
      else if (k.length === 1 && /\S/.test(k)) { clearTimeout(tt); typed += k.toLowerCase(); tt = setTimeout(function () { typed = ''; }, 600); var n = items().findIndex(function (l) { return l.textContent.toLowerCase().indexOf(typed) === 0; }); if (n >= 0) { if (!o) show(true); mark(n); } }
    });
    document.addEventListener('pointerdown', function (e) { if (!w.contains(e.target)) show(false); });
    sel.addEventListener('change', sync); sel.classList.add('away'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true'); sel.before(w); w.append(b, u); sel.jhjFocus = b; sel.jhjFill = fill; fill(); return w;
  }
  $$('select[data-menu]').forEach(listbox);
  var ft = $('#f-type');
  function preset() { if (!ft || !location.hash) return; var o = $$('option', ft).filter(function (x) { return x.dataset.slug === location.hash.slice(1); })[0]; if (o) { ft.value = o.value; ft.dispatchEvent(new Event('change', { bubbles: true })); } }
  if (ft && !$('.hero')) { preset(); addEventListener('hashchange', preset); }
  if (ft && CFG.typesEndpoint) fetch(CFG.typesEndpoint).then(function (r) { return r.json(); }).then(function (L) { if (!Array.isArray(L) || !L.length) return; var old = {}, v = ft.value; $$('option', ft).forEach(function (o) { old[o.value] = o.dataset.slug; }); ft.innerHTML = '<option value="">Select a project type</option>'; L.forEach(function (n) { var o = document.createElement('option'); o.value = o.textContent = n; if (old[n]) o.dataset.slug = old[n]; ft.append(o); }); ft.value = v; ft.jhjFill(); preset(); }).catch(function () { });

  /* forms */
  $$('.form').forEach(function (f) {
    function check(i) {
      var m = '', v = (i.value || '').trim(), file = i.type === 'file' && i.files[0];
      if (i.required && !v) m = i.type === 'file' ? 'Please attach a file.' : i.tagName === 'SELECT' ? 'Please choose one option.' : 'Please fill in this field.';
      else if (i.type === 'email' && v && !/^\S+@\S+\.\S+$/.test(v)) m = 'Please enter a valid email address.';
      else if (i.type === 'tel' && v && v.replace(/\D/g, '').length < 10) m = 'Please enter a full phone number.';
      else if (file && file.size > 10485760) m = 'This file is over 10 MB.';
      var w = i.closest('.fld'); if (!w) return true; w.classList.toggle('bad', !!m); $('.er', w).textContent = m; i.setAttribute('aria-invalid', !!m); return !m;
    }
    var els = $$('input:not(.hp),select,textarea', f), res = $('.res', f);
    els.forEach(function (i) { i.addEventListener('blur', function () { if (i.value) check(i); }); i.addEventListener('change', function () { check(i); }); i.addEventListener('input', function () { if (i.closest('.bad')) check(i); }); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if ($('.hp', f).value) return;
      var bad = els.filter(function (i) { return !check(i); }); if (bad.length) { (bad[0].jhjFocus || bad[0]).focus(); return; }
      var app = f.dataset.kind === 'application', file = $('input[type=file]', f).files[0];
      var say = function (h, p) { res.innerHTML = '<h3>' + h + '</h3><p>' + p + '</p>'; res.focus(); };
      function subject() { var g = function (n) { var i = $('[name="' + n + '"]', f); return i ? i.value.trim() : ''; }; return app ? 'Job application \u2013 ' + g('Name') : 'New inquiry \u2013 ' + g('Project type') + ' \u2013 ' + g('Project location'); }
      if (FORM_ENDPOINT) {
        var btn = $('button[type=submit]', f), fd = new FormData(f); fd.append('kind', f.dataset.kind); fd.append('subject', subject()); btn.disabled = true;
        fetch(FORM_ENDPOINT, { method: 'POST', body: fd, headers: { Accept: 'application/json' } }).then(function (r) { if (!r.ok) throw 0; say('Thank you.', app ? 'Your application has been sent to JHJ Builders.' : 'Your inquiry has been sent to JHJ Builders.'); f.reset(); $$('select', f).forEach(function (x) { x.dispatchEvent(new Event('change')); }); }).catch(function () { say('That did not send.', 'Please try again, or call (905) 226-3545.'); }).then(function () { btn.disabled = false; });
        return;
      }
      var txt = els.filter(function (i) { return i.type !== 'file' && i.value; }).map(function (i) { return i.name + ': ' + i.value; }).join('\n');
      var sub = subject();
      var href = 'mailto:' + MAIL + '?cc=' + CC + '&subject=' + encodeURIComponent(sub) + '&body=' + encodeURIComponent(txt);
      say('One more step: press send in your email app.', 'Your ' + (app ? 'application' : 'inquiry') + ' is written and addressed to ' + MAIL + '. It is sent only when you press send there.' + (file ? ' Please attach your file to that email.' : ''));
      var a = document.createElement('a'); a.className = 'btn'; a.href = href; a.innerHTML = '<span>Open email</span>'; var c = document.createElement('button'); c.type = 'button'; c.className = 'btn'; c.innerHTML = '<span>Copy the text</span>';
      c.onclick = function () { var ok = function () { c.firstChild.textContent = 'Copied'; }, no = function () { c.firstChild.textContent = 'Copy was blocked'; }; try { navigator.clipboard.writeText(txt).then(ok, no); } catch (x) { no(); } };
      var w = document.createElement('div'); w.className = 'bts'; w.append(a, c); res.append(w); a.click();
    });
  });

  // project cover loops: play only on screen, never on reduced motion unless asked
  document.querySelectorAll('video.loop').forEach(function (v) {
    var b = v.parentNode.querySelector('.lp'), off = reduce, seen = false;
    function set() { b.textContent = off ? 'Play video' : 'Pause video'; if (!off && seen) { var p = v.play(); if (p) p.catch(function () { off = true; b.textContent = 'Play video'; }); } else v.pause(); }
    b.addEventListener('click', function () { off = !off; set(); });
    b.removeAttribute('aria-pressed');
    new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; set(); }, { threshold: .05 }).observe(v);
  });
})();
