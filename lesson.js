/* eng3000 ver108Meta — lesson.js : درس مرحله‌به‌مرحله (واژگان ← جمله‌ها ← تمرین ← تأیید) با کارت‌های درشت */
TITLES.learn='درس';TITLES.learnlist='فهرست جمله‌ها';
(function(){
var STEPS=['واژگان','جمله‌ها','تمرین','تأیید'],WC={};
function getW(code,cb){if(WC[code])return cb(WC[code]);fetch('data/w/'+code+'.json').then(function(r){return r.json();}).then(function(j){WC[code]=(j.items||[]).concat(userWords(code));cb(WC[code]);}).catch(function(){WC[code]=userWords(code);cb(WC[code]);});}
function ic(p){return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}
var SPK=ic('<path d="M11 5L6 9H3v6h3l5 4zM15.5 8.5a5 5 0 010 7"/>'),STAR=ic('<path d="M12 4l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z"/>'),PREV=ic('<path d="M5 12h14M13 6l6 6-6 6"/>'),NEXT=ic('<path d="M19 12H5M11 6l-6 6 6 6"/>'),LST=ic('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>');

Pages.learn=function(el){
  var C=window.CUR||{topics:[],lessons:[]},nav=Store.get('eng3000_nav',{}),fid=Store.get('eng3000_focus',null);
  if(fid){localStorage.removeItem('eng3000_focus');var fs=byId(fid);if(fs){nav.l=fs.lesson;nav.t=fs.topic;nav.st=1;nav.i=DATA.filter(function(x){return x.lesson===fs.lesson;}).indexOf(fs);}}
  var l=C.lessons.filter(function(x){return x.code===nav.l;})[0]||C.lessons.filter(function(x){return x.n>0;})[0];
  if(!l){el.innerHTML='<div class="card muted" style="text-align:center">هنوز درسی موجود نیست.</div>';return;}
  if(nav.l!==l.code){nav.l=l.code;nav.st=null;nav.i=0;}
  var SE=DATA.filter(function(x){return x.lesson===l.code;}),tp=C.topics[l.t]||{name:''};
  var step=nav.st==null?(l.w>0?0:1):nav.st,idx=nav.i||0;
  function save(){nav.t=l.t;nav.l=l.code;nav.st=step;nav.i=idx;Store.set('eng3000_nav',nav);}
  function show(body,wire){
    save();
    el.innerHTML='<div class="lhd"><div><b>'+l.emoji+' '+esc(l.name)+'</b><span class="mu">'+esc(tp.name)+'</span></div><button class="ib" id="lst" aria-label="فهرست کامل و جستجو">'+LST+'</button></div>'+
    '<div class="stp">'+STEPS.map(function(s,i){return '<button class="sp '+(i<step?'d':i===step?'a':'n')+'" data-s="'+i+'"><span>'+(i<step?'✓':fa(i+1))+'</span>'+s+'</button>';}).join('')+'</div>'+body;
    el.querySelectorAll('.sp').forEach(function(b){b.onclick=function(){step=+b.dataset.s;idx=0;draw();};});
    $('#lst',el).onclick=function(){go('learnlist');};
    if(wire)wire();scrollTo(0,0);
  }
  function fc(chip,en,faTxt,pos,tot,on,starOn,showStar){
    return '<div class="fc"><div class="fct"><span class="chip2">'+chip+' '+fa(idx+1)+' از '+fa(tot)+'</span>'+(showStar?'<button class="bare" id="st" aria-label="نشان‌دار">'+(starOn?'★':'☆')+'</button>':'')+'</div><div class="fen" dir="ltr">'+esc(en)+(pos?' <small>'+esc(pos)+'</small>':'')+'</div><div class="ffa">'+esc(faTxt)+'</div><button class="btn3d" id="sp" style="margin-top:22px;min-height:44px;padding:8px 18px">'+SPK+' تلفظ</button></div>'+
    '<div class="fnav"><button class="btn3d alt" id="pv" aria-label="قبلی">'+PREV+'</button><button class="btn3d" id="ld" style="flex:1">'+(on?'✓ یاد گرفته‌ای':'یاد گرفتم')+'</button><button class="btn3d alt" id="nx" aria-label="بعدی">'+NEXT+'</button></div><div class="bar" style="margin-top:14px"><i style="width:'+Math.round((idx+1)*100/tot)+'%"></i></div>';
  }
  function cardStep(items,isW){
    if(!items.length)return show('<div class="card muted" style="text-align:center">'+(isW?'واژگان':'جمله‌های')+' این درس به‌زودی اضافه می‌شود.<br><button class="btn3d" id="sk" style="margin-top:12px">مرحله بعد</button></div>',function(){$('#sk',el).onclick=function(){step++;idx=0;draw();};});
    idx=Math.max(0,Math.min(idx,items.length-1));var it=items[idx],key=isW?l.code+':'+it.id:it.id,KL=isW?K.wlearned:K.learned,on=Store.get(KL,[]).indexOf(key)>-1,fv=!isW&&Store.get(K.favs,[]).indexOf(it.id)>-1;
    show(fc(isW?'واژه':'جمله',it.en,it.fa,isW?it.pos:'',items.length,on,fv,!isW),function(){
      $('#sp',el).onclick=function(){speak(it.en);};
      $('#pv',el).onclick=function(){if(idx>0){idx--;draw();}};
      $('#nx',el).onclick=function(){if(idx<items.length-1){idx++;draw();}else{step++;idx=0;draw();}};
      $('#ld',el).onclick=function(){var a=Store.get(KL,[]),i=a.indexOf(key);if(i>-1){a.splice(i,1);Store.set(KL,a);draw();}else{a.push(key);Store.set(KL,a);addXP(1);if(idx<items.length-1){idx++;}else{step++;idx=0;}draw();}};
      var s=$('#st',el);if(s)s.onclick=function(){toggleId(K.favs,it.id);draw();};
    });
  }
  function quizStep(){
    if(SE.length<4)return show('<div class="card muted" style="text-align:center">برای تمرین حداقل ۴ جمله لازم است.</div>');
    var Q=rnd(SE).slice(0,10),qi=0,ok=0;
    function ask(){
      if(qi>=Q.length)return fin();
      var s=Q[qi],o=[s];while(o.length<4){var d=SE[Math.floor(Math.random()*SE.length)];if(o.indexOf(d)<0)o.push(d);}o=rnd(o);
      show('<div class="card"><div class="stats"><span>سوال '+fa(qi+1)+' از '+fa(Q.length)+'</span><span>درست: '+fa(ok)+'</span></div><div class="bar"><i style="width:'+Math.round(qi*100/Q.length)+'%"></i></div></div><div class="card"><div class="muted">ترجمه این جمله کدام است؟</div><div class="qfa">'+esc(s.fa)+'</div>'+o.map(function(x){return '<button class="opt" dir="ltr" data-id="'+x.id+'">'+esc(x.en)+'</button>';}).join('')+'<div id="qf"></div></div>',function(){
        var done=false;el.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){
          if(done)return;done=true;var r=+b.dataset.id===s.id;if(r){ok++;addXP(2);}
          el.querySelectorAll('.opt').forEach(function(x){if(+x.dataset.id===s.id)x.classList.add('good');});if(!r)b.classList.add('bad');
          $('#qf',el).innerHTML='<p><b>'+(r?'درست!':'غلط؛ پاسخ درست مشخص شد.')+'</b></p><button class="btn3d" id="qn" style="width:100%">'+(qi+1>=Q.length?'پایان تمرین':'سوال بعدی')+'</button>';
          $('#qn',el).onclick=function(){qi++;ask();};};});
      });
    }
    function fin(){
      var E=Store.get(K.exams,[]),bc={};bc[l.name]=[ok,Q.length];E.push({id:Date.now(),at:Date.now(),cats:[l.name],total:Q.length,correct:ok,bycat:bc});Store.set(K.exams,E);
      var p=Math.round(ok*100/Q.length);
      show('<div class="card" style="text-align:center"><h2 style="margin:4px 0">'+fa(ok)+' از '+fa(Q.length)+'</h2><div class="muted">٪'+fa(p)+' — نمره ثبت شد</div><div class="bar" style="margin:12px 0"><i style="width:'+p+'%"></i></div><div class="acts" style="justify-content:center"><button class="btn3d alt" id="ag">تمرین دوباره</button><button class="btn3d" id="gc">ادامه به تأیید</button></div></div>',function(){
        $('#ag',el).onclick=function(){quizStep();};$('#gc',el).onclick=function(){step=3;idx=0;draw();};});
    }
    ask();
  }
  function confStep(){
    var Sd=Store.get(K.studied,[]),dn=Sd.indexOf(l.name)>-1,Ln=Store.get(K.learned,[]),n=SE.filter(function(x){return Ln.indexOf(x.id)>-1;}).length,w=Store.get(K.wlearned,[]).filter(function(k){return k.indexOf(l.code+':')===0;}).length;
    show('<div class="card" style="text-align:center"><div class="big">'+(dn?'این درس تکمیل شد':'آماده تأیید مطالعه؟')+'</div><p class="muted">جمله‌های یادگرفته: <b>'+fa(n)+'</b> از '+fa(SE.length)+' · واژه‌های یادگرفته: <b>'+fa(w)+'</b> از '+fa(l.w||0)+'</p><button class="btn3d" id="cf" style="width:100%">'+(dn?'لغو تأیید مطالعه':'مطالعه کردم و آموختم')+'</button>'+(dn?'<button class="btn3d alt" id="nl" style="width:100%;margin-top:10px">درس بعدی</button>':'')+'</div>',function(){
      $('#cf',el).onclick=function(){var a=Store.get(K.studied,[]),i=a.indexOf(l.name);if(i>-1)a.splice(i,1);else{a.push(l.name);addXP(10);}Store.set(K.studied,a);draw();};
      var nl=$('#nl',el);if(nl)nl.onclick=function(){var nx=C.lessons.filter(function(x){return x.t===l.t&&x.n>0&&x.code!==l.code&&Store.get(K.studied,[]).indexOf(x.name)<0;})[0];if(nx){Store.set('eng3000_nav',{t:nx.t,l:nx.code});go('learn');}else goHome();};
    });
  }
  function draw(){
    if(step===0)getW(l.code,function(W){cardStep(W,true);});
    else if(step===1)cardStep(SE,false);
    else if(step===2)quizStep();
    else confStep();
  }
  draw();
  var f=fid&&nav.st===1;
};
})();
