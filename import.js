/* eng3000 ver115Meta — import.js : افزودن محتوا (جمله/واژه) از متن یا فایل، بدون دست‌زدن به کد */
SEC_TITLES['import']='افزودن محتوا';
var KU='eng3000_user',_uApplied=false;
function userData(){var u=Store.get(KU,{s:{},w:{}});u.s=u.s||{};u.w=u.w||{};return u;}
function userWords(code){return (userData().w[code]||[]).map(function(w,i){return{id:1000+i+1,en:w.en,fa:w.fa,emoji:w.emoji||'🔤',pos:w.pos||'n'};});}
function applyUser(){
  if(_uApplied||!window.CUR)return;_uApplied=true;
  var U=userData(),C=window.CUR;
  C.lessons.forEach(function(l){
    var a=U.s[l.code]||[],w=(U.w[l.code]||[]).length;
    a.forEach(function(x,i){DATA.push({id:100000+l.no*1000+i+1,en:x.en,fa:x.fa,emoji:l.emoji,topic:l.t,lesson:l.code,category:l.name,color:(C.topics[l.t]||{}).color||'#0b7285'});});
    l.n+=a.length;l.w+=w;
  });
  DATA.sort(function(a,b){return a.id-b.id;});
}
function parseLines(txt,kind){
  var ok=[],bad=[];
  txt.replace(/\r/g,'').split('\n').forEach(function(ln,i){
    ln=ln.trim();if(!ln||ln.charAt(0)==='#')return;
    var p=ln.indexOf('|')>-1?ln.split('|'):ln.indexOf('\t')>-1?ln.split('\t'):null;
    if(!p||p.length<2){bad.push('خط '+fa(i+1)+': جداکننده «|» (یا Tab) پیدا نشد');return;}
    p=p.map(function(s){return s.trim();});
    if(!/[A-Za-z]/.test(p[0])){bad.push('خط '+fa(i+1)+': بخش انگلیسی معتبر نیست');return;}
    if(!/[\u0600-\u06FF]/.test(p[1])){bad.push('خط '+fa(i+1)+': ترجمه فارسی معتبر نیست');return;}
    var o={en:p[0],fa:p[1]};if(kind==='w'){o.emoji=p[2]||'🔤';o.pos=p[3]||'n';}
    ok.push(o);
  });
  return{ok:ok,bad:bad};
}
function dl(name,text,type){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:type||'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();}
Sections['import']=function(el){
  var C=window.CUR||{topics:[],lessons:[]};
  el.innerHTML='<p class="muted" style="font-size:13px">هر خط یک مورد: <b dir="ltr">English | فارسی</b> (برای واژه: <span dir="ltr">English | فارسی | ایموجی | نوع</span>). از Excel هم می‌توانید کپی کنید.</p>'+
  '<label class="muted" style="font-size:13px">درس مقصد: شماره را تایپ کنید یا از فهرست انتخاب کنید</label><input id="in" type="number" inputmode="numeric" min="1" max="100" placeholder="شماره درس (۱ تا ۱۰۰)"><div class="r2" style="margin-top:8px"><select id="itp">'+C.topics.map(function(t,i){return '<option value="'+i+'">'+t.name+'</option>';}).join('')+'</select><select id="il"></select></div><div id="iname" style="margin:6px 0 4px;font-weight:700;font-size:14px"></div>'+
  '<div class="r2" style="margin-top:8px"><select id="ik"><option value="s">نوع: جمله</option><option value="w">نوع: واژه</option></select><label class="btn3d alt" style="min-height:44px;padding:6px 14px">📂 فایل<input type="file" id="if" accept=".txt,.csv,.tsv,text/plain" hidden></label></div>'+
  '<textarea id="it" rows="8" dir="ltr" placeholder="Where is the gate? | گیت کجاست؟" style="margin-top:8px"></textarea>'+
  '<div class="acts"><button class="btn3d alt" id="ic" style="flex:1">بررسی</button><button class="btn3d" id="ia" style="flex:1">افزودن به برنامه</button></div><div id="ir" style="margin-top:10px;font-size:13px"></div>'+
  '<hr style="border:0;border-top:1px solid var(--border);margin:14px 0"><div class="muted" style="font-size:13px;margin-bottom:6px">ابزارها</div><div class="acts"><button class="mini" id="it1">قالب نمونه</button><button class="mini" id="it2">پرامپت برای هوش مصنوعی</button></div>'+
  '<div class="muted" style="font-size:13px;margin:12px 0 6px">انتشار دائمی برای همه (آپلود در گیت‌هاب)</div><div class="acts"><button class="mini" id="ie1">فایل جمله‌های درس</button><button class="mini" id="ie2">فایل واژه‌های درس</button><button class="mini" id="ie3">curriculum.json</button></div>'+
  '<div class="acts" style="margin-top:12px"><button class="mini" id="id" style="background:#b3261e;color:#fff">حذف افزوده‌های این درس</button></div>';
  var cur=C.lessons[0],L=function(){return cur;},K_=function(){return $('#ik',el).value;};
  var existing=function(l){return DATA.filter(function(x){return x.lesson===l.code;}).map(function(x){return x.en.toLowerCase();});};
  function check(){
    var l=L(),r=parseLines($('#it',el).value,K_()),seen={},dup=0,items=[];
    var ex=K_()==='s'?existing(l):[];ex.forEach(function(e){seen[e]=1;});
    r.ok.forEach(function(x){var k=x.en.toLowerCase();if(seen[k]){dup++;return;}seen[k]=1;items.push(x);});
    $('#ir',el).innerHTML='<b>'+fa(items.length)+' مورد معتبر</b>'+(dup?' · '+fa(dup)+' تکراری (حذف می‌شود)':'')+(r.bad.length?' · <span style="color:#b3261e">'+fa(r.bad.length)+' خط ایراددار</span><br>'+r.bad.slice(0,5).join('<br>'):'')+(items.length?'<br><span class="muted">نمونه: '+esc(items[0].en)+' ← '+esc(items[0].fa)+'</span>':'');
    return items;
  }
  $('#ic',el).onclick=check;
  $('#if',el).onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){$('#it',el).value=r.result;check();};r.readAsText(f,'utf-8');};
  $('#ia',el).onclick=function(){
    var items=check(),l=L();if(!items.length){alert('موردی برای افزودن نیست.');return;}
    var U=userData(),t=K_();(U[t][l.code]=U[t][l.code]||[]);U[t][l.code]=U[t][l.code].concat(items);Store.set(KU,U);
    alert(fa(items.length)+' مورد به درس «'+l.name+'» اضافه شد. برنامه دوباره بارگذاری می‌شود.');location.reload();
  };
  $('#id',el).onclick=function(){var l=L(),U=userData();if(!(U.s[l.code]||U.w[l.code])){alert('برای این درس چیزی افزوده نشده است.');return;}if(confirm('همه جمله‌ها و واژه‌های افزوده‌شده توسط شما برای این درس حذف شود؟ (محتوای اصلی برنامه حذف نمی‌شود)')){delete U.s[l.code];delete U.w[l.code];Store.set(KU,U);location.reload();}};
  $('#it1',el).onclick=function(){dl('قالب-افزودن-محتوا.txt','# هر خط یک مورد. خط‌هایی که با # شروع شوند نادیده گرفته می‌شوند.\n# جمله:  English | فارسی\nWhere is the check-in counter? | باجه تحویل بار کجاست؟\n# واژه:  English | فارسی | ایموجی | نوع (n,v,adj,adv,prep)\nluggage | چمدان | 🧳 | n\n','text/plain');};
  $('#it2',el).onclick=function(){
    var l=L(),k=K_()==='s',tx=k?'برای درس «'+l.name+'» از سفر «'+C.topics[l.t].name+'» دقیقاً ۱۰۰ جمله کاربردی و استاندارد انگلیسی (سطح مبتدی تا متوسط) با ترجمه فارسی روان و محاوره‌ای مودبانه بنویس. فقط خروجی بده، هر خط به این شکل:\nEnglish sentence | ترجمه فارسی\nبدون شماره‌گذاری، بدون توضیح، بدون تکرار، و هر جمله کوتاه (حداکثر ۱۲ کلمه).'
    :'برای درس «'+l.name+'» دقیقاً ۵۰ واژه پرکاربرد انگلیسی بنویس. فقط خروجی بده، هر خط به این شکل:\nenglish | معنی فارسی | یک ایموجی | نوع (n یا v یا adj یا adv یا prep)\nبدون شماره‌گذاری و بدون توضیح.';
    var ta=document.createElement('textarea');ta.value=tx;document.body.appendChild(ta);ta.select();var ok=false;try{ok=document.execCommand('copy');}catch(e){}ta.remove();
    if(navigator.clipboard)navigator.clipboard.writeText(tx).catch(function(){});
    $('#ir',el).innerHTML='<b>پرامپت کپی شد:</b><div class="muted" style="white-space:pre-wrap;margin-top:4px">'+esc(tx)+'</div>';
  };
  $('#ie1',el).onclick=function(){var l=L();dl(l.code+'.json',JSON.stringify({lesson:l.code,items:DATA.filter(function(x){return x.lesson===l.code;})},null,1));};
  $('#ie2',el).onclick=function(){var l=L();fetch('data/w/'+l.code+'.json').then(function(r){return r.json();}).catch(function(){return{items:[]};}).then(function(j){dl(l.code+'.json',JSON.stringify({lesson:l.code,items:(j.items||[]).concat(userWords(l.code))},null,1));});};
  $('#ie3',el).onclick=function(){dl('curriculum.json',JSON.stringify(C,null,1));};
  function setLesson(no,keepInput){
    no=Math.max(1,Math.min(C.lessons.length,no||1));cur=C.lessons[no-1];
    if(!keepInput)$('#in',el).value=no;
    $('#itp',el).value=cur.t;
    $('#il',el).innerHTML=C.lessons.filter(function(l){return l.t===cur.t;}).map(function(l){return '<option value="'+l.no+'"'+(l.no===cur.no?' selected':'')+'>'+fa(l.no)+'. '+l.name+'</option>';}).join('');
    $('#iname',el).textContent=cur.emoji+' درس '+fa(cur.no)+': '+cur.name+' — '+fa(cur.n)+' جمله، '+fa(cur.w)+' واژه';
  }
  $('#in',el).oninput=function(){var v=parseInt(this.value,10);if(v>=1&&v<=C.lessons.length)setLesson(v,true);};
  $('#itp',el).onchange=function(){var f=C.lessons.filter(function(l){return l.t===+$('#itp',el).value;})[0];setLesson(f.no);};
  $('#il',el).onchange=function(){setLesson(+$('#il',el).value);};
  var first=C.lessons.filter(function(l){return l.n<100;})[0]||C.lessons[0];setLesson(first.no);
};
