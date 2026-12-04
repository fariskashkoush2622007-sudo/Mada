/* مدى — موقع ثابت. المحتوى من site.json / catalog.json / ai-1.json (قابل للتعديل من Pages CMS) */
(function () {
  'use strict';

  var $app = document.getElementById('app');
  var $top = document.getElementById('topbar');
  var $foot = document.getElementById('foot');

  var S = { site: null, catalog: null, lib: null, landingLib: null, choice: null, progress: {}, counts: {} };
  var PALETTE = ['#b69a68', '#315d83', '#718b78', '#8a7f9c', '#a2765f', '#5c7f8c', '#9c8460'];
  var CODE = { 'Math 1': 'M1', 'Physics 1': 'P1', 'Mechanics': 'ME', 'Computer Systems': 'CS', 'Engineering Chemistry': 'CH', 'English': 'EN', 'Principles of Engineering Manufacturing': 'MF' };

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fetchJSON(p) { return fetch(p).then(function (r) { if (!r.ok) throw new Error(p + ': ' + r.status); return r.json(); }); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function codeOf(name, i) { return CODE[name] || ('0' + (i + 1)); }
  function colorOf(i) { return PALETTE[i % PALETTE.length]; }
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(window.__tt); window.__tt = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  function deptOf(id) { return (S.catalog.departments || []).filter(function (d) { return d.id === id; })[0] || null; }
  function levelName(n) { var l = (S.catalog.levels || []).filter(function (x) { return x.n === n; })[0]; return l ? l.name : ('المستوى ' + n); }
  function entryFor(level, dept) {
    if (!S.catalog) return null;
(function () {
  'use strict';

  var $app = document.getElementById('app');
  var $top = document.getElementById('topbar');
  var $foot = document.getElementById('foot');

  var S = { site: null, catalog: null, lib: null, landingLib: null, choice: null, progress: {}, counts: {} };
  var PALETTE = ['#b69a68', '#315d83', '#718b78', '#8a7f9c', '#a2765f', '#5c7f8c', '#9c8460'];
  var CODE = { 'Math 1': 'M1', 'Physics 1': 'P1', 'Mechanics': 'ME', 'Computer Systems': 'CS', 'Engineering Chemistry': 'CH', 'English': 'EN', 'Principles of Engineering Manufacturing': 'MF' };

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fetchJSON(p) { return fetch(p).then(function (r) { if (!r.ok) throw new Error(p + ': ' + r.status); return r.json(); }); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function codeOf(name, i) { return CODE[name] || ('0' + (i + 1)); }
  function colorOf(i) { return PALETTE[i % PALETTE.length]; }
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(window.__tt); window.__tt = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  function deptOf(id) { return (S.catalog.departments || []).filter(function (d) { return d.id === id; })[0] || null; }
  function levelName(n) { var l = (S.catalog.levels || []).filter(function (x) { return x.n === n; })[0]; return l ? l.name : ('المستوى ' + n); }
  function entryFor(level, dept) {
    if (!S.catalog) return null;
    for (var i = 0; i < S.catalog.entries.length; i++) {
      var e = S.catalog.entries[i];
      if (e.level === level && e.dept === dept && e.status === 'available') return e;
    }
    return null;
  }

  /* ---------- progress ---------- */
  function progKey() { return 'mada:prog:' + S.choice.dept + ':' + S.choice.level; }
  function loadProgress() { S.progress = lsGet(progKey(), {}); }
  function key(si, gi, ii) { return si + '|' + gi + '|' + ii; }
  function isDone(k) { return !!S.progress[k]; }
  function toggle(k) { if (S.progress[k]) delete S.progress[k]; else S.progress[k] = Date.now(); lsSet(progKey(), S.progress); }
  function subjProgress(si) {
    var s = S.lib.subjects[si], total = 0, done = 0;
    (s.groups || []).forEach(function (g, gi) { (g.items || []).forEach(function (it, ii) { total++; if (S.progress[key(si, gi, ii)]) done++; }); });
    return { total: total, done: done, pct: total ? Math.round(done / total * 100) : 0 };
  }
  function totals() {
    var t = { items: 0, groups: 0, pdfs: 0, done: 0, subjects: (S.lib.subjects || []).length };
    (S.lib.subjects || []).forEach(function (s, si) {
      t.groups += (s.groups || []).length;
      (s.groups || []).forEach(function (g, gi) {
        (g.items || []).forEach(function (it, ii) {
          t.items++; if (it.file) t.pdfs++;
          if (S.progress[key(si, gi, ii)]) t.done++;
        });
      });
    });
    t.pct = t.items ? Math.round(t.done / t.items * 100) : 0;
    return t;
  }
  function nextUp() {
    for (var si = 0; si < S.lib.subjects.length; si++) {
      var s = S.lib.subjects[si];
      for (var gi = 0; gi < (s.groups || []).length; gi++) {
        for (var ii = 0; ii < (s.groups[gi].items || []).length; ii++) {
          if (!isDone(key(si, gi, ii))) return { si: si, gi: gi, ii: ii, s: s, g: s.groups[gi], it: s.groups[gi].items[ii] };
        }
      }
    }
    return null;
  }
  function itemKind(it) {
    if (it.file) return ['PDF', 'ملف'];
    var u = it.url || '';
    if (/youtube|youtu\.be/.test(u)) return ['▶', 'فيديو'];
    if (/drive\.google/.test(u)) return ['DR', 'درايف'];
    return ['↗', 'رابط'];
  }
  function itemHref(it) { return it.file || it.url || '#'; }

  /* ---------- theme ---------- */
  var SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>';
  function themeBtn() {
    var light = document.documentElement.dataset.theme !== 'dark';
    return '<button class="icon-btn" id="modebtn" aria-label="تبديل الوضع" title="تبديل الوضع">' + (light ? MOON : SUN) + '</button>';
  }
  function bindTheme() {
    var b = document.getElementById('modebtn');
    if (!b) return;
    b.onclick = function () {
      var el = document.documentElement;
      el.dataset.theme = el.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('mada:theme', el.dataset.theme); } catch (e) {}
      b.innerHTML = el.dataset.theme === 'dark' ? SUN : MOON;
    };
  }

  /* ---------- chrome ---------- */
  function brandHtml() {
    return '<a class="brand" href="#/" onclick="return true">'
(function () {
  'use strict';

  var $app = document.getElementById('app');
  var $top = document.getElementById('topbar');
  var $foot = document.getElementById('foot');

  var S = { site: null, catalog: null, lib: null, landingLib: null, choice: null, progress: {}, counts: {} };
  var PALETTE = ['#b69a68', '#315d83', '#718b78', '#8a7f9c', '#a2765f', '#5c7f8c', '#9c8460'];
  var CODE = { 'Math 1': 'M1', 'Physics 1': 'P1', 'Mechanics': 'ME', 'Computer Systems': 'CS', 'Engineering Chemistry': 'CH', 'English': 'EN', 'Principles of Engineering Manufacturing': 'MF' };

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fetchJSON(p) { return fetch(p).then(function (r) { if (!r.ok) throw new Error(p + ': ' + r.status); return r.json(); }); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function codeOf(name, i) { return CODE[name] || ('0' + (i + 1)); }
  function colorOf(i) { return PALETTE[i % PALETTE.length]; }
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(window.__tt); window.__tt = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  function deptOf(id) { return (S.catalog.departments || []).filter(function (d) { return d.id === id; })[0] || null; }
  function levelName(n) { var l = (S.catalog.levels || []).filter(function (x) { return x.n === n; })[0]; return l ? l.name : ('المستوى ' + n); }
  function entryFor(level, dept) {
    if (!S.catalog) return null;
    for (var i = 0; i < S.catalog.entries.length; i++) {
      var e = S.catalog.entries[i];
      if (e.level === level && e.dept === dept && e.status === 'available') return e;
    }
    return null;
  }

  /* ---------- progress ---------- */
  function progKey() { return 'mada:prog:' + S.choice.dept + ':' + S.choice.level; }
  function loadProgress() { S.progress = lsGet(progKey(), {}); }
  function key(si, gi, ii) { return si + '|' + gi + '|' + ii; }
  function isDone(k) { return !!S.progress[k]; }
  function toggle(k) { if (S.progress[k]) delete S.progress[k]; else S.progress[k] = Date.now(); lsSet(progKey(), S.progress); }
  function subjProgress(si) {
    var s = S.lib.subjects[si], total = 0, done = 0;
    (s.groups || []).forEach(function (g, gi) { (g.items || []).forEach(function (it, ii) { total++; if (S.progress[key(si, gi, ii)]) done++; }); });
    return { total: total, done: done, pct: total ? Math.round(done / total * 100) : 0 };
  }
  function totals() {
    var t = { items: 0, groups: 0, pdfs: 0, done: 0, subjects: (S.lib.subjects || []).length };
    (S.lib.subjects || []).forEach(function (s, si) {
      t.groups += (s.groups || []).length;
      (s.groups || []).forEach(function (g, gi) {
        (g.items || []).forEach(function (it, ii) {
          t.items++; if (it.file) t.pdfs++;
          if (S.progress[key(si, gi, ii)]) t.done++;
        });
      });
    });
    t.pct = t.items ? Math.round(t.done / t.items * 100) : 0;
    return t;
  }
  function nextUp() {
    for (var si = 0; si < S.lib.subjects.length; si++) {
      var s = S.lib.subjects[si];
      for (var gi = 0; gi < (s.groups || []).length; gi++) {
        for (var ii = 0; ii < (s.groups[gi].items || []).length; ii++) {
          if (!isDone(key(si, gi, ii))) return { si: si, gi: gi, ii: ii, s: s, g: s.groups[gi], it: s.groups[gi].items[ii] };
        }
      }
    }
    return null;
  }
  function itemKind(it) {
    if (it.file) return ['PDF', 'ملف'];
    var u = it.url || '';
    if (/youtube|youtu\.be/.test(u)) return ['▶', 'فيديو'];
    if (/drive\.google/.test(u)) return ['DR', 'درايف'];
    return ['↗', 'رابط'];
  }
  function itemHref(it) { return it.file || it.url || '#'; }

  /* ---------- theme ---------- */
  var SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>';
  function themeBtn() {
    var light = document.documentElement.dataset.theme !== 'dark';
    return '<button class="icon-btn" id="modebtn" aria-label="تبديل الوضع" title="تبديل الوضع">' + (light ? MOON : SUN) + '</button>';
  }
  function bindTheme() {
    var b = document.getElementById('modebtn');
    if (!b) return;
    b.onclick = function () {
      var el = document.documentElement;
      el.dataset.theme = el.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('mada:theme', el.dataset.theme); } catch (e) {}
      b.innerHTML = el.dataset.theme === 'dark' ? SUN : MOON;
    };
  }

  /* ---------- chrome ---------- */
  function brandHtml() {
    return '<a class="brand" href="#/" onclick="return true">'
      + '<span class="brandmark"><span>M</span></span>'
      + '<span><span class="brandname">MADA</span><span class="brandsub">مكتبة كلية الهندسة</span></span></a>';
  }
  function renderChrome(active) {
    var links = [
      ['#/', 'الرئيسية', 'home'],
      ['#/library', 'المكتبة', 'library'],
      ['#/space', 'مساحتي', 'space']
    ];
    $top.innerHTML = brandHtml()
      + '<nav class="nav" id="nav">' + links.map(function (l) {
        return '<a href="' + l[0] + '" class="' + (active === l[2] ? 'on' : '') + '">' + l[1] + '</a>';
      }).join('')
      + '<a href="' + esc(S.site.whatsapp) + '" target="_blank" rel="noopener">تواصل</a></nav>'
      + '<div class="nav-actions">'
      + '<div class="searchbox"><input id="q" placeholder="ابحث عن مادة أو محاضرة…" aria-label="بحث"><b>⌕</b></div>'
      + themeBtn()
      + '<a class="solid-btn" href="#/space">ادخل مساحتك ↗</a>'
      + '<button class="mobile-menu" id="mmenu" aria-label="القائمة">☰</button>'
      + '</div>';
    bindTheme();
    var mm = document.getElementById('mmenu');
    if (mm) mm.onclick = function () { document.getElementById('nav').classList.toggle('open'); };
    var q = document.getElementById('q');
    if (q) {
      q.value = window.__q || '';
      q.addEventListener('input', function () {
        window.__q = q.value.trim();
        if (window.__q.length >= 2) { if (location.hash.indexOf('#/search') !== 0) location.hash = '#/search'; }
        else if (location.hash.indexOf('#/search') === 0) { location.hash = '#/'; return; }
        if (location.hash.indexOf('#/search') === 0) renderSearch(window.__q);
      });
      q.addEventListener('keydown', function (e) { if (e.key === 'Escape') { q.value = ''; window.__q = ''; location.hash = '#/'; } });
    }
    var mob = document.getElementById('mobnav');
    if (mob) {
      mob.innerHTML = [['#/space', 'مساحتي'], ['#/library', 'المكتبة'], ['#/start', 'تغيير المستوى'], ['#/', 'الرئيسية']]
        .map(function (l) { return '<a href="' + l[0] + '">' + l[1] + '</a>'; }).join('');
    }
  }
  function renderFoot() {
    $foot.innerHTML = '<p class="disc">' + esc(S.site.disclaimer) + '</p>'
      + '<div class="frow"><span class="credit">© ' + esc(S.site.year) + ' — ' + esc(S.site.credit) + '</span>'
      + '<span><a href="' + esc(S.site.whatsapp) + '" target="_blank" rel="noopener">واتساب</a><a href="mailto:' + esc(S.site.email) + '">إيميل</a></span></div>';
  }
  function sideHtml(active) {
    var d = deptOf(S.choice.dept);
    return '<aside class="side">' + brandHtml()
      + '<div class="side-label">YOUR SPACE / مساحتك</div>'
      + '<div class="side-link ' + (active === 'overview' ? 'selected' : '') + '" data-go="#/space"><b>⌂</b> نظرة عامة</div>'
      + '<div class="side-link ' + (active === 'library' ? 'selected' : '') + '" data-go="#/library"><b>▤</b> المكتبة الأكاديمية</div>'
      + '<div class="side-link ' + (active === 'subject' ? 'selected' : '') + '" data-go="#/library"><b>◫</b> موادك الدراسية</div>'
      + '<div class="side-label">MADA / مدى</div>'
      + '<div class="side-link" data-go="#/"><b>⌂</b> الصفحة الرئيسية</div>'
      + '<div class="side-link" data-wa="1"><b>✆</b> تواصل معنا</div>'
      + '<div class="side-chip" data-go="#/start"><strong>' + esc(levelName(S.choice.level)) + ' · ' + esc(d ? d.name.replace('هندسة ', '') : '') + '</strong><small>تغيير المستوى أو التخصص ↗</small></div>'
      + '</aside>';
  }
  function bindSide() {
(function () {
  'use strict';

  var $app = document.getElementById('app');
  var $top = document.getElementById('topbar');
  var $foot = document.getElementById('foot');

  var S = { site: null, catalog: null, lib: null, landingLib: null, choice: null, progress: {}, counts: {} };
  var PALETTE = ['#b69a68', '#315d83', '#718b78', '#8a7f9c', '#a2765f', '#5c7f8c', '#9c8460'];
  var CODE = { 'Math 1': 'M1', 'Physics 1': 'P1', 'Mechanics': 'ME', 'Computer Systems': 'CS', 'Engineering Chemistry': 'CH', 'English': 'EN', 'Principles of Engineering Manufacturing': 'MF' };

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fetchJSON(p) { return fetch(p).then(function (r) { if (!r.ok) throw new Error(p + ': ' + r.status); return r.json(); }); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function codeOf(name, i) { return CODE[name] || ('0' + (i + 1)); }
  function colorOf(i) { return PALETTE[i % PALETTE.length]; }
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(window.__tt); window.__tt = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  function deptOf(id) { return (S.catalog.departments || []).filter(function (d) { return d.id === id; })[0] || null; }
  function levelName(n) { var l = (S.catalog.levels || []).filter(function (x) { return x.n === n; })[0]; return l ? l.name : ('المستوى ' + n); }
  function entryFor(level, dept) {
    if (!S.catalog) return null;
    for (var i = 0; i < S.catalog.entries.length; i++) {
      var e = S.catalog.entries[i];
      if (e.level === level && e.dept === dept && e.status === 'available') return e;
    }
    return null;
  }

  /* ---------- progress ---------- */
  function progKey() { return 'mada:prog:' + S.choice.dept + ':' + S.choice.level; }
  function loadProgress() { S.progress = lsGet(progKey(), {}); }
  function key(si, gi, ii) { return si + '|' + gi + '|' + ii; }
  function isDone(k) { return !!S.progress[k]; }
  function toggle(k) { if (S.progress[k]) delete S.progress[k]; else S.progress[k] = Date.now(); lsSet(progKey(), S.progress); }
  function subjProgress(si) {
    var s = S.lib.subjects[si], total = 0, done = 0;
    (s.groups || []).forEach(function (g, gi) { (g.items || []).forEach(function (it, ii) { total++; if (S.progress[key(si, gi, ii)]) done++; }); });
    return { total: total, done: done, pct: total ? Math.round(done / total * 100) : 0 };
  }
  function totals() {
    var t = { items: 0, groups: 0, pdfs: 0, done: 0, subjects: (S.lib.subjects || []).length };
    (S.lib.subjects || []).forEach(function (s, si) {
      t.groups += (s.groups || []).length;
      (s.groups || []).forEach(function (g, gi) {
        (g.items || []).forEach(function (it, ii) {
          t.items++; if (it.file) t.pdfs++;
          if (S.progress[key(si, gi, ii)]) t.done++;
        });
      });
    });
    t.pct = t.items ? Math.round(t.done / t.items * 100) : 0;
    return t;
  }
  function nextUp() {
    for (var si = 0; si < S.lib.subjects.length; si++) {
      var s = S.lib.subjects[si];
      for (var gi = 0; gi < (s.groups || []).length; gi++) {
        for (var ii = 0; ii < (s.groups[gi].items || []).length; ii++) {
          if (!isDone(key(si, gi, ii))) return { si: si, gi: gi, ii: ii, s: s, g: s.groups[gi], it: s.groups[gi].items[ii] };
        }
      }
    }
    return null;
  }
  function itemKind(it) {
    if (it.file) return ['PDF', 'ملف'];
    var u = it.url || '';
    if (/youtube|youtu\.be/.test(u)) return ['▶', 'فيديو'];
    if (/drive\.google/.test(u)) return ['DR', 'درايف'];
    return ['↗', 'رابط'];
  }
  function itemHref(it) { return it.file || it.url || '#'; }

  /* ---------- theme ---------- */
  var SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>';
  function themeBtn() {
    var light = document.documentElement.dataset.theme !== 'dark';
    return '<button class="icon-btn" id="modebtn" aria-label="تبديل الوضع" title="تبديل الوضع">' + (light ? MOON : SUN) + '</button>';
  }
  function bindTheme() {
    var b = document.getElementById('modebtn');
    if (!b) return;
    b.onclick = function () {
      var el = document.documentElement;
      el.dataset.theme = el.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('mada:theme', el.dataset.theme); } catch (e) {}
      b.innerHTML = el.dataset.theme === 'dark' ? SUN : MOON;
    };
  }

  /* ---------- chrome ---------- */
  function brandHtml() {
    return '<a class="brand" href="#/" onclick="return true">'
      + '<span class="brandmark"><span>M</span></span>'
      + '<span><span class="brandname">MADA</span><span class="brandsub">مكتبة كلية الهندسة</span></span></a>';
  }
  function renderChrome(active) {
    var links = [
      ['#/', 'الرئيسية', 'home'],
      ['#/library', 'المكتبة', 'library'],
      ['#/space', 'مساحتي', 'space']
    ];
    $top.innerHTML = brandHtml()
      + '<nav class="nav" id="nav">' + links.map(function (l) {
        return '<a href="' + l[0] + '" class="' + (active === l[2] ? 'on' : '') + '">' + l[1] + '</a>';
      }).join('')
      + '<a href="' + esc(S.site.whatsapp) + '" target="_blank" rel="noopener">تواصل</a></nav>'
      + '<div class="nav-actions">'
      + '<div class="searchbox"><input id="q" placeholder="ابحث عن مادة أو محاضرة…" aria-label="بحث"><b>⌕</b></div>'
      + themeBtn()
      + '<a class="solid-btn" href="#/space">ادخل مساحتك ↗</a>'
      + '<button class="mobile-menu" id="mmenu" aria-label="القائمة">☰</button>'
      + '</div>';
    bindTheme();
    var mm = document.getElementById('mmenu');
    if (mm) mm.onclick = function () { document.getElementById('nav').classList.toggle('open'); };
    var q = document.getElementById('q');
    if (q) {
      q.value = window.__q || '';
      q.addEventListener('input', function () {
        window.__q = q.value.trim();
        if (window.__q.length >= 2) { if (location.hash.indexOf('#/search') !== 0) location.hash = '#/search'; }
        else if (location.hash.indexOf('#/search') === 0) { location.hash = '#/'; return; }
        if (location.hash.indexOf('#/search') === 0) renderSearch(window.__q);
      });
      q.addEventListener('keydown', function (e) { if (e.key === 'Escape') { q.value = ''; window.__q = ''; location.hash = '#/'; } });
    }
    var mob = document.getElementById('mobnav');
    if (mob) {
      mob.innerHTML = [['#/space', 'مساحتي'], ['#/library', 'المكتبة'], ['#/start', 'تغيير المستوى'], ['#/', 'الرئيسية']]
        .map(function (l) { return '<a href="' + l[0] + '">' + l[1] + '</a>'; }).join('');
    }
  }
  function renderFoot() {
    $foot.innerHTML = '<p class="disc">' + esc(S.site.disclaimer) + '</p>'
      + '<div class="frow"><span class="credit">© ' + esc(S.site.year) + ' — ' + esc(S.site.credit) + '</span>'
      + '<span><a href="' + esc(S.site.whatsapp) + '" target="_blank" rel="noopener">واتساب</a><a href="mailto:' + esc(S.site.email) + '">إيميل</a></span></div>';
  }
  function sideHtml(active) {
    var d = deptOf(S.choice.dept);
    return '<aside class="side">' + brandHtml()
      + '<div class="side-label">YOUR SPACE / مساحتك</div>'
      + '<div class="side-link ' + (active === 'overview' ? 'selected' : '') + '" data-go="#/space"><b>⌂</b> نظرة عامة</div>'
      + '<div class="side-link ' + (active === 'library' ? 'selected' : '') + '" data-go="#/library"><b>▤</b> المكتبة الأكاديمية</div>'
      + '<div class="side-link ' + (active === 'subject' ? 'selected' : '') + '" data-go="#/library"><b>◫</b> موادك الدراسية</div>'
      + '<div class="side-label">MADA / مدى</div>'
      + '<div class="side-link" data-go="#/"><b>⌂</b> الصفحة الرئيسية</div>'
      + '<div class="side-link" data-wa="1"><b>✆</b> تواصل معنا</div>'
      + '<div class="side-chip" data-go="#/start"><strong>' + esc(levelName(S.choice.level)) + ' · ' + esc(d ? d.name.replace('هندسة ', '') : '') + '</strong><small>تغيير المستوى أو التخصص ↗</small></div>'
      + '</aside>';
  }
  function bindSide() {
    document.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = el.dataset.go; });
    });
    document.querySelectorAll('[data-wa]').forEach(function (el) {
      el.addEventListener('click', function () { window.open(S.site.whatsapp, '_blank', 'noopener'); });
    });
  }
  function mobNav() { return '<div class="mobnav" id="mobnav"></div>'; }

  /* ---------- landing ---------- */
  function renderLanding() {
    renderChrome('home');
    var lib = S.landingLib || { subjects: [] };
    var nSubj = (lib.subjects || []).length;
    var nItems = 0;
    (lib.subjects || []).forEach(function (s) { (s.groups || []).forEach(function (g) { nItems += (g.items || []).length; }); });
    var nDept = (S.catalog.departments || []).length;
    var nLevel = (S.catalog.levels || []).length;

    var deptCards = (S.catalog.departments || []).map(function (d) {
      return '<div class="dept-card" data-go="#/start"><span class="code">' + esc(d.code) + '</span>'
        + '<div><h3>' + esc(d.name) + '</h3><p class="en">' + esc(d.en) + '</p></div><span class="arrow">↙</span></div>';
    }).join('');

    var subjLines = (lib.subjects || []).map(function (s, i) {
      var n = 0; (s.groups || []).forEach(function (g) { n += (g.items || []).length; });
      return '<div class="subject-line" data-go="#/subject/' + i + '"><span class="subject-num">' + pad(i + 1) + '</span>'
        + '<div><strong>' + esc(s.name) + '</strong><small class="en">' + esc(codeOf(s.name, i)) + ' · ' + n + ' RESOURCES</small></div><span class="arr">↙</span></div>';
    }).join('');

    $app.innerHTML = mobNav()
      + '<section class="screen active" id="landing">'
      + '<div class="shell hero">'
      + '<div class="hero-copy"><div class="eyebrow">AN INDEPENDENT LEARNING SPACE</div>'
      + '<h1>مساحة أوسع<br>للمعرفة.<br><em>مدى أبعد</em><br>للمستقبل.</h1>'
      + '<p class="hero-desc">محتوى كلية الهندسة كله في مكان واحد — محاضرات وشيتات وامتحانات، مرتبة بالمستوى والتخصص، وتوصلك للي محتاجه من غير ما تدور كتير.</p>'
      + '<div class="hero-ctas"><a class="solid-btn" href="#/space">اكتشف مساحتك ↗</a><a class="outline-btn" href="#/library">تصفّح المكتبة</a></div>'
      + '<div class="hero-meta"><div><strong class="en">' + nItems + '</strong><span>مصدر تعليمي</span></div>'
      + '<div><strong class="en">' + nSubj + '</strong><span>مادة دراسية</span></div>'
      + '<div><strong class="en">' + nDept + '</strong><span>تخصص هندسي</span></div></div></div>'
      + '<div class="hero-visual"><div class="hero-photo"><i></i><i></i></div><div class="hero-index">A NEW PERSPECTIVE ON LEARNING — ' + esc(S.site.year) + '</div>'
      + '<div class="hero-stamp">Learn<br>Beyond<br>Limits</div>'
      + '<div class="photo-caption"><small>THE MADA JOURNAL / 001</small><strong>المعرفة ليست وجهة.<br>إنها مدى.</strong></div></div>'
      + '</div>'
      + '<section class="manifesto"><div><div class="section-kicker">01 — THE IDEA</div><div class="manifesto-mark">M.</div></div>'
      + '<div><h2>التعليم أكبر من<br>مجرد شاشة ومحاضرة.</h2>'
      + '<p>كل طالب له طريقته في الفهم، ولكل معلومة سياقها. مدى مساحة مستقلة جمعنا فيها محتوى كلية الهندسة — محاضرات، شيتات، امتحانات ومراجع — مرتبة بطريقة تخلّيك توصل للي محتاجه من غير ما تدور كتير.</p>'
      + '<a class="outline-btn" style="border-color:#b69a68;color:#f8f5ee;margin-top:14px" href="#/library">اكتشف المكتبة ↗</a></div></section>'
      + '<section class="section shell"><div class="experience"><div class="experience-image"><b>M.</b><u></u></div>'
      + '<div class="experience-copy"><div class="section-kicker">02 — A BETTER WAY TO LEARN</div>'
(function () {
  'use strict';

  var $app = document.getElementById('app');
  var $top = document.getElementById('topbar');
  var $foot = document.getElementById('foot');

  var S = { site: null, catalog: null, lib: null, landingLib: null, choice: null, progress: {}, counts: {} };
  var PALETTE = ['#b69a68', '#315d83', '#718b78', '#8a7f9c', '#a2765f', '#5c7f8c', '#9c8460'];
  var CODE = { 'Math 1': 'M1', 'Physics 1': 'P1', 'Mechanics': 'ME', 'Computer Systems': 'CS', 'Engineering Chemistry': 'CH', 'English': 'EN', 'Principles of Engineering Manufacturing': 'MF' };

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fetchJSON(p) { return fetch(p).then(function (r) { if (!r.ok) throw new Error(p + ': ' + r.status); return r.json(); }); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function codeOf(name, i) { return CODE[name] || ('0' + (i + 1)); }
  function colorOf(i) { return PALETTE[i % PALETTE.length]; }
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(window.__tt); window.__tt = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  function deptOf(id) { return (S.catalog.departments || []).filter(function (d) { return d.id === id; })[0] || null; }
  function levelName(n) { var l = (S.catalog.levels || []).filter(function (x) { return x.n === n; })[0]; return l ? l.name : ('المستوى ' + n); }
  function entryFor(level, dept) {
    if (!S.catalog) return null;
    for (var i = 0; i < S.catalog.entries.length; i++) {
      var e = S.catalog.entries[i];
      if (e.level === level && e.dept === dept && e.status === 'available') return e;
    }
    return null;
  }

  /* ---------- progress ---------- */
  function progKey() { return 'mada:prog:' + S.choice.dept + ':' + S.choice.level; }
  function loadProgress() { S.progress = lsGet(progKey(), {}); }
  function key(si, gi, ii) { return si + '|' + gi + '|' + ii; }
  function isDone(k) { return !!S.progress[k]; }
  function toggle(k) { if (S.progress[k]) delete S.progress[k]; else S.progress[k] = Date.now(); lsSet(progKey(), S.progress); }
  function subjProgress(si) {
    var s = S.lib.subjects[si], total = 0, done = 0;
    (s.groups || []).forEach(function (g, gi) { (g.items || []).forEach(function (it, ii) { total++; if (S.progress[key(si, gi, ii)]) done++; }); });
    return { total: total, done: done, pct: total ? Math.round(done / total * 100) : 0 };
  }
  function totals() {
    var t = { items: 0, groups: 0, pdfs: 0, done: 0, subjects: (S.lib.subjects || []).length };
    (S.lib.subjects || []).forEach(function (s, si) {
      t.groups += (s.groups || []).length;
      (s.groups || []).forEach(function (g, gi) {
        (g.items || []).forEach(function (it, ii) {
          t.items++; if (it.file) t.pdfs++;
          if (S.progress[key(si, gi, ii)]) t.done++;
        });
      });
    });
    t.pct = t.items ? Math.round(t.done / t.items * 100) : 0;
    return t;
  }
  function nextUp() {
    for (var si = 0; si < S.lib.subjects.length; si++) {
      var s = S.lib.subjects[si];
      for (var gi = 0; gi < (s.groups || []).length; gi++) {
        for (var ii = 0; ii < (s.groups[gi].items || []).length; ii++) {
          if (!isDone(key(si, gi, ii))) return { si: si, gi: gi, ii: ii, s: s, g: s.groups[gi], it: s.groups[gi].items[ii] };
        }
      }
    }
    return null;
  }
  function itemKind(it) {
    if (it.file) return ['PDF', 'ملف'];
    var u = it.url || '';
    if (/youtube|youtu\.be/.test(u)) return ['▶', 'فيديو'];
    if (/drive\.google/.test(u)) return ['DR', 'درايف'];
    return ['↗', 'رابط'];
  }
  function itemHref(it) { return it.file || it.url || '#'; }

  /* ---------- theme ---------- */
  var SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>';
  function themeBtn() {
    var light = document.documentElement.dataset.theme !== 'dark';
    return '<button class="icon-btn" id="modebtn" aria-label="تبديل الوضع" title="تبديل الوضع">' + (light ? MOON : SUN) + '</button>';
  }
  function bindTheme() {
    var b = document.getElementById('modebtn');
    if (!b) return;
    b.onclick = function () {
      var el = document.documentElement;
      el.dataset.theme = el.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('mada:theme', el.dataset.theme); } catch (e) {}
      b.innerHTML = el.dataset.theme === 'dark' ? SUN : MOON;
    };
  }

  /* ---------- chrome ---------- */
  function brandHtml() {
    return '<a class="brand" href="#/" onclick="return true">'
      + '<span class="brandmark"><span>M</span></span>'
      + '<span><span class="brandname">MADA</span><span class="brandsub">مكتبة كلية الهندسة</span></span></a>';
  }
  function renderChrome(active) {
    var links = [
      ['#/', 'الرئيسية', 'home'],
      ['#/library', 'المكتبة', 'library'],
      ['#/space', 'مساحتي', 'space']
    ];
    $top.innerHTML = brandHtml()
      + '<nav class="nav" id="nav">' + links.map(function (l) {
        return '<a href="' + l[0] + '" class="' + (active === l[2] ? 'on' : '') + '">' + l[1] + '</a>';
      }).join('')
      + '<a href="' + esc(S.site.whatsapp) + '" target="_blank" rel="noopener">تواصل</a></nav>'
      + '<div class="nav-actions">'
      + '<div class="searchbox"><input id="q" placeholder="ابحث عن مادة أو محاضرة…" aria-label="بحث"><b>⌕</b></div>'
      + themeBtn()
      + '<a class="solid-btn" href="#/space">ادخل مساحتك ↗</a>'
      + '<button class="mobile-menu" id="mmenu" aria-label="القائمة">☰</button>'
      + '</div>';
    bindTheme();
    var mm = document.getElementById('mmenu');
    if (mm) mm.onclick = function () { document.getElementById('nav').classList.toggle('open'); };
    var q = document.getElementById('q');
    if (q) {
      q.value = window.__q || '';
      q.addEventListener('input', function () {
        window.__q = q.value.trim();
        if (window.__q.length >= 2) { if (location.hash.indexOf('#/search') !== 0) location.hash = '#/search'; }
        else if (location.hash.indexOf('#/search') === 0) { location.hash = '#/'; return; }
        if (location.hash.indexOf('#/search') === 0) renderSearch(window.__q);
      });
      q.addEventListener('keydown', function (e) { if (e.key === 'Escape') { q.value = ''; window.__q = ''; location.hash = '#/'; } });
    }
    var mob = document.getElementById('mobnav');
    if (mob) {
      mob.innerHTML = [['#/space', 'مساحتي'], ['#/library', 'المكتبة'], ['#/start', 'تغيير المستوى'], ['#/', 'الرئيسية']]
        .map(function (l) { return '<a href="' + l[0] + '">' + l[1] + '</a>'; }).join('');
    }
  }
  function renderFoot() {
    $foot.innerHTML = '<p class="disc">' + esc(S.site.disclaimer) + '</p>'
      + '<div class="frow"><span class="credit">© ' + esc(S.site.year) + ' — ' + esc(S.site.credit) + '</span>'
      + '<span><a href="' + esc(S.site.whatsapp) + '" target="_blank" rel="noopener">واتساب</a><a href="mailto:' + esc(S.site.email) + '">إيميل</a></span></div>';
  }
  function sideHtml(active) {
    var d = deptOf(S.choice.dept);
    return '<aside class="side">' + brandHtml()
      + '<div class="side-label">YOUR SPACE / مساحتك</div>'
      + '<div class="side-link ' + (active === 'overview' ? 'selected' : '') + '" data-go="#/space"><b>⌂</b> نظرة عامة</div>'
      + '<div class="side-link ' + (active === 'library' ? 'selected' : '') + '" data-go="#/library"><b>▤</b> المكتبة الأكاديمية</div>'
      + '<div class="side-link ' + (active === 'subject' ? 'selected' : '') + '" data-go="#/library"><b>◫</b> موادك الدراسية</div>'
      + '<div class="side-label">MADA / مدى</div>'
      + '<div class="side-link" data-go="#/"><b>⌂</b> الصفحة الرئيسية</div>'
      + '<div class="side-link" data-wa="1"><b>✆</b> تواصل معنا</div>'
      + '<div class="side-chip" data-go="#/start"><strong>' + esc(levelName(S.choice.level)) + ' · ' + esc(d ? d.name.replace('هندسة ', '') : '') + '</strong><small>تغيير المستوى أو التخصص ↗</small></div>'
      + '</aside>';
  }
  function bindSide() {
    document.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = el.dataset.go; });
    });
    document.querySelectorAll('[data-wa]').forEach(function (el) {
      el.addEventListener('click', function () { window.open(S.site.whatsapp, '_blank', 'noopener'); });
    });
  }
  function mobNav() { return '<div class="mobnav" id="mobnav"></div>'; }

  /* ---------- landing ---------- */
  function renderLanding() {
    renderChrome('home');
    var lib = S.landingLib || { subjects: [] };
    var nSubj = (lib.subjects || []).length;
    var nItems = 0;
    (lib.subjects || []).forEach(function (s) { (s.groups || []).forEach(function (g) { nItems += (g.items || []).length; }); });
    var nDept = (S.catalog.departments || []).length;
    var nLevel = (S.catalog.levels || []).length;

    var deptCards = (S.catalog.departments || []).map(function (d) {
      return '<div class="dept-card" data-go="#/start"><span class="code">' + esc(d.code) + '</span>'
        + '<div><h3>' + esc(d.name) + '</h3><p class="en">' + esc(d.en) + '</p></div><span class="arrow">↙</span></div>';
    }).join('');

    var subjLines = (lib.subjects || []).map(function (s, i) {
      var n = 0; (s.groups || []).forEach(function (g) { n += (g.items || []).length; });
      return '<div class="subject-line" data-go="#/subject/' + i + '"><span class="subject-num">' + pad(i + 1) + '</span>'
        + '<div><strong>' + esc(s.name) + '</strong><small class="en">' + esc(codeOf(s.name, i)) + ' · ' + n + ' RESOURCES</small></div><span class="arr">↙</span></div>';
    }).join('');

    $app.innerHTML = mobNav()
      + '<section class="screen active" id="landing">'
      + '<div class="shell hero">'
      + '<div class="hero-copy"><div class="eyebrow">AN INDEPENDENT LEARNING SPACE</div>'
      + '<h1>مساحة أوسع<br>للمعرفة.<br><em>مدى أبعد</em><br>للمستقبل.</h1>'
      + '<p class="hero-desc">محتوى كلية الهندسة كله في مكان واحد — محاضرات وشيتات وامتحانات، مرتبة بالمستوى والتخصص، وتوصلك للي محتاجه من غير ما تدور كتير.</p>'
      + '<div class="hero-ctas"><a class="solid-btn" href="#/space">اكتشف مساحتك ↗</a><a class="outline-btn" href="#/library">تصفّح المكتبة</a></div>'
      + '<div class="hero-meta"><div><strong class="en">' + nItems + '</strong><span>مصدر تعليمي</span></div>'
      + '<div><strong class="en">' + nSubj + '</strong><span>مادة دراسية</span></div>'
      + '<div><strong class="en">' + nDept + '</strong><span>تخصص هندسي</span></div></div></div>'
      + '<div class="hero-visual"><div class="hero-photo"><i></i><i></i></div><div class="hero-index">A NEW PERSPECTIVE ON LEARNING — ' + esc(S.site.year) + '</div>'
      + '<div class="hero-stamp">Learn<br>Beyond<br>Limits</div>'
      + '<div class="photo-caption"><small>THE MADA JOURNAL / 001</small><strong>المعرفة ليست وجهة.<br>إنها مدى.</strong></div></div>'
      + '</div>'
      + '<section class="manifesto"><div><div class="section-kicker">01 — THE IDEA</div><div class="manifesto-mark">M.</div></div>'
      + '<div><h2>التعليم أكبر من<br>مجرد شاشة ومحاضرة.</h2>'
      + '<p>كل طالب له طريقته في الفهم، ولكل معلومة سياقها. مدى مساحة مستقلة جمعنا فيها محتوى كلية الهندسة — محاضرات، شيتات، امتحانات ومراجع — مرتبة بطريقة تخلّيك توصل للي محتاجه من غير ما تدور كتير.</p>'
      + '<a class="outline-btn" style="border-color:#b69a68;color:#f8f5ee;margin-top:14px" href="#/library">اكتشف المكتبة ↗</a></div></section>'
      + '<section class="section shell"><div class="experience"><div class="experience-image"><b>M.</b><u></u></div>'
      + '<div class="experience-copy"><div class="section-kicker">02 — A BETTER WAY TO LEARN</div>'
      + '<h2>كل ما تحتاجه<br>لرحلة تعلّم<br>أكثر ترابطًا.</h2>'
      + '<p>من أول محاضرة لحد آخر امتحان، مصادرك وتقدمك في مكان واحد. اختار مستواك وتخصصك مرة واحدة، والباقي بيوصل بسرعة.</p>'
      + '<div class="feature-list">'
      + '<div class="feature-row"><span>مكتبة أكاديمية متصلة</span><span class="en">01 / 04</span></div>'
      + '<div class="feature-row"><span>محتوى مرتب بالمستوى والتخصص</span><span class="en">02 / 04</span></div>'
      + '<div class="feature-row"><span>محاضرات وملفات وشيتات وامتحانات</span><span class="en">03 / 04</span></div>'
      + '<div class="feature-row"><span>تتبّع تقدمك على جهازك</span><span class="en">04 / 04</span></div>'
      + '</div></div></div></section>'
      + '<section class="section shell"><div class="section-head"><div><div class="section-kicker">03 — EXPLORE KNOWLEDGE</div><h2>المعرفة تبدأ من هنا.</h2></div>'
      + '<p class="section-intro">ستة تخصصات هندسية وخمسة مستويات، منظمة لتوصل لما تبحث عنه دون أن تفقد متعة الاكتشاف.</p></div>'
      + '<div class="dept-strip">' + deptCards + '</div></section>'
      + '<section class="section shell"><div class="library-feature"><div><div class="section-kicker">04 — THE ACADEMIC LIBRARY</div>'
      + '<h2>مكتبة تتحرك<br>مع فضولك.</h2>'
      + '<p>ابدأ من مستواك وتخصصك، وانتقل بين المواد والأقسام. كل مادة لها محتواها وروابطها، وكل شيء له مكان واضح.</p>'
      + '<a class="solid-btn" style="display:inline-block;margin-top:12px" href="#/library">افتح المكتبة ↗</a></div>'
      + '<div class="subject-list">' + subjLines + '</div></div></section>'
      + '<section class="band"><div><div class="section-kicker">05 — GROWING EVERY TERM</div>'
      + '<h2>المكتبة بتكبر<br>مع كل ترم.</h2>'
      + '<p>المستوى الأول — هندسة الذكاء الاصطناعي متاح الآن بكل مواده. باقي المستويات والتخصصات بتنزل تدريجيًا، وكل محتوى جديد بيظهر هنا على طول.</p>'
      + '<a class="solid-btn" style="display:inline-block;margin-top:18px" href="#/start">اختار مستواك ↗</a></div>'
      + '<div class="band-seal"><div class="seal">MADA<br>EST. ' + esc(S.site.year) + '</div></div></section>'
      + '<section class="section shell"><div class="section-head"><div><div class="section-kicker">06 — MADA IN NUMBERS</div><h2>مساحة تتسع لكل فكرة.</h2></div>'
      + '<p class="section-intro">أرقام المكتبة كما هي الآن، وبتتحدث مع كل مادة جديدة.</p></div>'
      + '<div class="stats"><div class="stat"><strong class="en">' + nItems + '</strong><span>مصدر تعليمي</span></div>'
      + '<div class="stat"><strong class="en">' + nSubj + '</strong><span>مادة دراسية</span></div>'
      + '<div class="stat"><strong class="en">' + nLevel + '</strong><span>مستوى دراسي</span></div>'
      + '<div class="stat"><strong class="en">' + nDept + '</strong><span>تخصص هندسي</span></div></div></section>'
      + '<section class="closing"><h2>ابدأ من حيث أنت.<br>واكتشف إلى أين يمكن أن تصل.</h2><a class="solid-btn" href="#/space">ادخل إلى مدى ↗</a></section>'
      + '</section>';
    bindSide();
  }

  /* ---------- picker ---------- */
  function renderPicker() {
    renderChrome('');
    var pick = { level: S.choice ? S.choice.level : null, dept: S.choice ? S.choice.dept : null };
    var lvls = (S.catalog.levels || []).map(function (l) {
      return '<span class="lvl" data-lvl="' + l.n + '">' + esc(l.name) + '</span>';
    }).join('');
    var depts = (S.catalog.departments || []).map(function (d) {
      return '<div class="dept off" data-dept="' + d.id + '"><div class="hex">' + esc(d.code) + '</div>'
        + '<h3>' + esc(d.name) + '</h3><p class="en">' + esc(d.en) + '</p><span class="st">اختار المستوى أولًا</span></div>';
    }).join('');

    $app.innerHTML = mobNav() + '<section class="screen active"><div class="shell picker">'
      + '<span class="pbadge">' + esc(S.site.faculty) + '</span>'
      + '<h1>اختار <em>مستواك وتخصصك</em></h1>'
      + '<p class="psub">' + esc(S.site.tagline) + '. اختار مرة واحدة، وهنفتكر اختيارك على جهازك.</p>'
      + '<div class="step"><div class="step-t"><b>1</b><span>المستوى الدراسي</span><small>اختار مستواك</small></div><div class="lvls">' + lvls + '</div></div>'
      + '<div class="step"><div class="step-t"><b>2</b><span>التخصص</span><small>اختار تخصصك</small></div><div class="depts">' + depts + '</div></div>'
      + '<div class="go"><button id="gobtn" disabled>دخول المكتبة</button><p>تقدر تغيّر المستوى أو التخصص في أي وقت من الشريط الجانبي.</p></div>'
      + '</div></section>';

    var lvlEls = Array.prototype.slice.call(document.querySelectorAll('.lvl'));
    var deptEls = Array.prototype.slice.call(document.querySelectorAll('.dept'));
    var btn = document.getElementById('gobtn');

    function refresh() {
      deptEls.forEach(function (el) {
        var id = el.dataset.dept;
        var e = pick.level ? entryFor(pick.level, id) : null;
        var st = el.querySelector('.st');
        el.classList.remove('off', 'pick', 'on');
        if (!pick.level) { el.classList.add('off'); st.textContent = 'اختار المستوى أولًا'; }
        else if (e) {
          el.classList.add('pick'); if (pick.dept === id) el.classList.add('on');
          var n = S.counts[e.path] || 0;
          st.textContent = 'متاح الآن' + (n ? ' · ' + n + ' مصدر' : '');
        } else { el.classList.add('off'); st.textContent = 'قريبًا'; }
      });
      var ok = pick.level && pick.dept && entryFor(pick.level, pick.dept);
      btn.className = ok ? 'on' : '';
      btn.disabled = !ok;
      lvlEls.forEach(function (x) { x.classList.toggle('on', +x.dataset.lvl === pick.level); });
    }
    lvlEls.forEach(function (el) {
      el.addEventListener('click', function () { pick.level = +el.dataset.lvl; pick.dept = null; refresh(); });
    });
    deptEls.forEach(function (el) {
      el.addEventListener('click', function () { if (!el.classList.contains('pick')) return; pick.dept = el.dataset.dept; refresh(); });
    });
    btn.addEventListener('click', function () {
      if (!entryFor(pick.level, pick.dept)) return;
      S.choice = { level: pick.level, dept: pick.dept };
(function () {
  'use strict';

  var $app = document.getElementById('app');
  var $top = document.getElementById('topbar');
  var $foot = document.getElementById('foot');

  var S = { site: null, catalog: null, lib: null, landingLib: null, choice: null, progress: {}, counts: {} };
  var PALETTE = ['#b69a68', '#315d83', '#718b78', '#8a7f9c', '#a2765f', '#5c7f8c', '#9c8460'];
  var CODE = { 'Math 1': 'M1', 'Physics 1': 'P1', 'Mechanics': 'ME', 'Computer Systems': 'CS', 'Engineering Chemistry': 'CH', 'English': 'EN', 'Principles of Engineering Manufacturing': 'MF' };

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fetchJSON(p) { return fetch(p).then(function (r) { if (!r.ok) throw new Error(p + ': ' + r.status); return r.json(); }); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function codeOf(name, i) { return CODE[name] || ('0' + (i + 1)); }
  function colorOf(i) { return PALETTE[i % PALETTE.length]; }
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(window.__tt); window.__tt = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  function deptOf(id) { return (S.catalog.departments || []).filter(function (d) { return d.id === id; })[0] || null; }
  function levelName(n) { var l = (S.catalog.levels || []).filter(function (x) { return x.n === n; })[0]; return l ? l.name : ('المستوى ' + n); }
  function entryFor(level, dept) {
    if (!S.catalog) return null;
    for (var i = 0; i < S.catalog.entries.length; i++) {
      var e = S.catalog.entries[i];
      if (e.level === level && e.dept === dept && e.status === 'available') return e;
    }
    return null;
  }

  /* ---------- progress ---------- */
  function progKey() { return 'mada:prog:' + S.choice.dept + ':' + S.choice.level; }
  function loadProgress() { S.progress = lsGet(progKey(), {}); }
  function key(si, gi, ii) { return si + '|' + gi + '|' + ii; }
  function isDone(k) { return !!S.progress[k]; }
  function toggle(k) { if (S.progress[k]) delete S.progress[k]; else S.progress[k] = Date.now(); lsSet(progKey(), S.progress); }
  function subjProgress(si) {
    var s = S.lib.subjects[si], total = 0, done = 0;
    (s.groups || []).forEach(function (g, gi) { (g.items || []).forEach(function (it, ii) { total++; if (S.progress[key(si, gi, ii)]) done++; }); });
    return { total: total, done: done, pct: total ? Math.round(done / total * 100) : 0 };
  }
  function totals() {
    var t = { items: 0, groups: 0, pdfs: 0, done: 0, subjects: (S.lib.subjects || []).length };
    (S.lib.subjects || []).forEach(function (s, si) {
      t.groups += (s.groups || []).length;
      (s.groups || []).forEach(function (g, gi) {
        (g.items || []).forEach(function (it, ii) {
          t.items++; if (it.file) t.pdfs++;
          if (S.progress[key(si, gi, ii)]) t.done++;
        });
      });
    });
    t.pct = t.items ? Math.round(t.done / t.items * 100) : 0;
    return t;
  }
  function nextUp() {
    for (var si = 0; si < S.lib.subjects.length; si++) {
      var s = S.lib.subjects[si];
      for (var gi = 0; gi < (s.groups || []).length; gi++) {
        for (var ii = 0; ii < (s.groups[gi].items || []).length; ii++) {
          if (!isDone(key(si, gi, ii))) return { si: si, gi: gi, ii: ii, s: s, g: s.groups[gi], it: s.groups[gi].items[ii] };
        }
      }
    }
    return null;
  }
  function itemKind(it) {
    if (it.file) return ['PDF', 'ملف'];
    var u = it.url || '';
    if (/youtube|youtu\.be/.test(u)) return ['▶', 'فيديو'];
    if (/drive\.google/.test(u)) return ['DR', 'درايف'];
    return ['↗', 'رابط'];
  }
  function itemHref(it) { return it.file || it.url || '#'; }

  /* ---------- theme ---------- */
  var SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>';
  function themeBtn() {
    var light = document.documentElement.dataset.theme !== 'dark';
    return '<button class="icon-btn" id="modebtn" aria-label="تبديل الوضع" title="تبديل الوضع">' + (light ? MOON : SUN) + '</button>';
  }
  function bindTheme() {
    var b = document.getElementById('modebtn');
    if (!b) return;
    b.onclick = function () {
      var el = document.documentElement;
      el.dataset.theme = el.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('mada:theme', el.dataset.theme); } catch (e) {}
      b.innerHTML = el.dataset.theme === 'dark' ? SUN : MOON;
    };
  }

  /* ---------- chrome ---------- */
  function brandHtml() {
    return '<a class="brand" href="#/" onclick="return true">'
      + '<span class="brandmark"><span>M</span></span>'
      + '<span><span class="brandname">MADA</span><span class="brandsub">مكتبة كلية الهندسة</span></span></a>';
  }
  function renderChrome(active) {
    var links = [
      ['#/', 'الرئيسية', 'home'],
      ['#/library', 'المكتبة', 'library'],
      ['#/space', 'مساحتي', 'space']
    ];
    $top.innerHTML = brandHtml()
      + '<nav class="nav" id="nav">' + links.map(function (l) {
        return '<a href="' + l[0] + '" class="' + (active === l[2] ? 'on' : '') + '">' + l[1] + '</a>';
      }).join('')
      + '<a href="' + esc(S.site.whatsapp) + '" target="_blank" rel="noopener">تواصل</a></nav>'
      + '<div class="nav-actions">'
      + '<div class="searchbox"><input id="q" placeholder="ابحث عن مادة أو محاضرة…" aria-label="بحث"><b>⌕</b></div>'
      + themeBtn()
      + '<a class="solid-btn" href="#/space">ادخل مساحتك ↗</a>'
      + '<button class="mobile-menu" id="mmenu" aria-label="القائمة">☰</button>'
      + '</div>';
    bindTheme();
    var mm = document.getElementById('mmenu');
    if (mm) mm.onclick = function () { document.getElementById('nav').classList.toggle('open'); };
    var q = document.getElementById('q');
    if (q) {
      q.value = window.__q || '';
      q.addEventListener('input', function () {
        window.__q = q.value.trim();
        if (window.__q.length >= 2) { if (location.hash.indexOf('#/search') !== 0) location.hash = '#/search'; }
        else if (location.hash.indexOf('#/search') === 0) { location.hash = '#/'; return; }
        if (location.hash.indexOf('#/search') === 0) renderSearch(window.__q);
      });
      q.addEventListener('keydown', function (e) { if (e.key === 'Escape') { q.value = ''; window.__q = ''; location.hash = '#/'; } });
    }
    var mob = document.getElementById('mobnav');
    if (mob) {
      mob.innerHTML = [['#/space', 'مساحتي'], ['#/library', 'المكتبة'], ['#/start', 'تغيير المستوى'], ['#/', 'الرئيسية']]
        .map(function (l) { return '<a href="' + l[0] + '">' + l[1] + '</a>'; }).join('');
    }
  }
  function renderFoot() {
    $foot.innerHTML = '<p class="disc">' + esc(S.site.disclaimer) + '</p>'
      + '<div class="frow"><span class="credit">© ' + esc(S.site.year) + ' — ' + esc(S.site.credit) + '</span>'
      + '<span><a href="' + esc(S.site.whatsapp) + '" target="_blank" rel="noopener">واتساب</a><a href="mailto:' + esc(S.site.email) + '">إيميل</a></span></div>';
  }
  function sideHtml(active) {
    var d = deptOf(S.choice.dept);
    return '<aside class="side">' + brandHtml()
      + '<div class="side-label">YOUR SPACE / مساحتك</div>'
      + '<div class="side-link ' + (active === 'overview' ? 'selected' : '') + '" data-go="#/space"><b>⌂</b> نظرة عامة</div>'
      + '<div class="side-link ' + (active === 'library' ? 'selected' : '') + '" data-go="#/library"><b>▤</b> المكتبة الأكاديمية</div>'
      + '<div class="side-link ' + (active === 'subject' ? 'selected' : '') + '" data-go="#/library"><b>◫</b> موادك الدراسية</div>'
      + '<div class="side-label">MADA / مدى</div>'
      + '<div class="side-link" data-go="#/"><b>⌂</b> الصفحة الرئيسية</div>'
      + '<div class="side-link" data-wa="1"><b>✆</b> تواصل معنا</div>'
      + '<div class="side-chip" data-go="#/start"><strong>' + esc(levelName(S.choice.level)) + ' · ' + esc(d ? d.name.replace('هندسة ', '') : '') + '</strong><small>تغيير المستوى أو التخصص ↗</small></div>'
      + '</aside>';
  }
  function bindSide() {
    document.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = el.dataset.go; });
    });
    document.querySelectorAll('[data-wa]').forEach(function (el) {
      el.addEventListener('click', function () { window.open(S.site.whatsapp, '_blank', 'noopener'); });
    });
  }
  function mobNav() { return '<div class="mobnav" id="mobnav"></div>'; }

  /* ---------- landing ---------- */
  function renderLanding() {
    renderChrome('home');
    var lib = S.landingLib || { subjects: [] };
    var nSubj = (lib.subjects || []).length;
    var nItems = 0;
    (lib.subjects || []).forEach(function (s) { (s.groups || []).forEach(function (g) { nItems += (g.items || []).length; }); });
    var nDept = (S.catalog.departments || []).length;
    var nLevel = (S.catalog.levels || []).length;

    var deptCards = (S.catalog.departments || []).map(function (d) {
      return '<div class="dept-card" data-go="#/start"><span class="code">' + esc(d.code) + '</span>'
        + '<div><h3>' + esc(d.name) + '</h3><p class="en">' + esc(d.en) + '</p></div><span class="arrow">↙</span></div>';
    }).join('');

    var subjLines = (lib.subjects || []).map(function (s, i) {
      var n = 0; (s.groups || []).forEach(function (g) { n += (g.items || []).length; });
      return '<div class="subject-line" data-go="#/subject/' + i + '"><span class="subject-num">' + pad(i + 1) + '</span>'
        + '<div><strong>' + esc(s.name) + '</strong><small class="en">' + esc(codeOf(s.name, i)) + ' · ' + n + ' RESOURCES</small></div><span class="arr">↙</span></div>';
    }).join('');

    $app.innerHTML = mobNav()
      + '<section class="screen active" id="landing">'
      + '<div class="shell hero">'
      + '<div class="hero-copy"><div class="eyebrow">AN INDEPENDENT LEARNING SPACE</div>'
      + '<h1>مساحة أوسع<br>للمعرفة.<br><em>مدى أبعد</em><br>للمستقبل.</h1>'
      + '<p class="hero-desc">محتوى كلية الهندسة كله في مكان واحد — محاضرات وشيتات وامتحانات، مرتبة بالمستوى والتخصص، وتوصلك للي محتاجه من غير ما تدور كتير.</p>'
      + '<div class="hero-ctas"><a class="solid-btn" href="#/space">اكتشف مساحتك ↗</a><a class="outline-btn" href="#/library">تصفّح المكتبة</a></div>'
      + '<div class="hero-meta"><div><strong class="en">' + nItems + '</strong><span>مصدر تعليمي</span></div>'
      + '<div><strong class="en">' + nSubj + '</strong><span>مادة دراسية</span></div>'
      + '<div><strong class="en">' + nDept + '</strong><span>تخصص هندسي</span></div></div></div>'
      + '<div class="hero-visual"><div class="hero-photo"><i></i><i></i></div><div class="hero-index">A NEW PERSPECTIVE ON LEARNING — ' + esc(S.site.year) + '</div>'
      + '<div class="hero-stamp">Learn<br>Beyond<br>Limits</div>'
      + '<div class="photo-caption"><small>THE MADA JOURNAL / 001</small><strong>المعرفة ليست وجهة.<br>إنها مدى.</strong></div></div>'
      + '</div>'
      + '<section class="manifesto"><div><div class="section-kicker">01 — THE IDEA</div><div class="manifesto-mark">M.</div></div>'
      + '<div><h2>التعليم أكبر من<br>مجرد شاشة ومحاضرة.</h2>'
      + '<p>كل طالب له طريقته في الفهم، ولكل معلومة سياقها. مدى مساحة مستقلة جمعنا فيها محتوى كلية الهندسة — محاضرات، شيتات، امتحانات ومراجع — مرتبة بطريقة تخلّيك توصل للي محتاجه من غير ما تدور كتير.</p>'
      + '<a class="outline-btn" style="border-color:#b69a68;color:#f8f5ee;margin-top:14px" href="#/library">اكتشف المكتبة ↗</a></div></section>'
      + '<section class="section shell"><div class="experience"><div class="experience-image"><b>M.</b><u></u></div>'
      + '<div class="experience-copy"><div class="section-kicker">02 — A BETTER WAY TO LEARN</div>'
      + '<h2>كل ما تحتاجه<br>لرحلة تعلّم<br>أكثر ترابطًا.</h2>'
      + '<p>من أول محاضرة لحد آخر امتحان، مصادرك وتقدمك في مكان واحد. اختار مستواك وتخصصك مرة واحدة، والباقي بيوصل بسرعة.</p>'
      + '<div class="feature-list">'
      + '<div class="feature-row"><span>مكتبة أكاديمية متصلة</span><span class="en">01 / 04</span></div>'
      + '<div class="feature-row"><span>محتوى مرتب بالمستوى والتخصص</span><span class="en">02 / 04</span></div>'
      + '<div class="feature-row"><span>محاضرات وملفات وشيتات وامتحانات</span><span class="en">03 / 04</span></div>'
      + '<div class="feature-row"><span>تتبّع تقدمك على جهازك</span><span class="en">04 / 04</span></div>'
      + '</div></div></div></section>'
      + '<section class="section shell"><div class="section-head"><div><div class="section-kicker">03 — EXPLORE KNOWLEDGE</div><h2>المعرفة تبدأ من هنا.</h2></div>'
      + '<p class="section-intro">ستة تخصصات هندسية وخمسة مستويات، منظمة لتوصل لما تبحث عنه دون أن تفقد متعة الاكتشاف.</p></div>'
      + '<div class="dept-strip">' + deptCards + '</div></section>'
      + '<section class="section shell"><div class="library-feature"><div><div class="section-kicker">04 — THE ACADEMIC LIBRARY</div>'
      + '<h2>مكتبة تتحرك<br>مع فضولك.</h2>'
      + '<p>ابدأ من مستواك وتخصصك، وانتقل بين المواد والأقسام. كل مادة لها محتواها وروابطها، وكل شيء له مكان واضح.</p>'
      + '<a class="solid-btn" style="display:inline-block;margin-top:12px" href="#/library">افتح المكتبة ↗</a></div>'
      + '<div class="subject-list">' + subjLines + '</div></div></section>'
      + '<section class="band"><div><div class="section-kicker">05 — GROWING EVERY TERM</div>'
      + '<h2>المكتبة بتكبر<br>مع كل ترم.</h2>'
      + '<p>المستوى الأول — هندسة الذكاء الاصطناعي متاح الآن بكل مواده. باقي المستويات والتخصصات بتنزل تدريجيًا، وكل محتوى جديد بيظهر هنا على طول.</p>'
      + '<a class="solid-btn" style="display:inline-block;margin-top:18px" href="#/start">اختار مستواك ↗</a></div>'
      + '<div class="band-seal"><div class="seal">MADA<br>EST. ' + esc(S.site.year) + '</div></div></section>'
      + '<section class="section shell"><div class="section-head"><div><div class="section-kicker">06 — MADA IN NUMBERS</div><h2>مساحة تتسع لكل فكرة.</h2></div>'
      + '<p class="section-intro">أرقام المكتبة كما هي الآن، وبتتحدث مع كل مادة جديدة.</p></div>'
      + '<div class="stats"><div class="stat"><strong class="en">' + nItems + '</strong><span>مصدر تعليمي</span></div>'
      + '<div class="stat"><strong class="en">' + nSubj + '</strong><span>مادة دراسية</span></div>'
      + '<div class="stat"><strong class="en">' + nLevel + '</strong><span>مستوى دراسي</span></div>'
      + '<div class="stat"><strong class="en">' + nDept + '</strong><span>تخصص هندسي</span></div></div></section>'
      + '<section class="closing"><h2>ابدأ من حيث أنت.<br>واكتشف إلى أين يمكن أن تصل.</h2><a class="solid-btn" href="#/space">ادخل إلى مدى ↗</a></section>'
      + '</section>';
    bindSide();
  }

  /* ---------- picker ---------- */
  function renderPicker() {
    renderChrome('');
    var pick = { level: S.choice ? S.choice.level : null, dept: S.choice ? S.choice.dept : null };
    var lvls = (S.catalog.levels || []).map(function (l) {
      return '<span class="lvl" data-lvl="' + l.n + '">' + esc(l.name) + '</span>';
    }).join('');
    var depts = (S.catalog.departments || []).map(function (d) {
      return '<div class="dept off" data-dept="' + d.id + '"><div class="hex">' + esc(d.code) + '</div>'
        + '<h3>' + esc(d.name) + '</h3><p class="en">' + esc(d.en) + '</p><span class="st">اختار المستوى أولًا</span></div>';
    }).join('');

    $app.innerHTML = mobNav() + '<section class="screen active"><div class="shell picker">'
      + '<span class="pbadge">' + esc(S.site.faculty) + '</span>'
      + '<h1>اختار <em>مستواك وتخصصك</em></h1>'
      + '<p class="psub">' + esc(S.site.tagline) + '. اختار مرة واحدة، وهنفتكر اختيارك على جهازك.</p>'
      + '<div class="step"><div class="step-t"><b>1</b><span>المستوى الدراسي</span><small>اختار مستواك</small></div><div class="lvls">' + lvls + '</div></div>'
      + '<div class="step"><div class="step-t"><b>2</b><span>التخصص</span><small>اختار تخصصك</small></div><div class="depts">' + depts + '</div></div>'
      + '<div class="go"><button id="gobtn" disabled>دخول المكتبة</button><p>تقدر تغيّر المستوى أو التخصص في أي وقت من الشريط الجانبي.</p></div>'
      + '</div></section>';

    var lvlEls = Array.prototype.slice.call(document.querySelectorAll('.lvl'));
    var deptEls = Array.prototype.slice.call(document.querySelectorAll('.dept'));
    var btn = document.getElementById('gobtn');

    function refresh() {
      deptEls.forEach(function (el) {
        var id = el.dataset.dept;
        var e = pick.level ? entryFor(pick.level, id) : null;
        var st = el.querySelector('.st');
        el.classList.remove('off', 'pick', 'on');
        if (!pick.level) { el.classList.add('off'); st.textContent = 'اختار المستوى أولًا'; }
        else if (e) {
          el.classList.add('pick'); if (pick.dept === id) el.classList.add('on');
          var n = S.counts[e.path] || 0;
          st.textContent = 'متاح الآن' + (n ? ' · ' + n + ' مصدر' : '');
        } else { el.classList.add('off'); st.textContent = 'قريبًا'; }
      });
      var ok = pick.level && pick.dept && entryFor(pick.level, pick.dept);
      btn.className = ok ? 'on' : '';
      btn.disabled = !ok;
      lvlEls.forEach(function (x) { x.classList.toggle('on', +x.dataset.lvl === pick.level); });
    }
    lvlEls.forEach(function (el) {
      el.addEventListener('click', function () { pick.level = +el.dataset.lvl; pick.dept = null; refresh(); });
    });
    deptEls.forEach(function (el) {
      el.addEventListener('click', function () { if (!el.classList.contains('pick')) return; pick.dept = el.dataset.dept; refresh(); });
    });
    btn.addEventListener('click', function () {
      if (!entryFor(pick.level, pick.dept)) return;
      S.choice = { level: pick.level, dept: pick.dept };
      lsSet('mada:choice', S.choice);
      loadLibrary().then(function () { location.hash = '#/space'; });
    });
    refresh();
  }

  /* ---------- dashboard ---------- */
  function ring(pct) {
    var off = Math.round(440 * (1 - pct / 100));
    return '<svg width="150" height="150" viewBox="0 0 168 168">'
      + '<circle cx="84" cy="84" r="76" fill="none" stroke="rgba(182,154,104,.18)" stroke-width="12"/>'
      + '<circle cx="84" cy="84" r="70" fill="none" stroke="rgba(20,40,63,.1)" stroke-width="7"/>'
      + '<circle cx="84" cy="84" r="70" fill="none" stroke="#b69a68" stroke-width="7" stroke-linecap="round" stroke-dasharray="440" stroke-dashoffset="' + off + '"/>'
      + '</svg>';
  }
  function activityBars() {
    var days = ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'];
    var now = new Date(); now.setHours(0, 0, 0, 0);
    var counts = [0, 0, 0, 0, 0, 0, 0];
    Object.keys(S.progress).forEach(function (k) {
      var ts = S.progress[k]; if (typeof ts !== 'number') return;
      var d = Math.floor((now.getTime() - new Date(ts).setHours(0, 0, 0, 0)) / 86400000);
      if (d >= 0 && d < 7) counts[6 - d]++;
    });
    var max = Math.max.apply(null, counts.concat([1]));
    var html = '';
    for (var i = 0; i < 7; i++) {
      var h = counts[i] ? Math.max(8, Math.round(counts[i] / max * 82)) : 6;
      html += '<div class="bar-col"><div class="bar' + (i === 6 ? ' today' : '') + '" style="height:' + h + '%"></div><small>' + days[i] + '</small></div>';
    }
    return html;
  }
  function todayLabel() {
    var d = new Date();
    var wd = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'][d.getDay()];
    var mo = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'][d.getMonth()];
    return wd + ', ' + pad(d.getDate()) + ' ' + mo + ' ' + d.getFullYear();
  }
  function renderSpace() {
    if (!S.choice || !entryFor(S.choice.level, S.choice.dept)) { location.hash = '#/start'; return; }
    renderChrome('space');
    var t = totals();
    var nx = nextUp();
    var d = deptOf(S.choice.dept);

    var cont = '';
    if (nx) {
      var p = subjProgress(nx.si);
      var href = itemHref(nx.it);
      cont = '<div class="course-feature"><div class="course-art"></div><div class="course-info">'
        + '<small class="en">' + esc(codeOf(nx.s.name, nx.si)) + ' / ' + esc(nx.g.name).slice(0, 40) + '</small>'
(function () {
  'use strict';

  var $app = document.getElementById('app');
  var $top = document.getElementById('topbar');
  var $foot = document.getElementById('foot');

  var S = { site: null, catalog: null, lib: null, landingLib: null, choice: null, progress: {}, counts: {} };
  var PALETTE = ['#b69a68', '#315d83', '#718b78', '#8a7f9c', '#a2765f', '#5c7f8c', '#9c8460'];
  var CODE = { 'Math 1': 'M1', 'Physics 1': 'P1', 'Mechanics': 'ME', 'Computer Systems': 'CS', 'Engineering Chemistry': 'CH', 'English': 'EN', 'Principles of Engineering Manufacturing': 'MF' };

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fetchJSON(p) { return fetch(p).then(function (r) { if (!r.ok) throw new Error(p + ': ' + r.status); return r.json(); }); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function codeOf(name, i) { return CODE[name] || ('0' + (i + 1)); }
  function colorOf(i) { return PALETTE[i % PALETTE.length]; }
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(window.__tt); window.__tt = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  function deptOf(id) { return (S.catalog.departments || []).filter(function (d) { return d.id === id; })[0] || null; }
  function levelName(n) { var l = (S.catalog.levels || []).filter(function (x) { return x.n === n; })[0]; return l ? l.name : ('المستوى ' + n); }
  function entryFor(level, dept) {
    if (!S.catalog) return null;
    for (var i = 0; i < S.catalog.entries.length; i++) {
      var e = S.catalog.entries[i];
      if (e.level === level && e.dept === dept && e.status === 'available') return e;
    }
    return null;
  }

  /* ---------- progress ---------- */
  function progKey() { return 'mada:prog:' + S.choice.dept + ':' + S.choice.level; }
  function loadProgress() { S.progress = lsGet(progKey(), {}); }
  function key(si, gi, ii) { return si + '|' + gi + '|' + ii; }
  function isDone(k) { return !!S.progress[k]; }
  function toggle(k) { if (S.progress[k]) delete S.progress[k]; else S.progress[k] = Date.now(); lsSet(progKey(), S.progress); }
  function subjProgress(si) {
    var s = S.lib.subjects[si], total = 0, done = 0;
    (s.groups || []).forEach(function (g, gi) { (g.items || []).forEach(function (it, ii) { total++; if (S.progress[key(si, gi, ii)]) done++; }); });
    return { total: total, done: done, pct: total ? Math.round(done / total * 100) : 0 };
  }
  function totals() {
    var t = { items: 0, groups: 0, pdfs: 0, done: 0, subjects: (S.lib.subjects || []).length };
    (S.lib.subjects || []).forEach(function (s, si) {
      t.groups += (s.groups || []).length;
      (s.groups || []).forEach(function (g, gi) {
        (g.items || []).forEach(function (it, ii) {
          t.items++; if (it.file) t.pdfs++;
          if (S.progress[key(si, gi, ii)]) t.done++;
        });
      });
    });
    t.pct = t.items ? Math.round(t.done / t.items * 100) : 0;
    return t;
  }
  function nextUp() {
    for (var si = 0; si < S.lib.subjects.length; si++) {
      var s = S.lib.subjects[si];
      for (var gi = 0; gi < (s.groups || []).length; gi++) {
        for (var ii = 0; ii < (s.groups[gi].items || []).length; ii++) {
          if (!isDone(key(si, gi, ii))) return { si: si, gi: gi, ii: ii, s: s, g: s.groups[gi], it: s.groups[gi].items[ii] };
        }
      }
    }
    return null;
  }
  function itemKind(it) {
    if (it.file) return ['PDF', 'ملف'];
    var u = it.url || '';
    if (/youtube|youtu\.be/.test(u)) return ['▶', 'فيديو'];
    if (/drive\.google/.test(u)) return ['DR', 'درايف'];
    return ['↗', 'رابط'];
  }
  function itemHref(it) { return it.file || it.url || '#'; }

  /* ---------- theme ---------- */
  var SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>';
  function themeBtn() {
    var light = document.documentElement.dataset.theme !== 'dark';
    return '<button class="icon-btn" id="modebtn" aria-label="تبديل الوضع" title="تبديل الوضع">' + (light ? MOON : SUN) + '</button>';
  }
  function bindTheme() {
    var b = document.getElementById('modebtn');
    if (!b) return;
    b.onclick = function () {
      var el = document.documentElement;
      el.dataset.theme = el.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('mada:theme', el.dataset.theme); } catch (e) {}
      b.innerHTML = el.dataset.theme === 'dark' ? SUN : MOON;
    };
  }

  /* ---------- chrome ---------- */
  function brandHtml() {
    return '<a class="brand" href="#/" onclick="return true">'
      + '<span class="brandmark"><span>M</span></span>'
      + '<span><span class="brandname">MADA</span><span class="brandsub">مكتبة كلية الهندسة</span></span></a>';
  }
  function renderChrome(active) {
    var links = [
      ['#/', 'الرئيسية', 'home'],
      ['#/library', 'المكتبة', 'library'],
      ['#/space', 'مساحتي', 'space']
    ];
    $top.innerHTML = brandHtml()
      + '<nav class="nav" id="nav">' + links.map(function (l) {
        return '<a href="' + l[0] + '" class="' + (active === l[2] ? 'on' : '') + '">' + l[1] + '</a>';
      }).join('')
      + '<a href="' + esc(S.site.whatsapp) + '" target="_blank" rel="noopener">تواصل</a></nav>'
      + '<div class="nav-actions">'
      + '<div class="searchbox"><input id="q" placeholder="ابحث عن مادة أو محاضرة…" aria-label="بحث"><b>⌕</b></div>'
      + themeBtn()
      + '<a class="solid-btn" href="#/space">ادخل مساحتك ↗</a>'
      + '<button class="mobile-menu" id="mmenu" aria-label="القائمة">☰</button>'
      + '</div>';
    bindTheme();
    var mm = document.getElementById('mmenu');
    if (mm) mm.onclick = function () { document.getElementById('nav').classList.toggle('open'); };
    var q = document.getElementById('q');
    if (q) {
      q.value = window.__q || '';
      q.addEventListener('input', function () {
        window.__q = q.value.trim();
        if (window.__q.length >= 2) { if (location.hash.indexOf('#/search') !== 0) location.hash = '#/search'; }
        else if (location.hash.indexOf('#/search') === 0) { location.hash = '#/'; return; }
        if (location.hash.indexOf('#/search') === 0) renderSearch(window.__q);
      });
      q.addEventListener('keydown', function (e) { if (e.key === 'Escape') { q.value = ''; window.__q = ''; location.hash = '#/'; } });
    }
    var mob = document.getElementById('mobnav');
    if (mob) {
      mob.innerHTML = [['#/space', 'مساحتي'], ['#/library', 'المكتبة'], ['#/start', 'تغيير المستوى'], ['#/', 'الرئيسية']]
        .map(function (l) { return '<a href="' + l[0] + '">' + l[1] + '</a>'; }).join('');
    }
  }
  function renderFoot() {
    $foot.innerHTML = '<p class="disc">' + esc(S.site.disclaimer) + '</p>'
      + '<div class="frow"><span class="credit">© ' + esc(S.site.year) + ' — ' + esc(S.site.credit) + '</span>'
      + '<span><a href="' + esc(S.site.whatsapp) + '" target="_blank" rel="noopener">واتساب</a><a href="mailto:' + esc(S.site.email) + '">إيميل</a></span></div>';
  }
  function sideHtml(active) {
    var d = deptOf(S.choice.dept);
    return '<aside class="side">' + brandHtml()
      + '<div class="side-label">YOUR SPACE / مساحتك</div>'
      + '<div class="side-link ' + (active === 'overview' ? 'selected' : '') + '" data-go="#/space"><b>⌂</b> نظرة عامة</div>'
      + '<div class="side-link ' + (active === 'library' ? 'selected' : '') + '" data-go="#/library"><b>▤</b> المكتبة الأكاديمية</div>'
      + '<div class="side-link ' + (active === 'subject' ? 'selected' : '') + '" data-go="#/library"><b>◫</b> موادك الدراسية</div>'
      + '<div class="side-label">MADA / مدى</div>'
      + '<div class="side-link" data-go="#/"><b>⌂</b> الصفحة الرئيسية</div>'
      + '<div class="side-link" data-wa="1"><b>✆</b> تواصل معنا</div>'
      + '<div class="side-chip" data-go="#/start"><strong>' + esc(levelName(S.choice.level)) + ' · ' + esc(d ? d.name.replace('هندسة ', '') : '') + '</strong><small>تغيير المستوى أو التخصص ↗</small></div>'
      + '</aside>';
  }
  function bindSide() {
    document.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = el.dataset.go; });
    });
    document.querySelectorAll('[data-wa]').forEach(function (el) {
      el.addEventListener('click', function () { window.open(S.site.whatsapp, '_blank', 'noopener'); });
    });
  }
  function mobNav() { return '<div class="mobnav" id="mobnav"></div>'; }

  /* ---------- landing ---------- */
  function renderLanding() {
    renderChrome('home');
    var lib = S.landingLib || { subjects: [] };
    var nSubj = (lib.subjects || []).length;
    var nItems = 0;
    (lib.subjects || []).forEach(function (s) { (s.groups || []).forEach(function (g) { nItems += (g.items || []).length; }); });
    var nDept = (S.catalog.departments || []).length;
    var nLevel = (S.catalog.levels || []).length;

    var deptCards = (S.catalog.departments || []).map(function (d) {
      return '<div class="dept-card" data-go="#/start"><span class="code">' + esc(d.code) + '</span>'
        + '<div><h3>' + esc(d.name) + '</h3><p class="en">' + esc(d.en) + '</p></div><span class="arrow">↙</span></div>';
    }).join('');

    var subjLines = (lib.subjects || []).map(function (s, i) {
      var n = 0; (s.groups || []).forEach(function (g) { n += (g.items || []).length; });
      return '<div class="subject-line" data-go="#/subject/' + i + '"><span class="subject-num">' + pad(i + 1) + '</span>'
        + '<div><strong>' + esc(s.name) + '</strong><small class="en">' + esc(codeOf(s.name, i)) + ' · ' + n + ' RESOURCES</small></div><span class="arr">↙</span></div>';
    }).join('');

    $app.innerHTML = mobNav()
      + '<section class="screen active" id="landing">'
      + '<div class="shell hero">'
      + '<div class="hero-copy"><div class="eyebrow">AN INDEPENDENT LEARNING SPACE</div>'
      + '<h1>مساحة أوسع<br>للمعرفة.<br><em>مدى أبعد</em><br>للمستقبل.</h1>'
      + '<p class="hero-desc">محتوى كلية الهندسة كله في مكان واحد — محاضرات وشيتات وامتحانات، مرتبة بالمستوى والتخصص، وتوصلك للي محتاجه من غير ما تدور كتير.</p>'
      + '<div class="hero-ctas"><a class="solid-btn" href="#/space">اكتشف مساحتك ↗</a><a class="outline-btn" href="#/library">تصفّح المكتبة</a></div>'
      + '<div class="hero-meta"><div><strong class="en">' + nItems + '</strong><span>مصدر تعليمي</span></div>'
      + '<div><strong class="en">' + nSubj + '</strong><span>مادة دراسية</span></div>'
      + '<div><strong class="en">' + nDept + '</strong><span>تخصص هندسي</span></div></div></div>'
      + '<div class="hero-visual"><div class="hero-photo"><i></i><i></i></div><div class="hero-index">A NEW PERSPECTIVE ON LEARNING — ' + esc(S.site.year) + '</div>'
      + '<div class="hero-stamp">Learn<br>Beyond<br>Limits</div>'
      + '<div class="photo-caption"><small>THE MADA JOURNAL / 001</small><strong>المعرفة ليست وجهة.<br>إنها مدى.</strong></div></div>'
      + '</div>'
      + '<section class="manifesto"><div><div class="section-kicker">01 — THE IDEA</div><div class="manifesto-mark">M.</div></div>'
      + '<div><h2>التعليم أكبر من<br>مجرد شاشة ومحاضرة.</h2>'
      + '<p>كل طالب له طريقته في الفهم، ولكل معلومة سياقها. مدى مساحة مستقلة جمعنا فيها محتوى كلية الهندسة — محاضرات، شيتات، امتحانات ومراجع — مرتبة بطريقة تخلّيك توصل للي محتاجه من غير ما تدور كتير.</p>'
      + '<a class="outline-btn" style="border-color:#b69a68;color:#f8f5ee;margin-top:14px" href="#/library">اكتشف المكتبة ↗</a></div></section>'
      + '<section class="section shell"><div class="experience"><div class="experience-image"><b>M.</b><u></u></div>'
      + '<div class="experience-copy"><div class="section-kicker">02 — A BETTER WAY TO LEARN</div>'
      + '<h2>كل ما تحتاجه<br>لرحلة تعلّم<br>أكثر ترابطًا.</h2>'
      + '<p>من أول محاضرة لحد آخر امتحان، مصادرك وتقدمك في مكان واحد. اختار مستواك وتخصصك مرة واحدة، والباقي بيوصل بسرعة.</p>'
      + '<div class="feature-list">'
      + '<div class="feature-row"><span>مكتبة أكاديمية متصلة</span><span class="en">01 / 04</span></div>'
      + '<div class="feature-row"><span>محتوى مرتب بالمستوى والتخصص</span><span class="en">02 / 04</span></div>'
      + '<div class="feature-row"><span>محاضرات وملفات وشيتات وامتحانات</span><span class="en">03 / 04</span></div>'
      + '<div class="feature-row"><span>تتبّع تقدمك على جهازك</span><span class="en">04 / 04</span></div>'
      + '</div></div></div></section>'
      + '<section class="section shell"><div class="section-head"><div><div class="section-kicker">03 — EXPLORE KNOWLEDGE</div><h2>المعرفة تبدأ من هنا.</h2></div>'
      + '<p class="section-intro">ستة تخصصات هندسية وخمسة مستويات، منظمة لتوصل لما تبحث عنه دون أن تفقد متعة الاكتشاف.</p></div>'
      + '<div class="dept-strip">' + deptCards + '</div></section>'
      + '<section class="section shell"><div class="library-feature"><div><div class="section-kicker">04 — THE ACADEMIC LIBRARY</div>'
      + '<h2>مكتبة تتحرك<br>مع فضولك.</h2>'
      + '<p>ابدأ من مستواك وتخصصك، وانتقل بين المواد والأقسام. كل مادة لها محتواها وروابطها، وكل شيء له مكان واضح.</p>'
      + '<a class="solid-btn" style="display:inline-block;margin-top:12px" href="#/library">افتح المكتبة ↗</a></div>'
      + '<div class="subject-list">' + subjLines + '</div></div></section>'
      + '<section class="band"><div><div class="section-kicker">05 — GROWING EVERY TERM</div>'
      + '<h2>المكتبة بتكبر<br>مع كل ترم.</h2>'
      + '<p>المستوى الأول — هندسة الذكاء الاصطناعي متاح الآن بكل مواده. باقي المستويات والتخصصات بتنزل تدريجيًا، وكل محتوى جديد بيظهر هنا على طول.</p>'
      + '<a class="solid-btn" style="display:inline-block;margin-top:18px" href="#/start">اختار مستواك ↗</a></div>'
      + '<div class="band-seal"><div class="seal">MADA<br>EST. ' + esc(S.site.year) + '</div></div></section>'
      + '<section class="section shell"><div class="section-head"><div><div class="section-kicker">06 — MADA IN NUMBERS</div><h2>مساحة تتسع لكل فكرة.</h2></div>'
      + '<p class="section-intro">أرقام المكتبة كما هي الآن، وبتتحدث مع كل مادة جديدة.</p></div>'
      + '<div class="stats"><div class="stat"><strong class="en">' + nItems + '</strong><span>مصدر تعليمي</span></div>'
      + '<div class="stat"><strong class="en">' + nSubj + '</strong><span>مادة دراسية</span></div>'
      + '<div class="stat"><strong class="en">' + nLevel + '</strong><span>مستوى دراسي</span></div>'
      + '<div class="stat"><strong class="en">' + nDept + '</strong><span>تخصص هندسي</span></div></div></section>'
      + '<section class="closing"><h2>ابدأ من حيث أنت.<br>واكتشف إلى أين يمكن أن تصل.</h2><a class="solid-btn" href="#/space">ادخل إلى مدى ↗</a></section>'
      + '</section>';
    bindSide();
  }

  /* ---------- picker ---------- */
  function renderPicker() {
    renderChrome('');
    var pick = { level: S.choice ? S.choice.level : null, dept: S.choice ? S.choice.dept : null };
    var lvls = (S.catalog.levels || []).map(function (l) {
      return '<span class="lvl" data-lvl="' + l.n + '">' + esc(l.name) + '</span>';
    }).join('');
    var depts = (S.catalog.departments || []).map(function (d) {
      return '<div class="dept off" data-dept="' + d.id + '"><div class="hex">' + esc(d.code) + '</div>'
        + '<h3>' + esc(d.name) + '</h3><p class="en">' + esc(d.en) + '</p><span class="st">اختار المستوى أولًا</span></div>';
    }).join('');

    $app.innerHTML = mobNav() + '<section class="screen active"><div class="shell picker">'
      + '<span class="pbadge">' + esc(S.site.faculty) + '</span>'
      + '<h1>اختار <em>مستواك وتخصصك</em></h1>'
      + '<p class="psub">' + esc(S.site.tagline) + '. اختار مرة واحدة، وهنفتكر اختيارك على جهازك.</p>'
      + '<div class="step"><div class="step-t"><b>1</b><span>المستوى الدراسي</span><small>اختار مستواك</small></div><div class="lvls">' + lvls + '</div></div>'
      + '<div class="step"><div class="step-t"><b>2</b><span>التخصص</span><small>اختار تخصصك</small></div><div class="depts">' + depts + '</div></div>'
      + '<div class="go"><button id="gobtn" disabled>دخول المكتبة</button><p>تقدر تغيّر المستوى أو التخصص في أي وقت من الشريط الجانبي.</p></div>'
      + '</div></section>';

    var lvlEls = Array.prototype.slice.call(document.querySelectorAll('.lvl'));
    var deptEls = Array.prototype.slice.call(document.querySelectorAll('.dept'));
    var btn = document.getElementById('gobtn');

    function refresh() {
      deptEls.forEach(function (el) {
        var id = el.dataset.dept;
        var e = pick.level ? entryFor(pick.level, id) : null;
        var st = el.querySelector('.st');
        el.classList.remove('off', 'pick', 'on');
        if (!pick.level) { el.classList.add('off'); st.textContent = 'اختار المستوى أولًا'; }
        else if (e) {
          el.classList.add('pick'); if (pick.dept === id) el.classList.add('on');
          var n = S.counts[e.path] || 0;
          st.textContent = 'متاح الآن' + (n ? ' · ' + n + ' مصدر' : '');
        } else { el.classList.add('off'); st.textContent = 'قريبًا'; }
      });
      var ok = pick.level && pick.dept && entryFor(pick.level, pick.dept);
      btn.className = ok ? 'on' : '';
      btn.disabled = !ok;
      lvlEls.forEach(function (x) { x.classList.toggle('on', +x.dataset.lvl === pick.level); });
    }
    lvlEls.forEach(function (el) {
      el.addEventListener('click', function () { pick.level = +el.dataset.lvl; pick.dept = null; refresh(); });
    });
    deptEls.forEach(function (el) {
      el.addEventListener('click', function () { if (!el.classList.contains('pick')) return; pick.dept = el.dataset.dept; refresh(); });
    });
    btn.addEventListener('click', function () {
      if (!entryFor(pick.level, pick.dept)) return;
      S.choice = { level: pick.level, dept: pick.dept };
      lsSet('mada:choice', S.choice);
      loadLibrary().then(function () { location.hash = '#/space'; });
    });
    refresh();
  }

  /* ---------- dashboard ---------- */
  function ring(pct) {
    var off = Math.round(440 * (1 - pct / 100));
    return '<svg width="150" height="150" viewBox="0 0 168 168">'
      + '<circle cx="84" cy="84" r="76" fill="none" stroke="rgba(182,154,104,.18)" stroke-width="12"/>'
      + '<circle cx="84" cy="84" r="70" fill="none" stroke="rgba(20,40,63,.1)" stroke-width="7"/>'
      + '<circle cx="84" cy="84" r="70" fill="none" stroke="#b69a68" stroke-width="7" stroke-linecap="round" stroke-dasharray="440" stroke-dashoffset="' + off + '"/>'
      + '</svg>';
  }
  function activityBars() {
    var days = ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'];
    var now = new Date(); now.setHours(0, 0, 0, 0);
    var counts = [0, 0, 0, 0, 0, 0, 0];
    Object.keys(S.progress).forEach(function (k) {
      var ts = S.progress[k]; if (typeof ts !== 'number') return;
      var d = Math.floor((now.getTime() - new Date(ts).setHours(0, 0, 0, 0)) / 86400000);
      if (d >= 0 && d < 7) counts[6 - d]++;
    });
    var max = Math.max.apply(null, counts.concat([1]));
    var html = '';
    for (var i = 0; i < 7; i++) {
      var h = counts[i] ? Math.max(8, Math.round(counts[i] / max * 82)) : 6;
      html += '<div class="bar-col"><div class="bar' + (i === 6 ? ' today' : '') + '" style="height:' + h + '%"></div><small>' + days[i] + '</small></div>';
    }
    return html;
  }
  function todayLabel() {
    var d = new Date();
    var wd = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'][d.getDay()];
    var mo = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'][d.getMonth()];
    return wd + ', ' + pad(d.getDate()) + ' ' + mo + ' ' + d.getFullYear();
  }
  function renderSpace() {
    if (!S.choice || !entryFor(S.choice.level, S.choice.dept)) { location.hash = '#/start'; return; }
    renderChrome('space');
    var t = totals();
    var nx = nextUp();
    var d = deptOf(S.choice.dept);

    var cont = '';
    if (nx) {
      var p = subjProgress(nx.si);
      var href = itemHref(nx.it);
      cont = '<div class="course-feature"><div class="course-art"></div><div class="course-info">'
        + '<small class="en">' + esc(codeOf(nx.s.name, nx.si)) + ' / ' + esc(nx.g.name).slice(0, 40) + '</small>'
        + '<h3>' + esc(nx.it.title) + '</h3><p>' + esc(nx.s.name) + ' — ' + esc(nx.s.description || '') + '</p>'
        + '<div class="progress"><i style="width:' + p.pct + '%"></i></div>'
        + '<div class="course-foot"><span>' + p.pct + '% مكتمل</span><a href="' + esc(href) + '" target="_blank" rel="noopener" style="color:var(--gold)">افتح المصدر ↗</a></div>'
        + '</div></div>';
    } else {
      cont = '<p class="empty">خلصت كل المحتوى المتاح. تمام!</p>';
    }

    var minis = (S.lib.subjects || []).map(function (s, i) {
      var p = subjProgress(i);
      return '<div class="course-mini" data-go="#/subject/' + i + '"><span class="course-icon">' + esc(codeOf(s.name, i)) + '</span>'
        + '<div><strong>' + esc(s.name) + '</strong><small>' + esc(s.description || '') + '</small></div><em class="en">' + p.pct + '%</em></div>';
    }).join('');

    $app.innerHTML = mobNav() + '<section class="screen active"><div class="workspace">'
      + sideHtml('overview')
      + '<div class="work-main"><div class="work-top"><div class="crumb">MADA / YOUR SPACE / OVERVIEW</div>'
      + '<div class="user-chip"><span>' + esc(d ? d.name : '') + '</span><span class="avatar">م</span></div></div>'
      + '<div class="greeting"><div><div class="section-kicker">' + todayLabel() + '</div><h1>أهلًا بك في مساحتك.</h1>'
      + '<p>خطوة صغيرة اليوم تصنع مدى أبعد غدًا.</p></div>'
      + '<div class="term">' + esc(levelName(S.choice.level)) + '<br><b class="en">' + esc(S.site.year) + ' / ' + esc(S.site.year + 1) + '</b></div></div>'
      + '<div class="dashboard-grid">'
      + '<div><div class="panel"><div class="panel-head"><h3>تابع من حيث وصلت</h3><a href="#/library">كل المواد ↗</a></div>' + cont + '</div>'
      + '<div class="panel"><div class="panel-head"><h3>مساراتك الدراسية</h3><a href="#/library">عرض الكل ↗</a></div>' + minis + '</div></div>'
      + '<div><div class="panel"><div class="panel-head"><h3>تقدمك الكلي</h3><span class="en" style="font:11px Manrope;color:var(--gold)">' + t.pct + '%</span></div>'
      + '<div style="display:flex;align-items:center;gap:18px"><div style="position:relative;width:150px;height:150px;flex:none">' + ring(t.pct)
      + '<div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center"><div><b style="font:600 26px Manrope;display:block">' + t.pct + '%</b><span style="font-size:9px;color:var(--muted)">مكتمل</span></div></div></div>'
      + '<div style="font-size:10px;color:var(--muted);line-height:2.2"><div><b style="font:600 15px Manrope;color:var(--ink)">' + t.done + '</b> من ' + t.items + ' مصدر</div>'
      + '<div>' + t.subjects + ' مواد · ' + t.groups + ' قسم</div><div>' + t.pdfs + ' ملف PDF</div></div></div></div>'
      + '<div class="panel"><div class="panel-head"><h3>نشاطك هذا الأسبوع</h3><span class="en" style="font-size:9px;color:var(--muted)">COMPLETED / DAY</span></div>'
      + '<div class="activity">' + activityBars() + '</div>'
      + '<p style="font-size:10px;color:var(--muted);margin:14px 0 0">' + (t.done ? 'أحسنت! أنت تحافظ على وتيرة تعلم جيدة.' : 'علّم أول مصدر خلصته وابدأ سلسلة إنجازك.') + '</p></div>'
      + '<div class="panel"><div class="panel-head"><h3>نصيحة اليوم</h3></div><p style="font-size:11px;color:var(--muted);line-height:2.2;margin:0">' + esc(S.site.tip) + '</p></div>'
      + '</div></div></div></div></section>';
    bindSide();
  }

  /* ---------- library ---------- */
  function renderLibrary() {
    if (!S.choice || !entryFor(S.choice.level, S.choice.dept)) { location.hash = '#/start'; return; }
    renderChrome('library');
    var d = deptOf(S.choice.dept);
    var items = (S.lib.subjects || []).map(function (s, i) {
      var n = 0, g = (s.groups || []).length;
      (s.groups || []).forEach(function (x) { n += (x.items || []).length; });
      return '<div class="catalog-item" data-go="#/subject/' + i + '"><span class="catalog-icon">' + esc(codeOf(s.name, i)) + '</span>'
        + '<div><strong>' + esc(s.name) + '</strong><small class="en">' + esc(codeOf(s.name, i)) + ' · ' + n + ' RESOURCES · ' + g + ' SECTIONS</small></div><em>↙</em></div>';
    }).join('');

    $app.innerHTML = mobNav() + '<section class="screen active"><div class="workspace">'
      + sideHtml('library')
      + '<div class="work-main"><div class="work-top"><div class="crumb">MADA / DISCOVER / LIBRARY</div>'
      + '<div class="user-chip"><span>مساحتك التعليمية</span><span class="avatar">م</span></div></div>'
      + '<div class="section-kicker">THE KNOWLEDGE COLLECTION / 01</div>'
      + '<h1 class="page-title">المكتبة الأكاديمية.</h1>'
      + '<p class="page-sub">مساحة مفتوحة للمحتوى التعليمي. اختر مسارك، وانتقل بين المواد والأقسام والمصادر.</p>'
      + '<div class="catalog-path">المكتبة <span>／</span> جامعة المنصورة الأهلية <span>／</span> كلية الهندسة <span>／</span> ' + esc(levelName(S.choice.level)) + ' <span>／</span> ' + esc(d ? d.name : '') + '</div>'
      + '<div class="catalog-hero"><div><div class="section-kicker">FEATURED COLLECTION</div>'
      + '<h2>' + esc(d ? d.name : '') + '</h2><p>' + esc(S.site.faculty) + ' · ' + esc(levelName(S.choice.level)) + '</p></div>'
      + '<div class="big-en">' + esc(d ? d.code : 'MADA') + '</div></div>'
(function () {
  'use strict';

  var $app = document.getElementById('app');
  var $top = document.getElementById('topbar');
  var $foot = document.getElementById('foot');

  var S = { site: null, catalog: null, lib: null, landingLib: null, choice: null, progress: {}, counts: {} };
  var PALETTE = ['#b69a68', '#315d83', '#718b78', '#8a7f9c', '#a2765f', '#5c7f8c', '#9c8460'];
  var CODE = { 'Math 1': 'M1', 'Physics 1': 'P1', 'Mechanics': 'ME', 'Computer Systems': 'CS', 'Engineering Chemistry': 'CH', 'English': 'EN', 'Principles of Engineering Manufacturing': 'MF' };

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fetchJSON(p) { return fetch(p).then(function (r) { if (!r.ok) throw new Error(p + ': ' + r.status); return r.json(); }); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function codeOf(name, i) { return CODE[name] || ('0' + (i + 1)); }
  function colorOf(i) { return PALETTE[i % PALETTE.length]; }
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(window.__tt); window.__tt = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  function deptOf(id) { return (S.catalog.departments || []).filter(function (d) { return d.id === id; })[0] || null; }
  function levelName(n) { var l = (S.catalog.levels || []).filter(function (x) { return x.n === n; })[0]; return l ? l.name : ('المستوى ' + n); }
  function entryFor(level, dept) {
    if (!S.catalog) return null;
    for (var i = 0; i < S.catalog.entries.length; i++) {
      var e = S.catalog.entries[i];
      if (e.level === level && e.dept === dept && e.status === 'available') return e;
    }
    return null;
  }

  /* ---------- progress ---------- */
  function progKey() { return 'mada:prog:' + S.choice.dept + ':' + S.choice.level; }
  function loadProgress() { S.progress = lsGet(progKey(), {}); }
  function key(si, gi, ii) { return si + '|' + gi + '|' + ii; }
  function isDone(k) { return !!S.progress[k]; }
  function toggle(k) { if (S.progress[k]) delete S.progress[k]; else S.progress[k] = Date.now(); lsSet(progKey(), S.progress); }
  function subjProgress(si) {
    var s = S.lib.subjects[si], total = 0, done = 0;
    (s.groups || []).forEach(function (g, gi) { (g.items || []).forEach(function (it, ii) { total++; if (S.progress[key(si, gi, ii)]) done++; }); });
    return { total: total, done: done, pct: total ? Math.round(done / total * 100) : 0 };
  }
  function totals() {
    var t = { items: 0, groups: 0, pdfs: 0, done: 0, subjects: (S.lib.subjects || []).length };
    (S.lib.subjects || []).forEach(function (s, si) {
      t.groups += (s.groups || []).length;
      (s.groups || []).forEach(function (g, gi) {
        (g.items || []).forEach(function (it, ii) {
          t.items++; if (it.file) t.pdfs++;
          if (S.progress[key(si, gi, ii)]) t.done++;
        });
      });
    });
    t.pct = t.items ? Math.round(t.done / t.items * 100) : 0;
    return t;
  }
  function nextUp() {
    for (var si = 0; si < S.lib.subjects.length; si++) {
      var s = S.lib.subjects[si];
      for (var gi = 0; gi < (s.groups || []).length; gi++) {
        for (var ii = 0; ii < (s.groups[gi].items || []).length; ii++) {
          if (!isDone(key(si, gi, ii))) return { si: si, gi: gi, ii: ii, s: s, g: s.groups[gi], it: s.groups[gi].items[ii] };
        }
      }
    }
    return null;
  }
  function itemKind(it) {
    if (it.file) return ['PDF', 'ملف'];
    var u = it.url || '';
    if (/youtube|youtu\.be/.test(u)) return ['▶', 'فيديو'];
    if (/drive\.google/.test(u)) return ['DR', 'درايف'];
    return ['↗', 'رابط'];
  }
  function itemHref(it) { return it.file || it.url || '#'; }

  /* ---------- theme ---------- */
  var SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>';
  function themeBtn() {
    var light = document.documentElement.dataset.theme !== 'dark';
    return '<button class="icon-btn" id="modebtn" aria-label="تبديل الوضع" title="تبديل الوضع">' + (light ? MOON : SUN) + '</button>';
  }
  function bindTheme() {
    var b = document.getElementById('modebtn');
    if (!b) return;
    b.onclick = function () {
      var el = document.documentElement;
      el.dataset.theme = el.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('mada:theme', el.dataset.theme); } catch (e) {}
      b.innerHTML = el.dataset.theme === 'dark' ? SUN : MOON;
    };
  }

  /* ---------- chrome ---------- */
  function brandHtml() {
    return '<a class="brand" href="#/" onclick="return true">'
      + '<span class="brandmark"><span>M</span></span>'
      + '<span><span class="brandname">MADA</span><span class="brandsub">مكتبة كلية الهندسة</span></span></a>';
  }
  function renderChrome(active) {
    var links = [
      ['#/', 'الرئيسية', 'home'],
      ['#/library', 'المكتبة', 'library'],
      ['#/space', 'مساحتي', 'space']
    ];
    $top.innerHTML = brandHtml()
      + '<nav class="nav" id="nav">' + links.map(function (l) {
        return '<a href="' + l[0] + '" class="' + (active === l[2] ? 'on' : '') + '">' + l[1] + '</a>';
      }).join('')
      + '<a href="' + esc(S.site.whatsapp) + '" target="_blank" rel="noopener">تواصل</a></nav>'
      + '<div class="nav-actions">'
      + '<div class="searchbox"><input id="q" placeholder="ابحث عن مادة أو محاضرة…" aria-label="بحث"><b>⌕</b></div>'
      + themeBtn()
      + '<a class="solid-btn" href="#/space">ادخل مساحتك ↗</a>'
      + '<button class="mobile-menu" id="mmenu" aria-label="القائمة">☰</button>'
      + '</div>';
    bindTheme();
    var mm = document.getElementById('mmenu');
    if (mm) mm.onclick = function () { document.getElementById('nav').classList.toggle('open'); };
    var q = document.getElementById('q');
    if (q) {
      q.value = window.__q || '';
      q.addEventListener('input', function () {
        window.__q = q.value.trim();
        if (window.__q.length >= 2) { if (location.hash.indexOf('#/search') !== 0) location.hash = '#/search'; }
        else if (location.hash.indexOf('#/search') === 0) { location.hash = '#/'; return; }
        if (location.hash.indexOf('#/search') === 0) renderSearch(window.__q);
      });
      q.addEventListener('keydown', function (e) { if (e.key === 'Escape') { q.value = ''; window.__q = ''; location.hash = '#/'; } });
    }
    var mob = document.getElementById('mobnav');
    if (mob) {
      mob.innerHTML = [['#/space', 'مساحتي'], ['#/library', 'المكتبة'], ['#/start', 'تغيير المستوى'], ['#/', 'الرئيسية']]
        .map(function (l) { return '<a href="' + l[0] + '">' + l[1] + '</a>'; }).join('');
    }
  }
  function renderFoot() {
    $foot.innerHTML = '<p class="disc">' + esc(S.site.disclaimer) + '</p>'
      + '<div class="frow"><span class="credit">© ' + esc(S.site.year) + ' — ' + esc(S.site.credit) + '</span>'
      + '<span><a href="' + esc(S.site.whatsapp) + '" target="_blank" rel="noopener">واتساب</a><a href="mailto:' + esc(S.site.email) + '">إيميل</a></span></div>';
  }
  function sideHtml(active) {
    var d = deptOf(S.choice.dept);
    return '<aside class="side">' + brandHtml()
      + '<div class="side-label">YOUR SPACE / مساحتك</div>'
      + '<div class="side-link ' + (active === 'overview' ? 'selected' : '') + '" data-go="#/space"><b>⌂</b> نظرة عامة</div>'
      + '<div class="side-link ' + (active === 'library' ? 'selected' : '') + '" data-go="#/library"><b>▤</b> المكتبة الأكاديمية</div>'
      + '<div class="side-link ' + (active === 'subject' ? 'selected' : '') + '" data-go="#/library"><b>◫</b> موادك الدراسية</div>'
      + '<div class="side-label">MADA / مدى</div>'
      + '<div class="side-link" data-go="#/"><b>⌂</b> الصفحة الرئيسية</div>'
      + '<div class="side-link" data-wa="1"><b>✆</b> تواصل معنا</div>'
      + '<div class="side-chip" data-go="#/start"><strong>' + esc(levelName(S.choice.level)) + ' · ' + esc(d ? d.name.replace('هندسة ', '') : '') + '</strong><small>تغيير المستوى أو التخصص ↗</small></div>'
      + '</aside>';
  }
  function bindSide() {
    document.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () { location.hash = el.dataset.go; });
    });
    document.querySelectorAll('[data-wa]').forEach(function (el) {
      el.addEventListener('click', function () { window.open(S.site.whatsapp, '_blank', 'noopener'); });
    });
  }
  function mobNav() { return '<div class="mobnav" id="mobnav"></div>'; }

  /* ---------- landing ---------- */
  function renderLanding() {
    renderChrome('home');
    var lib = S.landingLib || { subjects: [] };
    var nSubj = (lib.subjects || []).length;
    var nItems = 0;
    (lib.subjects || []).forEach(function (s) { (s.groups || []).forEach(function (g) { nItems += (g.items || []).length; }); });
    var nDept = (S.catalog.departments || []).length;
    var nLevel = (S.catalog.levels || []).length;

    var deptCards = (S.catalog.departments || []).map(function (d) {
      return '<div class="dept-card" data-go="#/start"><span class="code">' + esc(d.code) + '</span>'
        + '<div><h3>' + esc(d.name) + '</h3><p class="en">' + esc(d.en) + '</p></div><span class="arrow">↙</span></div>';
    }).join('');

    var subjLines = (lib.subjects || []).map(function (s, i) {
      var n = 0; (s.groups || []).forEach(function (g) { n += (g.items || []).length; });
      return '<div class="subject-line" data-go="#/subject/' + i + '"><span class="subject-num">' + pad(i + 1) + '</span>'
        + '<div><strong>' + esc(s.name) + '</strong><small class="en">' + esc(codeOf(s.name, i)) + ' · ' + n + ' RESOURCES</small></div><span class="arr">↙</span></div>';
    }).join('');

    $app.innerHTML = mobNav()
      + '<section class="screen active" id="landing">'
      + '<div class="shell hero">'
      + '<div class="hero-copy"><div class="eyebrow">AN INDEPENDENT LEARNING SPACE</div>'
      + '<h1>مساحة أوسع<br>للمعرفة.<br><em>مدى أبعد</em><br>للمستقبل.</h1>'
      + '<p class="hero-desc">محتوى كلية الهندسة كله في مكان واحد — محاضرات وشيتات وامتحانات، مرتبة بالمستوى والتخصص، وتوصلك للي محتاجه من غير ما تدور كتير.</p>'
      + '<div class="hero-ctas"><a class="solid-btn" href="#/space">اكتشف مساحتك ↗</a><a class="outline-btn" href="#/library">تصفّح المكتبة</a></div>'
      + '<div class="hero-meta"><div><strong class="en">' + nItems + '</strong><span>مصدر تعليمي</span></div>'
      + '<div><strong class="en">' + nSubj + '</strong><span>مادة دراسية</span></div>'
      + '<div><strong class="en">' + nDept + '</strong><span>تخصص هندسي</span></div></div></div>'
      + '<div class="hero-visual"><div class="hero-photo"><i></i><i></i></div><div class="hero-index">A NEW PERSPECTIVE ON LEARNING — ' + esc(S.site.year) + '</div>'
      + '<div class="hero-stamp">Learn<br>Beyond<br>Limits</div>'
      + '<div class="photo-caption"><small>THE MADA JOURNAL / 001</small><strong>المعرفة ليست وجهة.<br>إنها مدى.</strong></div></div>'
      + '</div>'
      + '<section class="manifesto"><div><div class="section-kicker">01 — THE IDEA</div><div class="manifesto-mark">M.</div></div>'
      + '<div><h2>التعليم أكبر من<br>مجرد شاشة ومحاضرة.</h2>'
      + '<p>كل طالب له طريقته في الفهم، ولكل معلومة سياقها. مدى مساحة مستقلة جمعنا فيها محتوى كلية الهندسة — محاضرات، شيتات، امتحانات ومراجع — مرتبة بطريقة تخلّيك توصل للي محتاجه من غير ما تدور كتير.</p>'
      + '<a class="outline-btn" style="border-color:#b69a68;color:#f8f5ee;margin-top:14px" href="#/library">اكتشف المكتبة ↗</a></div></section>'
      + '<section class="section shell"><div class="experience"><div class="experience-image"><b>M.</b><u></u></div>'
      + '<div class="experience-copy"><div class="section-kicker">02 — A BETTER WAY TO LEARN</div>'
      + '<h2>كل ما تحتاجه<br>لرحلة تعلّم<br>أكثر ترابطًا.</h2>'
      + '<p>من أول محاضرة لحد آخر امتحان، مصادرك وتقدمك في مكان واحد. اختار مستواك وتخصصك مرة واحدة، والباقي بيوصل بسرعة.</p>'
      + '<div class="feature-list">'
      + '<div class="feature-row"><span>مكتبة أكاديمية متصلة</span><span class="en">01 / 04</span></div>'
      + '<div class="feature-row"><span>محتوى مرتب بالمستوى والتخصص</span><span class="en">02 / 04</span></div>'
      + '<div class="feature-row"><span>محاضرات وملفات وشيتات وامتحانات</span><span class="en">03 / 04</span></div>'
      + '<div class="feature-row"><span>تتبّع تقدمك على جهازك</span><span class="en">04 / 04</span></div>'
      + '</div></div></div></section>'
      + '<section class="section shell"><div class="section-head"><div><div class="section-kicker">03 — EXPLORE KNOWLEDGE</div><h2>المعرفة تبدأ من هنا.</h2></div>'
      + '<p class="section-intro">ستة تخصصات هندسية وخمسة مستويات، منظمة لتوصل لما تبحث عنه دون أن تفقد متعة الاكتشاف.</p></div>'
      + '<div class="dept-strip">' + deptCards + '</div></section>'
      + '<section class="section shell"><div class="library-feature"><div><div class="section-kicker">04 — THE ACADEMIC LIBRARY</div>'
      + '<h2>مكتبة تتحرك<br>مع فضولك.</h2>'
      + '<p>ابدأ من مستواك وتخصصك، وانتقل بين المواد والأقسام. كل مادة لها محتواها وروابطها، وكل شيء له مكان واضح.</p>'
      + '<a class="solid-btn" style="display:inline-block;margin-top:12px" href="#/library">افتح المكتبة ↗</a></div>'
      + '<div class="subject-list">' + subjLines + '</div></div></section>'
      + '<section class="band"><div><div class="section-kicker">05 — GROWING EVERY TERM</div>'
      + '<h2>المكتبة بتكبر<br>مع كل ترم.</h2>'
      + '<p>المستوى الأول — هندسة الذكاء الاصطناعي متاح الآن بكل مواده. باقي المستويات والتخصصات بتنزل تدريجيًا، وكل محتوى جديد بيظهر هنا على طول.</p>'
      + '<a class="solid-btn" style="display:inline-block;margin-top:18px" href="#/start">اختار مستواك ↗</a></div>'
      + '<div class="band-seal"><div class="seal">MADA<br>EST. ' + esc(S.site.year) + '</div></div></section>'
      + '<section class="section shell"><div class="section-head"><div><div class="section-kicker">06 — MADA IN NUMBERS</div><h2>مساحة تتسع لكل فكرة.</h2></div>'
      + '<p class="section-intro">أرقام المكتبة كما هي الآن، وبتتحدث مع كل مادة جديدة.</p></div>'
      + '<div class="stats"><div class="stat"><strong class="en">' + nItems + '</strong><span>مصدر تعليمي</span></div>'
      + '<div class="stat"><strong class="en">' + nSubj + '</strong><span>مادة دراسية</span></div>'
      + '<div class="stat"><strong class="en">' + nLevel + '</strong><span>مستوى دراسي</span></div>'
      + '<div class="stat"><strong class="en">' + nDept + '</strong><span>تخصص هندسي</span></div></div></section>'
      + '<section class="closing"><h2>ابدأ من حيث أنت.<br>واكتشف إلى أين يمكن أن تصل.</h2><a class="solid-btn" href="#/space">ادخل إلى مدى ↗</a></section>'
      + '</section>';
    bindSide();
  }

  /* ---------- picker ---------- */
  function renderPicker() {
    renderChrome('');
    var pick = { level: S.choice ? S.choice.level : null, dept: S.choice ? S.choice.dept : null };
    var lvls = (S.catalog.levels || []).map(function (l) {
      return '<span class="lvl" data-lvl="' + l.n + '">' + esc(l.name) + '</span>';
    }).join('');
    var depts = (S.catalog.departments || []).map(function (d) {
      return '<div class="dept off" data-dept="' + d.id + '"><div class="hex">' + esc(d.code) + '</div>'
        + '<h3>' + esc(d.name) + '</h3><p class="en">' + esc(d.en) + '</p><span class="st">اختار المستوى أولًا</span></div>';
    }).join('');

    $app.innerHTML = mobNav() + '<section class="screen active"><div class="shell picker">'
      + '<span class="pbadge">' + esc(S.site.faculty) + '</span>'
      + '<h1>اختار <em>مستواك وتخصصك</em></h1>'
      + '<p class="psub">' + esc(S.site.tagline) + '. اختار مرة واحدة، وهنفتكر اختيارك على جهازك.</p>'
      + '<div class="step"><div class="step-t"><b>1</b><span>المستوى الدراسي</span><small>اختار مستواك</small></div><div class="lvls">' + lvls + '</div></div>'
      + '<div class="step"><div class="step-t"><b>2</b><span>التخصص</span><small>اختار تخصصك</small></div><div class="depts">' + depts + '</div></div>'
      + '<div class="go"><button id="gobtn" disabled>دخول المكتبة</button><p>تقدر تغيّر المستوى أو التخصص في أي وقت من الشريط الجانبي.</p></div>'
      + '</div></section>';

    var lvlEls = Array.prototype.slice.call(document.querySelectorAll('.lvl'));
    var deptEls = Array.prototype.slice.call(document.querySelectorAll('.dept'));
    var btn = document.getElementById('gobtn');

    function refresh() {
      deptEls.forEach(function (el) {
        var id = el.dataset.dept;
        var e = pick.level ? entryFor(pick.level, id) : null;
        var st = el.querySelector('.st');
        el.classList.remove('off', 'pick', 'on');
        if (!pick.level) { el.classList.add('off'); st.textContent = 'اختار المستوى أولًا'; }
        else if (e) {
          el.classList.add('pick'); if (pick.dept === id) el.classList.add('on');
          var n = S.counts[e.path] || 0;
          st.textContent = 'متاح الآن' + (n ? ' · ' + n + ' مصدر' : '');
        } else { el.classList.add('off'); st.textContent = 'قريبًا'; }
      });
      var ok = pick.level && pick.dept && entryFor(pick.level, pick.dept);
      btn.className = ok ? 'on' : '';
      btn.disabled = !ok;
      lvlEls.forEach(function (x) { x.classList.toggle('on', +x.dataset.lvl === pick.level); });
    }
    lvlEls.forEach(function (el) {
      el.addEventListener('click', function () { pick.level = +el.dataset.lvl; pick.dept = null; refresh(); });
    });
    deptEls.forEach(function (el) {
      el.addEventListener('click', function () { if (!el.classList.contains('pick')) return; pick.dept = el.dataset.dept; refresh(); });
    });
    btn.addEventListener('click', function () {
      if (!entryFor(pick.level, pick.dept)) return;
      S.choice = { level: pick.level, dept: pick.dept };
      lsSet('mada:choice', S.choice);
      loadLibrary().then(function () { location.hash = '#/space'; });
    });
    refresh();
  }

  /* ---------- dashboard ---------- */
  function ring(pct) {
    var off = Math.round(440 * (1 - pct / 100));
    return '<svg width="150" height="150" viewBox="0 0 168 168">'
      + '<circle cx="84" cy="84" r="76" fill="none" stroke="rgba(182,154,104,.18)" stroke-width="12"/>'
      + '<circle cx="84" cy="84" r="70" fill="none" stroke="rgba(20,40,63,.1)" stroke-width="7"/>'
      + '<circle cx="84" cy="84" r="70" fill="none" stroke="#b69a68" stroke-width="7" stroke-linecap="round" stroke-dasharray="440" stroke-dashoffset="' + off + '"/>'
      + '</svg>';
  }
  function activityBars() {
    var days = ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'];
    var now = new Date(); now.setHours(0, 0, 0, 0);
    var counts = [0, 0, 0, 0, 0, 0, 0];
    Object.keys(S.progress).forEach(function (k) {
      var ts = S.progress[k]; if (typeof ts !== 'number') return;
      var d = Math.floor((now.getTime() - new Date(ts).setHours(0, 0, 0, 0)) / 86400000);
      if (d >= 0 && d < 7) counts[6 - d]++;
    });
    var max = Math.max.apply(null, counts.concat([1]));
    var html = '';
    for (var i = 0; i < 7; i++) {
      var h = counts[i] ? Math.max(8, Math.round(counts[i] / max * 82)) : 6;
      html += '<div class="bar-col"><div class="bar' + (i === 6 ? ' today' : '') + '" style="height:' + h + '%"></div><small>' + days[i] + '</small></div>';
    }
    return html;
  }
  function todayLabel() {
    var d = new Date();
    var wd = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'][d.getDay()];
    var mo = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'][d.getMonth()];
    return wd + ', ' + pad(d.getDate()) + ' ' + mo + ' ' + d.getFullYear();
  }
  function renderSpace() {
    if (!S.choice || !entryFor(S.choice.level, S.choice.dept)) { location.hash = '#/start'; return; }
    renderChrome('space');
    var t = totals();
    var nx = nextUp();
    var d = deptOf(S.choice.dept);

    var cont = '';
    if (nx) {
      var p = subjProgress(nx.si);
      var href = itemHref(nx.it);
      cont = '<div class="course-feature"><div class="course-art"></div><div class="course-info">'
        + '<small class="en">' + esc(codeOf(nx.s.name, nx.si)) + ' / ' + esc(nx.g.name).slice(0, 40) + '</small>'
        + '<h3>' + esc(nx.it.title) + '</h3><p>' + esc(nx.s.name) + ' — ' + esc(nx.s.description || '') + '</p>'
        + '<div class="progress"><i style="width:' + p.pct + '%"></i></div>'
        + '<div class="course-foot"><span>' + p.pct + '% مكتمل</span><a href="' + esc(href) + '" target="_blank" rel="noopener" style="color:var(--gold)">افتح المصدر ↗</a></div>'
        + '</div></div>';
    } else {
      cont = '<p class="empty">خلصت كل المحتوى المتاح. تمام!</p>';
    }

    var minis = (S.lib.subjects || []).map(function (s, i) {
      var p = subjProgress(i);
      return '<div class="course-mini" data-go="#/subject/' + i + '"><span class="course-icon">' + esc(codeOf(s.name, i)) + '</span>'
        + '<div><strong>' + esc(s.name) + '</strong><small>' + esc(s.description || '') + '</small></div><em class="en">' + p.pct + '%</em></div>';
    }).join('');

    $app.innerHTML = mobNav() + '<section class="screen active"><div class="workspace">'
      + sideHtml('overview')
      + '<div class="work-main"><div class="work-top"><div class="crumb">MADA / YOUR SPACE / OVERVIEW</div>'
      + '<div class="user-chip"><span>' + esc(d ? d.name : '') + '</span><span class="avatar">م</span></div></div>'
      + '<div class="greeting"><div><div class="section-kicker">' + todayLabel() + '</div><h1>أهلًا بك في مساحتك.</h1>'
      + '<p>خطوة صغيرة اليوم تصنع مدى أبعد غدًا.</p></div>'
      + '<div class="term">' + esc(levelName(S.choice.level)) + '<br><b class="en">' + esc(S.site.year) + ' / ' + esc(S.site.year + 1) + '</b></div></div>'
      + '<div class="dashboard-grid">'
      + '<div><div class="panel"><div class="panel-head"><h3>تابع من حيث وصلت</h3><a href="#/library">كل المواد ↗</a></div>' + cont + '</div>'
      + '<div class="panel"><div class="panel-head"><h3>مساراتك الدراسية</h3><a href="#/library">عرض الكل ↗</a></div>' + minis + '</div></div>'
      + '<div><div class="panel"><div class="panel-head"><h3>تقدمك الكلي</h3><span class="en" style="font:11px Manrope;color:var(--gold)">' + t.pct + '%</span></div>'
      + '<div style="display:flex;align-items:center;gap:18px"><div style="position:relative;width:150px;height:150px;flex:none">' + ring(t.pct)
      + '<div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center"><div><b style="font:600 26px Manrope;display:block">' + t.pct + '%</b><span style="font-size:9px;color:var(--muted)">مكتمل</span></div></div></div>'
      + '<div style="font-size:10px;color:var(--muted);line-height:2.2"><div><b style="font:600 15px Manrope;color:var(--ink)">' + t.done + '</b> من ' + t.items + ' مصدر</div>'
      + '<div>' + t.subjects + ' مواد · ' + t.groups + ' قسم</div><div>' + t.pdfs + ' ملف PDF</div></div></div></div>'
      + '<div class="panel"><div class="panel-head"><h3>نشاطك هذا الأسبوع</h3><span class="en" style="font-size:9px;color:var(--muted)">COMPLETED / DAY</span></div>'
      + '<div class="activity">' + activityBars() + '</div>'
      + '<p style="font-size:10px;color:var(--muted);margin:14px 0 0">' + (t.done ? 'أحسنت! أنت تحافظ على وتيرة تعلم جيدة.' : 'علّم أول مصدر خلصته وابدأ سلسلة إنجازك.') + '</p></div>'
      + '<div class="panel"><div class="panel-head"><h3>نصيحة اليوم</h3></div><p style="font-size:11px;color:var(--muted);line-height:2.2;margin:0">' + esc(S.site.tip) + '</p></div>'
      + '</div></div></div></div></section>';
    bindSide();
  }

  /* ---------- library ---------- */
  function renderLibrary() {
    if (!S.choice || !entryFor(S.choice.level, S.choice.dept)) { location.hash = '#/start'; return; }
    renderChrome('library');
    var d = deptOf(S.choice.dept);
    var items = (S.lib.subjects || []).map(function (s, i) {
      var n = 0, g = (s.groups || []).length;
      (s.groups || []).forEach(function (x) { n += (x.items || []).length; });
      return '<div class="catalog-item" data-go="#/subject/' + i + '"><span class="catalog-icon">' + esc(codeOf(s.name, i)) + '</span>'
        + '<div><strong>' + esc(s.name) + '</strong><small class="en">' + esc(codeOf(s.name, i)) + ' · ' + n + ' RESOURCES · ' + g + ' SECTIONS</small></div><em>↙</em></div>';
    }).join('');

    $app.innerHTML = mobNav() + '<section class="screen active"><div class="workspace">'
      + sideHtml('library')
      + '<div class="work-main"><div class="work-top"><div class="crumb">MADA / DISCOVER / LIBRARY</div>'
      + '<div class="user-chip"><span>مساحتك التعليمية</span><span class="avatar">م</span></div></div>'
      + '<div class="section-kicker">THE KNOWLEDGE COLLECTION / 01</div>'
      + '<h1 class="page-title">المكتبة الأكاديمية.</h1>'
      + '<p class="page-sub">مساحة مفتوحة للمحتوى التعليمي. اختر مسارك، وانتقل بين المواد والأقسام والمصادر.</p>'
      + '<div class="catalog-path">المكتبة <span>／</span> جامعة المنصورة الأهلية <span>／</span> كلية الهندسة <span>／</span> ' + esc(levelName(S.choice.level)) + ' <span>／</span> ' + esc(d ? d.name : '') + '</div>'
      + '<div class="catalog-hero"><div><div class="section-kicker">FEATURED COLLECTION</div>'
      + '<h2>' + esc(d ? d.name : '') + '</h2><p>' + esc(S.site.faculty) + ' · ' + esc(levelName(S.choice.level)) + '</p></div>'
      + '<div class="big-en">' + esc(d ? d.code : 'MADA') + '</div></div>'
      + '<div class="panel-head"><h3>مواد ' + esc(levelName(S.choice.level)) + '</h3><span class="en" style="font-size:10px;color:var(--muted)">' + (S.lib.subjects || []).length + ' SUBJECTS</span></div>'
      + '<div class="catalog-grid">' + items + '</div>'
      + '</div></div></section>';
    bindSide();
  }

  /* ---------- subject ---------- */
  function renderSubject(si) {
    var s = (S.lib.subjects || [])[si];
    if (!s) { location.hash = '#/library'; return; }
    renderChrome('library');
    var p = subjProgress(si);
    var nPdf = 0;
    (s.groups || []).forEach(function (g) { (g.items || []).forEach(function (it) { if (it.file) nPdf++; }); });

    var groups = (s.groups || []).map(function (g, gi) {
      var rows = (g.items || []).map(function (it, ii) {
        var k = key(si, gi, ii), kd = itemKind(it), done = isDone(k);
        return '<div class="resource-row' + (done ? ' done' : '') + '">'
          + '<span class="chk" data-k="' + k + '"><svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg></span>'
          + '<div><strong>' + esc(it.title) + '</strong><small>' + kd[1] + (it.file ? ' · ملف مرفوع' : '') + '</small></div>'
          + '<span class="resource-type">' + kd[0] + '</span>'
          + '<a class="tag" href="' + esc(itemHref(it)) + '" target="_blank" rel="noopener">فتح ↗</a></div>';
      }).join('');
      return '<div class="panel"><div class="panel-head"><h3>' + esc(g.name) + '</h3><span class="en" style="font-size:10px;color:var(--muted)">' + (g.items || []).length + ' ITEMS</span></div>' + rows + '</div>';
    }).join('');

    $app.innerHTML = mobNav() + '<section class="screen active"><div class="workspace">'
      + sideHtml('subject')
      + '<div class="work-main"><div class="work-top"><div class="crumb">LIBRARY / ' + esc(codeOf(s.name, si)) + ' / ' + esc(levelName(S.choice.level)).toUpperCase() + '</div>'
      + '<div class="user-chip"><span><a href="#/library" style="color:var(--gold)">‹ رجوع للمكتبة</a></span><span class="avatar">م</span></div></div>'
      + '<div class="subject-hero"><div class="subject-copy"><div class="eyebrow">SUBJECT / ' + pad(si + 1) + '</div>'
      + '<h1>' + esc(s.name) + '</h1><p>' + esc(s.description || '') + '</p>'
      + '<div class="subject-meta"><span class="en">' + p.total + ' RESOURCES</span><span class="en">' + (s.groups || []).length + ' SECTIONS</span>'
      + (nPdf ? '<span class="en">' + nPdf + ' PDF</span>' : '') + '<span>' + p.pct + '% مكتمل</span></div></div>'
      + '<div class="subject-photo"></div></div>'
      + '<div class="panel" style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap">'
      + '<div style="flex:1;min-width:200px"><div class="panel-head" style="margin-bottom:10px"><h3 style="font-size:12px">تقدمك في المادة</h3><span class="en" style="font:14px Manrope;color:var(--gold)">' + p.pct + '%</span></div>'
      + '<div class="progress" style="margin:0"><i style="width:' + p.pct + '%"></i></div></div>'
      + '<span style="font-size:10px;color:var(--muted)">' + p.done + ' من ' + p.total + ' مصدر مكتمل</span></div>'
      + groups
      + '</div></div></section>';

    document.querySelectorAll('.chk').forEach(function (el) {
      el.addEventListener('click', function () { toggle(el.dataset.k); renderSubject(si); });
    });
    bindSide();
  }

  /* ---------- search ---------- */
  function renderSearch(q) {
    renderChrome('library');
    var res = [];
    var lib = S.lib || S.landingLib || { subjects: [] };
    (lib.subjects || []).forEach(function (s, si) {
      (s.groups || []).forEach(function (g, gi) {
        (g.items || []).forEach(function (it, ii) {
          var hay = (it.title || '') + ' ' + (s.name || '') + ' ' + (g.name || '') + ' ' + (s.description || '');
          if (hay.toLowerCase().indexOf((q || '').toLowerCase()) > -1) res.push({ si: si, s: s, g: g, it: it });
        });
      });
    });
    var rows = res.slice(0, 80).map(function (r) {
      var kd = itemKind(r.it);
      return '<div class="resource-row"><span class="resource-type">' + kd[0] + '</span>'
        + '<div><strong>' + esc(r.it.title) + '</strong><small>' + esc(r.s.name) + ' · ' + esc(r.g.name) + '</small></div>'
        + '<span class="resource-type" style="background:none;border:1px solid var(--line)">' + kd[1] + '</span>'
        + '<a class="tag" href="' + esc(itemHref(r.it)) + '" target="_blank" rel="noopener">فتح ↗</a></div>';
    }).join('');
    $app.innerHTML = mobNav() + '<section class="screen active"><div class="workspace">'
      + sideHtml('library')
      + '<div class="work-main"><div class="work-top"><div class="crumb">MADA / SEARCH</div><div class="user-chip"><span class="avatar">م</span></div></div>'
      + '<div class="section-kicker">SEARCH RESULTS</div><h1 class="page-title">نتائج البحث: ' + esc(q) + '</h1>'
      + '<p class="page-sub">' + res.length + ' نتيجة في مواد ' + esc(levelName(S.choice.level)) + '.</p>'
      + '<div class="panel" style="margin-top:20px">' + (rows || '<p class="empty">لا توجد نتائج مطابقة. جرّب كلمة تانية.</p>') + '</div>'
      + '</div></div></section>';
    bindSide();
  }

  /* ---------- routing ---------- */
  function loadLibrary() {
    var e = entryFor(S.choice.level, S.choice.dept);
    if (!e) return Promise.reject('no entry');
    return fetchJSON(e.path).then(function (lib) { S.lib = lib; loadProgress(); });
  }
  function needChoice() {
    if (!S.choice || !entryFor(S.choice.level, S.choice.dept)) { location.hash = '#/start'; return true; }
    return false;
  }
  function route() {
    var h = location.hash || '#/';
    if (h.indexOf('#/search') === 0) {
      if (!S.lib) { if (needChoice()) return; loadLibrary().then(function () { renderSearch(window.__q || ''); }); return; }
      renderSearch(window.__q || '');
      return;
    }
    if (h.indexOf('#/start') === 0) { renderPicker(); return; }
    if (h.indexOf('#/library') === 0 || h.indexOf('#/subject/') === 0) {
      if (needChoice()) return;
      if (!S.lib) { loadLibrary().then(route).catch(function () { $app.innerHTML = '<p class="empty">تعذر تحميل المحتوى.</p>'; }); return; }
      if (h.indexOf('#/subject/') === 0) { renderSubject(parseInt(h.split('/')[2], 10)); return; }
      renderLibrary();
      return;
    }
    if (h.indexOf('#/space') === 0) {
      if (needChoice()) return;
      if (!S.lib) { loadLibrary().then(route).catch(function () {}); return; }
      renderSpace();
      return;
    }
    renderLanding();
  }
  window.addEventListener('hashchange', route);

  /* ---------- boot ---------- */
  S.choice = lsGet('mada:choice', null);
  Promise.all([fetchJSON('site.json'), fetchJSON('catalog.json')]).then(function (rs) {
    S.site = rs[0]; S.catalog = rs[1];
    document.title = S.site.brand + ' | ' + S.site.tagline;
    S.counts = {};
    var avail = (S.catalog.entries || []).filter(function (e) { return e.status === 'available'; });
    var jobs = (S.catalog.entries || []).map(function (e) {
      return fetchJSON(e.path).then(function (lib) {
        var n = 0; (lib.subjects || []).forEach(function (s) { (s.groups || []).forEach(function (g) { n += (g.items || []).length; }); });
        S.counts[e.path] = n;
        if (avail.length && e.path === avail[0].path) S.landingLib = lib;
      }).catch(function () {});
    });
    return Promise.all(jobs);
  }).then(function () {
    if (S.choice && entryFor(S.choice.level, S.choice.dept)) return loadLibrary().catch(function () {});
  }).then(function () {
    renderFoot();
    route();
  }).catch(function (err) {
    $app.innerHTML = '<div class="boot"><span class="bootmark">M.</span><p>تعذر تحميل الموقع. جرّب تحديث الصفحة.</p></div>';
  });
})();
