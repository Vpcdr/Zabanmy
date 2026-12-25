/* eng3000 ver115Meta — game.js : گیمیفیکیشن (زنجیره، سپر، XP، هدف روزانه)، خانه نئونی، مرور، پیشرفت، بیشتر، SRS، مکالمه سریع */
var KG={xp:'eng3000_xp',streak:'eng3000_streak',daily:'eng3000_daily',goal:'eng3000_goal',srs:'eng3000_srs',rate:'eng3000_rate'};
var TSHORT=['سفر','خرید','کار','سلامت','اجتماعی'];
TITLES.review='مرور';TITLES.progress='پیشرفت';TITLES.more='بیشتر';TITLES.srs='مرور لغات';TITLES.roleplay='مکالمه سریع';
function dkey(o){var d=new Date();d.setDate(d.getDate()+(o||0));return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function addXP(n){Store.set(KG.xp,Store.get(KG.xp,0)+n);}
function dailySec(){var D=Store.get(KG.daily,{d:'',s:0});return D.d===dkey(0)?D.s:0;}
function bumpStreak(){
  var S=Store.get(KG.streak,{last:'',n:0,shield:1}),t=dkey(0);if(S.last===t)return;
  if(S.last===dkey(-1))S.n++;else if(S.last===dkey(-2)&&S.shield>0){S.shield--;S.n++;}else S.n=1;
  S.last=t;if(S.n%7===0&&S.shield<2)S.shield++;Store.set(KG.streak,S);
}
function streakNow(){var S=Store.get(KG.streak,{last:'',n:0,shield:1});return{n:(S.last===dkey(0)||S.last===dkey(-1))?S.n:0,shield:S.shield};}
setInterval(function(){
  if(document.visibilityState!=='visible')return;
  var D=Store.get(KG.daily,{d:'',s:0});if(D.d!==dkey(0))D={d:dkey(0),s:0};
  D.s+=5;Store.set(KG.daily,D);if(D.s>=60)bumpStreak();
},5000);
function level(){var n=Store.get(K.studied,[]).length;return n<1?['A1','مبتدی']:n<12?['A2','مقدماتی']:n<30?['B1','متوسط']:n<60?['B2','بالاتر از متوسط']:['C1','پیشرفته'];}
function rnd(a){return a.slice().sort(function(){return Math.random()-.5;});}
function byId(id){for(var i=0;i<DATA.length;i++)if(DATA[i].id===id)return DATA[i];return null;}
function ring(p,sz,txt,col){var r=sz/2-6,c=2*Math.PI*r,m=sz/2;return '<svg width="'+sz+'" height="'+sz+'" viewBox="0 0 '+sz+' '+sz+'" role="img" aria-label="'+fa(p)+' درصد"><circle cx="'+m+'" cy="'+m+'" r="'+r+'" fill="none" stroke="#26302B" stroke-width="7"/><circle cx="'+m+'" cy="'+m+'" r="'+r+'" fill="none" stroke="'+(col||'#22E58B')+'" stroke-width="7" stroke-linecap="round" stroke-dasharray="'+(c*p/100).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 '+m+' '+m+')"/><text x="'+m+'" y="'+m+'" text-anchor="middle" dominant-baseline="central" font-size="'+Math.round(sz/3.4)+'" font-weight="800" fill="#F2F5F3">'+txt+'</text></svg>';}
function srsDue(){var M=Store.get(KG.srs,{}),now=Date.now();return Store.get(K.learned,[]).filter(function(id){var r=M[id];return byId(id)&&(!r||r.d<=now);});}
function refreshQuick(){var e=$('#srsn');if(e)e.textContent=fa(srsDue().length)+' جمله آماده برای مرور';}
function sv(p){return '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}
var NI={done:sv('<path d="M6 12l4 4 8-8"/>'),cur:sv('<path d="M12 5l2 5 5 .5-4 3.5 1.3 5L12 16l-4.3 3 1.3-5-4-3.5 5-.5z"/>'),open:sv('<path d="M8 5l11 7-11 7z"/>'),lock:sv('<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M9 11V8a3 3 0 016 0v3"/>')};

/* ---- خانه: فهرست درس‌های ساختاریافته (طرح تأییدشده) ---- */
function ic22(p){return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}
Pages.home=function(el){
  var C=window.CUR||{topics:[],lessons:[]},S=Store.get(K.studied,[]),L=Store.get(K.learned,[]),t=Store.get('eng3000_ht',0);
  if(!C.topics[t])t=0;
  var lv=level(),sk=streakNow(),xp=Store.get(KG.xp,0),rate=Store.get(KG.rate,1),goal=Store.get(KG.goal,10),mins=Math.floor(dailySec()/60);
  var ls=C.lessons.filter(function(l){return l.t===t;}),cur=null,done=0;
  ls.forEach(function(l){if(S.indexOf(l.name)>-1)done++;if(!cur&&l.n>0&&S.indexOf(l.name)<0)cur=l;});
  var next=C.lessons.filter(function(l){return l.n>0&&S.indexOf(l.name)<0;})[0],nv=Store.get('eng3000_nav',{}),cont;
  if(next){
    var se=DATA.filter(function(x){return x.lesson===next.code;}),ln=se.filter(function(x){return L.indexOf(x.id)>-1;}).length,ix=C.lessons.filter(function(x){return x.t===next.t;}).indexOf(next)+1,
    stp=(nv.l===next.code&&nv.st!=null)?nv.st+1:1,p=se.length?Math.round(ln*100/se.length):0;
    cont='<div class="cont2"><div class="cl">ادامه یادگیری</div><div class="ctt">درس '+fa(ix)+': '+next.name+'</div><div class="pbar"><u style="width:'+Math.max(4,p)+'%"></u></div><div class="crow"><span>مرحله '+fa(stp)+' از ۴ · '+['واژگان','جمله‌ها','تمرین','تأیید'][stp-1]+'</span><button id="go">ادامه</button></div></div>';
  }else cont='<div class="cont2"><div class="ctt">همه درس‌های موجود را خوانده‌اید</div><div class="cl">درس‌های بیشتر به‌زودی اضافه می‌شود.</div></div>';
  var CHK=ic22('<path d="M6 12l4 4 8-8"/>'),LCK=ic22('<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M9 11V8a3 3 0 016 0v3"/>');
  var rows=ls.map(function(l,i){
    var s2=S.indexOf(l.name)>-1?'d':l===cur?'c':l.n>0?'o':'l',
    meta=s2==='d'?fa(l.n)+' جمله'+(l.w?' · '+fa(l.w)+' واژه':''):s2==='c'?fa(l.n)+' از ۱۰۰ جمله · ۴ مرحله':s2==='o'?fa(l.n)+' جمله':'به‌زودی';
    return '<button class="lr '+s2+'" data-code="'+l.code+'" data-st="'+s2+'"><span class="ln">'+(s2==='d'?CHK:s2==='l'?LCK:fa(i+1))+'</span><span class="lt"><b>'+l.name+'</b><small>'+meta+'</small></span></button>';}).join('');
  el.innerHTML='<div class="hh"><div><h1>درس‌ها</h1><div class="mu">'+lv[1]+' ('+lv[0]+')</div></div><button class="pillb" id="gp">'+fa(mins)+' از '+fa(goal)+' دقیقه</button></div>'+
   '<div class="caps"><button class="cap" id="c1">زنجیره: '+fa(sk.n)+' روز</button><button class="cap" id="c2">سپر: '+fa(sk.shield)+'</button><button class="cap" id="c3">XP: '+fa(xp)+'</button><button class="cap" id="c4">صدا: '+fa(rate.toFixed(1))+'x</button></div>'+cont+
   '<div class="htabs">'+C.topics.map(function(x,i){return '<button class="'+(i===t?'on':'')+'" data-t="'+i+'">'+TSHORT[i]+'</button>';}).join('')+'</div>'+
   '<div class="uh"><b>'+((C.topics[t]||{}).name||'')+'</b><span class="mu">'+fa(done)+' از '+fa(ls.length)+' درس</span></div>'+rows;
  function open(code,tt){var n=Store.get('eng3000_nav',{});if(n.l!==code)n={t:tt,l:code};Store.set('eng3000_nav',n);go('learn');}
  $('#gp',el).onclick=function(){go('progress');};$('#c1',el).onclick=function(){go('progress');};$('#c3',el).onclick=function(){go('progress');};
  $('#c2',el).onclick=function(){alert('سپر محافظ: اگر یک روز را از دست بدهید، زنجیره شما حفظ می‌شود. هر ۷ روز پیاپی یک سپر جدید می‌گیرید.');};
  $('#c4',el).onclick=function(){var r=[.8,1,1.2],n=r[(r.indexOf(Store.get(KG.rate,1))+1)%3];Store.set(KG.rate,n);this.textContent='صدا: '+fa(n.toFixed(1))+'x';speak('Hello');};
  el.querySelectorAll('.htabs button').forEach(function(b){b.onclick=function(){Store.set('eng3000_ht',+b.dataset.t);go('home');};});
  el.querySelectorAll('.lr').forEach(function(b){b.onclick=function(){if(b.dataset.st==='l')alert('جمله‌های این درس به‌زودی افزوده می‌شود.');else open(b.dataset.code,t);};});
  var g=$('#go',el);if(g)g.onclick=function(){open(next.code,next.t);};
};

/* ---- مرور (مرکز تمرین) ---- */
function hub(i,t,s,g){return '<button class="hubc" data-go="'+g+'"><span class="hi">'+i+'</span><span><b>'+t+'</b><small>'+s+'</small></span></button>';}
Pages.review=function(el){
  el.innerHTML='<div class="hub">'+hub('📝','آزمون','از پکیج‌های مطالعه‌شده؛ نمره‌ها ثبت می‌شود','quiz')+hub('🗂️','مرور لغات (SRS)',fa(srsDue().length)+' جمله آماده مرور','srs')+hub('🎙️','مکالمه سریع (Roleplay)','تمرین گفتاری با جمله‌های درس','roleplay')+'</div>';
  el.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){go(b.dataset.go);};});
};

/* ---- مرور لغات SRS ---- */
Pages.srs=function(el){
  var q=rnd(srsDue()).slice(0,10),i=0,ok=0;
  function end(t){el.innerHTML='<div class="card" style="text-align:center"><div style="font-size:44px">'+(q.length?'🎉':'📭')+'</div><h3>'+t+'</h3><button class="btn3d" id="bk">بازگشت</button></div>';$('#bk',el).onclick=goHome;refreshQuick();}
  if(!q.length)return end('فعلاً موردی برای مرور نیست. جمله‌ها را در آموزش «یاد گرفتم» بزنید تا وارد مرور شوند.');
  function show(){
    if(i>=q.length){addXP(ok);return end('مرور تمام شد: '+fa(ok)+' از '+fa(q.length)+' را می‌دانستید.');}
    var s=byId(q[i]);
    el.innerHTML='<div class="card"><div class="stats"><span>کارت <b>'+fa(i+1)+'</b> از <b>'+fa(q.length)+'</b></span></div><div class="bar"><i style="width:'+Math.round(i*100/q.length)+'%"></i></div></div><div class="card"><div class="muted">معنی این جمله چیست؟</div><div class="qfa">'+esc(s.fa)+'</div><div id="an"></div><button class="btn3d" id="rv" style="width:100%">نمایش پاسخ</button></div>';
    $('#rv',el).onclick=function(){
      $('#an',el).innerHTML='<div class="smp" dir="ltr">'+esc(s.en)+'</div>';speak(s.en);
      $('#rv',el).outerHTML='<div class="acts"><button class="btn3d" id="no" style="flex:1">نمی‌دانستم</button><button class="btn3d" id="ye" style="flex:1">می‌دانستم</button></div>';
      function rate(k){var M=Store.get(KG.srs,{}),r=M[s.id]||{b:0,d:0};if(k){r.b=Math.min(r.b+1,4);r.d=Date.now()+[1,3,7,14,30][r.b]*864e5;ok++;}else{r.b=0;r.d=Date.now()+6e5;}M[s.id]=r;Store.set(KG.srs,M);i++;show();}
      $('#ye',el).onclick=function(){rate(1);};$('#no',el).onclick=function(){rate(0);};
    };
  }
  show();
};

/* ---- مکالمه سریع (تمرین گفتاری خودارزیابی) ---- */
Pages.roleplay=function(el){
  var S=Store.get(K.studied,[]),pool=DATA.filter(function(x){return S.indexOf(x.category)>-1;});if(pool.length<3)pool=DATA;
  var q=rnd(pool).slice(0,6),i=0,ok=0;
  function show(){
    if(i>=q.length){addXP(ok*2);el.innerHTML='<div class="card" style="text-align:center"><div style="font-size:44px">🎙️</div><h3>تمرین تمام شد: '+fa(ok)+' از '+fa(q.length)+' عالی بود</h3><button class="btn3d" id="bk">بازگشت</button></div>';$('#bk',el).onclick=goHome;return;}
    var s=q[i];
    el.innerHTML='<div class="card"><div class="stats"><span>'+s.emoji+' '+s.category+'</span><span>'+fa(i+1)+' از '+fa(q.length)+'</span></div><div class="bar"><i style="width:'+Math.round(i*100/q.length)+'%"></i></div></div><div class="card"><div class="muted">این جمله را به انگلیسی بلند بگویید:</div><div class="qfa">'+esc(s.fa)+'</div><div id="an"></div><button class="btn3d" id="rv" style="width:100%">🎙️ گفتم؛ پاسخ را نشان بده</button></div>';
    $('#rv',el).onclick=function(){
      $('#an',el).innerHTML='<div class="smp" dir="ltr">'+esc(s.en)+'</div>';speak(s.en);
      $('#rv',el).outerHTML='<div class="acts"><button class="btn3d" id="ag" style="flex:1">🔁 دوباره</button><button class="btn3d" id="gd" style="flex:1">عالی بود</button></div>';
      $('#ag',el).onclick=function(){speak(s.en);};$('#gd',el).onclick=function(){ok++;i++;show();};
    };
  }
  show();
};

/* ---- پیشرفت ---- */
Pages.progress=function(el){
  var C=window.CUR||{topics:[],lessons:[]},S=Store.get(K.studied,[]),sk=streakNow(),xp=Store.get(KG.xp,0),lv=level(),E=Store.get(K.exams,[]),goal=Store.get(KG.goal,10);
  var tc=0,tt=0;E.forEach(function(x){tc+=x.correct;tt+=x.total;});
  var pct=Math.min(100,Math.round(dailySec()*100/(goal*60)));
  el.innerHTML='<div class="card" style="display:flex;gap:14px;align-items:center">'+ring(pct,76,'٪'+fa(pct))+'<div><b>هدف امروز</b><div class="muted">'+fa(Math.floor(dailySec()/60))+' از '+fa(goal)+' دقیقه</div></div></div>'+
  '<div class="sum"><div><b>'+lv[0]+'</b><span>سطح</span></div><div><b>'+fa(xp)+'</b><span>امتیاز XP</span></div><div><b>'+fa(sk.n)+'</b><span>روز پیاپی</span></div><div><b>'+fa(sk.shield)+'</b><span>سپر</span></div></div>'+
  '<div class="card"><b>پیشرفت سفرها</b>'+C.topics.map(function(t){var ls=C.lessons.filter(function(l){return l.t===t.id;}),d=ls.filter(function(l){return S.indexOf(l.name)>-1;}).length;return '<div class="cr"><span style="width:110px">'+t.emoji+' '+t.name+'</span><div class="bar"><i style="width:'+Math.round(d*5)+'%;background:'+t.color+'"></i></div><b>'+fa(d)+'/۲۰</b></div>';}).join('')+'</div>'+
  '<div class="card"><b>یادگیری</b><div class="muted">جمله‌های یادگرفته: '+fa(Store.get(K.learned,[]).length)+' · واژه‌های یادگرفته: '+fa(Store.get(K.wlearned,[]).length)+'</div><div class="muted">آزمون‌ها: '+fa(E.length)+(tt?' · میانگین ٪'+fa(Math.round(tc*100/tt)):'')+'</div><button class="btn3d" id="qz" style="margin-top:10px;width:100%">نتایج و خلاصه آزمون‌ها</button></div>';
  $('#qz',el).onclick=function(){go('quiz');};
};

/* ---- بیشتر (جایگزین منوی کناری) ---- */
Pages.more=function(el){
  var M=[['📚','درس فعلی','go','learn'],['🔍','فهرست و جستجو','go','learnlist'],['📥','افزودن محتوا','sec','import'],['🗒️','یادداشت و آلارم','go','notes'],['⭐','علاقمندی‌ها','go','favs'],['🔠','همه جمله‌ها','go','all'],['👤','پروفایل','sec','profile'],['🎨','تنظیمات (تم‌ها)','sec','settings'],['🔑','لایسنس','sec','license'],['🛡️','امنیت','sec','security'],['💾','پشتیبان','sec','backup'],['🔀','تجمیع','sec','merge'],['❓','راهنما','sec','help'],['📞','ارتباط','sec','contact'],['ℹ️','درباره','sec','about']];
  el.innerHTML='<div class="mg">'+M.map(function(m,i){return '<button class="mt" data-i="'+i+'"><span>'+m[0]+'</span>'+m[1]+'</button>';}).join('')+'</div>';
  el.querySelectorAll('.mt').forEach(function(b){b.onclick=function(){var m=M[+b.dataset.i];m[2]==='go'?go(m[3]):openSection(m[3]);};});
};
document.querySelectorAll('.quick button').forEach(function(b){b.onclick=function(){go(b.dataset.go);};});
