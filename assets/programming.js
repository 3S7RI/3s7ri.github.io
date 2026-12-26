/* ===== عشري — محرك مسار تعلم البرمجة (بيقرا الدروس من JSON) ===== */
(function () {
  'use strict';

  var MAN = 'assets/learn/manifest.json';
  var KEY = 'ashre-learn-v2';
  var S = { cur: 0, done: {}, lDone: {}, code: {}, term: [], muted: true };
  try {
    var raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (raw && typeof raw === 'object') {
      S.cur = raw.cur || 0; S.done = raw.done || {}; S.lDone = raw.lDone || {}; S.code = raw.code || {};
      S.term = raw.term || []; S.muted = raw.muted !== false;
    }
  } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  var MANIFEST = null, FLAT = [], CACHE = {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function norm(s) {
    return String(s == null ? '' : s)
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }
  function ar(n) { return String(n); }

  /* ---------- الصوت ---------- */
  var AC = null;
  function actx() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } }
    if (AC && AC.state === 'suspended') { try { AC.resume(); } catch (e) {} }
    return AC;
  }
  function tone(f, d, ty, g, dl) {
    var c = actx(); if (!c) return;
    var o = c.createOscillator(), gn = c.createGain();
    o.type = ty || 'sine'; o.frequency.value = f;
    var t0 = c.currentTime + (dl || 0);
    gn.gain.setValueAtTime(0, t0);
    gn.gain.linearRampToValueAtTime(g || 0.08, t0 + 0.012);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(gn); gn.connect(c.destination); o.start(t0); o.stop(t0 + d + 0.02);
  }
  function sfx(k) {
    if (S.muted) return;
    if (k === 'ok') { tone(660, 0.12, 'triangle', 0.09); tone(990, 0.16, 'triangle', 0.08, 0.09); }
    else if (k === 'no') { tone(150, 0.22, 'sawtooth', 0.07); tone(110, 0.24, 'sawtooth', 0.05, 0.06); }
    else if (k === 'key') { tone(1100 + Math.random() * 500, 0.035, 'square', 0.03); }
    else if (k === 'open') { tone(420, 0.1, 'sine', 0.07); tone(640, 0.12, 'sine', 0.07, 0.08); tone(860, 0.16, 'sine', 0.07, 0.16); }
    else if (k === 'done') { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.3, 'triangle', 0.08, i * 0.12); }); }
  }

  /* ---------- تشغيل كود ---------- */
  function translateErr(m) {
    var s = String(m || '');
    if (/is not defined/.test(s)) return 'في اسم مستخدم في الكود ومش معرّف. عرّفه الأول.';
    if (/is not a function/.test(s)) return 'اللي بتحاول تستخدمه ده مش دالة. راجع اسمه.';
    if (/Unexpected|Invalid or unexpected|missing \)|missing \}/.test(s)) return 'في غلطة كتابة في الكود. راجع الأقواس والفواصل.';
    if (/Maximum call stack/.test(s)) return 'الكود بيكرر نفسه بلا توقف. راجع شرط اللوب.';
    if (/Assignment to constant/.test(s)) return 'الـ const مش بيتغير بعد ما تحط فيه قيمة.';
    return s;
  }
  function runJS(code, cb) {
    var bad = null;
    try { new Function(String(code)); } catch (e) { bad = e; }
    if (bad) { cb({ out: [], errs: [translateErr(bad.message)] }); return; }
    var frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
    var out = [], errs = [], ended = false, token = 't' + Math.random().toString(36).slice(2);
    function finish() {
      if (ended) return; ended = true;
      window.removeEventListener('message', onMsg);
      if (frame.parentNode) frame.parentNode.removeChild(frame);
      cb({ out: out, errs: errs });
    }
    function onMsg(ev) {
      if (ev.source !== frame.contentWindow) return;
      var d = ev.data || {}; if (d.t !== token) return;
      if (d.k === 'log') out.push(String(d.v));
      else if (d.k === 'err') errs.push(translateErr(d.v));
      else if (d.k === 'end') finish();
    }
    window.addEventListener('message', onMsg);
    var safe = String(code).replace(/<\/script/gi, '<\\/script');
    frame.srcdoc = '<!doctype html><meta charset="utf-8"><script>var T=' + JSON.stringify(token) + ';' +
      'var ol=console.log;console.log=function(){var a=[].slice.call(arguments).map(function(x){try{return (x&&typeof x==="object")?JSON.stringify(x):String(x)}catch(e){return String(x)}});' +
      'parent.postMessage({t:T,k:"log",v:a.join(" ")},"*");ol.apply(console,arguments)};' +
      'window.onerror=function(m){parent.postMessage({t:T,k:"err",v:String(m)},"*")};' +
      'try{' + safe + '}catch(e){parent.postMessage({t:T,k:"err",v:String((e&&e.message)||e)},"*")}' +
      'parent.postMessage({t:T,k:"end"},"*");<\/script>';
    document.body.appendChild(frame);
    setTimeout(finish, 2000);
  }

  /* ---------- تحميل البيانات ---------- */
  function fetchJSON(url) {
    if (CACHE[url]) return Promise.resolve(CACHE[url]);
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) { CACHE[url] = j; return j; });
  }
  function lessonRef(i) { return FLAT[i] || null; }
  function taskKey(i, ti) { var r = lessonRef(i); return r ? r.f + '#' + ti : ''; }
  function taskPassed(i, ti) { return !!S.done[taskKey(i, ti)]; }

  function boot() {
    buildSoundBtn();
    fetchJSON(MAN).then(function (m) {
      MANIFEST = m;
      FLAT = [];
      (m.stages || []).forEach(function (st) {
        (st.lessons || []).forEach(function (L) {
          FLAT.push({ f: L.f, t: L.t, stage: st.id, stageTitle: st.title, stageNote: st.note, locked: !!st.locked });
        });
      });
      if (!FLAT.length) throw new Error('empty');
      if (S.cur >= FLAT.length) S.cur = FLAT.length - 1;
      paintRail();
      paintProgress();
      route();
      window.addEventListener('hashchange', route);
      window.addEventListener('resize', fitScreen);
    }).catch(function (err) {
      var host = document.getElementById('lessonHost');
      if (host) host.innerHTML = '<div class="task"><div class="tq">الدروس مش راضية تحمّل (' + esc(err.message) +
        '). جرّب تحديث الصفحة.</div></div>';
    });
    termInit();
  }

  /* ---------- التقدم ---------- */
  function completedLessons() {
    var n = 0;
    FLAT.forEach(function (r) { if (S.lDone && S.lDone[r.f]) n++; });
    return n;
  }
  function paintProgress() {
    var ref = lessonRef(S.cur) || { t: '—' };
    var num = $('[data-prog-num]'), bar = $('[data-prog-bar]'), note = $('[data-prog-note]');
    var now = $('[data-now]'), lab = $('[data-stage-label]');
    if (now) now.textContent = 'الدرس ' + (S.cur + 1) + ' — ' + ref.t;
    if (num) num.textContent = completedLessons() + ' من ' + FLAT.length;
    if (bar) bar.style.width = (FLAT.length ? Math.round((completedLessons() / FLAT.length) * 100) : 0) + '%';
    if (note) note.textContent = (S.lDone && S.lDone[ref.f]) ? 'الدرس ده خلص ✓' : 'الدرس الحالي — كمّل تدريباته';
    if (lab) lab.textContent = String(ref.stageTitle || '').split('—')[0].trim();
    var dots = $('[data-tdots]');
    if (dots) {
      dots.innerHTML = '';
      var L = CACHE[ref.f];
      var n = L && L.tasks ? L.tasks.length : 0;
      for (var i = 0; i < n; i++) {
        var d = el('i');
        if (taskPassed(S.cur, i)) d.className = 'ok';
        dots.appendChild(d);
      }
    }
  }
  function paintRail() {
    var host = $('[data-rail]');
    if (!host) return;
    host.innerHTML = '';
    var lastStage = null;
    FLAT.forEach(function (r, i) {
      if (r.stage !== lastStage) {
        lastStage = r.stage;
        host.appendChild(el('div', 'rstage', esc(r.stageTitle || r.stage)));
      }
      var st = 'مقفول', cls = 'lock';
      if (r.locked) st = 'قريب';
      else if (S.lDone && S.lDone[r.f]) { st = 'خلص ✓'; cls = 'done'; }
      else if (i === S.cur) { st = 'بتتعلمه دلوقتي'; cls = 'now'; }
      else if (i < S.cur) { st = 'مفتوح'; cls = ''; }
      var item = el('div', 'ritem ' + cls, '<div class="n">' + (i + 1) + '</div><h3>' + esc(r.t) + '</h3><div class="st">' + st + '</div>');
      if (!r.locked && i <= S.cur) {
        item.style.cursor = 'pointer';
        item.addEventListener('click', function () { openLesson(i); });
      }
      host.appendChild(item);
    });
  }

  /* ---------- فتح درس ---------- */
  function openLesson(i, silent) {
    S.cur = i; save();
    paintRail(); paintProgress();
    var host = document.getElementById('lessonHost');
    if (host) host.innerHTML = '<div class="loading"><i></i><span>بيحمّل الدرس…</span></div>';
    fetchJSON(FLAT[i].f).then(function (L) {
      CACHE[FLAT[i].f] = L;
      paintLesson(L, i);
      if (!silent) {
        sfx('open');
        var st = document.getElementById('stage');
        if (st) st.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }).catch(function (err) {
      if (window.console) console.error(err);
      if (host) host.innerHTML = '<div class="task"><div class="tq">الدرس مش راضية تحمّل. جرّب تحديث الصفحة.</div></div>';
    });
  }

  function firstUndone(L, i) {
    var t = L.tasks || [];
    for (var x = 0; x < t.length; x++) { if (!taskPassed(i, x)) return x; }
    return -1;
  }
  function allDone() {
    var n = 0, tot = 0;
    FLAT.forEach(function (r) { if (r.locked) return; tot++; if (S.lDone && S.lDone[r.f]) n++; });
    return tot > 0 && n === tot;
  }
  function markLessonDone(L, i) {
    S.lDone = S.lDone || {};
    S.lDone[FLAT[i].f] = 1;
    save();
  }
  function fitScreen() {
    var host = document.getElementById('lessonHost');
    if (!host) return;
    var r = host.getBoundingClientRect();
    var h = window.innerHeight - r.top - 14;
    if (h < 320) h = 320;
    if (h > 820) h = 820;
    host.style.height = h + 'px';
  }

  function setStep(txt) {
    var e = document.querySelector('[data-step]');
    if (e) e.textContent = txt;
  }

  /* ---------- تحميل وعرض ---------- */
  function loadLesson(i) {
    if (!FLAT[i]) return Promise.reject(new Error('no lesson'));
    return fetchJSON(FLAT[i].f).then(function (L) { CACHE[FLAT[i].f] = L; return L; });
  }
  function openLesson(i) {
    if (i < 0) i = 0;
    S.cur = i; save();
    document.body.classList.remove('training');
    var host = document.getElementById('lessonHost');
    if (host) host.innerHTML = '<div class="loading"><i></i><span>بيحمّل الدرس…</span></div>';
    loadLesson(i).then(function (L) {
      renderLessonPage(L, i);
    }).catch(function () {
      if (host) host.innerHTML = '<div class="task"><div class="tq">الدرس مش راضية تحمّل. جرّب تحديث الصفحة.</div></div>';
    });
  }
  function openTrain(i, ti) {
    S.cur = i; save();
    document.body.classList.add('training');
    var host = document.getElementById('lessonHost');
    if (host) host.innerHTML = '<div class="loading"><i></i><span>بيحمّل التدريب…</span></div>';
    loadLesson(i).then(function (L) {
      var n = (L.tasks || []).length;
      if (ti < 0) ti = 0;
      if (ti >= n) { location.hash = '#/l/' + i; return; }
      renderTrainPage(L, i, ti);
      sfx('open');
    }).catch(function (err) {
      if (window.console) console.error(err);
      if (host) host.innerHTML = '<div class="task"><div class="tq">التدريب مش راضي يحمّل. جرّب تحديث الصفحة.</div></div>';
    });
  }

  /* ---------- صفحة الدرس ---------- */
  function renderLessonPage(L, i) {
    var host = document.getElementById('lessonHost');
    if (!host) return;
    host.innerHTML = '';
    var sc = el('div', 'screen lessonpg in');
    var body = el('div', 'sbody');
    body.appendChild(el('div', 'stitle', '<span>الدرس ' + (i + 1) + '</span><b>' + esc(L.title) + '</b>'));
    if (L.terms && L.terms.length) {
      var tw = el('div', 'terms');
      L.terms.forEach(function (t) {
        tw.appendChild(el('span', 'gterm', '<b>' + esc(t[0]) + '</b><i>' + esc(t[1]) + '</i>' + (t[2] ? '<s>' + esc(t[2]) + '</s>' : '')));
      });
      body.appendChild(tw);
    }
    if (L.teach) {
      var teach = el('div', 'teach');
      (Array.isArray(L.teach) ? L.teach : [L.teach]).forEach(function (h) { teach.appendChild(el('div', 'tline', h)); });
      body.appendChild(teach);
    }
    if (L.demo) body.appendChild(buildDemo(L.demo));
    sc.appendChild(body);

    var acts = el('div', 'sacts');
    var ti = firstUndone(L, i);
    var doneLesson = !!((S.lDone || {})[FLAT[i].f]);
    if (!doneLesson && ti >= 0) {
      var b = el('button', 'go', ti === 0 ? 'ابدأ التدريب →' : 'كمّل من تدريب ' + (ti + 1) + ' →');
      b.type = 'button';
      b.addEventListener('click', function () { location.hash = '#/t/' + i + '/' + ti; });
      acts.appendChild(b);
    } else {
      acts.appendChild(el('div', 'doneflag', 'الدرس خلص ✓'));
      if (i + 1 < FLAT.length) {
        var nb = el('button', 'go', 'الدرس اللي بعده →');
        nb.type = 'button';
        nb.addEventListener('click', function () { location.hash = '#/l/' + (i + 1); });
        acts.appendChild(nb);
      }
    }
    sc.appendChild(acts);
    host.appendChild(sc);
    setStep(doneLesson ? 'الدرس خلص ✓' : 'شرح الدرس');
    paintProgress();
    paintRail();
    fitScreen();
  }

  /* ---------- صفحة التدريب ---------- */
  function renderTrainPage(L, i, ti) {
    var host = document.getElementById('lessonHost');
    if (!host) return;
    var sc = buildTask(L, i, ti);
    host.innerHTML = '';
    sc.className += ' in';
    host.appendChild(sc);
    setStep('تدريب ' + (ti + 1) + ' من ' + (L.tasks || []).length);
    paintProgress();
    paintRail();
    fitScreen();
  }

  /* ---------- التوجيه ---------- */
  function route() {
    var h = location.hash || '';
    var mt = h.match(/^#\/t\/(\d+)\/(\d+)/);
    var ml = h.match(/^#\/l\/(\d+)/);
    if (mt) { openTrain(+mt[1], +mt[2]); return; }
    if (ml) { openLesson(+ml[1]); return; }
    location.replace('#/l/' + S.cur);
  }

  /* ---------- عناصر مشتركة ---------- */
  function fb(host, ok, html) {
    sfx(ok ? 'ok' : 'no');
    var box = host.querySelector('.tfb');
    box.className = 'tfb on ' + (ok ? 'ok' : 'no');
    box.innerHTML = html;
  }
  function showOut(host, out, errs) {
    var box = host.querySelector('.tout');
    if (!box) return;
    box.className = 'tout on';
    var h = '';
    (out || []).forEach(function (l) { h += '<div class="ln">' + esc(l) + '</div>'; });
    (errs || []).forEach(function (l) { h += '<div class="er">خطأ: ' + esc(l) + '</div>'; });
    if (!h) h = '<div class="em">مفيش حاجة طلعت. استخدم console.log.</div>';
    box.innerHTML = h;
  }
  function passTask(L, i, ti, acts) {
    S.done[taskKey(i, ti)] = 1;
    save();
    var tasks = L.tasks || [], done = 0;
    tasks.forEach(function (_, x) { if (taskPassed(i, x)) done++; });
    var last = done >= tasks.length;
    if (last) markLessonDone(L, i);
    paintProgress();
    if (!acts.querySelector('.go')) {
      var b = el('button', 'go', last ? 'خلصت التدريب →' : 'التدريب اللي بعده →');
      b.type = 'button';
      b.addEventListener('click', function () {
        sfx('open');
        location.hash = last ? ('#/l/' + i) : ('#/t/' + i + '/' + (ti + 1));
      });
      acts.appendChild(b);
    }
  }
  function buildDemo(d) {
    var w = el('div', 'demo');
    w.appendChild(el('div', 'dbar', '<span class="kind">مثال شغال</span><span class="cnt">' + esc(d.label || 'شغّله وشوف الناتج') + '</span>'));
    if (d.code) w.appendChild(el('div', 'tcode', esc(d.code)));
    if (d.lines) {
      var box = el('div', 'dlines');
      d.lines.forEach(function (l, j) { var r = el('div', 'dline', esc(l)); r.style.animationDelay = (j * 0.16) + 's'; box.appendChild(r); });
      w.appendChild(box);
    }
    var acts = el('div', 'tacts');
    var b = el('button', 'p', 'شغّل المثال');
    b.type = 'button';
    b.addEventListener('click', function () {
      sfx('key');
      if (d.code) { runJS(d.code, function (r) { showOut(w, r.out, r.errs); }); return; }
      var lines = w.querySelectorAll('.dline');
      Array.prototype.forEach.call(lines, function (l, j) {
        l.style.animationDelay = (j * 0.16) + 's';
        l.classList.remove('on'); void l.offsetWidth; l.classList.add('on');
      });
      var out = w.querySelector('.tout');
      if (out && d.out) { out.className = 'tout on'; out.innerHTML = '<div class="ln">' + esc(d.out) + '</div>'; }
    });
    w.appendChild(el('div', 'tout'));
    acts.appendChild(b);
    w.appendChild(acts);
    return w;
  }

  /* ---------- التدريبات ---------- */
  var KIND = {
    mcq: 'اختيار', tf: 'صح ولا غلط', order: 'رتّب', fill: 'كمّل الجملة', classify: 'صنّف',
    predict: 'توقع الناتج', fix: 'صحّح', write: 'اكتب', change: 'غيّر', fillcode: 'كمّل الكود'
  };

  function buildTask(L, i, ti) {
    var T = L.tasks[ti];
    var w = el('div', 'screen taskscr');
    var body = el('div', 'sbody');
    body.appendChild(el('div', 'tbar', '<span class="kind">' + (KIND[T.t] || 'تدريب') + '</span><span class="cnt">تدريب ' +
      (ti + 1) + ' من ' + L.tasks.length + '</span>'));
    body.appendChild(el('div', 'tq', '<b>المطلوب:</b> ' + T.q));

    var acts = el('div', 'sacts');
    var back = el('button', 'back', 'السابق');
    back.type = 'button';
    back.addEventListener('click', function () {
      sfx('key');
      location.hash = ti > 0 ? ('#/t/' + i + '/' + (ti - 1)) : ('#/l/' + i);
    });
    acts.appendChild(back);
    var hint = el('div', 'thint', '<b>تلميح:</b> ' + esc(T.hint || ''));
    var hb = el('button', null, 'تلميح');
    hb.type = 'button';
    hb.addEventListener('click', function () { hint.className = 'thint on'; sfx('key'); });
    acts.appendChild(hb);

    var fbBox = el('div', 'tfb');
    var outBox = el('div', 'tout');

    function wrap() {
      w.appendChild(body);
      w.appendChild(hint);
      w.appendChild(fbBox);
      w.appendChild(acts);
      return w;
    }

    if (T.t === 'mcq' || T.t === 'tf') {
      var opts = T.t === 'tf' ? ['صح', 'غلط'] : T.opts;
      var correct = T.t === 'tf' ? (T.a ? 0 : 1) : T.a;
      var box = el('div', 'topts'), locked = false;
      opts.forEach(function (txt, oi) {
        var b = el('button', null, esc(txt));
        b.type = 'button';
        b.addEventListener('click', function () {
          if (locked) return;
          if (oi === correct) {
            locked = true; b.className = 'ok';
            fb(w, true, '<b>صح ✓</b> ' + esc(T.why || ''));
            passTask(L, i, ti, acts);
          } else { b.className = 'no'; sfx('no'); setTimeout(function () { b.className = ''; }, 1000); }
        });
        box.appendChild(b);
      });
      body.appendChild(box);
      return wrap();
    }

    if (T.t === 'classify') {
      var list = el('div', 'clist');
      var left = T.items.length;
      T.items.forEach(function (it) {
        var row = el('div', 'crow');
        row.appendChild(el('span', 'ctxt', esc(it.t)));
        var bins = el('div', 'cbins');
        var done = false;
        T.cats.forEach(function (cat, ci) {
          var b = el('button', null, esc(cat));
          b.type = 'button';
          b.addEventListener('click', function () {
            if (done) return;
            if (ci === it.c) {
              done = true; row.className = 'crow ok'; left--;
              sfx('ok');
              if (!left) { fb(w, true, '<b>تمام ✓</b> كل حاجة في مكانها.'); passTask(L, i, ti, acts); }
            } else { b.className = 'no'; sfx('no'); setTimeout(function () { b.className = ''; }, 900); }
          });
          bins.appendChild(b);
        });
        row.appendChild(bins);
        list.appendChild(row);
      });
      body.appendChild(list);
      return wrap();
    }

    if (T.t === 'order') {
      var ord = el('div', 'torder');
      var items = T.lines.map(function (l, x) { return { l: l, i: x }; });
      items.sort(function () { return Math.random() - 0.5; });
      if (items.map(function (x) { return x.i; }).join() === T.lines.map(function (_, x) { return x; }).join()) items.reverse();
      function paintRows() {
        ord.innerHTML = '';
        items.forEach(function (it, idx) {
          var row = el('div', 'oline');
          row.appendChild(el('code', null, esc(it.l)));
          var mv = el('div', 'mv');
          var up = el('button', null, '▲'), dn = el('button', null, '▼');
          up.type = 'button'; dn.type = 'button';
          up.addEventListener('click', function () { if (idx === 0) return; items.splice(idx - 1, 0, items.splice(idx, 1)[0]); paintRows(); });
          dn.addEventListener('click', function () { if (idx === items.length - 1) return; items.splice(idx + 1, 0, items.splice(idx, 1)[0]); paintRows(); });
          mv.appendChild(up); mv.appendChild(dn);
          row.appendChild(mv);
          ord.appendChild(row);
        });
      }
      paintRows();
      body.appendChild(ord);
      var ok = el('button', 'p', 'اتأكد');
      ok.type = 'button';
      ok.addEventListener('click', function () {
        var got = items.map(function (x) { return x.i; }).join();
        var want = T.lines.map(function (_, x) { return x; }).join();
        if (got === want) { fb(w, true, '<b>صح ✓</b> الترتيب مظبوط.'); passTask(L, i, ti, acts); }
        else fb(w, false, '<b>لسه:</b> الترتيب مش مظبوط. جرّب تبدأ من أول خطوة.');
      });
      acts.appendChild(ok);
      return wrap();
    }

    if (T.t === 'fill') {
      var fw = el('div', 'tfill');
      var parts = String(T.tpl).split(/_{2,}/);
      parts.forEach(function (p, x) {
        fw.appendChild(document.createTextNode(p));
        if (x < parts.length - 1) {
          var inp = el('input'); inp.type = 'text'; inp.setAttribute('dir', 'auto');
          fw.appendChild(inp);
        }
      });
      body.appendChild(fw);
      var cb = el('button', 'p', 'اتأكد');
      cb.type = 'button';
      cb.addEventListener('click', function () {
        var vals = Array.prototype.map.call(fw.querySelectorAll('input'), function (x) { return norm(x.value).toLowerCase(); });
        if (vals.some(function (v) { return !v; })) { fb(w, false, 'لسه فيه فراغ فاضي.'); return; }
        var want = (T.answers || []).map(function (a) { return String(a).toLowerCase(); });
        var allOk = want.every(function (wnt, x) {
          return String(wnt).split('|').some(function (alt) { return norm(alt).toLowerCase() === vals[x]; });
        });
        if (allOk) { fb(w, true, '<b>صح ✓</b> ' + esc(T.why || '')); passTask(L, i, ti, acts); }
        else fb(w, false, '<b>لسه:</b> ' + esc(T.wrong || 'الكلمة مش مظبوطة. جرّب تاني.'));
      });
      acts.appendChild(cb);
      return wrap();
    }

    if (T.t === 'predict') {
      body.appendChild(el('div', 'tcode', esc(T.code)));
      var pt = el('textarea', 'tarea'); pt.rows = 2; pt.placeholder = 'الناتج المتوقع'; pt.style.minHeight = '56px';
      body.appendChild(pt);
      var pb = el('button', 'p', 'اتأكد');
      pb.type = 'button';
      pb.addEventListener('click', function () {
        var guess = norm(pt.value);
        if (!guess) { fb(w, false, 'اكتب الناتج اللي تتوقعه الأول.'); return; }
        runJS(T.code, function (r) {
          if (guess === norm(r.out.join('\n'))) { fb(w, true, '<b>صح ✓</b> توقعت الناتج صح.'); passTask(L, i, ti, acts); }
          else fb(w, false, '<b>لأ.</b> الكود بيطبع <code>' + esc(r.out.join(' / ') || 'ولا حاجة') + '</code>.');
        });
      });
      acts.appendChild(pb);
      return wrap();
    }

    if (T.t === 'fillcode') {
      var fcw = el('div', 'tfill');
      var cparts = String(T.tpl).split(/_{2,}/);
      cparts.forEach(function (p, x) {
        fcw.appendChild(document.createTextNode(p));
        if (x < cparts.length - 1) { var ci = el('input'); ci.type = 'text'; ci.setAttribute('dir', 'ltr'); fcw.appendChild(ci); }
      });
      body.appendChild(fcw);
      var frb = el('button', 'p', 'شغّل وتحقّق');
      frb.type = 'button';
      frb.addEventListener('click', function () {
        var vals = Array.prototype.map.call(fcw.querySelectorAll('input'), function (x) { return x.value.trim(); });
        if (vals.some(function (v) { return !v; })) { fb(w, false, 'لسه فيه فراغ فاضي.'); return; }
        var code = cparts[0];
        for (var x = 1; x < cparts.length; x++) code += vals[x - 1] + cparts[x];
        runJS(code, function (r) {
          showOut(w, r.out, r.errs);
          if (r.errs.length) { fb(w, false, '<b>الكود وقع:</b> ' + esc(r.errs[0])); return; }
          if (norm(r.out.join('\n')) === norm(T.expect)) { fb(w, true, '<b>تمام ✓</b>'); passTask(L, i, ti, acts); }
          else fb(w, false, '<b>لسه:</b> المطلوب يطلع <code>' + esc(T.expect) + '</code>.');
        });
      });
      acts.appendChild(frb);
      return wrap();
    }

    // fix / write / change
    var ta = el('textarea', 'tarea');
    ta.setAttribute('dir', 'ltr');
    ta.spellcheck = false;
    ta.value = S.code[taskKey(i, ti)] != null ? S.code[taskKey(i, ti)] : (T.starter || '');
    ta.addEventListener('input', function () { S.code[taskKey(i, ti)] = ta.value; save(); });
    body.appendChild(ta);
    var rb = el('button', null, 'شغّل');
    rb.type = 'button';
    rb.addEventListener('click', function () { runJS(ta.value, function (r) { showOut(w, r.out, r.errs); }); });
    var kb = el('button', 'p', 'تحقّق');
    kb.type = 'button';
    kb.addEventListener('click', function () {
      S.code[taskKey(i, ti)] = ta.value; save();
      runJS(ta.value, function (r) {
        showOut(w, r.out, r.errs);
        if (r.errs.length) { fb(w, false, '<b>الكود وقع:</b> ' + esc(r.errs[0])); return; }
        if (norm(r.out.join('\n')) === norm(T.expect)) { fb(w, true, '<b>تمام ✓</b> الناتج مظبوط.'); passTask(L, i, ti, acts); }
        else fb(w, false, '<b>لسه:</b> المطلوب يطلع <code>' + esc(T.expect) + '</code> — اللي طلع: <code>' + esc(r.out.join(' / ') || 'ولا حاجة') + '</code>');
      });
    });
    acts.appendChild(rb); acts.appendChild(kb);
    return wrap();
  }

  /* ---------- زر الصوت ---------- */
  function buildSoundBtn() {
    var head = document.querySelector('.stagehead');
    if (!head) return;
    var b = el('button', 'soundbtn');
    b.type = 'button';
    function paint() {
      b.innerHTML = S.muted ? '<i>🔇</i><span>صوت مكتوم</span>' : '<i>🔊</i><span>الصوت شغال</span>';
      b.className = 'soundbtn' + (S.muted ? '' : ' on');
    }
    b.addEventListener('click', function () {
      S.muted = !S.muted; save(); paint();
      if (!S.muted) sfx('ok');
    });
    paint();
    head.appendChild(b);
  }

  /* ---------- التيرمنال ---------- */
  var SB = {};
  function termPaint() {
    var out = $('[data-term-out]');
    if (!out) return;
    out.innerHTML = S.term.map(function (e) { return '<div class="' + (e.c || 'res') + '">' + esc(e.t) + '</div>'; }).join('');
    out.scrollTop = out.scrollHeight;
  }
  function termAdd(c, t) {
    S.term.push({ c: c, t: t });
    if (S.term.length > 60) S.term = S.term.slice(-60);
    save(); termPaint();
  }
  function evalLine(code) {
    var logs = [];
    var log = function () {
      logs.push(Array.prototype.map.call(arguments, function (x) {
        try { return (x && typeof x === 'object') ? JSON.stringify(x) : String(x); } catch (e) { return String(x); }
      }).join(' '));
    };
    var clean = String(code).replace(/(^|[\n;])\s*(let|const|var)\s+/g, '$1');
    var val, err = null;
    try { val = new Function('__log', 'with(this){ return (' + clean + ') }').call(SB, log); }
    catch (e1) {
      try { new Function('__log', 'with(this){' + clean + '}').call(SB, log); }
      catch (e2) { err = translateErr(e2.message); }
    }
    return { logs: logs, val: val, err: err };
  }
  function termRun(raw) {
    var cmd = raw.trim();
    if (!cmd) return;
    termAdd('cmd', 'trainee@ashre:~$ ' + cmd);
    var low = cmd.toLowerCase(), head = cmd.split(/\s+/)[0], rest = cmd.slice(head.length).trim();

    if (head === 'help' || head === '?' || head === 'مساعدة') {
      termAdd('ok', 'الأوامر:');
      ['help — الأوامر', 'شغل <كود> — ينفّذ كود ويطبع الناتج', 'سجل — الأوامر اللي كتبتها',
        'تقدم — انت وصلت لفين', 'دروس — الدروس وحالتها', 'مسح — ينضّف الشاشة'].forEach(function (l) {
        termAdd('res', '  ' + l);
      });
      termAdd('dim', '  أو اكتب كود على طول:  x = 5  وبعدها  x * 2');
      return;
    }
    if (head === 'مسح' || low === 'clear' || low === 'cls') { S.term = []; save(); termPaint(); return; }
    if (head === 'سجل' || low === 'history') {
      var cmds = S.term.filter(function (e) { return e.c === 'cmd'; });
      if (!cmds.length) termAdd('res', 'لسه مفيش أوامر.');
      cmds.slice(-12).forEach(function (e) { termAdd('res', e.t.replace('trainee@ashre:~$ ', '')); });
      return;
    }
    if (head === 'تقدم' || low === 'progress') {
      termAdd('ok', 'خلّصت ' + completedLessons() + ' من ' + FLAT.length + ' درس.');
      if (lessonRef(S.cur)) termAdd('res', 'الدرس الحالي: ' + (S.cur + 1) + ' — ' + lessonRef(S.cur).t);
      return;
    }
    if (head === 'دروس' || low === 'lessons') {
      FLAT.forEach(function (r, x) {
        var st = r.locked ? 'قريب' : ((S.lDone && S.lDone[r.f]) ? 'خلص ✓' : (x === S.cur ? 'الحالي' : 'مفتوح'));
        termAdd('res', '  ' + (x + 1) + '. ' + r.t + ' — ' + st);
      });
      return;
    }
    var code = (head === 'شغل' || low === 'run') ? rest : cmd;
    if (!code) { termAdd('er', 'اكتب كود بعد شغل، مثال: شغل 5 * 3'); return; }
    var r = evalLine(code);
    r.logs.forEach(function (l) { termAdd('res', l); });
    if (r.err) termAdd('er', r.err);
    else if (r.val !== undefined) termAdd('ok', '← ' + (typeof r.val === 'object' ? JSON.stringify(r.val) : String(r.val)));
  }
  function termInit() {
    if (!S.term.length) {
      termAdd('ok', 'أهلاً. ده تيرمنال التدريب — أي حاجة تكتبها هنا بتتنفّذ فعلاً.');
      termAdd('res', 'اكتب help تشوف الأوامر، أو جرّب: شغل 5 * 3');
    } else termPaint();
    var form = $('[data-term-form]');
    if (form) {
      var input = form.querySelector('input');
      input.addEventListener('keydown', function () { sfx('key'); });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var v = input.value; input.value = '';
        if (v.trim()) sfx('key');
        termRun(v);
      });
    }
    document.querySelectorAll('[data-term-hints] button').forEach(function (b) {
      b.addEventListener('click', function () {
        var cmd = b.getAttribute('data-cmd');
        var input = $('[data-term-form] input');
        if (cmd === 'شغل' || cmd === 'سجل') { if (input) { input.value = cmd; input.focus(); } sfx('key'); return; }
        termRun(cmd);
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
