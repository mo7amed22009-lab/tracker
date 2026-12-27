(function(){
const C=window.Capacitor,L=C&&C.Plugins&&C.Plugins.LocalNotifications;if(!L)return;
const old=document.getElementById('adb');if(old)old.style.display='none';
const names={Fajr:'الفجر',Dhuhr:'الظهر',Asr:'العصر',Maghrib:'المغرب',Isha:'العشاء'};
let done='',busy=false;
const key=()=>{const c=cities.find(x=>x.id==load('city'));return c?[c.id,JSON.stringify(here),new Date().toDateString()].join('|'):''};
async function plan(ask){
  if(busy)return;busy=true;
  try{
    let p=await L.checkPermissions();
    if(p.display!=='granted'&&ask)p=await L.requestPermissions();
    if(p.display!=='granted'){if(ask)alert('لازم تسمح بالإشعارات من إعدادات الموبايل.');return}
    const c=cities.find(x=>x.id==load('city'));
    if(!c){if(ask)alert('اختار مدينتك الأول.');return}
    const k=key(),pos=here||c,list=[];
    for(let i=0;i<7;i++){
      const d=new Date();d.setDate(d.getDate()+i);
      const date=[d.getDate(),d.getMonth()+1,d.getFullYear()].map(v=>String(v).padStart(2,'0')).join('-');
      const r=await(await fetch(`https://api.aladhan.com/v1/timings/${date}?latitude=${pos.lat}&longitude=${pos.lng}&method=${c.m}`)).json();
      Object.keys(names).forEach((n,j)=>{
        const [h,m]=r.data.timings[n].slice(0,5).split(':'),at=new Date(d);at.setHours(+h,+m,0,0);
        if(at>new Date())list.push({id:i*10+j+1,title:'حان الآن أذان '+names[n],body:c.n,channelId:'adhan',schedule:{at,allowWhileIdle:true}});
      });
    }
    for(let i=-1;i<4;i++)for(let t=8*60;t<=26*60;t+=10){
      const at=new Date();at.setDate(at.getDate()+i);at.setHours(Math.floor(t/60),t%60,0,0);
      if(at>new Date())list.push({id:10000+(i+1)*2000+t,title:'صلِّ على محمد ﷺ',body:'اللهم صلِّ وسلم على نبينا محمد',channelId:'salah_voice',schedule:{at,allowWhileIdle:true}});
    }
    await L.createChannel({id:'salah_voice',name:'الصلاة على النبي',sound:'salah.mp3',importance:4,visibility:1});
    await L.createChannel({id:'adhan',name:'الأذان',sound:'adhan.mp3',importance:5,visibility:1});
    const old=(await L.getPending()).notifications;
    if(old.length)await L.cancel({notifications:old.map(n=>({id:n.id}))});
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
setInterval(()=>{const k=key();if(k&&k!==done)plan(false)},15000);
})();
