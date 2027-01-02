/* Sound: off until the visitor taps the speaker. Music loads only then. */
(function () {
  var J = window.JHJ, C = window.JHJ_CONFIG, root = document.body.dataset.root || '', btns = [].slice.call(document.querySelectorAll('.snd'));
  var AC = window.AudioContext || window.webkitAudioContext, ctx, master, mus, lp, src, buf, t0 = 0, off = 0, on = false, ducks = 0, loading = false, story = !!document.querySelector('.tale');
  var LV = story ? .2 : .34, FQ = story ? 1500 : 15000;
  function store(k, v, s) { try { var S = s ? sessionStorage : localStorage; if (v === undefined) return S.getItem(k); S.setItem(k, v); } catch (e) { return null; } }
  function paint() { btns.forEach(function (b) { b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on'); }); }
  function graph() { if (ctx || !AC) return; ctx = new AC(); master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination); lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = FQ; mus = ctx.createGain(); mus.gain.value = LV; lp.connect(mus); mus.connect(master); }
  function ramp(p, v, s) { var n = ctx.currentTime; p.cancelScheduledValues(n); p.setValueAtTime(p.value, n); p.linearRampToValueAtTime(v, n + s); }
  function play() {
    if (src || !buf || !on) return;
    var L = C.music.loop; off = (+store('jhjPos', undefined, 1) || 0) % L;
    src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.loopStart = 1; src.loopEnd = 1 + L; src.connect(lp); src.start(0, 1 + off); t0 = ctx.currentTime;
  }
  function load() { if (buf || loading) return play(); loading = true; fetch(root + C.music.file).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (a) { return new Promise(function (y, n) { ctx.decodeAudioData(a, y, n); }); }).then(function (b) { buf = b; loading = false; play(); }).catch(function () { loading = false; }); }
  function start() { graph(); if (!ctx) return; var go = function () { ramp(master.gain, 1, 1.2); load(); }; if (ctx.state === 'suspended') { var p = ctx.resume(); p && p.then(function () { if (on && ctx.state === 'running') go(); }, function () { }); } else go(); }
  function save() { if (src) store('jhjPos', ((ctx.currentTime - t0 + off) % C.music.loop).toFixed(2), 1); }
  function set(v, remember) {
    on = v; paint(); if (remember) store('jhjSound', v ? '1' : '0');
    if (v) start(); else if (ctx) { save(); ramp(master.gain, 0, .35); setTimeout(function () { if (!on && ctx.state === 'running') ctx.suspend(); }, 420); }
  }
  btns.forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); set(!on, true); if (on) setTimeout(function () { hit('tick'); }, 60); }); });

  /* short sounds, made on the spot */
  function env(g, a, pk, d) { var n = ctx.currentTime; g.gain.setValueAtTime(0.0001, n); g.gain.exponentialRampToValueAtTime(pk, n + a); g.gain.exponentialRampToValueAtTime(0.0001, n + a + d); }
  function tone(f, pk, a, d, type, f2) { var o = ctx.createOscillator(), g = ctx.createGain(), n = ctx.currentTime; o.type = type || 'sine'; o.frequency.setValueAtTime(f, n); if (f2) o.frequency.exponentialRampToValueAtTime(f2, n + d); env(g, a, pk, d); o.connect(g); g.connect(master); o.start(n); o.stop(n + a + d + .05); }
  function noise(fq, q, pk, d) { var L = Math.ceil(ctx.sampleRate * d), b = ctx.createBuffer(1, L, ctx.sampleRate), c = b.getChannelData(0), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); for (var i = 0; i < L; i++) c[i] = Math.random() * 2 - 1; s.buffer = b; f.type = 'bandpass'; f.frequency.value = fq; f.Q.value = q; env(g, .003, pk, d); s.connect(f); f.connect(g); g.connect(master); s.start(); }
  function hit(k) {
    if (!on || !ctx || ctx.state !== 'running') return;
    if (k === 'tick') { tone(1750, .035, .002, .05); noise(3200, 1.2, .03, .03); }
    else if (k === 'deep') { tone(55, .5, .06, 2.4); tone(110, .16, .08, 1.9); tone(165, .05, .1, 1.5); }
    else if (k === 'pencil') { noise(4200, .8, .025, .5); }
    else if (k === 'stone') { tone(95, .34, .004, .5, 'sine', 42); noise(260, .9, .16, .2); }
    else if (k === 'wood') { tone(210, .12, .003, .16, 'triangle', 130); noise(900, 1.4, .07, .06); }
    else if (k === 'glow') { tone(293.7, .05, .5, 2.2); tone(440, .03, .7, 2.2); }
  }
  J.sound = { hit: hit, duck: function (v) { ducks = Math.max(0, ducks + (v ? 1 : -1)); if (ctx) ramp(mus.gain, ducks ? 0 : LV, ducks ? .6 : 1.4); }, isOn: function () { return on; } };
  document.addEventListener('click', function (e) { var t = e.target.closest('.btn,.gs,.dots,.sv button,.flt button,.fab,.bar a,.cn,.cw,.sel button,.sel li'); if (t) hit('tick'); }, true);

  /* music steps aside while a video with sound plays */
  var act = new Set();
  document.addEventListener('play', function (e) { var v = e.target; if (v.tagName === 'VIDEO' && !v.muted && !act.has(v)) { act.add(v); J.sound.duck(true); } }, true);
  ['pause', 'ended'].forEach(function (k) { document.addEventListener(k, function (e) { if (act.delete(e.target)) J.sound.duck(false); }, true); });

  /* remember between pages, stop when the tab is left */
  document.addEventListener('visibilitychange', function () { if (!ctx) return; if (document.hidden) { save(); ctx.suspend(); } else if (on) ctx.resume(); });
  addEventListener('pagehide', function () { if (ctx) { save(); ctx.suspend(); } });
  addEventListener('pageshow', function (e) { if (e.persisted && ctx && on) ctx.resume(); });
  if (store('jhjSound') === '1') {
    on = true; paint(); start();
    var wake = function (e) { if (e.target && e.target.closest && e.target.closest('.snd')) return; if (on && (!ctx || ctx.state !== 'running' || !src)) start(); if (ctx && ctx.state === 'running') EV.forEach(function (k) { removeEventListener(k, wake, true); }); }, EV = ['pointerup', 'touchend', 'keydown', 'click'];
    EV.forEach(function (k) { addEventListener(k, wake, true); });
  }
})();
