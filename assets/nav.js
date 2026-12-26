/* ============ عشري — قايمة جانبية ============ */
(function () {
  'use strict';
  var PAGES = [
    { h: 'index.html', t: 'الرئيسية', i: '◈' },
    { h: 'hall.html', t: 'هول أوف فيم', i: '★' },
    { h: 'reviews.html', t: 'رأي الناس', i: '✎' },
    { h: 'advertise.html', t: 'إعلان معايا', i: '◉' },
    { h: 'programming.html', t: 'اتعلم برمجة', i: '⌘' }
  ];

  var here = (location.pathname.split('/').pop() || 'index.html');
  if (here === '') here = 'index.html';

  function build() {
    if (document.querySelector('.sidenav')) return;

    var aside = document.createElement('aside');
    aside.className = 'sidenav';
    aside.id = 'sidenav';
    aside.setAttribute('aria-label', 'صفحات الموقع');

    var head = document.createElement('div');
    head.className = 'snhead';
    head.innerHTML = '<a class="snbrand" href="index.html"><b>عشري</b><i>ASHRE</i></a>' +
      '<button class="snclose" type="button" aria-label="اقفل القائمة">✕</button>';
    aside.appendChild(head);

    var list = document.createElement('nav');
    list.className = 'snlist';
    PAGES.forEach(function (p) {
      var a = document.createElement('a');
      a.href = p.h;
      a.className = 'snlink' + (p.h === here ? ' is-here' : '');
      if (p.h === here) a.setAttribute('aria-current', 'page');
      a.innerHTML = '<i>' + p.i + '</i><span>' + p.t + '</span>';
      list.appendChild(a);
    });
    aside.appendChild(list);

    var foot = document.createElement('div');
    foot.className = 'snfoot';
    foot.innerHTML = '<a href="https://www.youtube.com/@MO_ASHRE?sub_confirmation=1" target="_blank" rel="noopener">اشترك في القناة</a>';
    aside.appendChild(foot);

    document.body.appendChild(aside);

    var scrim = document.createElement('div');
    scrim.className = 'navscrim';
    document.body.appendChild(scrim);

    var header = document.querySelector('header .row') || document.querySelector('header');
    if (header) {
      var btn = document.createElement('button');
      btn.className = 'navtoggle';
      btn.type = 'button';
      btn.setAttribute('aria-label', 'افتح القائمة');
      btn.setAttribute('aria-controls', 'sidenav');
      btn.innerHTML = '☰<span>القايمة</span>';
      header.insertBefore(btn, header.firstChild);
    }

    function close() { document.body.classList.remove('nav-open'); }
    function open() { document.body.classList.add('nav-open'); }

    scrim.addEventListener('click', close);
    aside.querySelector('.snclose').addEventListener('click', close);
    aside.querySelectorAll('.snlink').forEach(function (a) { a.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    var t = document.querySelector('.navtoggle');
    if (t) t.addEventListener('click', function () {
      if (document.body.classList.contains('nav-open')) close(); else open();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
