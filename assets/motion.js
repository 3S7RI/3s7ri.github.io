/* ============ عشري — طبقة الحركة والأصوات ============ */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  /* ---------- الأصوات ---------- */
  var KEY = 'ashre.snd';
  var on = false;
  try { on = localStorage.getItem(KEY) === '1'; } catch (e) {}
  var ctx = null;

  function ac() {
    if (!ctx) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, slide) {
    if (!on) return;
    var c = ac();
    if (!c) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, c.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, c.currentTime + dur);
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.exponentialRampToValueAtTime(gain || 0.06, c.currentTime + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g); g.connect(c.destination);
    o.start(); o.stop(c.currentTime + dur + 0.02);
  }

  var SND = {
    tap: function () { tone(520, 0.06, 'square', 0.035, 360); },
    open: function () { tone(420, 0.1, 'sine', 0.05, 720); },
    done: function () { tone(660, 0.09, 'sine', 0.05); setTimeout(function () { tone(990, 0.12, 'sine', 0.045); }, 90); },
    err: function () { tone(200, 0.12, 'sawtooth', 0.035, 140); }
  };

  /* ---------- زرار الصوت ---------- */
  function paint(btn) {
    if (!btn) return;
    var ico = btn.querySelector('[data-snd-ico]');
    var lab = btn.querySelector('[data-snd-lab]');
    if (ico) ico.textContent = on ? '🔊' : '🔇';
    if (lab) lab.textContent = on ? 'الصوت شغال' : 'صوت مكتوم';
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.classList.toggle('snd-on', on);
  }

  function mountSound() {
    var btn = doc.querySelector('[data-snd]');
    if (!btn) return;
    btn.classList.add('sndfloat');
    document.body.appendChild(btn);
    paint(btn);
    btn.addEventListener('click', function () {
      on = !on;
      try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {}
      paint(btn);
      if (on) SND.done();
    });
  }

  /* ---------- أصوات الواجهة ---------- */
  function wireSounds() {
    doc.addEventListener('click', function (e) {
      var t = e.target.closest('a,button,.card,.vgrid a,.lk');
      if (!t || t.hasAttribute('data-snd')) return;
      SND.tap();
    }, true);
    doc.addEventListener('submit', function () { SND.open(); }, true);
  }

  /* ---------- دخول العناصر بالتمرير ---------- */
  var SEL = 'section > .wrap > *, .vgrid > *, .sgrid > *, .hall .rank > *, .rgrid > *, .tiers > *';

  function prep() {
    var items = [].slice.call(doc.querySelectorAll(SEL));
    var groups = {};
    items.forEach(function (el) {
      el.classList.add('rv');
      var p = el.parentNode;
      var k = p.__rvKey || (p.__rvKey = 'k' + Math.random().toString(36).slice(2));
      groups[k] = (groups[k] || 0) + 1;
      var i = groups[k] - 1;
      if (i > 0) el.style.transitionDelay = Math.min(i * 70, 280) + 'ms';
    });
    return items;
  }

  function reveal() {
    var items = prep();
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92) el.classList.add('in');
      else io.observe(el);
    });
  }

  /* ---------- الأرقام تعدّ لأعلى ---------- */
  function countUp() {
    var nodes = [].slice.call(doc.querySelectorAll('.stats b, .hero .stats b'));
    nodes.forEach(function (n) {
      var raw = (n.textContent || '').replace(/[^\d٠-٩]/g, '');
      if (!raw) return;
      var arabic = /[٠-٩]/.test(raw);
      var target = parseInt(raw.replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }), 10);
      if (!target || target < 4) return;
      var start = performance.now(), dur = 900;
      function step(now) {
        var p = Math.min((now - start) / dur, 1);
        var v = Math.round(target * (1 - Math.pow(1 - p, 3)));
        n.textContent = arabic ? String(v).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }) : String(v);
        if (p < 1) requestAnimationFrame(step);
        else n.textContent = arabic ? raw.replace(/[٠-٩]/g, function (d, i) { return raw[i]; }) : raw;
      }
      requestAnimationFrame(step);
    });
  }

  function routeTop() {
    var h = location.hash || '';
    if (h.indexOf('#/t/') === 0 || h.indexOf('#/l/') === 0 || h === '#start') {
      window.scrollTo(0, 0);
      document.documentElement.scrollLeft = 0;
    }
  }

  function trainCta() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href="#stage"], a[data-prog-link]');
      if (!a) return;
      e.preventDefault();
      var m = /^#\/l\/(\d+)/.exec(location.hash || '');
      var i = m ? m[1] : '0';
      location.hash = '#/t/' + i + '/0';
      window.scrollTo(0, 0);
    }, true);
  }

  function init() {
    trainCta();
    window.addEventListener('hashchange', function () { setTimeout(routeTop, 60); });
    setTimeout(routeTop, 200);
    mountSound();
    wireSounds();
    if (reduce) { root.classList.add('no-motion'); return; }
    root.classList.add('motion');
    reveal();
    countUp();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
