(function(){
let use24=false;
const fmt=t=>{const [h,m]=t.split(':').map(Number),mm=String(m).padStart(2,'0');return use24?String(h).padStart(2,'0')+':'+mm:(h%12||12)+':'+mm+(h<12?' ص':' م')};
const is24=z=>/^(Africa\/(Algiers|Casablanca|Tunis|El_Aaiun)|Africa\/Nouakchott|Europe\/|Asia\/(Istanbul|Jakarta|Tokyo|Shanghai|Tehran)|America\/(Argentina|Sao_Paulo))/.test(z);
const paintTimes=()=>document.querySelectorAll('#times b').forEach(e=>{if(!e.dataset.raw)e.dataset.raw=e.textContent;const v=fmt(e.dataset.raw);if(e.textContent!==v)e.textContent=v});
new MutationObserver(paintTimes).observe(document.getElementById('times'),{childList:true});
let zoneFor='';
setInterval(async()=>{
  const c=typeof cities!=='undefined'&&cities.find(x=>x.id==localStorage.getItem('city'));
  if(!c)return;const p=here||c,k=c.id+JSON.stringify(here);
  if(k===zoneFor)return;zoneFor=k;
  try{const r=await(await fetch(`https://api.aladhan.com/v1/timings?latitude=${p.lat}&longitude=${p.lng}&method=${c.m}`)).json();use24=is24(r.data.meta.timezone);paintTimes();document.dispatchEvent(new Event('fmt'))}catch(e){zoneFor=''}
},1000);
const bar=()=>{const d=document.createElement('div');d.className='z';return d};
const ramBar=bar();document.getElementById('info').after(ramBar);
const font=document.getElementById('fm').closest('.row');document.getElementById('ayat').before(font);
const ramTick=()=>{const c=[...document.querySelectorAll('#info span')].find(x=>x!==ramBar&&x.textContent.startsWith('🌙'));if(c){c.style.display='none';ramBar.textContent=c.textContent}ramBar.style.display=ramBar.textContent?'':'none'};
ramTick();setInterval(ramTick,1000);
const C=window.Capacitor,APP=!!(C&&C.Plugins&&C.Plugins.LocalNotifications);
const L=APP?C.Plugins.LocalNotifications:(()=>{
  const chans={},perm=()=>({display:'Notification' in window&&Notification.permission==='granted'?'granted':'denied'});
  let pending=[];try{pending=JSON.parse(localStorage.getItem('webAlarms'))||[]}catch(e){}
  const keep=()=>{try{localStorage.setItem('webAlarms',JSON.stringify(pending.filter(n=>n.schedule.on)))}catch(e){}};
  const next=o=>{const d=new Date();d.setDate(d.getDate()+(o.weekday-1-d.getDay()+7)%7);d.setHours(o.hour,o.minute,0,0);if(d<=new Date())d.setDate(d.getDate()+7);return +d};
  setInterval(()=>{const now=Date.now();pending=pending.filter(n=>{
    if(!n.due)n.due=n.schedule.on?next(n.schedule.on):+new Date(n.schedule.at);
    if(n.due>now)return true;
    if(now-n.due<120000&&perm().display==='granted'){
      navigator.serviceWorker?.getRegistration().then(r=>r?r.showNotification(n.title,{body:n.body}):new Notification(n.title,{body:n.body})).catch(()=>{});
      const f=chans[n.channelId]||(n.channelId.startsWith('c_lesson')?'lesson.mp3':'');if(f)new Audio(f).play().catch(()=>{});
    }
    if(n.schedule.on){n.due=next(n.schedule.on);return true}
    return false;
  })},1000);
  return{
    checkPermissions:async()=>perm(),
    requestPermissions:async()=>{if('Notification' in window)await Notification.requestPermission();return perm()},
    createChannel:async c=>{chans[c.id]=c.sound},
    schedule:async o=>{pending=pending.concat(o.notifications.filter(n=>!n.adhan));keep()},
    getPending:async()=>({notifications:pending}),
    cancel:async o=>{const ids=new Set(o.notifications.map(n=>n.id));pending=pending.filter(n=>!ids.has(n.id));keep()},
    checkExactNotificationSetting:async()=>({exact_alarm:'granted'})
  };
})();
const up=APP&&document.querySelector('input[type=file][accept="audio/*"]');if(up)[up.previousElementSibling,up,up.nextElementSibling,up.nextElementSibling.nextElementSibling].forEach(x=>x&&(x.style.display='none'));
const inst=APP&&[...document.querySelectorAll('button')].find(x=>x.textContent.includes('ثبّت التطبيق'));if(inst){inst.style.display='none';if(inst.nextElementSibling)inst.nextElementSibling.style.display='none'}
const old=APP&&document.getElementById('adb');if(old)old.style.display='none';
const names={Fajr:'الفجر',Dhuhr:'الظهر',Asr:'العصر',Maghrib:'المغرب',Isha:'العشاء'};
let done='',busy=false;
const pref=(k,d)=>{try{return Object.assign({},d,JSON.parse(localStorage.getItem(k)))}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const DAY_SND=APP&&navigator.userAgent.includes('adhan2');
const snd=()=>pref('sounds',{adhan2:'adhan_normal',adhan:'adhan',salah:'salah',lesson:'lesson',ward:'default',pomo:'default',azm:'default',aze:'default'});
const sal=()=>({from:'08:00',to:'02:00',...pref('salawat',{on:APP,every:10})});
const ch=async type=>{
  const v=snd()[type],o={id:'c_'+type,name:{adhan:DAY_SND?'أذان الفجر':'الأذان',adhan2:'أذان باقي الصلوات',salah:'الصلاة على النبي',lesson:'منبه الدروس',ward:'تذكير الورد',pomo:'مؤقت المذاكرة',azm:'أذكار الصباح',aze:'أذكار المساء'}[type],importance:5,visibility:1};
  if(v!=='default')o.sound=v+'.mp3';
  await L.createChannel(o);return o.id;
};
const key=()=>{const c=cities.find(x=>x.id==load('city'));return c?['zikr1',c.id,JSON.stringify(here),new Date().toDateString(),JSON.stringify([snd(),sal(),Object.keys(names).map(n=>localStorage.getItem('cust-'+n)),localStorage.getItem('iqama'),localStorage.getItem('cust-iqama'),localStorage.getItem('adj')])].join('|'):''};
const AZKAR=[['تسبيح 📿','سبحان الله وبحمده، سبحان الله العظيم'],['حمد 🤍','الحمد لله رب العالمين'],['ذكر ✨','لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير'],['استغفار 🌿','أستغفر الله العظيم وأتوب إليه'],['دعاء 🤲','اللهم إني أسألك الهدى والتقى والعفاف والغنى'],['ذكر ✨','لا حول ولا قوة إلا بالله'],['دعاء 🤲','ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار'],['تكبير ☝️','الله أكبر كبيرًا، والحمد لله كثيرًا'],['دعاء 🤲','يا مقلب القلوب ثبت قلبي على دينك']];
const adhOn=()=>localStorage.getItem('adhan-on')!=='0';
async function plan(ask){
  if(busy)return;busy=true;
  try{
    let p=await L.checkPermissions();
    if(p.display!=='granted'&&ask)p=await L.requestPermissions();
    if(p.display!=='granted'){if(ask)alert('لازم تسمح بالإشعارات من إعدادات الموبايل.');return}
    const c=cities.find(x=>x.id==load('city'));
    if(!c){if(ask)alert('اختار مدينتك الأول.');return}
    const k=key(),pos=here||c,list=[],aCh=await ch('adhan'),sCh=await ch('salah'),dCh=DAY_SND?await ch('adhan2'):'c_adhan_rest',every=sal().every;
    /* نسخة التطبيق اللي فيها صوت واحد: قناة لوحدها لباقي الصلوات عشان متأذنش بأذان الفجر */
    if(!DAY_SND)await L.createChannel({id:'c_adhan_rest',name:'أذان باقي الصلوات',importance:5,visibility:1});
    const own={};
    for(const n of Object.keys(names)){if(!localStorage.getItem('cust-'+n))continue;own[n]='c_p_'+n;await L.createChannel({id:own[n],name:'أذان '+names[n]+' (بتاعي)',importance:5,visibility:1,sound:(DAY_SND&&n!=='Fajr'?snd().adhan2:snd().adhan)+'.mp3'})}
    const iq=window.iqamaCfg(),ownIq=!!localStorage.getItem('cust-iqama'),iCh=ownIq?'c_iq_own':'c_iq',adhans=[];
    if(iq.on)await L.createChannel({id:iCh,name:ownIq?'الإقامة (بتاعي)':'الإقامة',importance:5,visibility:1,sound:'lesson.mp3'});
    for(let i=0;i<7;i++){
      const d=new Date();d.setDate(d.getDate()+i);
      const date=[d.getDate(),d.getMonth()+1,d.getFullYear()].map(v=>String(v).padStart(2,'0')).join('-');
      const r=await(await fetch(`https://api.aladhan.com/v1/timings/${date}?latitude=${pos.lat}&longitude=${pos.lng}&method=${c.m}`)).json();
      Object.keys(names).forEach((n,j)=>{
        const [h,m]=window.adjT(n,r.data.timings[n]).split(':'),at=new Date(d);at.setHours(+h,+m,0,0);
        adhans.push(+at);
        const later=new Date(+at+iq[n]*60000);
        if(iq.on&&later>new Date())list.push({id:30000+i*10+j,title:'حان وقت إقامة '+names[n],body:c.n,channelId:iCh,schedule:{at:later,allowWhileIdle:true}});
        if(adhOn()&&at>new Date())list.push({id:i*10+j+1,title:'حان الآن أذان '+names[n],body:c.n,channelId:n==='Fajr'?own[n]||aCh:(DAY_SND&&own[n])||dCh,adhan:true,schedule:{at,allowWhileIdle:true}});
      });
    }
    /* من امتى لامتى: لو «لحد» قبل «من» يبقى بيعدي نص الليل */
    const mins=v=>{const[h,m]=v.split(':').map(Number);return h*60+m},from=mins(sal().from),till=mins(sal().to),to=till>from?till:till+1440;
    await L.createChannel({id:'c_zikr',name:'أذكار وأدعية',importance:5,visibility:1});
    let count=0; /* الأندرويد بيقبل 500 منبه بس */
    for(let i=-1;i<3&&sal().on;i++)for(let t=from,k=0;t<=to&&count<400;t+=every,k++){
      const at=new Date();at.setDate(at.getDate()+i);at.setHours(Math.floor(t/60),t%60,0,0);
      if(at>new Date()&&!adhans.some(a=>at-a>=-10*60000&&at-a<=30*60000)){count++;const z=k%2?AZKAR[((k-1)/2)%AZKAR.length]:null;list.push({id:10000+(i+1)*2000+k,title:z?z[0]:'صلِّ على محمد ﷺ',body:z?z[1]:'اللهم صلِّ وسلم على نبينا محمد',channelId:z?'c_zikr':sCh,schedule:{at,allowWhileIdle:true}})}
    }
    const old=(await L.getPending()).notifications;
    const mine=old.filter(n=>n.id<900000);
    if(mine.length)await L.cancel({notifications:mine.map(n=>({id:n.id}))});
    if(list.length)await L.schedule({notifications:list});
    done=k;
    if(ask){
      const e=await L.checkExactNotificationSetting();
      if(e.exact_alarm!=='granted'){alert('فعّل "المنبهات والتذكيرات" عشان الأذان ييجي في ميعاده.');await L.changeExactNotificationSetting()}
      else alert(adhOn()?'تم ضبط الأذان لمدة 7 أيام ✅':'الأذان مقفول. شغّله من الإعدادات ← التذكيرات.');
    }
  }catch(err){if(ask)alert('مقدرتش أظبط الأذان. اتأكد من النت وجرب تاني.')}
  finally{busy=false}
}
/* والتطبيق مفتوح: اقفل صوت الإشعار عشان يفضل الأذان اللي اخترته بس */
if(APP)window.adhanAu?.addEventListener('playing',()=>{if(!window.adhanAu.muted)L.removeAllDeliveredNotifications?.().catch(()=>{})});
const b=document.getElementById('fixedBell');if(b&&APP)b.onclick=()=>plan(true);
const days=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const read=()=>{try{return JSON.parse(localStorage.getItem('lessons'))||[]}catch(e){return[]}};
const save=a=>{try{localStorage.setItem('lessons',JSON.stringify(a))}catch(e){}};
const box=document.createElement('div');
box.style.cssText='margin:10px 0;padding:10px;border:1px solid #888;border-radius:10px;display:grid;gap:6px';
box.innerHTML='<b>⏰ منبه الدروس</b><input id="lsName" placeholder="اسم الدرس"><label>اليوم <select id="lsDay">'+days.map((d,i)=>'<option value="'+i+'">'+d+'</option>').join('')+'</select></label><label>ميعاد الدرس <input id="lsTime" type="time"></label><label>صحيني قبلها بكام دقيقة <input id="lsBefore" type="number" min="0" max="1440" value="60"></label><button type="button" id="lsAdd">ضيف المنبه</button><div id="lsList"></div>';
document.getElementById('tda').parentElement.after(box);
const view=()=>box.classList.toggle('nostudy',location.hash!=='#study');
addEventListener('hashchange',view);view();
const top1=bar();ramBar.before(top1);
function tick(){
  const now=new Date();let best=null;
  read().forEach(x=>{
    const [h,m]=x.time.split(':').map(Number);
    const at=new Date(now);at.setDate(now.getDate()+(x.day-now.getDay()+7)%7);at.setHours(h,m,0,0);
    if(at<=now)at.setDate(at.getDate()+7);
    if(!best||at<best.at)best={at,x};
  });
  top1.style.display=best?'':'none';
  if(!best)return;
  const min=Math.ceil((best.at-now)/6e4),d=Math.floor(min/1440),hr=Math.floor(min%1440/60),mn=min%60;
  top1.textContent='📚 فاضل '+(d?d+' يوم و':'')+(hr?hr+' ساعة و':'')+mn+' دقيقة على '+best.x.name;
}
tick();
setInterval(tick,1000);
const q=id=>box.querySelector('#'+id);
function show(){
  const list=q('lsList');list.textContent='';
  read().forEach(x=>{
    const row=document.createElement('div'),del=document.createElement('button');
    row.textContent=x.name+' - '+days[x.day]+' '+fmt(x.time)+' (قبلها بـ '+x.before+' دقيقة) ';
    del.type='button';del.textContent='امسح';
    del.onclick=async()=>{await L.cancel({notifications:[{id:x.id}]});save(read().filter(y=>y.id!==x.id));show()};
    row.appendChild(del);list.appendChild(row);
  });
}
q('lsAdd').onclick=async()=>{
  const name=q('lsName').value.trim()||'الدرس',time=q('lsTime').value,day=+q('lsDay').value,before=Math.min(1440,Math.max(0,parseInt(q('lsBefore').value)||0));
  if(!time){alert('اختار ميعاد الدرس.');return}
  try{
    let p=await L.checkPermissions();
    if(p.display!=='granted')p=await L.requestPermissions();
    if(p.display!=='granted'){alert('لازم تسمح بالإشعارات.');return}
    const [h,m]=time.split(':').map(Number);
    let t=day*1440+h*60+m-before;t=(t+10080)%10080;
    const id=900000+Math.floor(Math.random()*90000);
        await L.schedule({notifications:[{id,title:'⏰ اصحى! '+name,body:'ميعاد الدرس '+days[day]+' '+fmt(time),channelId:await ch('lesson'),schedule:{on:{weekday:Math.floor(t/1440)+1,hour:Math.floor(t%1440/60),minute:t%60},allowWhileIdle:true}}]});
    save(read().concat({id,name,day,time,before}));show();
    alert('تم ضبط المنبه، وهيتكرر كل أسبوع ✅');
  }catch(e){alert('مقدرتش أظبط المنبه، جرب تاني.')}
};
show();
document.addEventListener('fmt',show);
const sounds={adhan:'الأذان',adhan_normal:'أذان باقي الصلوات',salah:'صلِّ على محمد',lesson:'المنبه',default:'نغمة الموبايل'};
const types={adhan:DAY_SND?'أذان الفجر':'الأذان',...(DAY_SND?{adhan2:'أذان باقي الصلوات'}:{}),salah:'الصلاة على النبي',lesson:'منبه الدروس',ward:'تذكير الورد',pomo:'مؤقت المذاكرة',azm:'أذكار الصباح',aze:'أذكار المساء'};
const opt=(list,sel)=>list.map(([v,t])=>'<option value="'+v+'"'+(String(v)===String(sel)?' selected':'')+'>'+t+'</option>').join('');
const ward=()=>pref('ward',{on:false,time:'21:00'});
const zk=()=>pref('azkar',{m:false,mt:'07:00',e:false,et:'17:00'});
const set=document.createElement('details');set.className='z';
set.innerHTML='<summary>🔊 التذكيرات</summary>'
+'<label class="row">عايز تغير صوت <select id="which">'+opt(Object.entries(types),'adhan')+'</select></label>'
+'<button type="button" id="pickTone">🎵 اختار نغمة من الموبايل</button>'
+'<label class="row">🕌 تشغيل الأذان <input type="checkbox" id="adhOn"'+(adhOn()?' checked':'')+'></label>'
+'<label class="row">تذكير الذكر والصلاة على النبي <input type="checkbox" id="salOn"'+(sal().on?' checked':'')+'></label>'
+'<label class="row">كل <select id="salEvery">'+opt([[10,'10 دقايق'],[15,'ربع ساعة'],[30,'نص ساعة'],[60,'ساعة'],[120,'ساعتين']],sal().every)+'</select></label>'
+'<label class="row">من الساعة <input type="time" id="salFrom" value="'+sal().from+'"></label>'
+'<label class="row">لحد الساعة <input type="time" id="salTo" value="'+sal().to+'"></label>'
+'<label class="row">تذكير ورد القرآن <input type="checkbox" id="wardOn"'+(ward().on?' checked':'')+'></label>'
+'<label class="row">ميعاده <input type="time" id="wardTime" value="'+ward().time+'"></label>'
+[['m','الصباح'],['e','المساء']].map(([k,n])=>'<label class="row">تذكير أذكار '+n+' <input type="checkbox" id="zk_'+k+'"'+(zk()[k]?' checked':'')+'></label><label class="row">ميعاده <input type="time" id="zk_'+k+'t" value="'+zk()[k+'t']+'"></label>').join('');
(document.querySelector('main')||document.body).appendChild(set);
if(!APP){set.querySelector('#which').parentElement.style.display='none';set.querySelector('#pickTone').style.display='none';const n=document.createElement('small');n.textContent='على الموقع: التذكيرات والمنبه بيشتغلوا والصفحة مفتوحة بس.';set.appendChild(n)}
set.addEventListener('change',async e=>{
  if(!APP&&'Notification' in window&&Notification.permission==='default')await Notification.requestPermission();
  const t=e.target;
  if(t.id==='which')return;
  if(t.id==='adhOn'){
    localStorage.setItem('adhan-on',t.checked?'1':'0');
    /* إشعار الأذان اللي جاي من OneSignal ماشي بعلامة المدينة */
    const id=load('city');OneSignalDeferred.push(o=>t.checked&&id?o.User.addTag('city',id):o.User.removeTag('city'));
    if(!t.checked&&window.adhanAu)window.adhanAu.pause();
  }
  else if(t.id.startsWith('zk_'))put('azkar',{m:set.querySelector('#zk_m').checked,mt:set.querySelector('#zk_mt').value||'07:00',e:set.querySelector('#zk_e').checked,et:set.querySelector('#zk_et').value||'17:00'});
  else if(t.id.startsWith('sal'))put('salawat',{on:set.querySelector('#salOn').checked,every:+set.querySelector('#salEvery').value,from:set.querySelector('#salFrom').value||'08:00',to:set.querySelector('#salTo').value||'02:00'});
  else put('ward',{on:set.querySelector('#wardOn').checked,time:set.querySelector('#wardTime').value||'21:00'});
  done='';otherKey='';
  if(key())plan(false);else alert('اتحفظ. اختار مدينتك من مواقيت الصلاة عشان الأذان والتذكير يتظبطوا.');
});
set.querySelector('#pickTone').onclick=async()=>{
  const type=set.querySelector('#which').value,N=C.Plugins.NativeSettings;
  if(!N){try{await ch(type);alert('افتح إعدادات الموبايل ← التطبيقات ← متابعة ← الإشعارات، ودوس على «'+types[type]+'» وبعدين «الصوت» واختار النغمة.')}catch(e){alert('مقدرتش أجهز التنبيه ده، جرب تاني.')}return}
  try{
    await ch(type);
    alert('هتتفتح إعدادات الإشعارات. دوس على «'+types[type]+'» وبعدين «الصوت» واختار النغمة.');
    await N.openAndroid({option:'app_notification'});
  }catch(e){alert('مقدرتش أفتح الإعدادات. ادخل: الإعدادات ← التطبيقات ← متابعة ← الإشعارات.')}
};
let otherKey='',otherBusy=false;
async function others(){
  if(otherBusy)return;
  let P=null;try{P=JSON.parse(localStorage.getItem('pomo'))}catch(e){}
  let read1=false;try{const t=today();read1=+(get(t).n||[])[0]>0||!!(S.kh&&S.kh.last===t)}catch(e){}
  const w=ward(),z=zk(),k=JSON.stringify([P,w,z,snd().azm,snd().aze,read1,snd().ward,snd().pomo,new Date().toDateString()]);
  if(k===otherKey)return;otherBusy=true;
  try{
    if((await L.checkPermissions()).display!=='granted')return;
    await L.cancel({notifications:[990001,990002,995000,995001,995002,995003,995004,995005,995006,...[0,1,2,3,4,5,6].flatMap(i=>[996000+i,997000+i])].map(id=>({id}))});
    const list=[],add=(id,title,at,channelId)=>{if(at>new Date())list.push({id,title,body:'متابعة',channelId,schedule:{at,allowWhileIdle:true}})};
    if(P){
      const c=await ch('pomo');
      if(P.isRest)add(990001,'الراحة خلصت، ارجع ذاكر 📚',new Date(P.end),c);
      else{add(990001,'خلصت الجلسة، وقت الراحة ☕',new Date(P.end),c);add(990002,'الراحة خلصت، ارجع ذاكر 📚',new Date(P.end+P.pause),c)}
    }
    if(w.on){
      const c=await ch('ward'),[h,m]=w.time.split(':').map(Number);
      for(let i=read1?1:0;i<7;i++){const at=new Date();at.setDate(at.getDate()+i);at.setHours(h,m,0,0);add(995000+i,'📖 متنساش ورد القرآن',at,c)}
    }
    for(const [on,time,type,id,title] of [[z.m,z.mt,'azm',996000,'🌅 أذكار الصباح'],[z.e,z.et,'aze',997000,'🌇 أذكار المساء']]){
      if(!on)continue;const c=await ch(type),[h,m]=time.split(':').map(Number);
      for(let i=0;i<7;i++){const at=new Date();at.setDate(at.getDate()+i);at.setHours(h,m,0,0);add(id+i,title,at,c)}
    }
    if(list.length)await L.schedule({notifications:list});
    otherKey=k;
  }catch(e){}finally{otherBusy=false}
}
setInterval(others,2000);
setInterval(()=>{const k=key();if(k&&k!==done)plan(false)},15000);
})();
