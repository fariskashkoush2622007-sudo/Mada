/* مدى — static SPA. Brand and content come from data/*.json (editable via Pages CMS). */
(function(){
'use strict';
var $app = document.getElementById('app');
var $nav = document.getElementById('topnav');
var $foot = document.getElementById('foot');

var S = { site:null, catalog:null, lib:null, choice:null, progress:{}, route:'', subjectColors:{} };

/* ---------- helpers ---------- */
function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
function fetchJSON(p){ return fetch(p).then(function(r){ if(!r.ok) throw new Error(p+': '+r.status); return r.json(); }); }
function lsGet(k,d){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):d; }catch(e){ return d; } }
function lsSet(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }

function entryFor(level,dept){
  if(!S.catalog) return null;
  for(var i=0;i<S.catalog.entries.length;i++){
    var e=S.catalog.entries[i];
    if(e.level===level && e.dept===dept && e.status==='available') return e;
  }
  return null;
}
function deptOf(id){ return (S.catalog.departments||[]).filter(function(d){return d.id===id;})[0]||null; }
function levelName(n){ var l=(S.catalog.levels||[]).filter(function(x){return x.n===n;})[0]; return l?l.name:('المستوى '+n); }

var PALETTE = ['#c47dfa','#fbbf24','#34d399','#fb7185','#60a5fa','#a78bfa','#22d3ee','#f472b6'];
var SUBJ_CODES = ['M1','P1','ME','MF','CS','CH','EN','PH'];
function subjColor(i){ return PALETTE[i%PALETTE.length]; }
function subjCode(name,i){
  var map={'Math 1':'M1','Physics 1':'P1','Mechanics':'ME','Computer Systems':'CS','Engineering Chemistry':'CH','English':'EN','Principles of Engineering Manufacturing':'MF'};
  return map[name]||SUBJ_CODES[i%SUBJ_CODES.length];
}

/* ---------- progress (per device) ---------- */
function progKey(){ return 'mada:prog:'+S.choice.dept+':'+S.choice.level; }
function loadProgress(){ S.progress = lsGet(progKey(),{}); }
function itemKey(si,gi,ii){ return si+'|'+gi+'|'+ii; }
function isDone(k){ return !!S.progress[k]; }
function toggleDone(k){
  if(S.progress[k]) delete S.progress[k]; else S.progress[k]=Date.now();
  lsSet(progKey(),S.progress);
}
function counts(){
  var total=0,groups=0,pdfs=0,done=0,today=0;
  var dayStart=new Date(); dayStart.setHours(0,0,0,0);
  (S.lib.subjects||[]).forEach(function(s,si){
    groups += (s.groups||[]).length;
    (s.groups||[]).forEach(function(g,gi){
      (g.items||[]).forEach(function(it,ii){
        total++;
        if(it.file) pdfs++;
        var t=S.progress[itemKey(si,gi,ii)];
        if(t){ done++; if(t>=dayStart.getTime()) today++; }
      });
    });
  });
  return {total:total,groups:groups,pdfs:pdfs,done:done,today:today,subjects:(S.lib.subjects||[]).length};
}
function subjProgress(si){
  var s=S.lib.subjects[si],total=0,done=0;
  (s.groups||[]).forEach(function(g,gi){ (g.items||[]).forEach(function(it,ii){ total++; if(S.progress[itemKey(si,gi,ii)]) done++; }); });
  return {total:total,done:done,pct:total?Math.round(done/total*100):0};
}

/* ---------- theme ---------- */
function themeIcon(){
  var light=document.documentElement.dataset.theme==='light';
  return light
    ? '<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>'
    : '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
}
function bindTheme(){
  var b=document.getElementById('modebtn');
  if(b) b.onclick=function(){
    var el=document.documentElement;
    el.dataset.theme = el.dataset.theme==='light' ? 'dark' : 'light';
    try{ localStorage.setItem('mada:theme',el.dataset.theme); }catch(e){}
    b.innerHTML=themeIcon();
  };
}

/* ---------- chrome (nav + footer) ---------- */
function renderNav(active){
  var chip='';
  var d=S.choice&&deptOf(S.choice.dept);
  if(S.choice&&d) chip='<span class="deptchip" data-go="#/start">'+esc(levelName(S.choice.level).replace('المستوى ',''))+' · '+esc(d.name.replace('هندسة ',''))+'<small>تغيير</small></span>';
  $nav.innerHTML =
    '<a class="brand" href="#/"><i></i>'+esc(S.site.brand)+'</a>'
    +'<nav class="links"><a href="#/" class="'+(active==='home'?'on':'')+'">الرئيسية</a><a href="#/" data-anchor="subjects" class="'+(active==='subjects'?'on':'')+'">المكتبة</a><a href="'+esc(S.site.whatsapp)+'" target="_blank" rel="noopener">تواصل</a></nav>'
    +'<div class="search"><input id="q" placeholder="ابحث عن مادة أو محاضرة…"><b>⌕</b></div>'
    +chip
    +'<button class="modebtn" id="modebtn" aria-label="تبديل الوضع">'+themeIcon()+'</button>';
  bindTheme();
  var q=document.getElementById('q');
  if(q) q.addEventListener('input',function(){
    var v=q.value.trim();
    if(v.length>=2 && location.hash!=='#/search') location.hash='#/search';
    if(v.length<2 && location.hash==='#/search') location.hash='#/';
    if(location.hash==='#/search') renderSearch(v);
  });
  var anchor=$nav.querySelector('[data-anchor]');
  if(anchor) anchor.addEventListener('click',function(e){
    if(location.hash==='#/'||location.hash===''||location.hash==='#'){ e.preventDefault(); var t=document.getElementById('subjects'); if(t) t.scrollIntoView({behavior:'smooth'}); }
  });
  var chipEl=$nav.querySelector('.deptchip');
  if(chipEl) chipEl.addEventListener('click',function(){ location.hash='#/start'; });
}
function renderFoot(){
  $foot.innerHTML =
    '<p class="disc">'+esc(S.site.disclaimer)+'</p>'
    +'<div class="frow"><span>جميع الحقوق محفوظة © '+esc(S.site.brand)+' '+esc(S.site.year)+' · '+esc(S.site.credit)+'</span>'
    +'<span><a href="'+esc(S.site.whatsapp)+'" target="_blank" rel="noopener">واتساب</a><a href="mailto:'+esc(S.site.email)+'">إيميل</a></span></div>';
}

/* ---------- picker ---------- */
var pick = {level:null, dept:null};
function renderPicker(){
  renderNav('');
  pick = {level:null, dept:null};
  var lvls='', depts='';
  S.catalog.levels.forEach(function(l){ lvls+='<span class="lvl" data-lvl="'+l.n+'">'+esc(l.name)+'</span>'; });
  S.catalog.departments.forEach(function(d){
    depts+='<div class="dept off" data-dept="'+d.id+'">'
      +'<div class="hex" style="background:'+d.color+'24;color:'+d.color+'">'+esc(d.code)+'</div>'
      +'<h3>'+esc(d.name)+'</h3><p>'+esc(d.en)+'</p><span class="st soon">اختار المستوى أولًا</span></div>';
  });
  $app.innerHTML =
    '<div class="pwrap">'
    +'<span class="pbadge">'+esc(S.site.faculty)+'</span>'
    +'<h1>اختار <em>مستواك وتخصصك</em></h1>'
    +'<p class="psub">'+esc(S.site.tagline)+'. اختار مرة واحدة، وهنفتكر اختيارك على جهازك.</p>'
    +'<div class="panel">'
    +'<div class="step"><div class="t"><b>1</b><span>المستوى الدراسي</span><small>اختار مستواك</small></div><div class="lvls">'+lvls+'</div></div>'
    +'<div class="step"><div class="t"><b>2</b><span>التخصص</span><small>اختار تخصصك</small></div><div class="depts">'+depts+'</div></div>'
    +'</div>'
    +'<div class="go"><button id="gobtn" disabled>دخول المكتبة</button><p id="gohint">تقدر تغيّر المستوى أو التخصص في أي وقت من الشريط العلوي.</p></div>'
    +'</div>';
  bindPicker();
}
function bindPicker(){
  var lvlEls=$app.querySelectorAll('.lvl'), deptEls=$app.querySelectorAll('.dept');
  function refreshDepts(){
    deptEls.forEach(function(el){
      var id=el.dataset.dept;
      var d=deptOf(id);
      var e=pick.level?entryFor(pick.level,id):null;
      var st=el.querySelector('.st');
      el.classList.remove('off','pick','on');
      if(!pick.level){ el.classList.add('off'); st.className='st soon'; st.textContent='اختار المستوى أولًا'; }
      else if(e){ el.classList.add('pick'); if(pick.dept===id) el.classList.add('on');
        var n=entryCount(e); st.className='st ok'; st.textContent='متاح الآن'+(n?' · '+n+' محتوى':''); }
      else { el.classList.add('off'); st.className='st soon'; st.textContent='قريبًا'; }
    });
    var btn=document.getElementById('gobtn');
    var ok = pick.level && pick.dept && entryFor(pick.level,pick.dept);
    btn.className = ok?'on':'';
    btn.disabled = !ok;
  }
  lvlEls.forEach(function(el){
    el.addEventListener('click',function(){
      pick.level=parseInt(el.dataset.lvl,10); pick.dept=null;
      lvlEls.forEach(function(x){x.classList.toggle('on',x===el);});
      refreshDepts();
    });
  });
  deptEls.forEach(function(el){
    el.addEventListener('click',function(){
      if(!el.classList.contains('pick')) return;
      pick.dept=el.dataset.dept;
      refreshDepts();
    });
  });
  document.getElementById('gobtn').addEventListener('click',function(){
    if(!entryFor(pick.level,pick.dept)) return;
    S.choice={level:pick.level,dept:pick.dept};
    lsSet('mada:choice',S.choice);
    loadLibrary().then(function(){ location.hash='#/'; route(); });
  });
  refreshDepts();
}
function entryCount(e){ return S._counts&&S._counts[e.path]||0; }

/* ---------- journey SVG ---------- */
function journeySVG(pct){
  var nodes=[[120,300],[420,235],[720,170],[890,150]];
  var labels=[['البداية','ابدأ من هنا'],['الممارسة','حل التدريبات'],['الاختبارات','اختبارات وتحديات'],['الإتقان','وصلت للقمة']];
  var cols=['var(--em)','var(--am)','var(--cy)','var(--em)'];
  var cur = pct>=75?3:pct>=50?2:pct>=25?1:0;
  var g='';
  for(var i=0;i<4;i++){
    var big=i===cur, r=big?12:11, halo=big?30:26;
    g+='<circle cx="'+nodes[i][0]+'" cy="'+nodes[i][1]+'" r="'+halo+'" fill="'+cols[i]+'" opacity="0.14"/>'
      +'<circle cx="'+nodes[i][0]+'" cy="'+nodes[i][1]+'" r="'+r+'" fill="var(--nodefill)" stroke="'+cols[i]+'" stroke-width="'+(big?3:2.5)+'"/>';
  }
  g+='<path d="M890 138 L890 104 M890 104 l26 8 -26 8" fill="none" stroke="var(--em)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
  var t='';
  for(var j=0;j<4;j++){
    var ly=nodes[j][1]-38, sy=nodes[j][1]-20;
    if(j===0){ ly=nodes[0][1]-38; sy=nodes[0][1]+32; }
    if(j===3){ ly=nodes[3][1]+62; sy=nodes[3][1]+80; }
    t+='<text x="'+nodes[j][0]+'" y="'+ly+'" fill="var(--jink)" font-size="'+(j===3?18:17)+'" font-weight="'+(j===3?900:800)+'">'+labels[j][0]+'</text>'
      +'<text x="'+nodes[j][0]+'" y="'+sy+'" fill="'+(j===cur?'var(--em)':'var(--jmut)')+'" font-size="11.5"'+(j===cur?' font-weight="700"':'')+'>'+(j===cur?'أنت هنا الآن':labels[j][1])+'</text>';
  }
  return '<svg viewBox="0 0 1180 340" preserveAspectRatio="xMidYMid slice">'
    +'<defs>'
    +'<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--sky1)"/><stop offset=".55" stop-color="var(--sky2)"/><stop offset="1" stop-color="var(--sky3)"/></linearGradient>'
    +'<linearGradient id="jm1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--mtn1a)"/><stop offset="1" stop-color="var(--mtn1b)"/></linearGradient>'
    +'<linearGradient id="jm2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--mtn2a)"/><stop offset="1" stop-color="var(--mtn2b)"/></linearGradient>'
    +'<radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f5e9ff" stop-opacity=".9"/><stop offset=".4" stop-color="#c9a7f5" stop-opacity=".35"/><stop offset="1" stop-color="#c9a7f5" stop-opacity="0"/></radialGradient>'
    +'<radialGradient id="glowd" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff8dc" stop-opacity=".95"/><stop offset=".4" stop-color="#fde68a" stop-opacity=".4"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient>'
    +'</defs>'
    +'<rect width="1180" height="340" fill="url(#sky)"/>'
    +'<g class="night"><circle cx="610" cy="55" r="80" fill="url(#glow)"/><circle cx="610" cy="55" r="22" fill="#efe6ff" opacity=".9"/>'
    +'<g fill="#fff"><circle cx="120" cy="40" r="1.4" opacity=".8"/><circle cx="220" cy="80" r="1" opacity=".5"/><circle cx="340" cy="30" r="1.2" opacity=".7"/><circle cx="470" cy="66" r="1" opacity=".5"/><circle cx="560" cy="26" r="1.5" opacity=".8"/><circle cx="680" cy="70" r="1" opacity=".45"/><circle cx="760" cy="34" r="1.2" opacity=".6"/><circle cx="1060" cy="40" r="1" opacity=".5"/><circle cx="1120" cy="110" r="1.3" opacity=".6"/><circle cx="60" cy="110" r="1" opacity=".5"/><circle cx="410" cy="110" r="1" opacity=".4"/></g></g>'
    +'<g class="day"><circle cx="610" cy="55" r="80" fill="url(#glowd)"/><circle cx="610" cy="55" r="22" fill="#fff6d8" opacity=".95"/>'
    +'<g fill="#ffffff"><ellipse cx="180" cy="60" rx="46" ry="13" opacity=".8"/><ellipse cx="215" cy="52" rx="30" ry="10" opacity=".7"/><ellipse cx="960" cy="80" rx="52" ry="14" opacity=".75"/><ellipse cx="1000" cy="70" rx="30" ry="10" opacity=".65"/><ellipse cx="420" cy="105" rx="34" ry="9" opacity=".55"/></g></g>'
    +'<path d="M0 240 L140 150 L260 230 L400 130 L520 210 L660 120 L800 200 L950 110 L1090 190 L1180 140 L1180 340 L0 340 Z" fill="url(#jm1)"/>'
    +'<path d="M0 290 L180 210 L340 280 L520 190 L700 270 L880 185 L1040 260 L1180 210 L1180 340 L0 340 Z" fill="url(#jm2)"/>'
    +'<path d="M120 300 C 260 270, 320 250, 420 235 S 640 200, 720 170 S 810 182, 890 150" fill="none" stroke="var(--jpath)" stroke-width="2.5" stroke-dasharray="1 12" stroke-linecap="round" opacity=".9"/>'
    +'<g>'+g+'</g>'
    +'<g font-family="Tajawal" text-anchor="middle">'+t+'</g>'
    +'</svg>';
}

/* ---------- dashboard ---------- */
function ringSVG(pct){
  var off=Math.round(440*(1-pct/100));
  return '<svg width="168" height="168" viewBox="0 0 168 168">'
    +'<circle cx="84" cy="84" r="76" fill="none" stroke="var(--cy)" stroke-opacity=".1" stroke-width="14"/>'
    +'<circle cx="84" cy="84" r="70" fill="none" stroke="var(--bar)" stroke-width="9"/>'
    +'<circle cx="84" cy="84" r="70" fill="none" stroke="var(--cy)" stroke-width="9" stroke-linecap="round" stroke-dasharray="440" stroke-dashoffset="'+off+'" style="filter:drop-shadow(0 0 7px var(--glow-cy))"/>'
    +'<circle cx="84" cy="84" r="76" fill="none" stroke="var(--cy)" stroke-opacity=".3" stroke-width="2" stroke-dasharray="4 10"/>'
    +'</svg>';
}
function statTile(n,label,color,icon){
  return '<div class="stat"><b>'+n+'</b><span>'+label+'</span><i style="background:'+color+'1f"><svg viewBox="0 0 24 24" fill="none" stroke="'+color+'" stroke-width="2">'+icon+'</svg></i></div>';
}
var ICONS={
 star:'<path d="M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z"/>',
 folder:'<path d="M3 7h7l2 2h9v10H3z"/>',
 book:'<path d="M4 5h13a3 3 0 013 3v11H7a3 3 0 01-3-3z"/><path d="M4 5v11"/>',
 pdf:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7"/>',
 bolt:'<path d="M13 2L4 14h6l-1 8 9-12h-6z"/>',
 play:'<path d="M8 5l11 7-11 7z"/>',
 check:'<path d="M5 13l4 4L19 7"/>',
 ext:'<path d="M14 4h6v6M20 4L10 14M18 13v7H3V6h7"/>'
};
function itemKind(it){
  if(it.file) return ['k-pdf','PDF'];
  var u=it.url||'';
  if(/youtube|youtu\.be/.test(u)) return ['k-video','فيديو'];
  if(/drive\.google/.test(u)) return ['k-drive','درايف'];
  return ['k-link','رابط'];
}
function itemHref(it){ return it.file||it.url||'#'; }

function renderHome(){
  renderNav('home');
  var c=counts();
  var pct=c.total?Math.round(c.done/c.total*100):0;
  var i;
  /* tasks: first 3 undone items */
  var tasks=[];
  var order=S.lib.subjects.map(function(s,ix){return ix;}).sort(function(a2,b2){ return counts().total?subjProgress(b2).total-subjProgress(a2).total:0; });
  for(var oi=0;oi<order.length && tasks.length<3;oi++){
    i=order[oi];
    var s=S.lib.subjects[i], found=false;
    for(var gi=0;gi<(s.groups||[]).length && !found;gi++){
      for(var ii=0;ii<(s.groups[gi].items||[]).length;ii++){
        if(!isDone(itemKey(i,gi,ii))){ tasks.push({s:s.name,si:i,g:s.groups[gi].name,it:s.groups[gi].items[ii]}); found=true; break; }
      }
    }
  }
  var taskIcons=[ICONS.bolt,ICONS.pdf,ICONS.play];
  var tasksHtml='';
  if(tasks.length===0) tasksHtml='<p class="empty">كل المحتوى مكتمل. ممتاز!</p>';
  tasks.forEach(function(t,ix){
    var col=['#34d399','#a78bfa','#22d3ee'][ix%3];
    tasksHtml+='<div class="task" data-subj="'+t.si+'"><b>‹</b><div class="tx"><h5>'+esc(t.s)+'</h5><p>'+esc(t.g)+' · '+esc(t.it.title)+'</p></div>'
      +'<i style="background:'+col+'24"><svg viewBox="0 0 24 24" fill="none" stroke="'+col+'" stroke-width="2">'+taskIcons[ix%3]+'</svg></i></div>';
  });
  var subjHtml='';
  S.lib.subjects.forEach(function(s,si){
    var p=subjProgress(si), col=subjColor(si);
    subjHtml+='<div class="sc" data-subj="'+si+'"><div class="hex" style="background:'+col+'24;color:'+col+';box-shadow:0 0 24px '+col+'4d">'+subjCode(s.name,si)+'</div>'
      +'<h4>'+esc(s.name)+'</h4><p>'+p.total+' محتوى</p><div class="bar"><i style="width:'+p.pct+'%;background:'+col+'"></i></div><div class="pc">'+p.pct+'%</div></div>';
  });
  $app.innerHTML =
    '<div class="glass top">'
    +'<div class="stats">'
    +statTile(c.total,'محتوى','#fbbf24',ICONS.star)
    +statTile(c.groups,'قسم','#22d3ee',ICONS.folder)
    +statTile(c.subjects,'مواد','#a78bfa',ICONS.book)
    +statTile(c.pdfs,'ملفات PDF','#34d399',ICONS.pdf)
    +'</div>'
    +'<div class="ringwrap"><div class="ring">'+ringSVG(pct)+'<div class="v"><b>'+pct+'%</b><span>التقدم الكلي</span></div></div>'
    +'<div class="ringnote">'+(pct>0?'أنت على الطريق الصحيح':'ابدأ أول خطوة اليوم')+'</div></div>'
    +'</div>'
    +'<div class="glass card2"><div class="shead"><h2>مهامك اليوم</h2><span data-go="#/">عرض الكل</span></div><div class="trow">'+tasksHtml+'</div></div>'
    +'<div class="glass card2" id="subjects"><div class="shead"><h2>المواد الدراسية</h2><span>عرض الكل</span></div><div class="subj">'+subjHtml+'</div></div>'
    +'<div class="glass journey"><div class="jtitle"><h2>رحلتك التعليمية</h2><p>خارطة طريقك للنجاح</p></div>'+journeySVG(pct)+'</div>'
    +'<div class="bottom">'
    +'<div class="glass tip"><div class="q">”</div><div><h3>نصيحة اليوم</h3><p>'+esc(S.site.tip)+'</p></div></div>'
    +'<div class="glass streak"><div class="bdg"><svg width="46" height="46" viewBox="0 0 48 48"><path d="M24 4l5.2 6.2 7.9-1.4 1.5 7.9 6.9 4-3.6 7.3 3.6 7.3-6.9 4-1.5 7.9-7.9-1.4L24 44l-5.2-6.2-7.9 1.4-1.5-7.9-6.9-4 3.6-7.3L2.5 12.7l6.9-4 1.5-7.9 7.9 1.4z" fill="rgba(251,191,36,.14)" stroke="#fbbf24" stroke-width="1.6"/><path d="M24 16l2.4 4.4 4.9.9-3.4 3.6.6 4.9-4.5-2.2-4.5 2.2.6-4.9-3.4-3.6 4.9-.9z" fill="#fbbf24"/></svg></div>'
    +'<div><h3>مواصلة التقدم</h3><p>'+(c.today>0?('أكملت '+c.today+' محتوى اليوم. استمر!'):'أكمل 3 محتوى اليوم وابدأ سلسلة إنجازك.')+'</p></div></div>'
    +'</div>';
  $app.querySelectorAll('[data-subj]').forEach(function(el){
    el.addEventListener('click',function(){ location.hash='#/subject/'+el.dataset.subj; });
  });
}

/* ---------- subject page ---------- */
function renderSubject(si){
  renderNav('subjects');
  var s=S.lib.subjects[si];
  if(!s){ location.hash='#/'; return; }
  var p=subjProgress(si), col=subjColor(si);
  var html='<div class="glass subjhead">'
    +'<div class="hex" style="background:'+col+'24;color:'+col+';box-shadow:0 0 24px '+col+'4d">'+subjCode(s.name,si)+'</div>'
    +'<div class="inf"><h1>'+esc(s.name)+'</h1><p class="ds">'+esc(s.description||'')+'</p>'
    +'<div class="meta"><div class="bar"><i style="width:'+p.pct+'%;background:'+col+'"></i></div><span class="pc2">'+p.done+' / '+p.total+' · '+p.pct+'%</span></div></div>'
    +'<span class="backlink" data-go="#/">‹ رجوع للرئيسية</span></div>';
  (s.groups||[]).forEach(function(g,gi){
    var items='';
    (g.items||[]).forEach(function(it,ii){
      var k=itemKey(si,gi,ii), kd=itemKind(it), done=isDone(k);
      items+='<div class="item'+(done?' done':'')+'" data-k="'+k+'">'
        +'<span class="chk" data-k="'+k+'"><svg viewBox="0 0 24 24">'+ICONS.check+'</svg></span>'
        +'<h5>'+esc(it.title)+'</h5><span class="kind '+kd[0]+'">'+kd[1]+'</span>'
        +'<a class="open" href="'+esc(itemHref(it))+'" target="_blank" rel="noopener"><svg viewBox="0 0 24 24">'+ICONS.ext+'</svg></a></div>';
    });
    html+='<div class="glass group"><h3>'+esc(g.name)+'<small>'+(g.items||[]).length+' محتوى</small></h3><div class="items">'+items+'</div></div>';
  });
  $app.innerHTML=html;
  $app.querySelectorAll('.chk').forEach(function(el){
    el.addEventListener('click',function(){
      toggleDone(el.dataset.k);
      renderSubject(si);
    });
  });
  var back=$app.querySelector('.backlink');
  if(back) back.addEventListener('click',function(){ location.hash='#/'; });
}

/* ---------- search ---------- */
function renderSearch(q){
  renderNav('subjects');
  var qEl=document.getElementById('q'); if(qEl){ qEl.value=q; qEl.focus(); }
  var results=[];
  (S.lib.subjects||[]).forEach(function(s,si){
    (s.groups||[]).forEach(function(g,gi){
      (g.items||[]).forEach(function(it,ii){
        if((it.title||'').indexOf(q)>-1 || (s.name||'').indexOf(q)>-1 || (g.name||'').indexOf(q)>-1)
          results.push({si:si,it:it,g:g.name,s:s.name});
      });
    });
  });
  var html='<div class="glass sres"><div class="shead"><h2>نتائج البحث: '+esc(q)+'</h2><span>'+results.length+' نتيجة</span></div>';
  if(!results.length){ html+='<p class="empty">لا توجد نتائج مطابقة. جرّب كلمة أخرى.</p>'; }
  else{
    html+='<div class="items">';
    results.slice(0,60).forEach(function(r){
      var kd=itemKind(r.it);
      html+='<div class="item"><h5>'+esc(r.it.title)+'</h5><span class="kind k-link">'+esc(r.s)+'</span><span class="kind '+kd[0]+'">'+kd[1]+'</span>'
        +'<a class="open" href="'+esc(itemHref(r.it))+'" target="_blank" rel="noopener"><svg viewBox="0 0 24 24">'+ICONS.ext+'</svg></a></div>';
    });
    html+='</div>';
  }
  html+='</div>';
  $app.innerHTML=html;
}

/* ---------- boot ---------- */
function loadLibrary(){
  var e=entryFor(S.choice.level,S.choice.dept);
  if(!e) return Promise.reject('no entry');
  return fetchJSON(e.path).then(function(lib){ S.lib=lib; loadProgress(); });
}
function route(){
  var h=location.hash||'#/';
  if(h.indexOf('#/start')===0){ renderPicker(); return; }
  if(!S.choice || !entryFor(S.choice.level,S.choice.dept)){ renderPicker(); return; }
  if(!S.lib){ loadLibrary().then(route).catch(function(){ $app.innerHTML='<p class="loading">تعذر تحميل المحتوى.</p>'; }); return; }
  if(h.indexOf('#/subject/')===0){ renderSubject(parseInt(h.split('/')[2],10)); return; }
  if(h.indexOf('#/search')===0){ var qEl=document.getElementById('q'); renderSearch(qEl?qEl.value.trim():''); return; }
  renderHome();
}
window.addEventListener('hashchange',route);

Promise.all([fetchJSON('site.json'),fetchJSON('catalog.json')]).then(function(rs){
  S.site=rs[0]; S.catalog=rs[1];
  document.title=S.site.brand+' | '+S.site.tagline;
  /* pre-count available entries for the picker badges */
  S._counts={};
  var jobs=S.catalog.entries.map(function(e){
    return fetchJSON(e.path).then(function(lib){
      var n=0; (lib.subjects||[]).forEach(function(s){ (s.groups||[]).forEach(function(g){ n+=(g.items||[]).length; }); });
      S._counts[e.path]=n;
    }).catch(function(){});
  });
  S.choice=lsGet('mada:choice',null);
  renderFoot();
  Promise.all(jobs).then(route);
}).catch(function(err){
  $app.innerHTML='<p class="loading">تعذر تحميل إعدادات الموقع.</p>';
});
})();
