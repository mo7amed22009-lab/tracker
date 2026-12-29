(()=>{
const el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e},btn=(t,f)=>{const b=el('button',t);b.type='button';b.onclick=f;return b};
const ld=k=>{try{return localStorage.getItem(k)}catch(e){return null}},st=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const main=document.querySelector('main'),q=id=>document.getElementById(id),ar=n=>(+n).toLocaleString('ar-EG');
const home=[];const onHome=x=>{home.push(x);main.append(x);return x};

/* عدّاد الامتحانات */
const count=el('div',null,'z');onHome(count);
function countdown(){const t=today(),list=(S.ex||[]).map(x=>({n:x.n,left:Math.round((Date.parse(x.d)-(start+t*DAY))/DAY)})).filter(x=>x.left>=0).sort((a,b)=>a.left-b.left).slice(0,3);
 count.textContent='';count.hidden=!list.length;count.append(el('b','⏳ امتحاناتك الجاية'));
 list.forEach(x=>count.append(el('div',x.left==0?'النهارده '+x.n+'، بالتوفيق 🤲':x.left==1?'بكرة '+x.n:'باقي '+ar(x.left)+(x.left<=10?' أيام':' يوم')+' على '+x.n)))}

/* ملخص الأسبوع كصورة */
const PR=[1,4,5,7,8];
function week(){const t=Math.min(D.length-1,Math.max(0,today()));let prayers=0,hrs=0,pages=0,days=0;for(let i=Math.max(0,t-6);i<=t;i++){const e=get(i);days++;prayers+=PR.filter(j=>e.c[j]==1).length;hrs+=hours(e);pages+=+e.n[0]||0}
 return{prayers,total:days*5,hrs:Math.round(hrs*10)/10,pages}}
function picture(){const w=week(),c=el('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d');
 const bg=g.createLinearGradient(0,0,0,1350);bg.addColorStop(0,'#16805f');bg.addColorStop(1,'#042622');g.fillStyle=bg;g.fillRect(0,0,1080,1350);
 g.direction='rtl';g.textAlign='center';g.fillStyle='#f0c85a';g.font='bold 72px sans-serif';g.fillText('ملخص أسبوعي',540,160);
 g.fillStyle='#fff';g.font='44px sans-serif';g.fillText((ld('name')||'')+' • '+new Date().toLocaleDateString('ar-EG'),540,240);
 [['🕌 الصلوات',ar(w.prayers)+' من '+ar(w.total)],['📚 ساعات المذاكرة',ar(w.hrs)],['📖 صفحات القرآن',ar(w.pages)]].forEach(([a,b],i)=>{const y=330+i*290;
  g.fillStyle='#ffffff1c';g.fillRect(90,y,900,240);g.fillStyle='#fdf6e4';g.font='46px sans-serif';g.fillText(a,540,y+80);g.font='bold 90px sans-serif';g.fillText(b,540,y+190)});
 g.fillStyle='#f0c85a';g.font='40px sans-serif';g.fillText('تطبيق متابعة',540,1260);g.font='32px sans-serif';g.direction='ltr';g.fillText('mo7amed22009-lab.github.io/tracker',540,1315);return c}
async function share(msg){const c=picture(),C=window.Capacitor,P=C?.Plugins||{},name='week-summary.png';
 try{if(C?.isNativePlatform?.()&&P.Filesystem&&P.Share){const r=await P.Filesystem.writeFile({path:name,data:c.toDataURL('image/png').split(',')[1],directory:'CACHE'});await P.Share.share({files:[r.uri]});return}
  const blob=await new Promise(o=>c.toBlob(o,'image/png')),file=new File([blob],name,{type:'image/png'});
  if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e.name=='AbortError')return}}
  const a=el('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();msg.textContent='الصورة اتحفظت في التنزيلات.'}
 catch(e){if(!/cancel|abort/i.test(e.name+e.message))msg.textContent='مقدرتش أشارك الصورة.'}}
const wk=el('div',null,'z'),wm=el('small'),wb=btn('📤 شارك ملخص الأسبوع كصورة',()=>share(wm));wb.style.width='100%';wk.append(wb,wm);onHome(wk);

/* خطة المراجعة للامتحانات */
const pl=el('div',null,'z'),plist=el('div');
const plans=()=>{try{return JSON.parse(ld('plan'))||[]}catch(e){return[]}},iso=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
const pn=el('input'),pd=el('input'),pc=el('input');pn.placeholder='المادة';pd.type='date';pc.type='number';pc.min=1;pc.placeholder='عدد الدروس';
function plan(){plist.textContent='';const L=plans();L.forEach((p,i)=>{const left=Math.round((Date.parse(p.d)-Date.parse(iso()))/864e5),today_=p.day==iso()?p.today:0,remain=p.c-p.done,
  quota=Math.ceil((remain+today_)/Math.max(1,left))-today_,row=el('div');
  const change=f=>{const L=plans();f(L);st('plan',JSON.stringify(L));plan()};
  row.append(el('div',p.n+': '+(remain<=0?'خلصت المنهج 🎉':left<0?'الامتحان عدّى':quota<=0?'خلصت ورد النهارده ✅':'النهارده عليك '+ar(quota)+' درس')+' (فاضل '+ar(Math.max(0,remain))+')'));
  if(remain>0)row.append(btn('✅ خلصت درس',()=>change(L=>{const x=L[i];x.today=(x.day==iso()?x.today:0)+1;x.day=iso();x.done++})));
  row.append(btn('🗑 امسح',()=>change(L=>L.splice(i,1))));plist.append(row)})}
pl.append(plist,pn,pd,pc,btn('ضيف',()=>{const c=Math.floor(+pc.value);if(!pn.value.trim()||!pd.value||!(c>0))return;const L=plans();L.push({n:pn.value.trim(),d:pd.value,c,done:0});st('plan',JSON.stringify(L));pn.value=pc.value='';plan()}));plan();
/* القسم في صفحة المذاكرة بمفتاح زي الباقي */
const pwrap=el('div'),prow=el('label',null,'row swrow'),psw=el('input'),pbody=el('div');psw.type='checkbox';psw.className='tg';psw.checked=ld('sec-examplan')!='0';pbody.hidden=!psw.checked;
psw.onchange=()=>{st('sec-examplan',psw.checked?'1':'0');pbody.hidden=!psw.checked};prow.append(el('span','📅 خطة المراجعة'),psw);pbody.append(pl);pwrap.append(prow,pbody);
/* صفحة المذاكرة بتتبني أول ما تتفتح */
const place=()=>{const s=q('studyx');if(s&&pwrap.parentElement!==s){s.append(pwrap);plan()}};
addEventListener('hashchange',place);setTimeout(place);

/* اختبار على الأسئلة المصورة */
if(window.photoBox){const area=el('div');let last=null,url=[];
 const stats=()=>{try{return JSON.parse(ld('quiz'))||{}}catch(e){return{}}};
 const img=b=>{const i=el('img'),u=URL.createObjectURL(b);url.push(u);i.src=u;i.style.cssText='width:100%;border-radius:10px;margin-top:6px';return i};
 async function next(){url.splice(0).forEach(u=>URL.revokeObjectURL(u));area.textContent='';
  const keys=await window.mineDB('readonly',o=>o.getAllKeys(IDBKeyRange.bound('qp-','qp-~')));
  if(!keys.length){area.append(el('small','صوّر سؤال واحفظه الأول.'));return}
  const s=stats(),now=today(),due=keys.filter(k=>s[k]?.due<=now),fresh=keys.filter(k=>s[k]?.due==null),base=due.length?due:fresh.length?fresh:keys,pool=base.length>1?base.filter(k=>k!=last):base,weight=k=>s[k]?.w??3;
  let r=Math.random()*pool.reduce((a,k)=>a+weight(k),0),key=pool.find(k=>(r-=weight(k))<0)||pool[0];last=key;
  const v=await window.mineDB('readonly',o=>o.get(key));area.append(el('b',v.t||'سؤال'),img(v.q));
  const mark=ok=>{const s=stats(),w=s[key]?.w??3;const x={w:ok?Math.max(1,w-2):Math.min(12,w+4)},old=s[key],t=today();
   if(!ok){x.step=0;x.due=t+1}else if(old?.step!=null){if(old.due>t){x.step=old.step;x.due=old.due}else if(old.step<2){x.step=old.step+1;x.due=t+[3,7][old.step]}}
   s[key]=x;st('quiz',JSON.stringify(s));window.syncNow?.();next()};
  const after=el('div');after.hidden=true;if(v.a)after.append(img(v.a));after.append(btn('✅ عرفته',()=>mark(true)),btn('❌ معرفتوش',()=>mark(false)));
  const show=btn(v.a?'👁 ورّيني الإجابة':'جاوبت؟ قيّم نفسك',()=>{after.hidden=false;show.hidden=true});
  area.append(show,after,btn('✖ خروج من الاختبار',()=>area.textContent=''))}
 const go=btn('🎯 اختبرني في أسئلتي',()=>next().catch(()=>{}));go.style.width='100%';window.photoBox.append(go,area)}

/* خريطة التزام الشهر */
const map=el('div',null,'z'),grid=el('div');grid.style.cssText='display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-top:8px;text-align:center';
map.append(el('b','🗓 خريطة التزامك الشهر ده'),grid);q('sumbox').append(map);
const dkey=i=>new Date(start+i*DAY).toISOString().slice(0,10);
function heat(){grid.textContent='';const t=today(),m=dkey(Math.max(0,Math.min(t,D.length-1))).slice(0,7),ids=D.map((_,i)=>i).filter(i=>dkey(i).startsWith(m));if(!ids.length)return;
 ['ح','ن','ث','ر','خ','ج','س'].forEach(d=>grid.append(el('small',d)));
 for(let k=new Date(dkey(ids[0])+'T00:00:00Z').getUTCDay();k>0;k--)grid.append(el('span'));
 ids.forEach(i=>{const p=i<=t?score(i):0,c=el('div',ar(+dkey(i).slice(8,10)));c.style.cssText='padding:6px 0;border-radius:6px;border:1px solid #8885';
  if(p>0){c.style.background=`rgba(22,128,95,${.2+.8*Math.min(1,p)})`;if(p>.45)c.style.color='#fff'}if(i==t)c.style.border='2px solid #f0c85a';c.title=Math.round(p*100)+'%';grid.append(c)})}
heat();addEventListener('hashchange',heat);document.addEventListener('click',()=>setTimeout(heat,100));

/* جديد في التطبيق */
const VER='3',NEWS=['عدّاد للامتحانات ومشاركة ملخص الأسبوع كصورة','اختبار عشوائي على أسئلتك المصورة','حساب بالإيميل، وبياناتك وصورك وأصواتك بترجعلك على أي موبايل','وقت الإقامة، وتعديل مواقيت الصلاة','أذان من عندك لكل صلاة، وخلفيات لشاشة الأذان','القرآن والأحاديث صفحات زي الكتاب'];
const news=el('details');news.id='news';news.append(el('summary','🆕 جديد في التطبيق'));NEWS.forEach(n=>news.append(el('div','• '+n,'z')));q('setpage').append(news);
if(ld('sb-news')!=VER){const b=btn('🆕 في حاجات جديدة في التطبيق، دوس وشوفها',()=>{st('sb-news',VER);b.hidden=true;news.open=true;location.hash='settings'});b.style.width='100%';onHome(b)}

/* إشعار طاير لتحميل التطبيق: على الصفحة الرئيسية في الموقع بس، مش جوه التطبيق */
const APPVER='1'; /* غيّر الرقم لو عايز الإشعار يظهر تاني للي قفلوه */
const inApp=window.Capacitor?.isNativePlatform?.()||matchMedia('(display-mode: standalone)').matches;
if(!inApp&&ld('sb-appbar')!=APPVER){
 const ios=/iPhone|iPad|iPod/i.test(navigator.userAgent),bar=el('div');bar.setAttribute('role','status');
 bar.style.cssText='position:fixed;left:12px;right:12px;margin:auto;max-width:440px;bottom:calc(80px + env(safe-area-inset-bottom,0px));z-index:46;display:flex;align-items:center;gap:10px;padding:12px;border-radius:16px;background:var(--card);border:2px solid var(--a);box-shadow:0 8px 28px #0005';
 const icon=el('img');icon.src='icon-192.png';icon.alt='';icon.style.cssText='width:44px;height:44px;border-radius:10px';
 const text=el('div');text.style.flex='1';text.append(el('b','📲 تطبيق متابعة'),el('br'),el('small',ios?'من زرار المشاركة اختار «إضافة إلى الشاشة الرئيسية».':'نزّله على موبايلك الأندرويد.'));
 const close=()=>{st('sb-appbar',APPVER);home.splice(home.indexOf(bar),1);bar.remove()};
 const x=btn('✕',close);x.setAttribute('aria-label','إغلاق');x.style.cssText='background:none;color:var(--ink);padding:4px 8px';
 bar.append(icon,text);
 if(!ios){const a=el('a','تحميل');a.href='tracker.apk';a.download='tracker.apk';a.style.cssText='background:var(--a);color:var(--on);padding:8px 14px;border-radius:10px;text-decoration:none;font-weight:600';a.onclick=()=>setTimeout(close,500);bar.append(a)}
 bar.append(x);home.push(bar);document.body.append(bar)}

function show(){const h=!location.hash.slice(1);home.forEach(x=>x.classList.toggle('nostudy',!h));if(h)countdown()}
addEventListener('hashchange',show);show();setInterval(()=>{if(!location.hash.slice(1))countdown()},5000);
})();
/* ملف الشكل */
document.head.append(Object.assign(document.createElement('script'),{src:'ui.js'}));
