/* ===== عشري — محرّك صفحة تعلم البرمجة ===== */
(function () {
  'use strict';

  var KEY = 'ashre-learn-v1';
  var state = {};
  try { state = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { state = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  function toAr(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* ---------- التمارين ---------- */
  var LABS = {
    t1l1: {
      kind: 'js',
      file: 'script.js',
      task: 'اعمل متغير اسمه <b>age</b> وحط فيه سنّك، وبعدين اطبعه بـ<b>console.log</b>.',
      starter: '// عرّف المتغير تحت ده، وحط فيه سنّك\n\nconsole.log(age);\n',
      check: function (r) {
        var nums = r.out.join(' ').match(/\d+/g);
        if (r.errs.length) return { ok: false, msgs: ['الكود فيه غلطة: ' + r.errs[0]] };
        if (!nums) return { ok: false, msgs: ['لسه مفيش رقم بيطلع. حط السن في المتغير واطبعه بـ console.log.'] };
        if (!/\b(let|const|var)\s+age\b/.test(r.code)) return { ok: false, msgs: ['لازم المتغير يكون اسمه age بالظبط.'] };
        return { ok: true, msgs: ['تمام — المتغير شغال والرقم طلع على الشاشة.'] };
      }
    },
    t1l2: {
      kind: 'js',
      file: 'script.js',
      task: 'خلي السن ١٥، واكتب شرط: لو <b>age &gt;= 18</b> اطبع <b>كبير</b>، غير كده اطبع <b>صغير</b>.',
      starter: 'let age = 15;\n\n// اكتب الشرط هنا\n\n',
      check: function (r) {
        if (r.errs.length) return { ok: false, msgs: ['الكود فيه غلطة: ' + r.errs[0]] };
        var txt = r.out.join(' ').trim();
        if (!/\bif\s*\(/.test(r.code)) return { ok: false, msgs: ['محتاج تستخدم if عشان تسأل السؤال.'] };
        if (txt.indexOf('صغير') === -1) return { ok: false, msgs: ['السن ١٥، يعني المفروض يطلع «صغير». اللي طلع: ' + (txt || 'ولا حاجة')] };
        return { ok: true, msgs: ['صح — الشرط عرف يقرر لوحده. جرّب تغيّر age لـ ٢٠ وشغّل تاني، هتلاقيه بيطلع «كبير».'] };
      }
    },
    t1l3: {
      kind: 'js',
      file: 'script.js',
      task: 'اطبع الأرقام من <b>1</b> لـ<b>5</b>، كل رقم في سطر، باستخدام <b>for</b>.',
      starter: '// استخدم for\n\n',
      check: function (r) {
        if (r.errs.length) return { ok: false, msgs: ['الكود فيه غلطة: ' + r.errs[0]] };
        if (!/\bfor\s*\(/.test(r.code)) return { ok: false, msgs: ['المطلوب بـ for تحديداً.'] };
        var got = r.out.join(',').replace(/\s/g, '');
        if (got !== '1,2,3,4,5') return { ok: false, msgs: ['المفروض يطلع 1 2 3 4 5 بالترتيب. اللي طلع: ' + (got || 'ولا حاجة')] };
        return { ok: true, msgs: ['تمام. غيّر الـ 5 لـ 100 وشغّل — ده اللوب اللي بيوفر عليك الكتابة.'] };
      }
    },
    t1l4: {
      kind: 'js',
      file: 'script.js',
      task: 'اعمل دالة اسمها <b>add</b> بتاخد رقمين وبترجّع مجموعهم، واطبع <b>add(2, 3)</b>.',
      starter: '// function add(...) { ... }\n\n',
      check: function (r) {
        if (r.errs.length) return { ok: false, msgs: ['الكود فيه غلطة: ' + r.errs[0]] };
        if (!/function\s+add\s*\(/.test(r.code)) return { ok: false, msgs: ['الدالة لازم اسمها add.'] };
        if (!/\breturn\b/.test(r.code)) return { ok: false, msgs: ['نسيت return — من غيرها الدالة مش بترجّع حاجة.'] };
        if (r.out.join(' ').indexOf('5') === -1) return { ok: false, msgs: ['اطبع add(2, 3) — المفروض يطلع 5.'] };
        return { ok: true, msgs: ['مظبوط. جرّب add(10, 20) وشوف الدالة بتشتغل مع أي أرقام.'] };
      }
    },
    t2l1: {
      kind: 'html',
      file: 'index.html',
      task: 'اكتب <b>&lt;h1&gt;</b> فيه اسمك، وتحته <b>&lt;p&gt;</b> فيها سطر واحد عنك.',
      starter: '<!-- اكتب تحت -->\n<h1></h1>\n<p></p>\n',
      check: function (r) {
        var d = r.doc, miss = [];
        var h1 = d.querySelector('h1'), p = d.querySelector('p');
        if (!h1 || !h1.textContent.trim()) miss.push('مفيش h1 فيه كلام.');
        if (!p || !p.textContent.trim()) miss.push('مفيش p فيها كلام.');
        if (miss.length) return { ok: false, msgs: miss };
        return { ok: true, msgs: ['شكلها حلو. الصفحة دي حقيقية — ممكن تفتحها في أي متصفح في الدنيا.'] };
      }
    },
    t2l2: {
      kind: 'html',
      file: 'index.html',
      task: 'حط صورة بـ<b>&lt;img&gt;</b> ومعاها <b>alt</b>، وحط لينك بـ<b>&lt;a&gt;</b> يودّي على أي موقع (يبدأ بـhttps://).',
      starter: '<h1>صور ولينكات</h1>\n<img src="https://picsum.photos/300/180" alt="">\n<a href="">اكتب اسم اللينك</a>\n',
      check: function (r) {
        var d = r.doc, miss = [];
        var img = d.querySelector('img'), a = d.querySelector('a[href]');
        if (!img) miss.push('مفيش صورة (img).');
        else {
          if (!img.getAttribute('src')) miss.push('الصورة من غير src — مفيش رابط صورة.');
          if (!(img.getAttribute('alt') || '').trim()) miss.push('الـ alt فاضي — اكتب وصف الصورة.');
        }
        if (!a) miss.push('مفيش لينك (a) فيه href.');
        else if (!/^https?:\/\//.test(a.getAttribute('href') || '')) miss.push('اللينك لازم يبدأ بـ https://');
        if (miss.length) return { ok: false, msgs: miss };
        return { ok: true, msgs: ['تمام. الصورة واللينك شغالين — دوس على اللينك في المعاينة.'] };
      }
    },
    t2l3: {
      kind: 'html',
      file: 'index.html',
      task: 'خلي لون <b>h1</b> أحمر، وحجمه <b>40px</b>، باستخدام CSS جوه <b>&lt;style&gt;</b>.',
      starter: '<style>\n  h1 {\n\n  }\n</style>\n<h1>لوني هيتغير</h1>\n',
      check: function (r) {
        var h1 = r.doc.querySelector('h1');
        if (!h1) return { ok: false, msgs: ['مفيش h1 في الصفحة.'] };
        var cs = r.win.getComputedStyle(h1), miss = [];
        var m = (cs.color || '').match(/\d+/g) || [];
        var redish = m.length >= 3 && +m[0] > 140 && +m[1] < 90 && +m[2] < 90;
        if (!redish) miss.push('اللون لسه مش أحمر (اللي ظاهر: ' + cs.color + ').');
        if (Math.round(parseFloat(cs.fontSize)) !== 40) miss.push('الحجم لسه ' + Math.round(parseFloat(cs.fontSize)) + 'px — المطلوب 40px.');
        if (miss.length) return { ok: false, msgs: miss };
        return { ok: true, msgs: ['اللون والحجم اتغيروا. CSS دي هي اللي بتفرّق بين صفحة عادية وصفحة شكلها حلو.'] };
      }
    },
    t2l4: {
      kind: 'html',
      file: 'index.html',
      task: 'بطاقتك: عنوان فيه اسمك، صورة، سطر عنك، وإطار حوالين البطاقة (<b>border</b>) مع <b>padding</b>.',
      starter: '<style>\n  .card {\n    border: 2px solid #e2231a;\n    padding: 16px;\n    max-width: 320px;\n  }\n</style>\n<div class="card">\n  <h1></h1>\n  <img src="https://picsum.photos/300/180" alt="">\n  <p></p>\n</div>\n',
      check: function (r) {
        var d = r.doc, miss = [];
        var h1 = d.querySelector('h1'), img = d.querySelector('img'), p = d.querySelector('p');
        if (!h1 || !h1.textContent.trim()) miss.push('العنوان (h1) فاضي — حط اسمك.');
        if (!img || !img.getAttribute('src')) miss.push('مفيش صورة.');
        if (!p || !p.textContent.trim()) miss.push('الفقرة (p) فاضية — اكتب سطر عنك.');
        var box = null;
        Array.prototype.forEach.call(d.querySelectorAll('*'), function (el) {
          var cs = r.win.getComputedStyle(el);
          if (parseFloat(cs.borderTopWidth) > 0 && parseFloat(cs.paddingTop) > 0) box = el;
        });
        if (!box) miss.push('مفيش إطار حوالين البطاقة — محتاج border و padding.');
        if (miss.length) return { ok: false, msgs: miss };
        return { ok: true, msgs: ['دي صفحة ويب كاملة بإيدك. غيّر الألوان والكلام براحتك — ده مشروعك.'] };
      }
    }
  };

  /* ---------- الاختبارات ---------- */
  var QUIZ = {
    q1: {
      title: 'اختبار سريع — أساسيات الكود',
      qs: [
        { q: 'إيه الفرق بين = و ===؟', opts: ['مفيش فرق، الاتنين بيعملوا نفس الحاجة', '= بتحطّ قيمة، و === بتقارن', '=== أسرع في التنفيذ', '= للمتغيرات و === للدوال'], a: 1,
          why: '= تحطّ قيمة في المتغير، === تسأل «يساوي؟» وترجّع آه أو لأ.' },
        { q: 'عايز تكرر سطر ١٠ مرات — تستخدم إيه؟', opts: ['if', 'for', 'console.log', 'return'], a: 1,
          why: 'for هو اللوب: بيعدّ ويكرر الشغل بدالك.' },
        { q: 'دالة من غير return بتعمل إيه؟', opts: ['بترجّع صفر', 'بتشتغل وترمي النتيجة من غير ما ترجّعها', 'بتطبع النتيجة لوحدها', 'بتوقف الصفحة'], a: 1,
          why: 'من غير return مفيش نتيجة راجعة — الشغل بيحصل ويضيع.' }
      ]
    },
    q2: {
      title: 'اختبار سريع — HTML و CSS',
      qs: [
        { q: 'أنهي وسم بيعمل عنوان كبير؟', opts: ['&lt;p&gt;', '&lt;h1&gt;', '&lt;img&gt;', '&lt;a&gt;'], a: 1,
          why: 'h1 هو العنوان الأكبر في الصفحة، وp فقرة عادية.' },
        { q: 'الصورة بتتكتب إزاي؟', opts: ['&lt;img&gt;نص&lt;/img&gt;', '&lt;image src="..."&gt;', '&lt;img src="..." alt="..."&gt;', '&lt;pic&gt;'], a: 2,
          why: 'img مش بتتقفل، وبتاخد رابط الصورة في src والوصف في alt.' },
        { q: 'CSS بتحدد إيه؟', opts: ['محتوى الصفحة', 'شكل الصفحة', 'سرعة النت', 'اسم الموقع في جوجل'], a: 1,
          why: 'HTML للمحتوى، CSS للشكل: ألوان، خطوط، مسافات.' }
      ]
    }
  };

  /* ---------- تشغيل كود جافاسكريبت ---------- */
  function translateErr(msg) {
    var m = String(msg || '');
    if (/is not defined/.test(m)) return 'في اسم مستخدم في الكود ومش معرّف. عرّفه الأول بـ let.';
    if (/is not a function/.test(m)) return 'اللي بتحاول تستخدمه ده مش دالة. راجع اسمه.';
    if (/Unexpected|Invalid or unexpected|missing \)|missing \}/.test(m)) return 'في غلطة كتابة في الكود. راجع الأقواس والفواصل والعلامات.';
    if (/Maximum call stack/.test(m)) return 'الكود بيكرر نفسه بلا توقف. راجع شرط اللوب.';
    return m;
  }

  function runJS(code, cb) {
    var syntaxErr = null;
    try { new Function(String(code)); } catch (e) { syntaxErr = e; }
    if (syntaxErr) {
      cb({ code: code, out: [], errs: [translateErr(syntaxErr.message)] });
      return;
    }
    var frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
    var out = [], errs = [], ended = false, token = 't' + Math.random().toString(36).slice(2);

    function finish() {
      if (ended) return;
      ended = true;
      window.removeEventListener('message', onMsg);
      if (frame.parentNode) frame.parentNode.removeChild(frame);
      cb({ code: code, out: out, errs: errs });
    }
    function onMsg(ev) {
      if (ev.source !== frame.contentWindow) return;
      var d = ev.data || {};
      if (d.t !== token) return;
      if (d.k === 'log') out.push(String(d.v));
      else if (d.k === 'err') errs.push(translateErr(d.v));
      else if (d.k === 'end') finish();
    }
    window.addEventListener('message', onMsg);

    var safe = String(code).replace(/<\/script/gi, '<\\/script');
    frame.srcdoc = '<!doctype html><meta charset="utf-8"><script>' +
      'var T=' + JSON.stringify(token) + ';' +
      'var ol=console.log;console.log=function(){var a=[].slice.call(arguments).map(function(x){' +
      'try{return (x&&typeof x==="object")?JSON.stringify(x):String(x)}catch(e){return String(x)}});' +
      'parent.postMessage({t:T,k:"log",v:a.join(" ")},"*");ol.apply(console,arguments)};' +
      'window.onerror=function(m){parent.postMessage({t:T,k:"err",v:String(m)},"*")};' +
      'try{' + safe + '}catch(e){parent.postMessage({t:T,k:"err",v:String((e&&e.message)||e)},"*")}' +
      'parent.postMessage({t:T,k:"end"},"*");' +
      '<\/script>';
    document.body.appendChild(frame);
    setTimeout(finish, 2000);
  }

  /* ---------- معاينة HTML ---------- */
  var PRE_STYLE = 'html,body{margin:0}body{padding:12px;font-family:system-ui,"Segoe UI",Tahoma,sans-serif;font-size:15px;line-height:1.7;color:#111}' +
    'h1{font-size:28px;margin:0 0 10px}p{margin:0 0 10px}img{max-width:100%;height:auto}a{color:#c2185b}';

  function renderHTML(frame, code) {
    frame.srcdoc = '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>' +
      PRE_STYLE + '</style></head><body>' + code + '</body></html>';
  }

  /* ---------- بناء التمرين ---------- */
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function showRes(box, res) {
    box.className = 'res on ' + (res.ok ? 'ok' : 'no');
    box.innerHTML = (res.ok ? '<b>صح ✓</b> ' : '<b>لسه:</b> ') +
      (res.msgs.length > 1 ? '<ul>' + res.msgs.map(function (m) { return '<li>' + m + '</li>'; }).join('') + '</ul>'
        : (res.msgs[0] || ''));
  }

  function buildLab(host) {
    var id = host.getAttribute('data-lab');
    var L = LABS[id];
    if (!L) return;
    state.codes = state.codes || {};
    var code = state.codes[id] != null ? state.codes[id] : L.starter;

    host.innerHTML = '';
    host.appendChild(el('div', 'lbar', '<i class="d"></i><i class="d"></i><i class="d"></i><span class="t">' + L.file + '</span>'));
    host.appendChild(el('div', 'task', '<b>التمرين:</b> ' + L.task));

    var ta = el('textarea');
    ta.value = code;
    ta.spellcheck = false;
    ta.setAttribute('dir', 'ltr');
    ta.setAttribute('aria-label', 'مربع الكود');
    host.appendChild(ta);

    var out = null, frame = null, pending = null;
    if (L.kind === 'js') {
      out = el('div', 'out');
      host.appendChild(out);
    } else {
      var prev = el('div', 'prev');
      frame = el('iframe');
      frame.setAttribute('sandbox', 'allow-same-origin');
      frame.setAttribute('title', 'معاينة الصفحة');
      prev.appendChild(frame);
      host.appendChild(prev);
      frame.addEventListener('load', function () {
        try {
          var doc = frame.contentDocument;
          var h = doc && doc.documentElement ? doc.documentElement.scrollHeight : 0;
          frame.style.height = Math.max(120, Math.min(420, (h || 0) + 6)) + 'px';
        } catch (e) {}
        if (pending) { var p = pending; pending = null; p(); }
      });
    }

    var acts = el('div', 'acts');
    var runB = el('button', 'p', 'شغّل');
    var chkB = el('button', null, 'اتأكد من الحل');
    var rstB = el('button', null, 'ابدأ من الأول');
    acts.appendChild(runB); acts.appendChild(chkB); acts.appendChild(rstB);
    host.appendChild(acts);
    var resBox = el('div', 'res');
    host.appendChild(resBox);

    function store() {
      state.codes[id] = ta.value;
      save();
    }

    function paintOut(lines, errs) {
      if (!out) return;
      out.className = 'out on';
      var html = '';
      (lines || []).forEach(function (l) { html += '<div class="ln">' + esc(l) + '</div>'; });
      (errs || []).forEach(function (l) { html += '<div class="er">خطأ: ' + esc(l) + '</div>'; });
      if (!html) html = '<div class="em">مفيش حاجة طلعت. استخدم console.log عشان تشوف النتيجة.</div>';
      out.innerHTML = html;
    }

    function preview() {
      if (frame) renderHTML(frame, ta.value);
    }

    function run() {
      store();
      if (L.kind === 'js') {
        runJS(ta.value, function (r) { paintOut(r.out, r.errs); });
      } else {
        preview();
      }
    }

    function check() {
      store();
      if (L.kind === 'js') {
        runJS(ta.value, function (r) {
          paintOut(r.out, r.errs);
          var res = L.check(r);
          showRes(resBox, res);
          if (res.ok) markDone(id);
        });
      } else {
        pending = function () {
          var res = L.check({ doc: frame.contentDocument, win: frame.contentWindow, code: ta.value });
          showRes(resBox, res);
          if (res.ok) markDone(id);
        };
        renderHTML(frame, ta.value);
      }
    }

    runB.addEventListener('click', run);
    chkB.addEventListener('click', check);
    rstB.addEventListener('click', function () {
      ta.value = L.starter;
      store();
      resBox.className = 'res';
      if (out) { out.className = 'out'; out.innerHTML = ''; }
      if (frame) renderHTML(frame, ta.value);
    });

    var timer = null;
    ta.addEventListener('input', function () {
      store();
      if (frame) { clearTimeout(timer); timer = setTimeout(preview, 500); }
    });

    if (frame) renderHTML(frame, ta.value);
    if (state.done && state.done[id]) {
      var prev2 = lessonOf(id);
      if (prev2) prev2.classList.add('done');
    }
  }

  function lessonOf(id) {
    return document.querySelector('[data-lesson="' + id + '"]');
  }

  function anchorLessons() {
    document.querySelectorAll('[data-lesson]').forEach(function (n) {
      n.id = 'lesson-' + n.getAttribute('data-lesson');
    });
  }

  function markDone(id) {
    state.done = state.done || {};
    state.done[id] = 1;
    save();
    var card = lessonOf(id);
    if (card) {
      card.classList.add('done');
      var st = card.querySelector('[data-state]');
      if (st) st.textContent = 'خلصت ✓';
    }
    refreshProgress();
  }

  /* ---------- الاختبار ---------- */
  function buildQuiz(host) {
    var id = host.getAttribute('data-quiz');
    var Q = QUIZ[id];
    if (!Q) return;
    host.id = 'quiz-' + id;
    host.innerHTML = '<div class="qh"><span class="b">QUIZ</span><h3>' + Q.title + '</h3></div>';
    var keys = ['أ', 'ب', 'ج', 'د'];
    var correct = 0;

    Q.qs.forEach(function (item, qi) {
      var q = el('div', 'q');
      q.appendChild(el('p', null, (qi + 1) + '. ' + item.q));
      var opts = el('div', 'opts');
      var locked = false;
      var btns = item.opts.map(function (txt, oi) {
        var b = el('button', 'opt', '<span class="k">' + keys[oi] + '</span><span>' + txt + '</span>');
        b.type = 'button';
        b.addEventListener('click', function () {
          if (locked) return;
          if (oi === item.a) {
            locked = true;
            b.classList.add('ok');
            why.className = 'why on';
            correct++;
            if (correct === Q.qs.length) {
              markDone(id);
              host.appendChild(el('div', 'res on ok', '<b>خلصت الاختبار ✓</b> كله صح.'));
            }
          } else {
            b.classList.add('no');
            setTimeout(function () { b.classList.remove('no'); }, 1100);
          }
        });
        opts.appendChild(b);
        return b;
      });
      var why = el('div', 'why', item.why);
      q.appendChild(opts);
      q.appendChild(why);
      host.appendChild(q);
    });
  }

  /* ---------- التقدم ---------- */
  var TOTAL = 8 + 2;

  function refreshProgress() {
    var n = 0;
    for (var k in (state.done || {})) { if (state.done[k]) n++; }
    var num = document.querySelector('[data-prog-num]');
    var bar = document.querySelector('[data-prog-bar]');
    var note = document.querySelector('[data-prog-note]');
    var link = document.querySelector('[data-prog-link]');
    var stamp = document.querySelector('[data-stamp]');
    var fnote = document.querySelector('[data-finish-note]');
    if (num) num.textContent = n + ' من ' + TOTAL;
    if (bar) bar.style.width = Math.round((n / TOTAL) * 100) + '%';
    if (note) {
      note.textContent = n === 0 ? 'لسه ما بدأتش'
        : (n >= TOTAL ? 'خلصت المسارين كاملين' : 'كمّلت ' + n + ' من ' + TOTAL + ' خطوات');
    }
    if (stamp) stamp.classList.toggle('on', n >= TOTAL);
    if (fnote) {
      fnote.textContent = n >= TOTAL
        ? 'خدت أول خطوة حقيقية: بتقرا كود، بتكتب كود، وبتفهمه. المسار اللي بعده هو اللي بيحوّل ده لموقع كامل على النت.'
        : 'التمارين اللي خلصتها محفوظة على جهازك، فتقدر تقفل الصفحة وترجع تكمل من نفس المكان.';
    }
    if (link) {
      var order = ['t1l1', 't1l2', 't1l3', 't1l4', 'q1', 't2l1', 't2l2', 't2l3', 't2l4', 'q2'];
      var nextId = null;
      for (var i = 0; i < order.length; i++) {
        if (!(state.done && state.done[order[i]])) { nextId = order[i]; break; }
      }
      if (nextId) {
        link.textContent = n === 0 ? 'ابدأ من هنا' : 'كمّل من هنا';
        link.setAttribute('href', nextId.charAt(0) === 'q' ? '#quiz-' + nextId : '#lesson-' + nextId);
      } else {
        link.textContent = 'خلصت المسارين';
        link.setAttribute('href', '#start');
      }
    }
  }

  /* ---------- تشغيل ---------- */
  document.querySelectorAll('[data-lab]').forEach(function (h) {
    if (!h.getAttribute('data-lab') || !LABS[h.getAttribute('data-lab')]) return;
    buildLab(h);
    var id = h.getAttribute('data-lab');
    var card = lessonOf(id);
    if (card && state.done && state.done[id]) {
      card.classList.add('done');
      var st = card.querySelector('[data-state]');
      if (st) st.textContent = 'خلصت ✓';
    }
  });

  anchorLessons();
  document.querySelectorAll('[data-quiz]').forEach(buildQuiz);
  refreshProgress();
})();
