/* ============ عشري — site runtime ============ */
(function () {
  'use strict';

  var CFG = {
    // رابط تطبيق الويب (Google Apps Script) اللي بيرد على أسئلة الزوار. بدون / في الآخر.
    assistant: 'https://script.google.com/macros/s/AKfycbzZShvZ-lxNRuFYzbDNaKq6NW4qoypju7amoPti24YRaxE2HdLIaV0xztxqPiV_wqKv/exec',
    worker: '',
    channelId: 'UCV10hXUxH96Uv7Zb8Mmp2MA',
    handle: '@MO_ASHRE'
  };

  var CONTACT = {
    telegram: 'https://t.me/MO_ASHRE',
    telegram2: 'https://t.me/MO_ASHRE2',
    whatsapp: 'https://wa.me/201122161407',
    whatsappText: '+201122161407',
    youtube: 'https://www.youtube.com/@MO_ASHRE'
  };

  var D = window.ASHRE_DATA || { channel: { subs: 909, videos: 33, shorts: [], long: [] } };
  var state = { shorts: [], long: [], subs: 0, live: false };

  /* ---------- helpers ---------- */
  function ar(n) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    return new Intl.NumberFormat('ar-EG').format(n);
  }
  function viewsLabel(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace('.0', '') + ' مليون مشاهدة';
    if (n >= 1000) return (n / 1000).toFixed(1).replace('.0', '') + ' ألف مشاهدة';
    if (n === 1) return 'مشاهدة واحدة';
    if (n === 2) return 'مشاهدتان';
    if (n >= 3 && n <= 10) return ar(n) + ' مشاهدات';
    if (n === 0) return 'لسه جديد';
    return ar(n) + ' مشاهدة';
  }
  function thumb(id, kind) {
    return 'https://i.ytimg.com/vi/' + id + (kind === 'short' ? '/oar2.jpg' : '/hqdefault.jpg');
  }
  function el(html) {
    var t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }
  function md(html) {
    return String(html)
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
      .replace(/(^|\n)#{1,6}\s*/g, '$1')
      .replace(/(^|\n)[*\u2022-]\s+/g, '$1• ');
  }

  function ltrNums(html) {
    return String(html).replace(/(\+?[0-9]{7,15})/g, function (m) { return '<span class="ltrnum">' + m + '</span>'; });
  }

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- data ---------- */
  function setData(ch) {
    state.shorts = (ch.shorts || []).slice();
    state.long = (ch.long || []).slice();
    state.subs = ch.subs || 0;
  }
  function boot() {
    setData(D.channel);
    renderAll();
    if (CFG.worker) {
      fetch(CFG.worker.replace(/\/$/, '') + '/yt', { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
        .then(function (j) {
          if (j && j.channel) {
            state.live = true;
            setData(j.channel);
            renderAll();
          }
        })
        .catch(function () { /* fallback: النسخة المحفوظة */ });
    }
  }

  function renderAll() {
    renderStats();
    renderShorts();
    renderVideos();
    renderHall();
  }

  function renderStats() {
    var subsEl = document.querySelector('[data-subs]');
    if (subsEl) subsEl.textContent = ar(state.subs);
    var vEl = document.querySelector('[data-videos]');
    if (vEl) vEl.textContent = ar(state.long.length + state.shorts.length);
    var sEl = document.querySelector('[data-shorts]');
    if (sEl) sEl.textContent = ar(state.shorts.length);
    var top = state.long.concat(state.shorts).sort(function (a, b) { return (b.views || 0) - (a.views || 0); })[0];
    var tEl = document.querySelector('[data-top]');
    if (tEl && top) tEl.textContent = viewsLabel(top.views || 0).replace(' مشاهدة', '').replace(' مشاهدات', '');
    var badge = document.querySelector('[data-live]');
    if (badge) badge.textContent = state.live ? 'بيانات حيّة من يوتيوب' : 'آخر تحديث محفوظ';
    document.querySelectorAll('[data-live-dot]').forEach(function (d) {
      d.style.background = state.live ? '#7ddc8a' : 'var(--dim)';
    });
  }

  function renderShorts() {
    var host = document.querySelector('[data-shorts-grid]');
    if (!host) return;
    host.innerHTML = '';
    state.shorts.slice(0, 12).forEach(function (v) {
      var card = el(
        '<a class="rcard" href="#" data-id="' + v.id + '" data-kind="short">' +
          '<div class="rt"><img src="' + thumb(v.id, 'short') + '" alt="' + esc(v.title) + '" loading="lazy" onerror="this.style.opacity=.12">' +
          '<span class="rk">SHORT</span><span class="rn">▶</span></div>' +
          '<h3>' + esc(v.title) + '</h3><p>' + viewsLabel(v.views || 0) + '</p></a>'
      );
      host.appendChild(card);
    });
  }

  function renderVideos() {
    var host = document.querySelector('[data-videos-grid]');
    if (!host) return;
    host.innerHTML = '';
    state.long.slice(0, 9).forEach(function (v) {
      var card = el(
        '<a class="vcard" href="#" data-id="' + v.id + '" data-kind="long">' +
          '<div class="vt"><img src="' + thumb(v.id, 'long') + '" alt="' + esc(v.title) + '" loading="lazy" onerror="this.style.opacity=.12">' +
          '<span class="play">▶</span><span class="dur">' + esc(v.dur || '') + '</span></div>' +
          '<h3>' + esc(v.title) + '</h3><p>' + viewsLabel(v.views || 0) + '</p></a>'
      );
      host.appendChild(card);
    });
  }

  function renderHall() {
    var host = document.querySelector('[data-hall]');
    if (!host) return;
    var all = state.long.concat(state.shorts).filter(function (v) { return (v.views || 0) > 0; })
      .sort(function (a, b) { return (b.views || 0) - (a.views || 0); }).slice(0, 10);
    host.innerHTML = '';
    all.forEach(function (v, i) {
      var isShort = state.shorts.indexOf(v) >= 0;
      var row = el(
        '<a class="hitem" href="#" data-id="' + v.id + '" data-kind="' + (isShort ? 'short' : 'long') + '">' +
          '<div class="n">' + ar(i + 1) + '</div>' +
          '<div><div class="th"><img src="' + thumb(v.id, isShort ? 'short' : 'long') + '" alt="" loading="lazy"></div>' +
          '<h3>' + esc(v.title) + '</h3><p>' + viewsLabel(v.views || 0) + (v.dur ? ' · ' + esc(v.dur) : '') + '</p></div></a>'
      );
      host.appendChild(row);
    });
  }

  /* ---------- player ---------- */
  var player, playerFrame, playerTitle, playerMeta, playerYt, currentVid;

  function ensurePlayer() {
    if (player) return;
    player = el(
      '<div id="player" role="dialog" aria-modal="true">' +
        '<div class="box">' +
          '<div class="bar"><b>ASHRE / PLAYER</b><button class="x" aria-label="إغلاق">✕</button></div>' +
          '<div class="frame"></div>' +
          '<h3></h3><div class="meta"></div>' +
          '<div class="acts">' +
            '<a class="yt" target="_blank" rel="noopener">شاهد على يوتيوب ↗</a>' +
            '<button class="sharebtn">اعمل كارت مشاركة</button>' +
          '</div>' +
        '</div></div>'
    );
    document.body.appendChild(player);
    playerFrame = player.querySelector('.frame');
    playerTitle = player.querySelector('h3');
    playerMeta = player.querySelector('.meta');
    playerYt = player.querySelector('.yt');
    player.querySelector('.x').addEventListener('click', closePlayer);
    player.addEventListener('click', function (e) { if (e.target === player) closePlayer(); });
    player.querySelector('.sharebtn').addEventListener('click', function () {
      var v = findVideo(currentVid);
      if (v) openShare(v);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closePlayer(); closeShare(); }
    });
  }

  function findVideo(id) {
    var all = state.long.concat(state.shorts);
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  function openPlayer(id, kind) {
    ensurePlayer();
    var v = findVideo(id);
    currentVid = id;
    player.classList.toggle('short', kind === 'short');
    playerFrame.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id +
      '?autoplay=1&rel=0&modestbranding=1&playsinline=1" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture" allowfullscreen title="' + esc(v ? v.title : id) + '"></iframe>';
    playerTitle.textContent = v ? v.title : '';
    playerMeta.textContent = v ? (viewsLabel(v.views || 0) + (v.dur ? ' · ' + v.dur : '')) : '';
    playerYt.href = (kind === 'short' ? 'https://www.youtube.com/shorts/' : 'https://www.youtube.com/watch?v=') + id;
    player.classList.add('on');
    document.body.style.overflow = 'hidden';
    if (history.replaceState) history.replaceState(null, '', '#' + id);
  }

  function closePlayer() {
    if (!player) return;
    player.classList.remove('on');
    playerFrame.innerHTML = '';
    document.body.style.overflow = '';
    if (history.replaceState && location.hash) history.replaceState(null, '', location.pathname);
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-id]');
    if (a && a.dataset.id) {
      e.preventDefault();
      openPlayer(a.dataset.id, a.dataset.kind || 'long');
    }
  });

  /* ---------- share card ---------- */
  var shareEl;
  function ensureShare() {
    if (shareEl) return;
    shareEl = el('<div id="share"><div class="box"><canvas width="1200" height="630"></canvas>' +
      '<div class="acts"><a class="p dl" download>تنزيل الصورة</a><button class="cp">انسخ رابط الفيديو</button></div></div></div>');
    document.body.appendChild(shareEl);
    shareEl.addEventListener('click', function (e) { if (e.target === shareEl) closeShare(); });
    shareEl.querySelector('.cp').addEventListener('click', function () {
      var url = shareEl.dataset.url || '';
      if (navigator.clipboard) navigator.clipboard.writeText(url);
      this.textContent = 'اتنسخ ✓';
    });
  }
  function closeShare() { if (shareEl) shareEl.classList.remove('on'); }

  function openShare(v) {
    ensureShare();
    var isShort = state.shorts.indexOf(v) >= 0;
    var url = (isShort ? 'https://www.youtube.com/shorts/' : 'https://www.youtube.com/watch?v=') + v.id;
    shareEl.dataset.url = url;
    var dl = shareEl.querySelector('.dl');
    dl.href = url;
    var cv = shareEl.querySelector('canvas'), ctx = cv.getContext('2d');
    drawCard(ctx, v, isShort);
    var img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function () { drawCard(ctx, v, isShort, img); };
    img.src = thumb(v.id, isShort ? 'short' : 'long');
    shareEl.classList.add('on');
  }

  function drawCard(ctx, v, isShort, img) {
    var W = 1200, H = 630;
    ctx.fillStyle = '#0a0a0b'; ctx.fillRect(0, 0, W, H);
    // halftone
    ctx.fillStyle = 'rgba(242,239,230,.10)';
    for (var y = 0; y < H; y += 9) for (var x = 0; x < W; x += 9) ctx.fillRect(x, y, 1.4, 1.4);
    if (img) {
      var iw = isShort ? 300 : 520, ih = isShort ? 420 : 293;
      var ix = W - iw - 70, iy = (H - ih) / 2;
      ctx.save(); ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.clip();
      ctx.drawImage(img, ix, iy, iw, ih);
      ctx.restore();
      ctx.strokeStyle = '#f2efe6'; ctx.lineWidth = 6; ctx.strokeRect(ix, iy, iw, ih);
    }
    ctx.fillStyle = '#e2231a'; ctx.fillRect(70, 96, 96, 8);
    ctx.fillStyle = '#9a968c'; ctx.font = '500 26px "IBM Plex Sans Arabic", sans-serif';
    ctx.direction = 'rtl'; ctx.textAlign = 'right';
    ctx.fillText('قناة عشري · برمجة وأمن سيبراني', W - 70, 96);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f2efe6'; ctx.font = '700 54px "Reem Kufi", sans-serif';
    wrap(ctx, v.title, 70, 200, isShort ? 700 : 560, 68);
    ctx.fillStyle = '#e2231a'; ctx.font = '700 30px "JetBrains Mono", monospace';
    ctx.fillText(viewsLabel(v.views || 0), 70, H - 118);
    ctx.fillStyle = '#9a968c'; ctx.font = '500 26px "JetBrains Mono", monospace';
    ctx.fillText('@MO_ASHRE  ·  youtube.com/@MO_ASHRE', 70, H - 66);
  }
  function wrap(ctx, text, x, y, maxW, lh) {
    var words = String(text).split(' '), line = '', lines = [];
    for (var i = 0; i < words.length; i++) {
      var t = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = words[i]; }
      else line = t;
    }
    if (line) lines.push(line);
    lines.slice(0, 4).forEach(function (l, i) { ctx.fillText(l, x, y + i * lh); });
  }

  /* ---------- terminal ---------- */
  function initTerm() {
    var term = document.querySelector('.term');
    if (!term) return;
    var out = term.querySelector('.out'), input = term.querySelector('input');
    function line(html, cls) {
      var d = document.createElement('div');
      if (cls) d.className = cls;
      d.innerHTML = html;
      out.appendChild(d);
      out.scrollTop = out.scrollHeight;
    }
    function prompt() {
      line('<span class="u">guest@ashre</span><span class="r">:</span><span class="hl">~</span><span class="r">$</span> ' + esc(input.value), 'u');
    }
    var cmds = {
      help: function () {
        line('الأوامر المتاحة:', 'ok');
        line('  whoami      مين عشري<br>  about       عن القناة<br>  videos      آخر الفيديوهات الطويلة<br>  shorts      الشورتس المنشورة<br>  stats       أرقام القناة<br>  top         أكتر فيديو اتشاف<br>  contact     طرق التواصل<br>  theme       تبديل الثيم: theme terminal / theme manga<br>  clear       تنضيف الشاشة', 'r');
      },
      whoami: function () {
        line('عَشري (ASHRE) — يوتيوبر مصري. برمجة وأمن سيبراني بالعربي المصري. القناة بدأت فبراير ٢٠٢٣.', 'ok');
      },
      about: function () {
        line('قناة "ممكن تساعدك": شورتس قصيرة عن الثغرات وإزاي تتقفل، وفيديوهات طويلة بتفكّك الفكرة من أولها لآخرها.', 'ok');
      },
      stats: function () {
        line('المشتركين: ' + ar(state.subs) + ' | فيديوهات: ' + ar(state.long.length + state.shorts.length) +
          ' (شورتس ' + ar(state.shorts.length) + ' + طويل ' + ar(state.long.length) + ')', 'ok');
      },
      videos: function () {
        if (!state.long.length) return line('مفيش بيانات.', 'er');
        state.long.slice(0, 6).forEach(function (v) { line('• ' + esc(v.title) + '  <span class="r">[' + esc(v.dur || '') + ']</span>', 'r'); });
        line('للتشغيل: دوس على الكارت في الصفحة.', 'r');
      },
      shorts: function () {
        if (!state.shorts.length) return line('مفيش بيانات.', 'er');
        state.shorts.slice(0, 6).forEach(function (v) { line('• ' + esc(v.title), 'r'); });
      },
      top: function () {
        var t = state.long.concat(state.shorts).sort(function (a, b) { return (b.views || 0) - (a.views || 0); })[0];
        if (!t) return line('مفيش بيانات.', 'er');
        line(esc(t.title) + ' — ' + viewsLabel(t.views || 0), 'ok');
      },
      contact: function () {
        line('تليجرام: ' + CONTACT.telegram + '<br>قناة الأرقام: ' + CONTACT.telegram2 + '<br>واتساب: ' + CONTACT.whatsappText, 'ok');
      },
      theme: function (arg) {
        setMode(arg === 'terminal' ? 'terminal' : 'manga');
        line('الثيم: ' + (arg === 'terminal' ? 'terminal' : 'manga'), 'ok');
      },
      sudo: function () { line('nice try 😄', 'er'); },
      ls: function () { line('videos  shorts  about  contact  hall  reviews  advertise', 'r'); },
      clear: function () { out.innerHTML = ''; }
    };
    input.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var raw = input.value.trim();
      if (!raw) return;
      prompt();
      var parts = raw.split(/\s+/), c = parts[0].toLowerCase(), arg = (parts[1] || '').toLowerCase();
      input.value = '';
      if (cmds[c]) { try { cmds[c](arg); } catch (err) { line('حصل خطأ في تنفيذ الأمر.', 'er'); } }
      else line('command not found: ' + esc(c) + ' — اكتب help', 'er');
    });
    term.querySelectorAll('.hints button').forEach(function (b) {
      b.addEventListener('click', function () { input.value = b.dataset.cmd; input.focus(); });
    });
    line('<span class="ok">ASHRE shell v1.0</span> — اكتب <span class="hl">help</span> للأوامر.', 'r');
  }

  /* ---------- mode ---------- */
  function setMode(m) {
    document.body.classList.toggle('mode-terminal', m === 'terminal');
    try { localStorage.setItem('ashre-mode', m); } catch (e) {}
    document.querySelectorAll('[data-mode-label]').forEach(function (e) {
      e.textContent = m === 'terminal' ? 'MANGA' : 'TERMINAL';
    });
  }
  function initMode() {
    var saved = 'manga';
    try { saved = localStorage.getItem('ashre-mode') || 'manga'; } catch (e) {}
    setMode(saved);
    document.querySelectorAll('[data-mode-toggle]').forEach(function (b) {
      b.addEventListener('click', function () {
        setMode(document.body.classList.contains('mode-terminal') ? 'manga' : 'terminal');
      });
    });
  }

  /* ---------- intro ---------- */
  function initIntro() {
    var intro = document.getElementById('intro');
    if (!intro) return;
    var seen = false;
    try { seen = sessionStorage.getItem('ashre-intro') === '1'; } catch (e) {}
    if (seen) { intro.classList.add('gone'); return; }
    var done = false;
    function finish() {
      if (done) return; done = true;
      intro.classList.add('gone');
      try { sessionStorage.setItem('ashre-intro', '1'); } catch (e) {}
    }
    setTimeout(finish, 1750);
    intro.addEventListener('click', finish);
  }

  /* ---------- assistant ---------- */
  function ask(q) {
    var base = CFG.assistant.replace(/\/$/, '');
    return fetch(base + '?q=' + encodeURIComponent(q), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j && j.ok && j.answer) return j.answer;
        throw new Error((j && j.error) || 'no_answer');
      })
      .catch(function () { return askJsonp(q); });
  }

  function askJsonp(q) {
    return new Promise(function (resolve, reject) {
      var url = CFG.assistant.replace(/\/$/, '');
      var cb = 'ashre_cb_' + Math.random().toString(36).slice(2);
      var s = document.createElement('script'), done = false;
      var timer = setTimeout(function () { finish(new Error('timeout')); }, 45000);
      function finish(err, val) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        window[cb] = function () {};
        if (s.parentNode) s.parentNode.removeChild(s);
        if (err) reject(err); else resolve(val);
      }
      window[cb] = function (d) {
        if (d && d.ok && d.answer) finish(null, d.answer);
        else finish(new Error((d && d.error) || 'no_answer'));
      };
      s.onerror = function () { finish(new Error('neterr')); };
      s.src = url + (url.indexOf('?') < 0 ? '?' : '&') + 'q=' + encodeURIComponent(q) + '&cb=' + cb;
      document.head.appendChild(s);
    });
  }

  function initChat() {
    var fab = document.querySelector('.fab'), chat = document.getElementById('chat');
    if (!fab || !chat) return;
    var body = chat.querySelector('.body'), form = chat.querySelector('form'), input = chat.querySelector('input');
    var greeted = false;
    fab.addEventListener('click', function () { chat.classList.toggle('on'); if (chat.classList.contains('on')) { fab.classList.remove('has-new'); input.focus(); } });
    chat.querySelector('.close').addEventListener('click', function () { chat.classList.remove('on'); });
    function add(text, who) {
      var d = document.createElement('div');
      d.className = 'msg ' + who;
      d.innerHTML = text;
      body.appendChild(d);
      body.scrollTop = body.scrollHeight;
      if (who === 'bot' && greeted && !chat.classList.contains('on')) fab.classList.add('has-new');
    }
    add('أهلًا 👋 أنا مساعد الموقع. اسألني عن القناة أو أي فيديو، ولو محتاج حاجة مش لاقيها هديك وسيلة تواصل مع عشري مباشرة.', 'bot');
    greeted = true;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = input.value.trim();
      if (!q) return;
      add(esc(q), 'me');
      input.value = '';
      var fallbackHtml = 'مش قادر أرد دلوقتي. تواصل مع عشري مباشرة: ' +
        '<a href="' + CONTACT.whatsapp + '" target="_blank" rel="noopener">واتساب ' + CONTACT.whatsappText + '</a> أو ' +
        '<a href="' + CONTACT.telegram + '" target="_blank" rel="noopener">تليجرام</a>.';
      if (!CFG.assistant) {
        add(fallbackHtml, 'bot');
        return;
      }
      add('<span class="typing"><i></i><i></i><i></i></span>', 'bot');
      var last = body.lastElementChild;
      ask(q).then(function (a) {
        last.innerHTML = a ? md(ltrNums(esc(a))).replace(/\n/g, '<br>') : fallbackHtml;
        body.scrollTop = body.scrollHeight;
      }).catch(function () {
        last.innerHTML = fallbackHtml;
        body.scrollTop = body.scrollHeight;
      });
    });
  }

  /* ---------- go ---------- */
  function init() {
    initIntro();
    initMode();
    initTerm();
    initChat();
    boot();
    var hash = location.hash.replace('#', '');
    if (hash && findVideo(hash)) openPlayer(hash, state.shorts.some(function (v) { return v.id === hash; }) ? 'short' : 'long');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
