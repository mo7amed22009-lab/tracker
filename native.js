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
const ramTick=()=>{const c=[...document.querySelectorAll('#info span')].find(x=>x!==ramBar&&x.textContent.startsWith('🌙'));if(c){c.style.display='none';ramBar.textContent=c.textContent}ramBar.style.display=ramBar.textContent?'':'none'};
ramTick();setInterval(ramTick,1000);
const C=window.Capacitor,L=C&&C.Plugins&&C.Plugins.LocalNotifications;if(!L)return;
const up=document.querySelector('input[type=file][accept="audio/*"]');if(up)[up.previousElementSibling,up,up.nextElementSibling,up.nextElementSibling.nextElementSibling].forEach(x=>x&&(x.style.display='none'));
const old=document.getElementById('adb');if(old)old.style.display='none';
const names={Fajr:'الفجر',Dhuhr:'الظهر',Asr:'العصر',Maghrib:'المغرب',Isha:'العشاء'};
let done='',busy=false;
const pref=(k,d)=>{try{return Object.assign({},d,JSON.parse(localStorage.getItem(k)))}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const snd=()=>pref('sounds',{adhan:'adhan',salah:'salah',lesson:'lesson',ward:'default',pomo:'default'});
const sal=()=>pref('salawat',{on:true,every:10});
const ch=async type=>{
  const v=snd()[type],o={id:'s_'+v,name:{adhan:'صوت الأذان',salah:'صوت صلِّ على محمد',lesson:'صوت المنبه',default:'نغمة الموبايل'}[v],importance:5,visibility:1};
  if(v!=='default')o.sound=v+'.mp3';
  await L.createChannel(o);return o.id;
};
const key=()=>{const c=cities.find(x=>x.id==load('city'));return c?[c.id,JSON.stringify(here),new Date().toDateString(),JSON.stringify([snd(),sal()])].join('|'):''};
async function plan(ask){
  if(busy)return;busy=true;
  try{
    let p=await L.checkPermissions();
    if(p.display!=='granted'&&ask)p=await L.requestPermissions();
    if(p.display!=='granted'){if(ask)alert('لازم تسمح بالإشعارات من إعدادات الموبايل.');return}
    const c=cities.find(x=>x.id==load('city'));
    if(!c){if(ask)alert('اختار مدينتك الأول.');return}
    const k=key(),pos=here||c,list=[],aCh=await ch('adhan'),sCh=await ch('salah'),every=sal().every;
    for(let i=0;i<7;i++){
      const d=new Date();d.setDate(d.getDate()+i);
      const date=[d.getDate(),d.getMonth()+1,d.getFullYear()].map(v=>String(v).padStart(2,'0')).join('-');
      const r=await(await fetch(`https://api.aladhan.com/v1/timings/${date}?latitude=${pos.lat}&longitude=${pos.lng}&method=${c.m}`)).json();
      Object.keys(names).forEach((n,j)=>{
        const [h,m]=r.data.timings[n].slice(0,5).split(':'),at=new Date(d);at.setHours(+h,+m,0,0);
        if(at>new Date())list.push({id:i*10+j+1,title:'حان الآن أذان '+names[n],body:c.n,channelId:aCh,adhan:true,schedule:{at,allowWhileIdle:true}});
      });
    }
    for(let i=-1;i<3;i++)for(let t=8*60;t<=26*60&&sal().on;t+=every){
      const at=new Date();at.setDate(at.getDate()+i);at.setHours(Math.floor(t/60),t%60,0,0);
      if(at>new Date()&&!list.some(n=>n.adhan&&Math.abs(n.schedule.at-at)<=10*60000))list.push({id:10000+(i+1)*2000+t,title:'صلِّ على محمد ﷺ',body:'اللهم صلِّ وسلم على نبينا محمد',channelId:sCh,schedule:{at,allowWhileIdle:true}});
    }
    const old=(await L.getPending()).notifications;
    const mine=old.filter(n=>n.id<900000);
    if(mine.length)await L.cancel({notifications:mine.map(n=>({id:n.id}))});
    await L.schedule({notifications:list});
    done=k;
    if(ask){
      const e=await L.checkExactNotificationSetting();
      if(e.exact_alarm!=='granted'){alert('فعّل "المنبهات والتذكيرات" عشان الأذان ييجي في ميعاده.');await L.changeExactNotificationSetting()}
      else alert('تم ضبط الأذان لمدة 7 أيام ✅');
    }
  }catch(err){if(ask)alert('مقدرتش أظبط الأذان. اتأكد من النت وجرب تاني.')}
  finally{busy=false}
}
const b=document.getElementById('fixedBell');if(b)b.onclick=()=>plan(true);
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
const sounds={adhan:'الأذان',salah:'صلِّ على محمد',lesson:'المنبه',default:'نغمة الموبايل'};
const types={adhan:'الأذان',salah:'الصلاة على النبي',lesson:'منبه الدروس',ward:'تذكير الورد',pomo:'مؤقت المذاكرة'};
const opt=(list,sel)=>list.map(([v,t])=>'<option value="'+v+'"'+(String(v)===String(sel)?' selected':'')+'>'+t+'</option>').join('');
const ward=()=>pref('ward',{on:false,time:'21:00'});
const set=document.createElement('details');set.className='z';
set.innerHTML='<summary>🔊 الأصوات والتذكيرات</summary>'
+Object.entries(types).map(([k,n])=>'<label class="row">صوت '+n+' <select data-s="'+k+'">'+opt(Object.entries(sounds),snd()[k])+'</select></label>').join('')
+'<label class="row">تذكير الصلاة على النبي <input type="checkbox" id="salOn"'+(sal().on?' checked':'')+'></label>'
+'<label class="row">كل <select id="salEvery">'+opt([[10,'10 دقايق'],[15,'ربع ساعة'],[30,'نص ساعة'],[60,'ساعة'],[120,'ساعتين']],sal().every)+'</select></label>'
+'<label class="row">تذكير ورد القرآن <input type="checkbox" id="wardOn"'+(ward().on?' checked':'')+'></label>'
+'<label class="row">ميعاده <input type="time" id="wardTime" value="'+ward().time+'"></label>';
(document.querySelector('main')||document.body).appendChild(set);
set.addEventListener('change',async e=>{
  const t=e.target;
  if(t.dataset.s){
    const v=snd();v[t.dataset.s]=t.value;put('sounds',v);
    if(t.dataset.s==='lesson'){
      const old=(await L.getPending()).notifications.filter(n=>n.id>=900000&&n.id<990000);
      if(old.length){const channelId=await ch('lesson');await L.cancel({notifications:old.map(n=>({id:n.id}))});await L.schedule({notifications:old.map(n=>({id:n.id,title:n.title,body:n.body,channelId,schedule:n.schedule}))})}
    }
  }else if(t.id.startsWith('sal'))put('salawat',{on:set.querySelector('#salOn').checked,every:+set.querySelector('#salEvery').value});
  else put('ward',{on:set.querySelector('#wardOn').checked,time:set.querySelector('#wardTime').value||'21:00'});
  done='';otherKey='';
  if(key())plan(false);else alert('اتحفظ. اختار مدينتك من مواقيت الصلاة عشان الأذان والتذكير يتظبطوا.');
});
let otherKey='',otherBusy=false;
async function others(){
  if(otherBusy)return;
  let P=null;try{P=JSON.parse(localStorage.getItem('pomo'))}catch(e){}
  let read1=false;try{const t=today();read1=+(get(t).n||[])[0]>0||!!(S.kh&&S.kh.last===t)}catch(e){}
  const w=ward(),k=JSON.stringify([P,w,read1,snd().ward,snd().pomo,new Date().toDateString()]);
  if(k===otherKey)return;otherBusy=true;
  try{
    if((await L.checkPermissions()).display!=='granted')return;
    await L.cancel({notifications:[990001,990002,995000,995001,995002,995003,995004,995005,995006].map(id=>({id}))});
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
    if(list.length)await L.schedule({notifications:list});
    otherKey=k;
  }catch(e){}finally{otherBusy=false}
}
setInterval(others,2000);
setInterval(()=>{const k=key();if(k&&k!==done)plan(false)},15000);
})();
