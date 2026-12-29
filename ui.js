/* شكل التطبيق: ألوان وحركة بس، من غير ما يغيّر أي وظيفة. لو مش عاجبك امسح الملف ده. */
(()=>{
const css=document.createElement('style');
css.textContent=`
body{background:radial-gradient(120% 55% at 50% 0,color-mix(in srgb,var(--a) 28%,var(--bg)),var(--bg) 70%) fixed var(--bg)}
main button:not(.tg){border:0;border-radius:14px;transition:transform .12s,filter .2s;box-shadow:0 3px 10px #0003}
main button:not(.tg):active{transform:scale(.96);filter:brightness(1.12)}
main .z{border-radius:18px;box-shadow:0 6px 18px #0002}
#pc{border-radius:24px!important;background:linear-gradient(135deg,var(--a),color-mix(in srgb,var(--a) 45%,#0b1f3a))!important;color:#fff!important;box-shadow:0 10px 26px color-mix(in srgb,var(--a) 40%,transparent);position:relative;overflow:hidden}
#pc::after{content:'☪';position:absolute;inset-inline-end:18px;top:50%;translate:0 -50%;font-size:64px;opacity:.16}
#praybox>summary{border-radius:14px}
.tiles{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.tiles>button{margin:0!important;min-height:88px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-weight:600;background:var(--card)!important;color:var(--ink)!important;border:1px solid color-mix(in srgb,var(--a) 35%,transparent)!important}
.tiles>button i{font-style:normal;font-size:32px;line-height:1.2}
.tiles>button:nth-child(odd):last-child{grid-column:1/-1}
.swrow{background:var(--card);padding:12px 14px;border-radius:16px;box-shadow:0 3px 10px #0002}
@keyframes rise{from{opacity:0;translate:0 14px}}
@media(prefers-reduced-motion:no-preference){main>*:not(.nostudy){animation:rise .35s ease backwards}}
#pc::before{content:'';position:absolute;bottom:0;inset-inline-start:0;height:7px;width:var(--p,0%);background:#f0c85a;transition:width .6s ease}
.hello{font-size:21px;font-weight:700;padding:18px 16px;margin-block:8px;border-radius:20px;background:linear-gradient(120deg,color-mix(in srgb,var(--a) 38%,var(--card)),var(--card));border-inline-start:5px solid #f0c85a}
main h2.fold{background:var(--card);border:0;border-radius:16px;padding:14px 16px;margin:10px 0;box-shadow:0 3px 10px #0002}
main button.ok{background:linear-gradient(135deg,#16a34a,#0f766e)!important;color:#fff!important;animation:pop .3s ease}
@keyframes pop{50%{scale:1.08}}
.spark{position:fixed;z-index:60;pointer-events:none;font-size:20px;animation:fly .8s ease-out forwards}
@keyframes fly{to{translate:var(--x) var(--y);opacity:0;scale:.4}}

.hello{min-height:175px;display:flex;align-items:flex-start;justify-content:flex-start;font-size:24px;color:#fff;border:0;border-radius:28px;padding:22px;text-shadow:0 2px 8px #0008;background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20390%20170%22%20preserveAspectRatio%3D%22xMidYMax%20slice%22%3E%3Ccircle%20cx%3D%228%22%20cy%3D%228%22%20r%3D%221.0%22%20fill%3D%22%23fff%22%20opacity%3D%220.35%22/%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2249%22%20r%3D%221.5%22%20fill%3D%22%23fff%22%20opacity%3D%220.53%22/%3E%3Ccircle%20cx%3D%22142%22%20cy%3D%2290%22%20r%3D%222.0%22%20fill%3D%22%23fff%22%20opacity%3D%220.71%22/%3E%3Ccircle%20cx%3D%22209%22%20cy%3D%2246%22%20r%3D%221.0%22%20fill%3D%22%23fff%22%20opacity%3D%220.89%22/%3E%3Ccircle%20cx%3D%22276%22%20cy%3D%2287%22%20r%3D%221.5%22%20fill%3D%22%23fff%22%20opacity%3D%220.35%22/%3E%3Ccircle%20cx%3D%22343%22%20cy%3D%2243%22%20r%3D%222.0%22%20fill%3D%22%23fff%22%20opacity%3D%220.53%22/%3E%3Ccircle%20cx%3D%2220%22%20cy%3D%2284%22%20r%3D%221.0%22%20fill%3D%22%23fff%22%20opacity%3D%220.71%22/%3E%3Ccircle%20cx%3D%2287%22%20cy%3D%2240%22%20r%3D%221.5%22%20fill%3D%22%23fff%22%20opacity%3D%220.89%22/%3E%3Ccircle%20cx%3D%22154%22%20cy%3D%2281%22%20r%3D%222.0%22%20fill%3D%22%23fff%22%20opacity%3D%220.35%22/%3E%3Ccircle%20cx%3D%22221%22%20cy%3D%2237%22%20r%3D%221.0%22%20fill%3D%22%23fff%22%20opacity%3D%220.53%22/%3E%3Ccircle%20cx%3D%22288%22%20cy%3D%2278%22%20r%3D%221.5%22%20fill%3D%22%23fff%22%20opacity%3D%220.71%22/%3E%3Ccircle%20cx%3D%22355%22%20cy%3D%2234%22%20r%3D%222.0%22%20fill%3D%22%23fff%22%20opacity%3D%220.89%22/%3E%3Ccircle%20cx%3D%2232%22%20cy%3D%2275%22%20r%3D%221.0%22%20fill%3D%22%23fff%22%20opacity%3D%220.35%22/%3E%3Ccircle%20cx%3D%2299%22%20cy%3D%2231%22%20r%3D%221.5%22%20fill%3D%22%23fff%22%20opacity%3D%220.53%22/%3E%3Ccircle%20cx%3D%22166%22%20cy%3D%2272%22%20r%3D%222.0%22%20fill%3D%22%23fff%22%20opacity%3D%220.71%22/%3E%3Ccircle%20cx%3D%22233%22%20cy%3D%2228%22%20r%3D%221.0%22%20fill%3D%22%23fff%22%20opacity%3D%220.89%22/%3E%3Ccircle%20cx%3D%22300%22%20cy%3D%2269%22%20r%3D%221.5%22%20fill%3D%22%23fff%22%20opacity%3D%220.35%22/%3E%3Ccircle%20cx%3D%22367%22%20cy%3D%2225%22%20r%3D%222.0%22%20fill%3D%22%23fff%22%20opacity%3D%220.53%22/%3E%3Ccircle%20cx%3D%2244%22%20cy%3D%2266%22%20r%3D%221.0%22%20fill%3D%22%23fff%22%20opacity%3D%220.71%22/%3E%3Ccircle%20cx%3D%22111%22%20cy%3D%2222%22%20r%3D%221.5%22%20fill%3D%22%23fff%22%20opacity%3D%220.89%22/%3E%3Ccircle%20cx%3D%22178%22%20cy%3D%2263%22%20r%3D%222.0%22%20fill%3D%22%23fff%22%20opacity%3D%220.35%22/%3E%3Ccircle%20cx%3D%22245%22%20cy%3D%2219%22%20r%3D%221.0%22%20fill%3D%22%23fff%22%20opacity%3D%220.53%22/%3E%3Ccircle%20cx%3D%22312%22%20cy%3D%2260%22%20r%3D%221.5%22%20fill%3D%22%23fff%22%20opacity%3D%220.71%22/%3E%3Ccircle%20cx%3D%22379%22%20cy%3D%2216%22%20r%3D%222.0%22%20fill%3D%22%23fff%22%20opacity%3D%220.89%22/%3E%3Ccircle%20cx%3D%2256%22%20cy%3D%2257%22%20r%3D%221.0%22%20fill%3D%22%23fff%22%20opacity%3D%220.35%22/%3E%3Ccircle%20cx%3D%22123%22%20cy%3D%2213%22%20r%3D%221.5%22%20fill%3D%22%23fff%22%20opacity%3D%220.53%22/%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2246%22%20r%3D%2223%22%20fill%3D%22%23ffe29a%22/%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2239%22%20r%3D%2221%22%20fill%3D%22%2323306b%22/%3E%3Cpath%20d%3D%22M10%20170V152Q10%20129.5%2035.0%20119.5Q60%20129.5%2060%20152V170ZM68%20170V100l5%20-16%205%2016V170ZM85%20170V140Q85%20104.0%20125.0%2088.0Q165%20104.0%20165%20140V170ZM172%20170V82l5%20-16%205%2016V170ZM230%20170V154Q230%20133.75%20252.5%20124.75Q275%20133.75%20275%20154V170ZM285%20170V108l5%20-16%205%2016V170ZM300%20170V146Q300%20114.5%20335.0%20100.5Q370%20114.5%20370%20146V170Z%22%20fill%3D%22%230a1030%22/%3E%3Crect%20y%3D%22164%22%20width%3D%22390%22%20height%3D%226%22%20fill%3D%22%230a1030%22/%3E%3C/svg%3E") center bottom/cover no-repeat,linear-gradient(170deg,#1b2154,#3b3a8f 55%,#c2608a 90%,#f4a261);box-shadow:0 14px 34px #0006}
#pc{width:190px;height:190px;margin:18px auto!important;border-radius:50%!important;display:flex;align-items:center;justify-content:center;font-size:46px!important;isolation:isolate;color:var(--ink)!important;background:conic-gradient(#ffd166,#06d6a0 var(--p,0%),color-mix(in srgb,var(--ink) 14%,transparent) 0)!important;box-shadow:0 0 40px color-mix(in srgb,#06d6a0 35%,transparent)}
#pc::before{content:'';position:absolute;inset:14px;width:auto;height:auto;border-radius:50%;background:var(--card);z-index:-1}
#pc::after{content:'إنجاز النهارده';inset:auto;top:auto;bottom:40px;left:0;right:0;translate:none;text-align:center;font-size:13px;opacity:.75}
.tiles{gap:12px}
.tiles>button{min-height:112px;border:0!important;border-radius:24px!important;color:#fff!important;font-size:15px;position:relative;overflow:hidden;box-shadow:0 10px 22px #0005!important}
.tiles>button i{font-size:42px;filter:drop-shadow(0 4px 5px #0006)}
.tiles>button::after{content:'';position:absolute;width:90px;height:90px;border-radius:50%;background:#ffffff22;top:-30px;left:-25px}
.tiles>button:nth-child(1){background:linear-gradient(140deg,#11998e,#1f7a4f)!important}
.tiles>button:nth-child(2){background:linear-gradient(140deg,#4776e6,#7a45c9)!important}
.tiles>button:nth-child(3){background:linear-gradient(140deg,#e2702f,#c23b6b)!important}
.tiles>button:nth-child(4){background:linear-gradient(140deg,#a86b32,#6d4526)!important}
.tiles>button:nth-child(5){background:linear-gradient(140deg,#1c92d2,#155a8a)!important}
.tiles>button:nth-child(6){background:linear-gradient(140deg,#8e2de2,#4a00a0)!important}
.tiles>button:nth-child(7){background:linear-gradient(140deg,#d63a5a,#8f1f4a)!important}
.tiles>button:nth-child(8){background:linear-gradient(140deg,#56687a,#2c3e50)!important}
`;
document.head.append(css);
/* أزرار الأقسام في الرئيسية تبقى مربعات بأيقونة كبيرة */
function tiles(){const b=[...document.querySelectorAll('main button')].find(x=>x.textContent.includes('الأحاديث النبوية'));const bar=b?.parentElement;if(!bar||bar.classList.contains('tiles'))return;
 bar.classList.add('tiles');[...bar.children].forEach(x=>{const m=x.tagName=='BUTTON'&&!x.children.length&&x.textContent.match(/^(\S+)\s+(.+)$/);if(!m||/[\u0621-\u064A]/.test(m[1]))return;
  const i=document.createElement('i'),t=document.createElement('span');i.textContent=m[1];t.textContent=m[2];x.textContent='';x.append(i,' ',t)})}
tiles();addEventListener('hashchange',tiles);
/* الترحيب وشريط النسبة والعلامة الخضرا */
function dress(){const pc=document.getElementById('pc');if(pc){const n=pc.textContent.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).match(/\d+/);pc.style.setProperty('--p',(n?Math.min(100,n[0]):0)+'%')}
 for(const d of document.querySelectorAll('main>div'))if(!d.children.length&&d.textContent.startsWith('أهلًا يا'))d.classList.add('hello');
 document.querySelectorAll('#praybox button').forEach(b=>b.classList.toggle('ok',b.textContent.includes('☑')))}
dress();new MutationObserver(dress).observe(document.querySelector('main'),{childList:true,subtree:true,characterData:true});
/* نجوم صغيرة لما تعلّم على حاجة */
document.addEventListener('click',e=>{const b=e.target.closest?.('#praybox button');if(!b||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const{clientX:x,clientY:y}=e;
 setTimeout(()=>{const now=[...document.querySelectorAll('#praybox button.ok')].some(o=>{const r=o.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom});if(!now)return;
  for(let i=0;i<8;i++){const s=document.createElement('span');s.className='spark';s.textContent=i%2?'✨':'⭐';s.style.cssText=`left:${x-10}px;top:${y-10}px;--x:${Math.cos(i*.785)*70}px;--y:${Math.sin(i*.785)*70}px`;document.body.append(s);setTimeout(()=>s.remove(),850)}},60)},true);

/* شريط التنقل تحت */
css.textContent+=`body{padding-bottom:74px}
#tabbar{position:fixed;left:0;right:0;bottom:0;z-index:20;display:flex;justify-content:center;gap:4px;padding:6px 8px calc(6px + env(safe-area-inset-bottom,0px));background:var(--card);border-radius:22px 22px 0 0;box-shadow:0 -6px 22px #0006}
#tabbar a{flex:1;max-width:120px;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 0;border-radius:14px;text-decoration:none;color:var(--ink);font-size:12px;opacity:.7}
#tabbar a i{font-style:normal;font-size:22px;line-height:1.2}
#tabbar a[aria-current]{opacity:1;background:color-mix(in srgb,var(--a) 28%,transparent);font-weight:700}
#hifz{bottom:calc(76px + env(safe-area-inset-bottom,0px))!important}
.hello.dawn{background-image:var(--art),linear-gradient(170deg,#2b3a67,#b56576 70%,#ffb38a)!important}
.hello.day{background-image:var(--art),linear-gradient(170deg,#1e6fd9,#56b4e9 65%,#bfe8ff)!important}
.hello.dusk{background-image:var(--art),linear-gradient(170deg,#3a1c71,#d76d77 65%,#ffaf7b)!important}
.hello.night{background-image:var(--art),linear-gradient(170deg,#0b1030,#1b2154 60%,#3b3a8f)!important}
.conf{position:fixed;top:-12px;width:9px;height:15px;z-index:61;pointer-events:none;animation:fall 2.6s linear forwards}
@keyframes fall{to{translate:var(--x) 105vh;rotate:720deg}}
.done{position:fixed;left:0;right:0;top:38%;margin:auto;width:max-content;z-index:62;pointer-events:none;background:var(--card);color:var(--ink);border:2px solid #ffd166;border-radius:22px;padding:18px 28px;font-size:24px;font-weight:700;box-shadow:0 12px 40px #0008;animation:pop .4s ease}`;
const nav=document.createElement('nav');nav.id='tabbar';
for(const[h,i,t]of[['','🏠','الرئيسية'],['quran','📖','القرآن'],['study','📚','المذاكرة'],['salah','🕌','الصلاة']]){const a=document.createElement('a'),ic=document.createElement('i');a.href='#'+h;a.dataset.h=h;ic.textContent=i;a.append(ic,t);nav.append(a)}
document.body.append(nav);
const cur=()=>{const h=location.hash.slice(1);[...nav.children].forEach(a=>a.dataset.h==h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 /* نرفع أي زرار عايم تحت عشان الشريط ميغطيهوش */
 for(const e of document.querySelectorAll('body>button,main button')){if(e.dataset.up)continue;const c=getComputedStyle(e);if(c.position=='fixed'&&parseFloat(c.bottom)<76){e.dataset.up=1;e.style.bottom='calc(84px + env(safe-area-inset-bottom,0px))'}}};
addEventListener('hashchange',cur);cur();setTimeout(cur,800);
/* زرار الملاحظات الطاير يطلع فوق الشريط */
const note=[...document.querySelectorAll('button')].find(b=>b.textContent=='📝');if(note)note.parentElement.style.bottom='calc(86px + env(safe-area-inset-bottom,0px))';
/* السما على حسب الوقت */
function sky(){const d=document.querySelector('.hello');if(!d)return;const h=new Date().getHours(),p=h>=4&&h<8?'dawn':h>=8&&h<16?'day':h>=16&&h<19?'dusk':'night';
 if(!d.classList.contains(p)){d.classList.remove('dawn','day','dusk','night');d.classList.add(p)}}
const art=css.textContent.match(/url\("data:image\/svg\+xml,[^"]+"\)/);if(art)document.documentElement.style.setProperty('--art',art[0]);
sky();setInterval(sky,60000);
/* احتفال لما اليوم يكمل */
let last=null;
function party(){const pc=document.getElementById('pc');if(!pc)return;const v=parseFloat(pc.style.getPropertyValue('--p'))||0;
 if(last!=null&&last<100&&v==100&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const m=document.createElement('div');m.className='done';m.setAttribute('role','status');m.textContent='يومك كامل 🎉';document.body.append(m);setTimeout(()=>m.remove(),3000);
  for(let i=0;i<60;i++){const s=document.createElement('span');s.className='conf';s.style.cssText=`left:${Math.random()*100}vw;background:hsl(${i*37%360} 90% 60%);--x:${Math.random()*120-60}px;animation-delay:${Math.random()*.6}s`;document.body.append(s);setTimeout(()=>s.remove(),3400)}}
 last=v}
party();new MutationObserver(party).observe(document.getElementById('pc'),{childList:true,subtree:true,characterData:true,attributes:true});
})();
