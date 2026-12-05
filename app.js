/* مدى — موقع ثابت. المحتوى من site.json / catalog.json / ai-1.json (قابل للتعديل من Pages CMS) */
(function () {
  'use strict';

  var $app = document.getElementById('app');
  var $top = document.getElementById('topbar');
  var $foot = document.getElementById('foot');

  var S = { site: null, catalog: null, lib: null, landingLib: null, choice: null, progress: {}, counts: {}, openGroups: {} };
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
  function termName(n) { return n === 2 ? 'الترم الثاني' : 'الترم الأول'; }
  function generalLabel() { return 'هندسة عامة'; }
  function choiceLabel() {
    var d = deptOf(S.choice.dept);
    return levelName(S.choice.level) + ' · ' + (d ? d.name : generalLabel()) + ' · ' + termName(S.choice.term || 1);
  }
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
  function progKey() { return 'mada:prog:' + S.choice.dept + ':' + S.choice.level + ':' + (S.choice.term || 1); }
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
      ['#/plan', 'خطتي', 'plan'],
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
      mob.innerHTML = [['#/plan', 'خطتي'], ['#/space', 'مساحتي'], ['#/library', 'المكتبة'], ['#/start', 'تغيير المستوى'], ['#/', 'الرئيسية']]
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
      + '<div class="side-link ' + (active === 'plan' ? 'selected' : '') + '" data-go="#/plan"><b>✎</b> خطة مذاكرة</div>'
      + '<div class="side-link ' + (active === 'subject' ? 'selected' : '') + '" data-go="#/library"><b>◫</b> موادك الدراسية</div>'
      + '<div class="side-label">MADA / مدى</div>'
      + '<div class="side-link" data-go="#/"><b>⌂</b> الصفحة الرئيسية</div>'
      + '<div class="side-link" data-wa="1"><b>✆</b> تواصل معنا</div>'
      + '<div class="side-chip" data-go="#/start"><strong>' + esc(levelName(S.choice.level)) + ' · ' + esc(d ? d.name.replace('هندسة ', '') : generalLabel()) + '</strong><small>' + esc(termName(S.choice.term || 1)) + ' · تغيير المستوى أو الترم ↗</small></div>'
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
    var pick = { level: S.choice ? S.choice.level : null, term: S.choice ? (S.choice.term || 1) : null };
    var lvls = (S.catalog.levels || []).map(function (l) {
      var e = entryFor(l.n, 'general');
      var n = e ? (S.counts[e.path] || 0) : 0;
      return '<span class="lvl" data-lvl="' + l.n + '">' + esc(l.name)
        + '<i class="lvl-n">' + (n ? 'متاح · ' + ar(n) + ' مصدر' : 'قريبًا') + '</i></span>';
    }).join('');
    var terms = '<span class="term-chip" data-term="1">الترم الأول<i>متاح الآن</i></span>'
      + '<span class="term-chip off" data-term="2">الترم الثاني<i>قريبًا</i></span>';
    var depts = (S.catalog.departments || []).map(function (d) {
      return '<div class="dept off" data-dept="' + d.id + '"><div class="hex">' + esc(d.code) + '</div>'
        + '<h3>' + esc(d.name) + '</h3><p class="en">' + esc(d.en) + '</p><span class="st">بعد المستوى صفر · قريبًا</span></div>';
    }).join('');

    $app.innerHTML = mobNav() + '<section class="screen active"><div class="shell picker">'
      + '<span class="pbadge">' + esc(S.site.faculty) + '</span>'
      + '<h1>ابدأ من <em>المستوى صفر</em></h1>'
      + '<p class="psub">كل مواد المستوى صفر — هندسة عامة — متاحة للجميع. التخصص بتختاره بعد كده، ومواد التخصصات هتنزل قريبًا.</p>'
      + '<div class="step"><div class="step-t"><b>1</b><span>المستوى الدراسي</span><small>هندسة عامة</small></div><div class="lvls">' + lvls + '</div></div>'
      + '<div class="step"><div class="step-t"><b>2</b><span>الترم</span><small>اختار الترم</small></div><div class="terms">' + terms + '</div></div>'
      + '<div class="step"><div class="step-t"><b>3</b><span>التخصص</span><small>بعد المستوى صفر</small></div><div class="depts">' + depts + '</div></div>'
      + '<div class="go"><button id="gobtn" disabled>دخول المكتبة</button><p>تقدر تغيّر الترم أو المستوى في أي وقت من الشريط الجانبي.</p></div>'
      + '</div></section>';

    var lvlEls = Array.prototype.slice.call(document.querySelectorAll('.lvl'));
    var termEls = Array.prototype.slice.call(document.querySelectorAll('.term-chip'));
    var btn = document.getElementById('gobtn');

    function refresh() {
      lvlEls.forEach(function (x) { x.classList.toggle('on', +x.dataset.lvl === pick.level); });
      termEls.forEach(function (x) { x.classList.toggle('on', !x.classList.contains('off') && +x.dataset.term === pick.term); });
      var ok = pick.level !== null && pick.term === 1 && entryFor(pick.level, 'general');
      btn.className = ok ? 'on' : '';
      btn.disabled = !ok;
    }
    lvlEls.forEach(function (el) {
      el.addEventListener('click', function () { pick.level = +el.dataset.lvl; refresh(); });
    });
    termEls.forEach(function (el) {
      el.addEventListener('click', function () {
        if (el.classList.contains('off')) { toast('الترم الثاني هينزل قريبًا'); return; }
        pick.term = +el.dataset.term; refresh();
      });
    });
    btn.addEventListener('click', function () {
      if (!entryFor(pick.level, 'general')) return;
      S.choice = { level: pick.level, dept: 'general', term: pick.term || 1 };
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
      + '<div class="user-chip"><span>' + esc(d ? d.name : generalLabel()) + '</span><span class="avatar">م</span></div></div>'
      + '<div class="greeting"><div><div class="section-kicker">' + todayLabel() + '</div><h1>أهلًا بك في مساحتك.</h1>'
      + '<p>خطوة صغيرة اليوم تصنع مدى أبعد غدًا.</p></div>'
      + '<div class="term">' + esc(levelName(S.choice.level)) + '<br><b>' + esc(termName(S.choice.term || 1)) + '</b></div></div>'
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
      + '<div class="catalog-path">المكتبة <span>／</span> جامعة المنصورة الأهلية <span>／</span> كلية الهندسة <span>／</span> ' + esc(levelName(S.choice.level)) + ' <span>／</span> ' + esc(d ? d.name : generalLabel()) + ' <span>／</span> ' + esc(termName(S.choice.term || 1)) + '</div>'
      + '<div class="catalog-hero"><div><div class="section-kicker">FEATURED COLLECTION</div>'
      + '<h2>' + esc(d ? d.name : generalLabel()) + '</h2><p>' + esc(S.site.faculty) + ' · ' + esc(levelName(S.choice.level)) + ' · ' + esc(termName(S.choice.term || 1)) + '</p></div>'
      + '<div class="big-en">' + esc(d ? d.code : 'GE') + '</div></div>'
      + '<div class="panel-head"><h3>مواد ' + esc(levelName(S.choice.level)) + '</h3><span class="en" style="font-size:10px;color:var(--muted)">' + (S.lib.subjects || []).length + ' SUBJECTS</span></div>'
      + '<div class="catalog-grid">' + items + '</div>'
      + '</div></div></section>';
    bindSide();
  }

  /* ---------- subject ---------- */
  var ICONS = {
    video: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M10 8.6l6 3.4-6 3.4z"/></svg>',
    pdf: '<svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
    drive: '<svg viewBox="0 0 24 24"><path d="M3 8a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
    link: '<svg viewBox="0 0 24 24"><path d="M10.5 13.5a4.5 4.5 0 0 0 6.4 0l2-2a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M13.5 10.5a4.5 4.5 0 0 0-6.4 0l-2 2a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg>'
  };
  function seriesKind(g) {
    var c = { video: 0, pdf: 0, drive: 0, link: 0 };
    (g.items || []).forEach(function (it) {
      if (it.file) c.pdf++;
      else if (/youtube|youtu\.be/.test(it.url || '')) c.video++;
      else if (/drive\.google/.test(it.url || '')) c.drive++;
      else c.link++;
    });
    var best = 'link', bn = -1;
    ['video', 'pdf', 'drive', 'link'].forEach(function (k) { if (c[k] > bn) { bn = c[k]; best = k; } });
    return best;
  }
  function seriesIcon(k) { return ICONS[k] || ICONS.link; }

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
      var gk = si + '#' + gi;
      var open = !!S.openGroups[gk];
      var n = (g.items || []).length;
      return '<div class="series-card' + (open ? ' open' : '') + '">'
        + '<button class="series-head" type="button" data-toggle="' + gk + '" aria-expanded="' + (open ? 'true' : 'false') + '">'
        + '<span class="series-ico">' + seriesIcon(seriesKind(g)) + '</span>'
        + '<span class="series-title">' + esc(g.name) + '</span>'
        + '<span class="series-count">' + ar(n) + ' عنصر</span>'
        + '<span class="series-plus" aria-hidden="true"></span>'
        + '</button>'
        + '<div class="series-body">' + rows + '</div>'
        + '</div>';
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
      + '<div class="series-grid">' + groups + '</div>'
      + '</div></div></section>';

    document.querySelectorAll('.chk').forEach(function (el) {
      el.addEventListener('click', function (e) { e.stopPropagation(); toggle(el.dataset.k); renderSubject(si); });
    });
    document.querySelectorAll('[data-toggle]').forEach(function (el) {
      el.addEventListener('click', function () {
        var gk = el.dataset.toggle;
        var card = el.parentNode;
        var isOpen = card.classList.toggle('open');
        el.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        if (isOpen) S.openGroups[gk] = true; else delete S.openGroups[gk];
      });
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


  /* ---------- study planner ---------- */
  var PLAN_KEY = 'mada:plan';
  var KIND_MIN = { 'فيديو': 18, 'PDF': 30, 'درايف': 25, 'رابط': 10 };

  function planCfg() { return lsGet(PLAN_KEY, { subjects: [], days: 7, hours: 2, start: '' }); }
  function saveCfg(c) { lsSet(PLAN_KEY, c); }
  function todayISO() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(iso, n) { var d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dayLabel(iso) {
    var d = new Date(iso + 'T00:00:00');
    var wd = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    var mo = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return wd[d.getDay()] + ' ' + ar(d.getDate()) + ' ' + mo[d.getMonth()];
  }
  function dayOpts(list, cur) {
    return list.map(function (n) { return '<option value="' + n + '"' + (+cur === n ? ' selected' : '') + '>' + ar(n) + ' أيام</option>'; }).join('');
  }
  function hourOpts(cur) {
    return [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6].map(function (n) {
      return '<option value="' + n + '"' + (+cur === n ? ' selected' : '') + '>' + ar(n) + ' ساعة</option>';
    }).join('');
  }
  function planUnits(sis) {
    var units = [];
    sis.forEach(function (si) {
      var s = (S.lib.subjects || [])[si]; if (!s) return;
      (s.groups || []).forEach(function (g, gi) {
        (g.items || []).forEach(function (it, ii) {
          var k = itemKind(it);
          units.push({
            si: si, gi: gi, ii: ii,
            subject: s.name, code: codeOf(s.name, si),
            group: g.name || '', title: it.title || 'مصدر',
            kind: k[0], kindName: k[1], min: KIND_MIN[k[1]] || 15
          });
        });
      });
    });
    return units;
  }
  function buildPlan(cfg) {
    var units = planUnits(cfg.subjects || []);
    var cap = Math.max(30, Math.round(cfg.hours * 60));
    var days = [], reviews = {}, ui = 0;
    var totalMin = units.reduce(function (a, u) { return a + u.min; }, 0);
    for (var d = 0; d < cfg.days; d++) {
      var tasks = [], used = 0, guard = 0;
      (reviews[d] || []).forEach(function (r) { if (used + r.min <= cap) { tasks.push(r); used += r.min; } });
      while (ui < units.length && guard < 300) {
        guard++;
        var u = units[ui];
        var hasStudy = tasks.some(function (t) { return t.type === 'study'; });
        if (used + u.min > cap && hasStudy) break;
        tasks.push({ type: 'study', u: u, min: u.min });
        used += u.min;
        [1, 3].forEach(function (off) {
          var target = d + off;
          if (target < cfg.days) {
            reviews[target] = reviews[target] || [];
            reviews[target].push({ type: 'review', min: 8, label: u.title, code: u.code, fromDay: d });
          }
        });
        ui++;
      }
      days.push({ tasks: tasks, used: used });
    }
    return { units: units, days: days, planned: ui, total: units.length, totalMin: totalMin, cap: cap };
  }
  function planResultHtml(cfg) {
    if (!cfg.subjects.length) return '<div class="plan-empty">اختار مادة واحدة على الأقل، وحدد وقتك، والخطة هتظهر هنا.</div>';
    var p = buildPlan(cfg);
    var plannedMin = 0;
    p.days.forEach(function (d) { d.tasks.forEach(function (t) { if (t.type === 'study') plannedMin += t.min; }); });
    var hoursAvail = Math.round(cfg.days * cfg.hours * 10) / 10;
    var needH = Math.round(p.totalMin / 6) / 10;
    var sum = '<div class="plan-sum">'
      + '<div><b class="en">' + ar(p.total) + '</b>موضوع</div>'
      + '<div><b class="en">' + ar(p.planned) + '</b>داخل الخطة</div>'
      + '<div><b class="en">' + ar(hoursAvail) + '</b>ساعة متاحة</div>'
      + '<div><b class="en">' + ar(needH) + '</b>ساعة مطلوبة</div>'
      + '</div>';
    var warn = '';
    if (p.planned < p.total) {
      var missing = Math.ceil((p.totalMin - plannedMin) / 60 * 10) / 10;
      var needDays = Math.ceil(p.totalMin / p.cap);
      warn = '<div class="plan-warn">الوقت اللي حددته مش كفاية لكل اللي اخترته — فاضل حوالي <b>' + ar(missing) + ' ساعة</b>. '
        + 'تحتاج ' + ar(needDays) + ' يوم بالمعدل ده، أو زوّد ساعة في اليوم، أو قلل المواد.</div>';
    }
    var daysHtml = p.days.map(function (d, i) {
      if (!d.tasks.length) return '';
      var dateIso = addDays(cfg.start, i);
      var tasks = d.tasks.map(function (t) {
        if (t.type === 'review') {
          return '<div class="plan-task rev"><span class="pt-kind">↺</span><div><b>مراجعة: ' + esc(t.label) + '</b>'
            + '<small>' + esc(t.code) + ' · مراجعة سريعة لما خلصته يوم ' + ar(t.fromDay + 1) + '</small></div>'
            + '<em class="en">' + ar(t.min) + ' د</em></div>';
        }
        var u = t.u, it = S.lib.subjects[u.si].groups[u.gi].items[u.ii];
        return '<div class="plan-task"><a class="pt-kind" href="' + esc(itemHref(it)) + '" target="_blank" rel="noopener">' + esc(u.kind) + '</a>'
          + '<div><b>' + esc(u.title) + '</b><small>' + esc(u.code) + ' · ' + esc(u.group).slice(0, 44) + '</small></div>'
          + '<em class="en">' + ar(u.min) + ' د</em></div>';
      }).join('');
      return '<div class="plan-day"><div class="plan-day-head"><span class="pd-num en">' + pad(i + 1) + '</span>'
        + '<div><strong>' + dayLabel(dateIso) + '</strong><small>اليوم ' + ar(i + 1) + ' · ' + ar(d.used) + ' دقيقة</small></div>'
        + '<em class="en">' + ar(d.used) + ' MIN</em></div><div class="plan-tasks">' + tasks + '</div></div>';
    }).join('');
    return sum + warn + '<div class="plan-actions"><button class="outline-btn" id="pcopy">انسخ الخطة</button>'
      + '<span class="en" style="font-size:10px;color:var(--muted)">' + ar(cfg.days) + ' DAYS · ' + ar(cfg.hours) + ' H/DAY</span></div>' + daysHtml;
  }
  function planText(cfg) {
    var p = buildPlan(cfg);
    var out = ['خطة مذاكرة — مدى', ''];
    p.days.forEach(function (d, i) {
      if (!d.tasks.length) return;
      out.push('اليوم ' + (i + 1) + ' — ' + dayLabel(addDays(cfg.start, i)));
      d.tasks.forEach(function (t) {
        if (t.type === 'review') out.push('  • مراجعة: ' + t.label + ' (8 د)');
        else out.push('  • ' + t.u.subject + ' — ' + t.u.title + ' (' + t.u.min + ' د)');
      });
      out.push('');
    });
    return out.join('\n');
  }
  function renderPlan() {
    renderChrome('plan');
    var cfg = planCfg();
    if (!cfg.start) cfg.start = todayISO();
    if (!cfg.days) cfg.days = 7;
    if (!cfg.hours) cfg.hours = 2;
    if (!cfg.subjects) cfg.subjects = [];

    var chips = (S.lib.subjects || []).map(function (s, i) {
      var n = 0; (s.groups || []).forEach(function (g) { n += (g.items || []).length; });
      var on = cfg.subjects.indexOf(i) >= 0;
      return '<button class="plan-chip ' + (on ? 'on' : '') + '" data-sub="' + i + '">' + esc(s.name) + '<i class="en">' + n + '</i></button>';
    }).join('');

    $app.innerHTML = mobNav() + '<section class="screen active"><div class="workspace">'
      + sideHtml('plan')
      + '<div class="work-main"><div class="work-top"><div class="crumb">MADA / YOUR SPACE / PLANNER</div>'
      + '<div class="user-chip"><span>خطة مذاكرة</span><span class="avatar">م</span></div></div>'
      + '<div class="section-kicker">STUDY PLANNER / 02</div>'
      + '<h1 class="page-title">خطة مذاكرة.</h1>'
      + '<p class="page-sub">قول عايز تذاكر إيه ومعاك قد إيه، ومدى يرتب لك يوم بيوم: تخلص إيه امتى، وتراجع إيه بعدها.</p>'
      + '<div class="plan-grid"><div class="panel plan-setup">'
      + '<div class="plan-step"><div class="plan-label"><b>1</b> المواد اللي عايز تذاكرها</div>'
      + '<div class="plan-chips">' + (chips || '<span class="plan-empty">مفيش مواد متاحة.</span>') + '</div></div>'
      + '<div class="plan-step"><div class="plan-label"><b>2</b> وقتك</div><div class="plan-row">'
      + '<label class="plan-field"><span>عدد الأيام</span><select id="pdays">' + dayOpts([3, 5, 7, 10, 14, 21, 30], cfg.days) + '</select></label>'
      + '<label class="plan-field"><span>ساعات في اليوم</span><select id="phours">' + hourOpts(cfg.hours) + '</select></label>'
      + '</div><div class="plan-row" style="margin-top:10px"><label class="plan-field"><span>تبدأ من</span>'
      + '<input type="date" id="pstart" value="' + esc(cfg.start) + '"></label></div></div>'
      + '<button class="solid-btn plan-go" id="pgo">حدّث الخطة ↗</button>'
      + '</div><div id="planout">' + planResultHtml(cfg) + '</div></div>'
      + '</div></div></section>';
    bindSide();

    document.querySelectorAll('.plan-chip').forEach(function (el) {
      el.onclick = function () {
        var i = parseInt(el.dataset.sub, 10);
        var k = cfg.subjects.indexOf(i);
        if (k >= 0) cfg.subjects.splice(k, 1); else cfg.subjects.push(i);
        cfg.subjects.sort(function (a, b) { return a - b; });
        saveCfg(cfg); renderPlan();
      };
    });
    var pd = document.getElementById('pdays'), ph = document.getElementById('phours'), ps = document.getElementById('pstart');
    if (pd) pd.onchange = function () { cfg.days = parseFloat(pd.value); saveCfg(cfg); renderPlan(); };
    if (ph) ph.onchange = function () { cfg.hours = parseFloat(ph.value); saveCfg(cfg); renderPlan(); };
    if (ps) ps.onchange = function () { cfg.start = ps.value || todayISO(); saveCfg(cfg); renderPlan(); };
    var go = document.getElementById('pgo');
    if (go) go.onclick = function () { renderPlan(); toast('الخطة اتحدثت'); };
    var cp = document.getElementById('pcopy');
    if (cp) cp.onclick = function () {
      var txt = planText(cfg);
      try {
        navigator.clipboard.writeText(txt).then(function () { toast('الخطة اتنسخت'); }, function () { toast('مش قادر أنسخ'); });
      } catch (e) { toast('مش قادر أنسخ'); }
    };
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
    if (h.indexOf('#/plan') === 0) {
      if (needChoice()) return;
      if (!S.lib) { loadLibrary().then(route).catch(function () { $app.innerHTML = '<p class="empty">تعذر تحميل المحتوى.</p>'; }); return; }
      renderPlan();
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
