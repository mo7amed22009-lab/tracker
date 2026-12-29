(()=>{
const q=id=>document.getElementById(id),el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
const ld=k=>{try{return localStorage.getItem(k)}catch(e){return null}},st=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
const btn=(t,f)=>{const b=el('button',t);b.type='button';b.onclick=f;return b};
const main=document.querySelector('main'),h2=t=>[...document.querySelectorAll('h2')].find(h=>h.textContent.startsWith(t));

const css=el('style');css.textContent=`
.book{background:var(--paper,linear-gradient(90deg,#e9dbb4,#fbf4df 8%,#fbf4df 92%,#e9dbb4))!important;color:var(--paperink,#2b2418)!important;border:3px double #b58a3c!important;border-radius:14px!important;padding:16px!important;box-shadow:0 6px 18px #0003}
#ayat.book{min-height:55vh}#ayat:empty{display:none}
.pager{display:flex;gap:8px;align-items:center;justify-content:center;margin:8px 0}.pager input{width:70px!important;text-align:center}button:disabled{opacity:.4}
#mushaf{margin-top:8px!important}
#sumbox>summary{list-style:none;background:none;border:0;border-bottom:2px solid var(--line);border-radius:0;margin:22px 0 8px;padding:4px 0;font-size:16px;color:color-mix(in srgb,var(--a) 55%,var(--ink))}
#sumbox>summary::-webkit-details-marker{display:none}#sumbox>summary::after{content:' ▼'}#sumbox[open]>summary::after{content:' ▲'}`;
document.head.append(css);

window.swipe=(box,go)=>{let x=null,y=0;box.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
box.addEventListener('touchend',e=>{if(x==null)return;const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;x=null;if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy))go(dx>0?1:-1)},{passive:true})};

/* القرآن صفحة صفحة */
const ayat=q('ayat'),pager=el('div',null,'pager'),label=el('b');let page=null,toLast=false;
const spans=()=>[...ayat.children],pages=()=>[...new Set(spans().map(s=>s.dataset.p))];
window.qShow=p=>{if(!p)return;page=p;spans().forEach(s=>s.hidden=s.dataset.p!=p);const L=pages();
label.textContent='صفحة '+(+p).toLocaleString('ar-EG')+' ('+(L.indexOf(p)+1)+' من '+L.length+')'};
window.qStart=a=>{const L=pages(),x=a&&spans().find(s=>s.dataset.a==a);qShow(toLast?L[L.length-1]:x?x.dataset.p:L[0]);toLast=false};
const turn=d=>{const L=pages();if(!L.length)return;const i=L.indexOf(page)+d;
if(i>=0&&i<L.length){qShow(L[i]);ayat.scrollIntoView({block:'start'});return}
const s=q('sura'),n=s.selectedIndex+d;if(n<0||n>=s.options.length)return;toLast=d<0;s.selectedIndex=n;s.onchange()};
pager.append(btn('→ السابقة',()=>turn(-1)),label,btn('التالية ←',()=>turn(1)));ayat.classList.add('book');ayat.after(pager);swipe(ayat,turn);

/* خلفية الكتاب */
const papers=[['','ورق قديم',''],['w','أبيض','#fffefb'],['g','أخضر هادي','linear-gradient(#eaf4e4,#d9ead3)'],['n','ليلي','linear-gradient(#1b2433,#111827)']];
const paper=v=>{const p=papers.find(x=>x[0]==v)||papers[0],R=document.documentElement.style;
p[2]?R.setProperty('--paper',p[2]):R.removeProperty('--paper');p[0]=='n'?R.setProperty('--paperink','#efe6cf'):R.removeProperty('--paperink')};
const ps=el('select');papers.forEach(p=>ps.add(new Option(p[1],p[0])));ps.value=ld('paper')||'';ps.onchange=()=>{st('paper',ps.value);paper(ps.value)};paper(ps.value);
const pl=el('label','خلفية صفحات القرآن والأحاديث ','row');pl.append(ps);

/* ملفاتك: أذان وصورة، محفوظين على الجهاز */
const db=new Promise((ok,no)=>{const r=indexedDB.open('mine',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(mode,f)=>{const d=await db;return new Promise((ok,no)=>{const t=d.transaction('f',mode),r=f(t.objectStore('f'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})};
const picker=(accept,done)=>{const i=el('input');i.type='file';i.accept=accept;i.hidden=true;i.onchange=()=>{if(i.files[0])done(i.files[0]);i.value=''};return i};

window.mineDB=tx;
const MAX=1048576,SMAX=5*MAX,mb=n=>(n/MAX).toFixed(1);
/* سطر فيه حجم الملف ومدته */
const soundInfo=f=>{const e=el('small','الحجم: '+mb(f.blob?f.blob.size:f.size)+' ميجا'),a=new Audio(f.url);e.style.display='block';a.preload='metadata';
 a.onloadedmetadata=()=>{if(isFinite(a.duration)){const s=Math.round(a.duration);e.textContent+=' • المدة: '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' دقيقة'}};return e};
const shrink=f=>new Promise((ok,no)=>{const u=URL.createObjectURL(f),i=new Image();i.onerror=()=>{URL.revokeObjectURL(u);no()};
 i.onload=()=>{URL.revokeObjectURL(u);const go=(side,q)=>{const r=Math.min(1,side/Math.max(i.width,i.height)),c=el('canvas');c.width=i.width*r;c.height=i.height*r;c.getContext('2d').drawImage(i,0,0,c.width,c.height);
  c.toBlob(b=>!b?no():b.size<=MAX?ok(b):side>600?go(side*.8,q):no(),'image/jpeg',q)};go(1600,.82)};i.src=u});
/* أذاني لكل صلاة */
window.myAdhan={};
const PR=['Fajr','Dhuhr','Asr','Maghrib','Isha'];
const use=(k,f)=>{window.myAdhan[k]={name:f.name,blob:f.blob,url:URL.createObjectURL(f.blob)}};
Promise.all(PR.map(k=>tx('readonly',s=>s.get('adhan-'+k)).then(f=>{if(f)use(k,f)}))).then(()=>{if(location.hash=='#sounds')window.sndHome?.()}).catch(()=>{});
window.addMine=(page,k,n,redraw,stop)=>{
 const box=el('div',null,'z'),msg=el('small'),mine=window.myAdhan[k];
 const inp=picker('audio/*',async f=>{if(f.size>SMAX){msg.textContent='الملف كبير: '+mb(f.size)+' ميجا. لازم يكون 5 ميجا أو أقل.';return}
  try{const rec={name:f.name,blob:f,v:String(Date.now())};await tx('readwrite',s=>s.put(rec,'adhan-'+k));use(k,rec);st('av-adhan-'+k,rec.v);window.syncNow?.();st('snd-'+k,'custom');st('cust-'+k,String(Date.now()));redraw()}catch(e){msg.textContent='مقدرتش أحفظ الملف. جرب ملف تاني.'}});
 box.append(el('b','📁 أذاني لصلاة '+n),btn(mine?'غيّر الملف':'➕ ضيف أذان من الموبايل',()=>inp.click()),inp);
 if(mine){const on=ld('snd-'+k)=='custom',test=new Audio(mine.url),play=btn('▶️ اسمع',()=>{if(test.paused){stop();test.play();play.textContent='⏹ وقّف'}else{test.pause();play.textContent='▶️ اسمع'}});
  test.onended=()=>play.textContent='▶️ اسمع';addEventListener('hashchange',()=>test.pause(),{once:true});
  const pick=btn(on?'✅ مختار':'اختار',()=>{test.pause();st('snd-'+k,'custom');st('cust-'+k,String(Date.now()));redraw()});
  const del=btn('امسح',async()=>{test.pause();await tx('readwrite',s=>s.delete('adhan-'+k));delete window.myAdhan[k];st('snd-'+k,null);st('cust-'+k,null);st('av-adhan-'+k,null);redraw();window.syncNow?.()});
  const r=el('div',null,'row');r.append(el('span',mine.name),play,pick,del);box.append(r,soundInfo(mine))}
 box.append(el('small','الملف ده بيشتغل من شاشة الأذان والتطبيق مفتوح. ولو التطبيق مقفول: من إعدادات الموبايل ← إشعارات التطبيق ← «أذان '+n+' (بتاعي)» ← الصوت، واختار نفس الملف.'),msg);page.append(box)};

/* الإقامة */
const NAMES={Fajr:'الفجر',Dhuhr:'الظهر',Asr:'العصر',Maghrib:'المغرب',Isha:'العشاء'};
window.iqamaCfg=()=>{const d={on:true,Fajr:20,Dhuhr:15,Asr:15,Maghrib:10,Isha:15};try{return Object.assign(d,JSON.parse(ld('iqama')))}catch(e){return d}};
const iqBox=el('div',null,'z'),iqAu=new Audio('lesson.mp3');let iqOwn=null;
const iqStop=()=>{iqAu.pause();iqAu.currentTime=0},iqPlay=()=>{iqAu.src=iqOwn?iqOwn.url:iqUrl();iqAu.play().catch(e=>{if(e.name!='AbortError')iqFallback()})};
const IQS=[['makkah','إقامة مكة'],['dosari','إقامة الدوسري'],['qatami','إقامة القطامي'],['hashem','إقامة هاشم'],['jihad','إقامة جهاد']];
const iqUrl=()=>{const v=ld('iqsnd');return'https://cdn.jsdelivr.net/gh/alaasherifdev/azan-caller/iqama_'+(IQS.some(x=>x[0]==v)?v:'makkah')+'.mp3'};
const iqFallback=()=>{if(iqAu.getAttribute('src')=='lesson.mp3')return;iqAu.src='lesson.mp3';iqAu.play().catch(()=>{})};
iqAu.onerror=iqFallback;
const iqPick=()=>{const l=el('label','تسجيل الإقامة ','row'),x=el('select');IQS.forEach(([v,t])=>x.add(new Option(t,v)));x.value=ld('iqsnd')||'makkah';x.onchange=()=>{iqStop();st('iqsnd',x.value)};l.append(x);return l};
const iqDraw=()=>{const c=window.iqamaCfg(),save=()=>st('iqama',JSON.stringify(c));iqBox.textContent='';
 const on=el('input');on.type='checkbox';on.className='tg';on.checked=c.on;on.onchange=()=>{c.on=on.checked;save()};
 const l=el('label','تذكير الإقامة ','row');l.append(on);iqBox.append(el('b','🕋 وقت الإقامة'),l);
 PR.forEach(k=>{const r=el('label',NAMES[k]+': بعد الأذان بكام دقيقة ','row'),i=el('input');i.type='number';i.min=1;i.max=60;i.value=c[k];
  i.onchange=()=>{c[k]=Math.min(60,Math.max(1,Math.floor(+i.value)||c[k]));i.value=c[k];save()};r.append(i);iqBox.append(r)});
 const msg=el('small'),inp=picker('audio/*',async f=>{if(f.size>SMAX){msg.textContent='الملف كبير: '+mb(f.size)+' ميجا. لازم يكون 5 ميجا أو أقل.';return}
  try{const v=String(Date.now());await tx('readwrite',s=>s.put({name:f.name,blob:f,v},'iqama'));st('av-iqama',v);window.syncNow?.();iqOwn={name:f.name,blob:f,url:URL.createObjectURL(f)};st('cust-iqama',String(Date.now()));iqDraw()}catch(e){msg.textContent='مقدرتش أحفظ الملف.'}});
 iqBox.append(el('b','📁 صوت الإقامة'),iqOwn?el('small','صوتك: '+iqOwn.name):iqPick(),btn(iqOwn?'غيّر الملف':'➕ ضيف صوت من الموبايل',()=>inp.click()),inp,btn('▶️ اسمع / وقّف',()=>iqAu.paused?iqPlay():iqStop()));
 if(iqOwn)iqBox.append(soundInfo(iqOwn),btn('امسح صوتي',async()=>{iqStop();await tx('readwrite',s=>s.delete('iqama'));iqOwn=null;st('cust-iqama',null);st('av-iqama',null);iqDraw();window.syncNow?.()}),
  el('small','والتطبيق مقفول: إعدادات الموبايل ← إشعارات التطبيق ← «الإقامة (بتاعي)» ← الصوت، واختار نفس الملف.'));
 iqBox.append(msg)};
q('adm').after(iqBox);iqDraw();
tx('readonly',s=>s.get('iqama')).then(f=>{if(f){iqOwn={name:f.name,blob:f.blob,url:URL.createObjectURL(f.blob)};iqDraw()}}).catch(()=>{});
const iqOv=el('div');iqOv.style.cssText='position:fixed;inset:0;z-index:49;display:none;flex-direction:column;align-items:center;justify-content:center;gap:20px;text-align:center;padding:24px;color:#fff';
const iqT=el('h1');iqOv.append(iqT,btn('⏹ إيقاف',()=>{iqStop();iqOv.style.display='none'}));document.body.append(iqOv);
let iqLast='';setInterval(()=>{const c=window.iqamaCfg();if(!c.on||!window.ptimes)return;const now=new Date(),m=now.getHours()*60+now.getMinutes();
 const k=PR.find(k=>{const[h,mm]=window.ptimes[k].split(':');return(h*60+parseInt(mm)+c[k])%1440==m});
 const id=now.toDateString()+k;if(!k||id==iqLast)return;iqLast=id;iqT.textContent='حان وقت إقامة '+NAMES[k];
 iqOv.style.background=q('adov').style.background||'#0f5b46';iqOv.style.display='flex';iqPlay()},5000);

window.loadSounds=async()=>{for(const k of PR){const f=await tx('readonly',s=>s.get('adhan-'+k));if(f)use(k,f);else delete window.myAdhan[k]}
 const f=await tx('readonly',s=>s.get('iqama'));iqOwn=f?{name:f.name,url:URL.createObjectURL(f.blob)}:null;iqDraw();if(location.hash=='#sounds')window.sndHome?.()};

/* خلفيات شاشة الأذان */
const art=(a,b,c,extra)=>'url("data:image/svg+xml,'+encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 800' preserveAspectRatio='xMidYMax slice'><linearGradient id='g' x2='0' y2='1'><stop stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient><rect width='400' height='800' fill='url(#g)'/>${extra}<path fill='${c}' d='M0 800V690H40V560L50 530L60 560V690H110V660Q110 590 200 560Q290 590 290 660V690H340V560L350 530L360 560V690H400V800Z'/></svg>`)+'") center bottom/cover';
const stars=[[40,60],[90,150],[150,40],[230,110],[300,60],[360,170],[60,260],[340,300],[200,200]].map(([x,y])=>`<circle cx='${x}' cy='${y}' r='2' fill='white'/>`).join('');
const BG=[['','الأصلية','linear-gradient(160deg,#0b1f3a,#0f5b46)'],['night','ليل ونجوم',art('#050a1f','#243b6b','#02040c',stars+"<circle cx='310' cy='120' r='34' fill='#f7e9b0'/><circle cx='296' cy='110' r='30' fill='#0b1433'/>")],
['sunset','غروب',art('#3b1d5a','#e8793a','#1c0b22',"<circle cx='200' cy='540' r='80' fill='#ffd27a' opacity='.55'/>")],['dawn','فجر',art('#10324f','#8fb9c9','#08202f',stars)],['green','أخضر',art('#052e22','#14805e','#021a13',"<circle cx='200' cy='150' r='70' fill='none' stroke='#d4af37' stroke-width='3'/>")]];
const ov=q('adov');let photo='';
const paintBg=()=>{const v=ld('adbg')||'';ov.style.background=v=='photo'&&photo?`linear-gradient(#0007,#0007),url("${photo}") center/cover`:(BG.find(x=>x[0]==v)||BG[0])[2];ov.style.textShadow='0 1px 6px #000';prevw.style.background=ov.style.background};
const bs=el('select'),prevw=el('div');prevw.style.cssText='height:200px;width:110px;margin:8px auto;border-radius:12px';
BG.forEach(x=>bs.add(new Option(x[1],x[0])));bs.add(new Option('صورة من الموبايل','photo'));bs.value=ld('adbg')||'';
const bi=picker('image/*',async f=>{try{const v=String(Date.now()),small=await shrink(f);await tx('readwrite',s=>s.put({blob:small,v},'photo'));photo=URL.createObjectURL(small);st('bgv',v);st('adbg','photo');bs.value='photo';paintBg();window.syncNow?.()}catch(e){alert('الصورة كبيرة أو مش مقروءة.')}});
bs.onchange=()=>{if(bs.value=='photo'&&!photo){bi.click();return}st('adbg',bs.value);paintBg()};
const bl=el('label','خلفية شاشة الأذان ','row');bl.append(bs);
const look=el('div',null,'z');look.append(el('b','🖼 الخلفيات'),bl,btn('اختار صورة من الموبايل',()=>bi.click()),bi,prevw,pl);
window.loadBg=()=>tx('readonly',s=>s.get('photo')).then(f=>{photo=f?URL.createObjectURL(f.blob):'';if(f&&!ld('bgv'))st('bgv',f.v||'1');bs.value=ld('adbg')||'';paintBg()}).catch(()=>{});
paintBg();window.loadBg();

/* الإعدادات: الخلفيات + التذكيرات + النسخة الاحتياطية */
const setp=q('setpage'),rem=[...document.querySelectorAll('details')].find(d=>d.firstElementChild.textContent.includes('التذكيرات')),bk=q('bk');
const bkh=bk.previousElementSibling,bkr=bk.nextElementSibling,bkm=q('msg');
setp.append(look,rem,bkh,bk,bkr,bkm);[bkh,bk,bkr,bkm].forEach(x=>x.hidden=true);

/* صفحة القرآن */
const mushaf=q('mushaf'),bar=[...document.querySelectorAll('button')].find(b=>b.textContent==='📚 المذاكرة'&&b.style.width).parentElement;
const qb=btn('📖 قراءة القرآن',()=>location.hash='quran');qb.style.width='100%';qb.style.marginBlock='4px';bar.prepend(qb);
const cont=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('كمّل قراءة')||b.textContent.includes('ابدأ قراءة'));
if(cont)cont.onclick=()=>{location.hash='quran';setTimeout(()=>{let n=0;const t=setInterval(()=>{if(q('sura').length){clearInterval(t);if(ld('mark'))q('gomark').click()}else if(++n>20)clearInterval(t)},500)},100)};
const first=[...document.querySelectorAll('option')].filter(o=>(o.value=='mushaf'||o.value=='sumbox')&&o.parentElement.parentElement.textContent.includes('القسم اللي يظهر الأول'));
if(first.length)first[0].parentElement.parentElement.style.display='none';

/* ترتيب صفحة المذاكرة */
const study=el('div');study.id='studyx';
const alarm=q('tda').parentElement&&[...document.querySelectorAll('b')].find(b=>b.textContent.includes('منبه الدروس')).parentElement;
const sec=t=>{const h=h2(t),b=h.nextElementSibling;return[h,b,b.nextElementSibling]};
const rv=sec('مراجعة الدروس'),gr=sec('درجات الامتحانات'),plan=sec('جدول المذاكرة قبل'),hrs=sec('ساعات كل مادة');
const trio=id=>[q(id).previousElementSibling,q(id),q(id).nextElementSibling];
const trow=q('sub').closest('.row'),timer=[trow.previousElementSibling,trow],ph=h2('تقنية البومودورو'),pomo=[ph,ph.nextElementSibling];
const lessons=trio('td'),exams=trio('ex'),head=[...main.children].find(e=>e.tagName=='H2'&&e.textContent=='المذاكرة')||h2('ورد القرآن وساعات المذاكرة');
const extra=[...document.querySelectorAll('summary')].filter(s=>/جدول الحصص|أسئلتي/.test(s.textContent)).map(s=>s.parentElement);

const tcss=el('style');tcss.textContent='.tg{appearance:none;width:50px!important;height:28px;border-radius:20px;background:var(--line);position:relative;padding:0;direction:ltr;cursor:pointer;flex:none}.tg::after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:.2s}.tg:checked{background:var(--a)}.tg:checked::after{left:25px}.swrow{margin-top:18px;font-weight:600}#studyx .swrow+div h2,#studyx .swrow+div summary,#studyx .swrow+div>div>b:first-child{display:none}.swrow+div details{border:0}';document.head.append(tcss);
const groups=[['alarm','⏰ منبه الدروس',[alarm]],['study','📚 المذاكرة',[head,q('nums')]],['timer','⏱ مؤقت المذاكرة',timer],['pomo','🍅 البومودورو',pomo],['review','🔁 مراجعة الدروس',rv],['lessons','📝 الدروس والواجبات',lessons],['plan','🗓 جدول المذاكرة قبل الامتحان',plan],['exams','✏️ الامتحانات',exams],['grades','💯 درجات الامتحانات',gr],
 ...extra.map(x=>['x-'+x.firstElementChild.textContent,x.firstElementChild.textContent,[x]]),['hours','📊 ساعات كل مادة',hrs]].map(([key,name,items])=>{
 const wrap=el('div'),row=el('label',null,'row swrow'),sw=el('input'),body=el('div');sw.type='checkbox';sw.className='tg';sw.checked=ld('sec-'+key)!='0';body.hidden=!sw.checked;
 sw.onchange=()=>{st('sec-'+key,sw.checked?'1':'0');body.hidden=!sw.checked};row.append(el('span',name),sw);wrap.append(row,body);study.append(wrap);return{wrap,body,items}});
const tidy=()=>groups.forEach(g=>g.wrap.hidden=g.items.every(x=>x.hidden));
setInterval(tidy,1000);
extra.forEach(x=>x.open=true);
/* أسئلة بالصور */
const qsec=extra.find(x=>x.firstElementChild.textContent.includes('أسئلتي'));
if(qsec){const box=el('div',null,'z'),name=el('input'),msg=el('small'),list=el('div');name.placeholder='عنوان (مثلاً: فيزياء - الفصل الأول)';
 let qImg=null,aImg=null;const urls=[];
 const slot=(title,set)=>{const r=el('div',null,'row'),state=el('small');const take=async f=>{try{set(await shrink(f));state.textContent='✅ جاهزة';msg.textContent=''}catch(e){msg.textContent='الصورة كبيرة أو مش مقروءة.'}};
  const cam=picker('image/*',take),gal=picker('image/*',take);cam.setAttribute('capture','environment');r.append(el('span',title),btn('📷 صوّر',()=>cam.click()),btn('🖼 من الصور',()=>gal.click()),state,cam,gal);return{r,state}};
 const sq=slot('السؤال',b=>qImg=b),sa=slot('الإجابة (لو لوحدها)',b=>aImg=b);
 const img=b=>{const i=el('img'),u=URL.createObjectURL(b);urls.push(u);i.src=u;i.style.cssText='width:100%;border-radius:10px;margin-top:6px';return i};
 const draw=async()=>{const keys=await tx('readonly',o=>o.getAllKeys(IDBKeyRange.bound('qp-','qp-~')));const items=await Promise.all(keys.map(k=>tx('readonly',o=>o.get(k))));
  urls.splice(0).forEach(u=>URL.revokeObjectURL(u));list.textContent='';
  keys.map((k,i)=>[k,items[i]]).reverse().forEach(([k,v])=>{const d=el('div',null,'z');d.append(el('b',v.t||'سؤال'),img(v.q));
   if(v.a){const ans=img(v.a);ans.hidden=true;const b=btn('👁 ورّيني الإجابة',()=>{ans.hidden=!ans.hidden;b.textContent=ans.hidden?'👁 ورّيني الإجابة':'🙈 خبّي الإجابة'});d.append(b,ans)}
   let sure=false;const del=btn('🗑 امسح',async()=>{if(!sure){sure=true;del.textContent='دوس تاني للمسح';setTimeout(()=>{sure=false;del.textContent='🗑 امسح'},3000);return}await tx('readwrite',o=>o.delete(k));try{const x=JSON.parse(localStorage.getItem('qp-del'))||[];x.push(k);localStorage.setItem('qp-del',JSON.stringify(x))}catch(e){}draw();window.syncNow?.()});d.append(del);list.append(d)})};
 const save=btn('💾 احفظ السؤال',async()=>{if(!qImg){msg.textContent='صوّر السؤال الأول.';return}save.disabled=true;
  try{await tx('readwrite',o=>o.put({t:name.value.trim(),q:qImg,a:aImg},'qp-'+Date.now()));qImg=aImg=null;name.value='';sq.state.textContent=sa.state.textContent='';msg.textContent='اتحفظ ✅';await draw();window.syncNow?.()}catch(e){msg.textContent='مقدرتش أحفظ. ممكن المساحة مليانة.'}save.disabled=false});
 box.append(el('b','📷 أسئلة بالصور'),name,sq.r,sa.r,save,msg,list);qsec.append(box);window.drawPhotos=draw;window.photoBox=box;draw().catch(()=>{})}

function arrange(){
 const v=location.hash.slice(1);
 if(v=='study'){
  groups.forEach(g=>g.items.forEach(x=>{x.classList.remove('nostudy');g.body.append(x)}));
  main.append(study);tidy();
 }
 study.classList.toggle('nostudy',v!='study');
 alarm.classList.toggle('nostudy',v!='study');
 iqBox.classList.toggle('nostudy',v!='salah');
 if(v=='quran'){
  const keep=new Set([main.querySelector('[aria-label="رجوع"]'),mushaf]);
  for(const x of main.children)x.classList.toggle('nostudy',!keep.has(x));
  mushaf.classList.remove('usrhide');mushaf.open=true;scrollTo(0,0);
 }else{mushaf.classList.add('nostudy');
  if(v=='')main.append(q('sumbox'));}
}
addEventListener('hashchange',arrange);arrange();
})();
