/* eng3000 ver101Meta — sections.js : پروفایل، پشتیبان، تجمیع، راهنما، ارتباط، درباره (لایسنس در نسخه‌های پایانی) */
var KTG='eng3000_tg';
function esc2(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function snapshot(){return{app:'eng3000',ver:VER,at:new Date().toISOString(),data:{
  learned:Store.get(K.learned,[]),favs:Store.get(K.favs,[]),notes:Store.get(K.notes,[]),alarms:Store.get(K.alarms,[]),studied:Store.get(K.studied,[]),wlearned:Store.get(K.wlearned,[]),exams:Store.get(K.exams,[]),
  user:Store.get('eng3000_user',{s:{},w:{}}),game:{xp:Store.get('eng3000_xp',0),streak:Store.get('eng3000_streak',null),srs:Store.get('eng3000_srs',{}),goal:Store.get('eng3000_goal',10)},profile:Store.get(K.profile,{}),theme:Store.get(K.theme,'gray')}};}
function backupBlob(){return new Blob([JSON.stringify(snapshot(),null,1)],{type:'application/json'});}
function backupName(){var d=new Date(),z=function(n){return('0'+n).slice(-2);};return'eng3000-backup-'+d.getFullYear()+z(d.getMonth()+1)+z(d.getDate())+'-'+z(d.getHours())+z(d.getMinutes())+'.json';}
function readJSON(file,cb){var r=new FileReader();r.onload=function(){try{var j=JSON.parse(r.result);if(!j||j.app!=='eng3000'||!j.data)throw 0;cb(j);}catch(e){alert('فایل پشتیبان معتبر نیست.');}};r.readAsText(file);}
function uniq(a){return a.filter(function(x,i){return a.indexOf(x)===i;});}

/* ادغام ایمن: هیچ رکوردی از بین نمی‌رود؛ گزارش تعداد موارد جدید */
function mergeBackup(j){
  var d=j.data,rep={};
  var L=Store.get(K.learned,[]),nl=uniq(L.concat(d.learned||[]));rep['یادگرفته‌ها']=nl.length-L.length;Store.set(K.learned,nl);
  var F=Store.get(K.favs,[]),nf=uniq(F.concat(d.favs||[]));rep['علاقمندی‌ها']=nf.length-F.length;Store.set(K.favs,nf);
  var N=Store.get(K.notes,[]),seen={};N.forEach(function(n){seen[n.id]=1;seen['t'+n.text]=1;});var an=0;
  (d.notes||[]).forEach(function(n){if(!seen[n.id]&&!seen['t'+n.text]){N.push(n);an++;}});rep['یادداشت‌ها']=an;Store.set(K.notes,N);
  var A=Store.get(K.alarms,[]),sa={};A.forEach(function(a){sa[a.id]=1;});var aa=0;
  (d.alarms||[]).forEach(function(a){if(!sa[a.id]){A.push(a);aa++;}});rep['آلارم‌ها']=aa;Store.set(K.alarms,A);
  var SS=Store.get(K.studied,[]),ns=uniq(SS.concat(d.studied||[]));rep['پکیج‌های مطالعه‌شده']=ns.length-SS.length;Store.set(K.studied,ns);
  var WL=Store.get(K.wlearned,[]),nw=uniq(WL.concat(d.wlearned||[]));rep['واژه‌های یادگرفته']=nw.length-WL.length;Store.set(K.wlearned,nw);
  var X=Store.get(K.exams,[]),sx={};X.forEach(function(x){sx[x.id]=1;});var ax=0;(d.exams||[]).forEach(function(x){if(!sx[x.id]){X.push(x);ax++;}});rep['آزمون‌ها']=ax;Store.set(K.exams,X);
  if(d.game){Store.set('eng3000_xp',Math.max(Store.get('eng3000_xp',0),d.game.xp||0));var MS=Store.get('eng3000_srs',{});Object.keys(d.game.srs||{}).forEach(function(k){if(!MS[k])MS[k]=d.game.srs[k];});Store.set('eng3000_srs',MS);var cs=Store.get('eng3000_streak',null);if(d.game.streak&&(!cs||d.game.streak.n>cs.n))Store.set('eng3000_streak',d.game.streak);}
  if(d.user){var UU=Store.get('eng3000_user',{s:{},w:{}});UU.s=UU.s||{};UU.w=UU.w||{};['s','w'].forEach(function(t){Object.keys(d.user[t]||{}).forEach(function(code){var a=UU[t][code]||(UU[t][code]=[]),sn={};a.forEach(function(x){sn[x.en.toLowerCase()]=1;});d.user[t][code].forEach(function(x){if(!sn[x.en.toLowerCase()])a.push(x);});});});Store.set('eng3000_user',UU);}
  var P=Store.get(K.profile,{});if(!P.name&&d.profile&&d.profile.name){P.name=d.profile.name;Store.set(K.profile,P);rep['پروفایل']=1;}
  return rep;
}

Sections.profile=function(el){
  var P=Store.get(K.profile,{}),n=Store.get(K.learned,[]).length;
  el.innerHTML='<label class="muted">نام کاربر</label><input id="pn" value="'+esc2(P.name||'')+'" placeholder="نام شما"><label class="muted">هدف روزانه (دقیقه)</label><select id="pg">'+[5,10,15,20,30].map(function(m){return '<option'+(m===Store.get('eng3000_goal',10)?' selected':'')+'>'+m+'</option>';}).join('')+'</select><p>جملات یادگرفته‌شده: <b>'+n+'</b> از <b>'+DATA.length+'</b></p><button class="btn3d" id="ps" style="width:100%">ذخیره</button>';
  $('#ps',el).onclick=function(){Store.set(K.profile,{name:$('#pn',el).value.trim()});Store.set('eng3000_goal',+$('#pg',el).value);closeModal();};
};

Sections.backup=function(el){
  var T=Store.get(KTG,{token:'',chat:''});
  el.innerHTML='<button class="btn3d" id="bx" style="width:100%;margin-bottom:10px">⬇️ دریافت فایل پشتیبان (JSON)</button>'+
  '<label class="btn3d" style="width:100%;margin-bottom:14px">⬆️ بازیابی از فایل<input type="file" id="br" accept=".json,application/json" hidden></label>'+
  '<h3 style="margin:6px 0">ارسال به ربات تلگرام</h3><input id="tt" placeholder="توکن ربات (Bot Token)" dir="ltr" value="'+esc2(T.token)+'"><input id="tc" placeholder="چت‌ایدی (Chat ID)" dir="ltr" style="margin-top:8px" value="'+esc2(T.chat)+'">'+
  '<button class="btn3d" id="bt" style="width:100%;margin-top:8px">📨 ارسال پشتیبان</button><p id="bm" class="muted" style="font-size:13px"></p>';
  $('#bx',el).onclick=function(){var a=document.createElement('a');a.href=URL.createObjectURL(backupBlob());a.download=backupName();document.body.appendChild(a);a.click();a.remove();};
  $('#br',el).onchange=function(){var f=this.files[0];if(!f)return;readJSON(f,function(j){
    if(!confirm('داده‌های فعلی با پشتیبان جایگزین شود؟ (برای حفظ داده‌های فعلی از «تجمیع» استفاده کنید)'))return;
    var d=j.data;Store.set(K.learned,d.learned||[]);Store.set(K.favs,d.favs||[]);Store.set(K.notes,d.notes||[]);Store.set(K.alarms,d.alarms||[]);Store.set(K.studied,d.studied||[]);Store.set(K.wlearned,d.wlearned||[]);Store.set(K.exams,d.exams||[]);Store.set(K.profile,d.profile||{});if(d.user)Store.set('eng3000_user',d.user);if(d.game){Store.set('eng3000_xp',d.game.xp||0);if(d.game.streak)Store.set('eng3000_streak',d.game.streak);Store.set('eng3000_srs',d.game.srs||{});Store.set('eng3000_goal',d.game.goal||10);}if(d.theme)Store.set(K.theme,d.theme);
    alert('بازیابی انجام شد.');location.reload();});};
  $('#bt',el).onclick=function(){
    var t=$('#tt',el).value.trim(),c=$('#tc',el).value.trim(),m=$('#bm',el);Store.set(KTG,{token:t,chat:c});
    if(!t||!c){m.textContent='ابتدا توکن و چت‌ایدی را وارد کنید.';return;}
    var fd=new FormData();fd.append('chat_id',c);fd.append('caption','پشتیبان 1000 جمله — '+VER);fd.append('document',backupBlob(),backupName());
    m.textContent='در حال ارسال…';
    fetch('https://api.telegram.org/bot'+t+'/sendDocument',{method:'POST',body:fd}).then(function(r){return r.json();}).then(function(r){m.textContent=r.ok?'✅ پشتیبان ارسال شد.':'❌ خطا: '+(r.description||'نامشخص');}).catch(function(){m.textContent='❌ اتصال برقرار نشد. ابتدا فایل را دریافت و دستی در تلگرام بفرستید.';});
  };
};

Sections.merge=function(el){
  el.innerHTML='<p class="muted">یک یا چند فایل پشتیبان را انتخاب کنید؛ داده‌ها بدون حذف هیچ رکوردی با وضعیت فعلی ادغام می‌شوند.</p><label class="btn3d" style="width:100%">🔀 انتخاب فایل(های) پشتیبان<input type="file" id="mf" accept=".json,application/json" multiple hidden></label><div id="mr" style="margin-top:12px"></div>';
  $('#mf',el).onchange=function(){
    var fs=[].slice.call(this.files),tot={},out=$('#mr',el),done=0;out.innerHTML='';
    fs.forEach(function(f){readJSON(f,function(j){
      var r=mergeBackup(j);Object.keys(r).forEach(function(k){tot[k]=(tot[k]||0)+r[k];});
      if(++done===fs.length){out.innerHTML='<div class="card"><b>گزارش ادغام ('+done+' فایل)</b><ul>'+Object.keys(tot).map(function(k){return'<li>'+k+': <b>'+tot[k]+'</b> مورد جدید</li>';}).join('')+'</ul></div>';}
    });});
    if(!fs.length)return;
  };
};

Sections.help=function(el){
  el.innerHTML='<ul style="padding-right:18px;line-height:2"><li><b>آموزش:</b> دسته را انتخاب کنید، جستجو یا فیلتر وضعیت بزنید؛ 🔊 تلفظ و «یاد گرفتم» روی هر کارت است.</li><li><b>پکیج مطالعه:</b> در آموزش یک دسته را بخوانید و «مطالعه کردم و آموختم» را بزنید.</li><li><b>آزمون:</b> فقط از پکیج‌های مطالعه‌شده (یک یا چند) پرسیده می‌شود؛ نمره هر آزمون ثبت و خلاصه آن نمایش داده می‌شود.</li><li><b>یادداشت:</b> یادداشت شخصی و آلارم با تاریخ شمسی (روز، ماه، سال). آلارم فقط وقتی برنامه باز است زنگ می‌زند.</li><li><b>علاقمندی‌ها:</b> با ⭐ جمله را نشان‌دار کنید.</li><li><b>پشتیبان:</b> فایل JSON بگیرید یا به تلگرام بفرستید؛ «تجمیع» چند پشتیبان را ادغام می‌کند.</li></ul>';
};
Sections.contact=function(el){
  el.innerHTML='<p>سازنده: <b>VPCDR Soft — V GOLDYPOIR</b></p><p>📞 <a href="tel:09371226509">09371226509</a></p><p>✉️ <a href="mailto:v.goldypoor@gmail.com">v.goldypoor@gmail.com</a></p>';
};
Sections.about=function(el){
  el.innerHTML='<p><b>1000 جمله کاربردی انگلیسی</b><br>نسخه: <b>'+VER+'</b></p><p>سازنده: VPCDR Soft — V GOLDYPOIR</p><p class="muted" style="font-size:13px">تمامی حقوق مادی و معنوی محفوظ است. کپی، بازنشر و بهره‌برداری تجاری بدون اجازه کتبی سازنده ممنوع است.</p>';
};
