/* eng3000 ver101Meta — pages.js : آموزش، آزمون، یادداشت+آلارم شمسی، علاقمندی‌ها، همه جمله‌ها */
K.alarms='eng3000_alarms';
var CATS=['سلام و آشنایی','خانواده','غذا و نوشیدنی','خانه','کار و مدرسه','سفر','خرید','احساسات','زمان'];
var JM=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
var esc=function(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
var fa=function(n){return String(n).replace(/\d/g,function(d){return '۰۱۲۳۴۵۶۷۸۹'[d];});};

/* ---- تبدیل تاریخ شمسی ↔ میلادی ---- */
function g2j(gy,gm,gd){var g=[0,31,59,90,120,151,181,212,243,273,304,334],y2=gm>2?gy+1:gy,d=355666+365*gy+Math.floor((y2+3)/4)-Math.floor((y2+99)/100)+Math.floor((y2+399)/400)+gd+g[gm-1],jy=-1595+33*Math.floor(d/12053);d%=12053;jy+=4*Math.floor(d/1461);d%=1461;if(d>365){jy+=Math.floor((d-1)/365);d=(d-1)%365;}return[jy,d<186?1+Math.floor(d/31):7+Math.floor((d-186)/30),1+(d<186?d%31:(d-186)%30)];}
function j2g(jy,jm,jd){jy+=1595;var d=-355668+365*jy+Math.floor(jy/33)*8+Math.floor(((jy%33)+3)/4)+jd+(jm<7?(jm-1)*31:(jm-7)*30+186),gy=400*Math.floor(d/146097);d%=146097;if(d>36524){gy+=100*Math.floor(--d/36524);d%=36524;if(d>=365)d++;}gy+=4*Math.floor(d/1461);d%=1461;if(d>365){gy+=Math.floor((d-1)/365);d=(d-1)%365;}var s=[0,31,(gy%4==0&&gy%100!=0)||gy%400==0?29:28,31,30,31,30,31,31,30,31,30,31],m;d++;for(m=0;m<13&&d>s[m];m++)d-=s[m];return[gy,m,d];}
function jLen(y,m){if(m<7)return 31;if(m<12)return 30;var g=j2g(y+1,1,1),a=new Date(g[0],g[1]-1,g[2]);a.setDate(a.getDate()-1);return g2j(a.getFullYear(),a.getMonth()+1,a.getDate())[2];}

/* ---- کارت جمله ---- */
function cardHTML(s){
  var f=Store.get(K.favs,[]).indexOf(s.id)>-1,l=Store.get(K.learned,[]).indexOf(s.id)>-1;
  return '<div class="card sc" id="c'+s.id+'" data-id="'+s.id+'" data-category="'+s.category+'" style="border-right:7px solid '+s.color+'">'+
  '<div class="top"><span class="em">'+s.emoji+'</span><span class="num">#'+s.id+'</span><span class="chip" style="background:'+s.color+'">'+s.category+'</span></div>'+
  '<div class="en" dir="ltr">'+esc(s.en)+'</div><div class="fa">'+esc(s.fa)+'</div>'+
  '<div class="acts"><button class="mini" data-a="sp">🔊 تلفظ</button><button class="mini" data-a="fav">'+(f?'⭐':'☆')+'</button><button class="mini'+(l?' ok':'')+'" data-a="ln">'+(l?'✔ یاد گرفتم':'یاد گرفتم')+'</button></div></div>';
}
function toggleId(key,id){var a=Store.get(key,[]),i=a.indexOf(id);i>-1?a.splice(i,1):a.push(id);Store.set(key,a);return i<0;}
function bindCards(root,onChange){
  root.addEventListener('click',function(e){
    var b=e.target.closest('[data-a]');if(!b)return;
    var c=b.closest('.sc'),id=+c.dataset.id,s=DATA.filter(function(x){return x.id===id;})[0],a=b.dataset.a;
    if(a==='sp')speak(s.en);
    if(a==='fav'){b.textContent=toggleId(K.favs,id)?'⭐':'☆';if(onChange)onChange();}
    if(a==='ln'){var on=toggleId(K.learned,id);if(on&&window.addXP)addXP(1);b.classList.toggle('ok',on);b.textContent=on?'✔ یاد گرفتم':'یاد گرفتم';if(onChange)onChange();}
  });
}
var empty=function(t){return '<div class="card muted" style="text-align:center">'+t+'</div>';};

/* ---- آموزش ---- */
Pages.learn=function(el){
  el.innerHTML='<div class="card tools"><select id="lc"><option value="">همه دسته‌ها ▼</option>'+CATS.map(function(c){return '<option>'+c+'</option>';}).join('')+'</select>'+
  '<input id="lq" type="search" placeholder="جستجو در انگلیسی و فارسی…"><div class="r2"><select id="ls"><option value="">همه</option><option value="l">یادگرفته‌ها</option><option value="n">جدیدها</option></select><button class="btn3d" id="lr" style="min-height:44px;padding:6px 14px">🎲 تصادفی</button></div></div><div id="ll"></div>';
  var L=$('#ll',el);
  function draw(rand){
    var c=$('#lc',el).value,q=$('#lq',el).value.trim().toLowerCase(),st=$('#ls',el).value,ld=Store.get(K.learned,[]);
    var r=DATA.filter(function(s){return(!c||s.category===c)&&(!q||s.en.toLowerCase().indexOf(q)>-1||s.fa.indexOf(q)>-1)&&(!st||(st==='l')===(ld.indexOf(s.id)>-1));});
    if(rand&&r.length)r=[r[Math.floor(Math.random()*r.length)]];
    L.innerHTML=r.length?r.map(cardHTML).join(''):empty('موردی پیدا نشد.');
  }
  ['lc','lq','ls'].forEach(function(i){$('#'+i,el).oninput=function(){draw();};});
  $('#lr',el).onclick=function(){draw(true);};
  bindCards(L,function(){if($('#ls',el).value)draw();});
  draw();
  var fid=Store.get('eng3000_focus',null);
  if(fid){localStorage.removeItem('eng3000_focus');var t=$('#c'+fid,el);if(t){t.scrollIntoView({block:'center'});t.classList.add('pulse');}}
};

/* ---- آزمون ---- */
Pages.quiz=function(el){
  if(DATA.length<4){el.innerHTML=empty('برای آزمون حداقل ۴ جمله لازم است.');return;}
  var sc=0,tot=0;
  el.innerHTML='<div class="card"><div class="stats"><span>امتیاز: <b id="qs">۰</b></span><span>سوال‌ها: <b id="qt">۰</b></span></div></div><div class="card" id="qb"></div>';
  function next(){
    var s=DATA[Math.floor(Math.random()*DATA.length)],o=[s];
    while(o.length<4){var d=DATA[Math.floor(Math.random()*DATA.length)];if(o.indexOf(d)<0)o.push(d);}
    o.sort(function(){return Math.random()-.5;});
    $('#qb',el).innerHTML='<div class="muted">ترجمه این جمله کدام است؟</div><div class="qfa">'+esc(s.fa)+'</div>'+
    o.map(function(x){return '<button class="opt" dir="ltr" data-id="'+x.id+'">'+esc(x.en)+'</button>';}).join('')+'<div id="qf"></div>';
    var done=false;
    el.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){
      if(done)return;done=true;tot++;var ok=+b.dataset.id===s.id;if(ok)sc++;
      el.querySelectorAll('.opt').forEach(function(x){if(+x.dataset.id===s.id)x.classList.add('good');});
      if(!ok)b.classList.add('bad');
      $('#qs',el).textContent=fa(sc);$('#qt',el).textContent=fa(tot);
      $('#qf',el).innerHTML='<p><b>'+(ok?'✅ درست!':'❌ غلط؛ پاسخ درست مشخص شد.')+'</b></p><button class="btn3d" id="qn" style="width:100%">سوال بعدی</button>';
      $('#qn',el).onclick=next;
    };});
  }
  next();
};

/* ---- یادداشت + آلارم (تاریخ شمسی با سه کشو) ---- */
function beep(){try{var a=new(window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator();o.frequency.value=880;o.connect(a.destination);o.start();setTimeout(function(){o.stop();a.close();},700);navigator.vibrate&&navigator.vibrate([300,150,300]);}catch(e){}}
function checkAlarms(){
  var A=Store.get(K.alarms,[]),now=Date.now(),hit=A.filter(function(a){return!a.fired&&a.ts<=now;});
  if(!hit.length)return;
  hit.forEach(function(a){a.fired=true;});Store.set(K.alarms,A);beep();
  var d=document.createElement('div');d.className='toast';d.innerHTML='<b>⏰ آلارم</b><br>'+hit.map(function(a){return esc(a.text||'(بدون عنوان)');}).join('<br>')+'<br><button class="mini" style="margin-top:8px">باشه</button>';
  d.querySelector('button').onclick=function(){d.remove();if(current==='notes')go('notes');};document.body.appendChild(d);
}
setInterval(checkAlarms,15000);

Pages.notes=function(el){
  var j=g2j(new Date().getFullYear(),new Date().getMonth()+1,new Date().getDate());
  var opt=function(a,b,sel,lab){var s='';for(var i=a;i<=b;i++)s+='<option value="'+i+'"'+(i===sel?' selected':'')+'>'+(lab?lab(i):fa(i))+'</option>';return s;};
  el.innerHTML='<div class="card"><h3 style="margin:0 0 8px">📝 یادداشت</h3><textarea id="nt" rows="3" placeholder="یادداشت جدید…"></textarea><button class="btn3d" id="ns" style="width:100%;margin-top:8px">ذخیره یادداشت</button></div><div id="nl"></div>'+
  '<div class="card"><h3 style="margin:0 0 8px">⏰ آلارم جدید</h3><input id="at" placeholder="عنوان آلارم"><div class="r3"><select id="ad"></select><select id="am">'+opt(1,12,j[1],function(i){return JM[i-1];})+'</select><select id="ay">'+opt(j[0],j[0]+5,j[0])+'</select></div><div class="muted" style="font-size:12px">روز · ماه · سال (شمسی)</div><input id="atm" type="time" value="08:00" style="margin-top:8px"><button class="btn3d" id="as" style="width:100%;margin-top:8px">افزودن آلارم</button></div><div id="al"></div>';
  function days(){var d=$('#ad',el),n=jLen(+$('#ay',el).value,+$('#am',el).value),cur=+d.value||j[2];d.innerHTML=opt(1,n,Math.min(cur,n));}
  $('#am',el).onchange=days;$('#ay',el).onchange=days;
  $('#ad',el).innerHTML=opt(1,jLen(j[0],j[1]),j[2]);
  var edit=null;
  function notes(){
    var N=Store.get(K.notes,[]);
    $('#nl',el).innerHTML=N.length?N.map(function(n,i){return '<div class="card"><div style="white-space:pre-wrap">'+esc(n.text)+'</div><div class="acts"><button class="mini" data-e="'+i+'">✏️ ویرایش</button><button class="mini" data-d="'+i+'">🗑️ حذف</button></div></div>';}).reverse().join(''):empty('هنوز یادداشتی ندارید.');
  }
  $('#ns',el).onclick=function(){
    var t=$('#nt',el).value.trim();if(!t)return;var N=Store.get(K.notes,[]);
    if(edit!==null){N[edit].text=t;edit=null;$('#ns',el).textContent='ذخیره یادداشت';}else N.push({id:Date.now(),text:t});
    Store.set(K.notes,N);$('#nt',el).value='';notes();
  };
  $('#nl',el).onclick=function(e){
    var N=Store.get(K.notes,[]),b=e.target.closest('button');if(!b)return;
    if(b.dataset.d!==undefined&&confirm('حذف شود؟')){N.splice(+b.dataset.d,1);Store.set(K.notes,N);notes();}
    if(b.dataset.e!==undefined){edit=+b.dataset.e;$('#nt',el).value=N[edit].text;$('#ns',el).textContent='ثبت ویرایش';$('#nt',el).focus();}
  };
  function alarms(){
    var A=Store.get(K.alarms,[]).sort(function(a,b){return a.ts-b.ts;});
    $('#al',el).innerHTML=A.length?A.map(function(a){var d=new Date(a.ts),jj=g2j(d.getFullYear(),d.getMonth()+1,d.getDate());
      return '<div class="card" style="opacity:'+(a.fired?.55:1)+'"><b>'+esc(a.text||'(بدون عنوان)')+'</b><div class="muted">'+fa(jj[2])+' '+JM[jj[1]-1]+' '+fa(jj[0])+' — '+fa(('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2))+(a.fired?' (انجام‌شده)':'')+'</div><div class="acts"><button class="mini" data-x="'+a.id+'">🗑️ حذف</button></div></div>';}).join(''):'';
  }
  $('#as',el).onclick=function(){
    var g=j2g(+$('#ay',el).value,+$('#am',el).value,+$('#ad',el).value),tm=($('#atm',el).value||'08:00').split(':'),
    ts=new Date(g[0],g[1]-1,g[2],+tm[0],+tm[1]).getTime();
    if(ts<=Date.now()){alert('زمان انتخاب‌شده گذشته است.');return;}
    var A=Store.get(K.alarms,[]);A.push({id:Date.now(),text:$('#at',el).value.trim(),ts:ts,fired:false});Store.set(K.alarms,A);$('#at',el).value='';alarms();
  };
  $('#al',el).onclick=function(e){var b=e.target.closest('[data-x]');if(!b)return;Store.set(K.alarms,Store.get(K.alarms,[]).filter(function(a){return a.id!==+b.dataset.x;}));alarms();};
  notes();alarms();
};

/* ---- علاقمندی‌ها ---- */
Pages.favs=function(el){
  function draw(){var F=Store.get(K.favs,[]),r=DATA.filter(function(s){return F.indexOf(s.id)>-1;});el.innerHTML=r.length?r.map(cardHTML).join(''):empty('هنوز جمله‌ای را ⭐ نکرده‌اید.');}
  draw();bindCards(el,function(){setTimeout(draw,250);});
};

/* ---- همه جمله‌ها ---- */
TITLES.all='همه جمله‌ها';
Pages.all=function(el){
  var F=Store.get(K.favs,[]);
  el.innerHTML='<div class="gridAll">'+DATA.map(function(s){return '<div class="tile" data-id="'+s.id+'" style="border-top:5px solid '+s.color+'"><span class="st" data-a="fav">'+(F.indexOf(s.id)>-1?'⭐':'☆')+'</span><div>'+s.emoji+' <b>#'+s.id+'</b></div><div dir="ltr" class="te">'+esc(s.en)+'</div><div class="muted" style="font-size:12px">'+esc(s.fa)+'</div></div>';}).join('')+'</div>';
  el.onclick=function(e){var t=e.target.closest('.tile');if(!t)return;var id=+t.dataset.id;
    if(e.target.closest('[data-a]'))t.querySelector('.st').textContent=toggleId(K.favs,id)?'⭐':'☆';else speak(DATA.filter(function(x){return x.id===id;})[0].en);};
};

Sections.license=function(el){el.innerHTML='<p class="muted">بخش لایسنس در نسخه‌های پایانی فعال می‌شود.</p>';};
