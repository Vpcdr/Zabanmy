/* eng3000 ver106Meta — exam.js : پکیج‌های مطالعه (تأیید مطالعه)، آزمون از بخش‌های مطالعه‌شده، ثبت نمرات و خلاصه */
K.wlearned='eng3000_wlearned';K.studied='eng3000_studied';K.exams='eng3000_exams';
(function(){
var shuf=function(a){return a.slice().sort(function(){return Math.random()-.5;});};
var pc=function(c,t){return t?Math.round(c*100/t):0;};
var jdate=function(ts){var d=new Date(ts),j=g2j(d.getFullYear(),d.getMonth()+1,d.getDate());return fa(j[2])+' '+JM[j[1]-1]+' '+fa(j[0]);};

/* ---- آموزش: سفر موضوعی ← درس (هر درس یک پکیج مطالعه) ---- */
Pages.learnlist=function(el){
  var C=window.CUR||{topics:[],lessons:[]},nav=Store.get('eng3000_nav',{t:0,l:null}),fid=Store.get(K.focus||'eng3000_focus',null);
  if(fid){localStorage.removeItem('eng3000_focus');var fs=DATA.filter(function(x){return x.id===fid;})[0];if(fs){nav.l=fs.lesson;nav.t=fs.topic;}}
  var ofT=function(t){return C.lessons.filter(function(l){return l.t===t;});};
  var first=function(t){var a=ofT(t);return(a.filter(function(l){return l.n>0;})[0]||a[0]||{}).code;};
  if(!nav.l||!C.lessons.some(function(l){return l.code===nav.l&&l.t===nav.t;}))nav.l=first(nav.t);
  el.innerHTML='<div class="pk" id="tp"></div><div class="pk" id="lp"></div><div class="pk" id="md"></div><div class="card tools"><input id="lq" type="search" placeholder="جستجو در انگلیسی و فارسی…"><div class="r2"><select id="ls"><option value="">همه</option><option value="l">یادگرفته‌ها</option><option value="n">جدیدها</option></select><button class="btn3d" id="lr" style="min-height:44px;padding:6px 14px" aria-label="تصادفی">🎲</button></div></div><div id="lh"></div><div id="ll"></div>';
  var cb=document.createElement('button');cb.className='btn3d';cb.style.cssText='width:100%;margin:4px 0 14px';el.appendChild(cb);
  var WC={};
  function getWords(code,cb){if(WC[code])return cb(WC[code]);fetch('data/w/'+code+'.json').then(function(r){return r.json();}).then(function(j){WC[code]=(j.items||[]).concat(userWords(code));cb(WC[code]);}).catch(function(){WC[code]=userWords(code);cb(WC[code]);});}
  var cur=function(){return C.lessons.filter(function(l){return l.code===nav.l;})[0]||null;};
  function chips(){
    var S=Store.get(K.studied,[]);
    $('#tp',el).innerHTML=C.topics.map(function(t,i){return '<button class="pkc'+(i===nav.t?' sel':'')+'" data-t="'+i+'" style="--c:'+t.color+'"><span>'+t.emoji+'</span>'+t.name+'</button>';}).join('');
    $('#lp',el).innerHTML=ofT(nav.t).map(function(l){var col=C.topics[l.t].color;
      return '<button class="pkc'+(l.code===nav.l?' sel':'')+(l.n?'':' soon')+'" data-l="'+l.code+'" style="--c:'+col+'"><span>'+l.emoji+'</span>'+l.name+' <small>'+fa(l.n)+'</small>'+(S.indexOf(l.name)>-1?' ✔':'')+'</button>';}).join('');
    var sc=$('#lp .sel',el);if(sc)$('#lp',el).scrollLeft=sc.offsetLeft-$('#lp',el).clientWidth/2+sc.offsetWidth/2;
    $('#md',el).innerHTML=[['s','💬 جمله'],['w','🔤 واژه']].map(function(m){return '<button class="pkc'+((nav.m||'s')===m[0]?' sel':'')+'" data-m="'+m[0]+'" style="--c:var(--primary)">'+m[1]+'</button>';}).join('');
    var l=cur();
    $('#lh',el).innerHTML=l?'<div class="card lh"><b>'+l.emoji+' '+l.name+'</b><span class="muted">'+fa(l.n)+' از '+fa(C.sentencesPerLesson||100)+' جمله · '+fa(l.w||0)+' از '+fa(C.wordsPerPack||50)+' واژه</span><div class="bar"><i style="width:'+Math.min(100,l.n)+'%"></i></div></div>':'';
    if(l&&l.n>0){cb.style.display='';cb.textContent=S.indexOf(l.name)>-1?'✅ مطالعه شد (لغو تأیید)':'✔ مطالعه کردم و آموختم';}else cb.style.display='none';
  }
  function drawW(){
    var l=cur(),box=$('#ll',el);
    if(!l||!l.w){box.innerHTML=empty('🚧 واژگان این درس به‌زودی افزوده می‌شود.');return;}
    getWords(l.code,function(W){
      var q=$('#lq',el).value.trim().toLowerCase(),st=$('#ls',el).value,wl=Store.get(K.wlearned,[]);
      var r=W.filter(function(w){var on=wl.indexOf(l.code+':'+w.id)>-1;return(!q||w.en.toLowerCase().indexOf(q)>-1||w.fa.indexOf(q)>-1)&&(!st||(st==='l')===on);});
      box.innerHTML=r.length?r.map(function(w){var k=l.code+':'+w.id,on=wl.indexOf(k)>-1;return '<div class="card wc" data-k="'+k+'" data-en="'+esc(w.en)+'"><span class="em">'+w.emoji+'</span><div class="wt"><div class="en" dir="ltr">'+esc(w.en)+' <small>'+w.pos+'</small></div><div class="fa">'+esc(w.fa)+'</div></div><button class="ib" data-w="sp" aria-label="تلفظ">🔊</button><button class="ib" data-w="ln" aria-label="یادگرفتم">'+(on?'✅':'☑️')+'</button></div>';}).join(''):empty('موردی پیدا نشد.');
    });
  }
  function draw(rand){
    if(nav.m==='w')return drawW();
    var l=cur(),q=$('#lq',el).value.trim().toLowerCase(),st=$('#ls',el).value,ld=Store.get(K.learned,[]);
    var r=DATA.filter(function(s){return l&&s.lesson===l.code&&(!q||s.en.toLowerCase().indexOf(q)>-1||s.fa.indexOf(q)>-1)&&(!st||(st==='l')===(ld.indexOf(s.id)>-1));});
    if(rand&&r.length)r=[r[Math.floor(Math.random()*r.length)]];
    $('#ll',el).innerHTML=r.length?r.map(cardHTML).join(''):empty(l&&!l.n?'🚧 جمله‌های این درس به‌زودی افزوده می‌شود.':'موردی پیدا نشد.');
  }
  function all(){Store.set('eng3000_nav',nav);chips();draw();}
  $('#tp',el).onclick=function(e){var b=e.target.closest('[data-t]');if(!b)return;nav.t=+b.dataset.t;nav.l=first(nav.t);all();};
  $('#md',el).onclick=function(e){var b=e.target.closest('[data-m]');if(!b)return;nav.m=b.dataset.m;all();};
  $('#ll',el).addEventListener('click',function(e){var b=e.target.closest('[data-w]');if(!b)return;var c=b.closest('.wc');
    if(b.dataset.w==='sp')speak(c.dataset.en);else{var on=toggleId(K.wlearned,c.dataset.k);if(on)addXP(1);b.textContent=on?'✅':'☑️';if($('#ls',el).value)drawW();}});
  $('#lp',el).onclick=function(e){var b=e.target.closest('[data-l]');if(!b)return;nav.l=b.dataset.l;all();};
  ['lq','ls'].forEach(function(i){$('#'+i,el).oninput=function(){draw();};});
  $('#lr',el).onclick=function(){draw(true);};
  bindCards($('#ll',el),function(){if($('#ls',el).value)draw();});
  cb.onclick=function(){var l=cur(),S=Store.get(K.studied,[]),i=S.indexOf(l.name);if(i>-1)S.splice(i,1);else{S.push(l.name);addXP(10);}Store.set(K.studied,S);chips();};
  all();
  var f=fid&&$('#c'+fid,el);if(f){f.scrollIntoView({block:'center'});f.classList.add('pulse');}
};

/* ---- آزمون ---- */
Pages.quiz=function(el){
  var sel=Store.get(K.studied,[]).slice();
  function start(){
    var S=Store.get(K.studied,[]),E=Store.get(K.exams,[]),tc=0,tt=0,best=0,bc={};
    E.forEach(function(x){tc+=x.correct;tt+=x.total;best=Math.max(best,pc(x.correct,x.total));Object.keys(x.bycat||{}).forEach(function(k){var b=bc[k]||(bc[k]=[0,0]);b[0]+=x.bycat[k][0];b[1]+=x.bycat[k][1];});});
    var h='<div class="card"><h3 style="margin:0 0 8px">📊 خلاصه آزمون‌ها</h3>';
    if(E.length){
      var L=E[E.length-1];
      h+='<div class="sum"><div><b>'+fa(E.length)+'</b><span>آزمون</span></div><div><b>'+fa(pc(tc,tt))+'٪</b><span>میانگین</span></div><div><b>'+fa(best)+'٪</b><span>بهترین</span></div><div><b>'+fa(pc(L.correct,L.total))+'٪</b><span>آخرین</span></div></div>';
      h+=Object.keys(bc).map(function(k){var p=pc(bc[k][0],bc[k][1]);return '<div class="cr"><span>'+k+'</span><div class="bar"><i style="width:'+p+'%"></i></div><b>'+fa(p)+'٪</b></div>';}).join('');
      h+='<div class="muted" style="margin-top:8px;font-size:13px">'+E.slice(-5).reverse().map(function(x){return jdate(x.at)+' — '+fa(x.correct)+' از '+fa(x.total);}).join('<br>')+'</div>';
    }else h+='<div class="muted">هنوز آزمونی نداده‌اید.</div>';
    h+='</div>';
    if(!S.length){h+='<div class="card muted" style="text-align:center">ابتدا در بخش آموزش، یک پکیج را بخوانید و دکمه «مطالعه کردم و آموختم» را بزنید.<br><button class="btn3d" id="gl" style="margin-top:10px">📚</button></div>';}
    else{
      h+='<div class="card"><b>آزمون از کدام پکیج‌ها؟</b><div class="pk wrap">'+S.map(function(c){var s=DATA.filter(function(x){return x.category===c;})[0]||{};return '<button class="pkc'+(sel.indexOf(c)>-1?' sel':'')+'" data-c="'+c+'" style="--c:'+(s.color||'#555')+'"><span>'+(s.emoji||'')+'</span>'+c+'</button>';}).join('')+'</div><button class="btn3d" id="st" style="width:100%;margin-top:10px">▶ شروع آزمون</button></div>';
    }
    el.innerHTML=h;
    var g=$('#gl',el);if(g)g.onclick=function(){go('learn');};
    el.querySelectorAll('.pkc').forEach(function(b){b.onclick=function(){var i=sel.indexOf(b.dataset.c);i>-1?sel.splice(i,1):sel.push(b.dataset.c);b.classList.toggle('sel');};});
    var s=$('#st',el);if(s)s.onclick=function(){
      var pool=DATA.filter(function(x){return sel.indexOf(x.category)>-1;});
      if(pool.length<4){alert('حداقل یک پکیج مطالعه‌شده انتخاب کنید.');return;}run(pool);};
  }
  function run(pool){
    var Q=shuf(pool).slice(0,10),i=0,ok=0,bycat={};
    function ask(){
      if(i>=Q.length)return finish();
      var s=Q[i],o=[s];
      while(o.length<4){var d=DATA[Math.floor(Math.random()*DATA.length)];if(o.indexOf(d)<0)o.push(d);}
      o=shuf(o);
      el.innerHTML='<div class="card"><div class="stats"><span>سوال <b>'+fa(i+1)+'</b> از <b>'+fa(Q.length)+'</b></span><span>درست: <b>'+fa(ok)+'</b></span></div><div class="bar"><i style="width:'+Math.round(i*100/Q.length)+'%"></i></div></div>'+
      '<div class="card"><div class="muted">'+s.category+' — ترجمه این جمله کدام است؟</div><div class="qfa">'+esc(s.fa)+'</div>'+o.map(function(x){return '<button class="opt" dir="ltr" data-id="'+x.id+'">'+esc(x.en)+'</button>';}).join('')+'<div id="qf"></div></div>';
      var done=false;
      el.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){
        if(done)return;done=true;var right=+b.dataset.id===s.id,c=bycat[s.category]||(bycat[s.category]=[0,0]);c[1]++;if(right){c[0]++;ok++;addXP(2);}
        el.querySelectorAll('.opt').forEach(function(x){if(+x.dataset.id===s.id)x.classList.add('good');});if(!right)b.classList.add('bad');
        $('#qf',el).innerHTML='<p><b>'+(right?'✅ درست!':'❌ غلط؛ پاسخ درست مشخص شد.')+'</b></p><button class="btn3d" id="qn" style="width:100%">'+(i+1>=Q.length?'🏁 پایان آزمون':'⏭ سوال بعدی')+'</button>';
        $('#qn',el).onclick=function(){i++;ask();};
      };});
    }
    function finish(){
      var cats=Object.keys(bycat),E=Store.get(K.exams,[]);
      E.push({id:Date.now(),at:Date.now(),cats:cats,total:Q.length,correct:ok,bycat:bycat});Store.set(K.exams,E);
      var p=pc(ok,Q.length);
      el.innerHTML='<div class="card" style="text-align:center"><div style="font-size:46px">'+(p>=80?'🏆':p>=50?'👍':'💪')+'</div><h2 style="margin:4px 0">'+fa(ok)+' از '+fa(Q.length)+'</h2><div class="muted">'+fa(p)+'٪ — نمره ثبت شد</div><div class="bar"><i style="width:'+p+'%"></i></div>'+
      cats.map(function(k){return '<div class="cr"><span>'+k+'</span><b>'+fa(bycat[k][0])+'/'+fa(bycat[k][1])+'</b></div>';}).join('')+
      '<div class="acts" style="justify-content:center"><button class="btn3d" id="again">🔁</button><button class="btn3d" id="sum">📊</button></div></div>';
      $('#again',el).onclick=function(){run(pool);};$('#sum',el).onclick=start;
    }
    ask();
  }
  start();
};

loadData(function(){go('home');});
})();
