/* اختبر حفظك بالصوت: أخضر للصح وأحمر للمنسي */
(()=>{
const box=document.getElementById('ayat'),au=document.getElementById('au');if(!box)return;
/* جوه تطبيق الأندرويد بنستخدم التعرف على الصوت بتاع الموبايل نفسه */
function appSR(){const C=window.Capacitor,P=C?.isNativePlatform?.()&&C.Plugins?.Speech;if(!P)return;
 let cur=null,last='';const send=(t,fin)=>cur?.onresult?.({resultIndex:0,results:[Object.assign([{transcript:t}],{isFinal:fin})]});
 P.addListener('speech',d=>{if(!cur)return;last=d.fin?'':d.text;send(d.text,!!d.fin)});
 P.addListener('speechend',d=>{const r=cur;if(!r)return;if(last){send(last,true);last=''}if(cur!==r)return;if(d.error)r.onerror?.({error:d.error});r.onend?.()});
 return class{start(){cur=this;last='';P.start().catch(e=>{if(cur!==this)return;this.onerror?.({error:e.message});this.onend?.()})}abort(){if(cur===this){cur=null;P.stop()}}}}
const SR=appSR()||window.SpeechRecognition||window.webkitSpeechRecognition;
const css=document.createElement('style');
css.textContent='#ayat span[data-r=ok]{background:#22c55e55;border-radius:6px;filter:none!important}#ayat span[data-r=no]{background:#ef444455;border-radius:6px;filter:none!important}#hifz{position:sticky;bottom:env(safe-area-inset-bottom,0px);z-index:6;text-align:center;padding:8px;background:var(--card,#fff);border-radius:10px}#ayat span[data-cur]{outline:3px solid #e9b949;border-radius:6px}#hifz button{margin:4px;font-size:18px}';
document.head.append(css);
const panel=document.createElement('div');panel.id='hifz';panel.hidden=true;
const msg=document.createElement('div');
const add=(t,f)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=f;panel.append(b);return b};
panel.append(msg);
const norm=s=>s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى|ئ/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/[^\u0621-\u064A]/g,'').replace(/[اء]/g,'');
function sim(a,b){if(!a||!b)return 0;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(c[j-1]+1,p[j]+1,p[j-1]+(a[i-1]==b[j-1]?0:1));p=c}return 1-p[b.length]/Math.max(a.length,b.length)}
/* نص إملائي للمقارنة */
let clean={},sura=0;
async function loadClean(){const n=+document.getElementById('sura')?.value;if(!n||n==sura)return;sura=n;clean={};
 try{const r=await (await fetch('https://api.alquran.cloud/v1/surah/'+n+'/quran-simple-clean')).json();if(n==sura)r.data.ayahs.forEach(a=>clean[a.numberInSurah]=a.text)}catch(e){sura=0}}
const BAS=norm('بسم الله الرحمن الرحيم');
function target(x){let t=norm(clean[x.dataset.a]||x.textContent.replace(/﴿.*?﴾/g,''));
 const n=+document.getElementById('sura')?.value;if(x.dataset.a==1&&n!=1&&n!=9&&t.length>BAS.length&&sim(t.slice(0,BAS.length),BAS)>.7)t=t.slice(BAS.length);return t}
const rest=()=>[...box.children].filter(x=>!x.dataset.r);
let rec=null,on2=false,cont=false;
function nextSura(){const s=document.getElementById('sura');if(!s||s.selectedIndex<0||s.selectedIndex>=s.options.length-1)return false;s.selectedIndex++;s.onchange();return true}
function status(){const all=[...box.children],ok=all.filter(y=>y.dataset.r=='ok').length,no=all.filter(y=>y.dataset.r=='no').length;
 all.forEach(x=>x.removeAttribute('data-cur'));const x=rest()[0];
 if(!x){const was=on2;stop();msg.textContent='خلصت 🎉 صح: '+ok+'، محتاج مراجعة: '+no;if(was){cont=true;if(!nextSura())cont=false}return}
 if(on2){x.dataset.cur='';if(x.hidden)window.qShow?.(x.dataset.p)}msg.textContent=(on2?'سامعك، كمّل... ':'')+'صح: '+ok+'، نسيت: '+no}
function mark(x,v){x.dataset.r=v;x.removeAttribute('data-cur');x.scrollIntoView({block:'center',behavior:'smooth'})}
/* التظليل بيمشي ورا القارئ كلمة كلمة */
let W=[],L=[],pos=0,hit=[],done=0;
function build(){L=rest();W=[];L.forEach((x,i)=>{const n=+document.getElementById('sura')?.value;let words=(clean[x.dataset.a]||x.textContent.replace(/﴿.*?﴾/g,'')).split(/\s+/).filter(w=>norm(w));
  if(x.dataset.a==1&&n!=1&&n!=9&&words.length>4&&sim(norm(words.slice(0,4).join('')),BAS)>.7)words=words.slice(4);
  words.forEach(w=>W.push({a:i,w:norm(w)}))});pos=0;hit=L.map(()=>0);done=0}
const same=(h,w)=>h==w||(w.length>2&&sim(h,w)>=.6);
/* بيجرب يطابق الكلام من آخر مكان ثابت */
function follow(words,from,h){let p=from;for(let k=0;k<words.length;k++){const w=words[k];
  for(let j=p;j<Math.min(W.length,p+12);j++){if(!same(w,W[j].w))continue;
   if(j>p+1&&!(words[k+1]&&W[j+1]&&same(words[k+1],W[j+1].w)))continue;
   h[W[j].a]++;p=j+1;break}}
 return p}
function paintTo(p,h){const upto=p>=W.length?L.length:W[p].a;
 for(let i=done;i<upto;i++){const total=W.filter(w=>w.a==i).length;mark(L[i],h[i]>=total*.5?'ok':'no')}
 done=Math.max(done,upto);status()}
const split=t=>t.split(/\s+/).map(norm).filter(Boolean);
function hear(e){let interim='';for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;
  if(e.results[i].isFinal)pos=follow(split(t),pos,hit);else interim+=' '+t}
 const h=[...hit],p=follow(split(interim),pos,h);paintTo(p,h)}
function stop(){on2=false;const r=rec;rec=null;if(r){r.onend=null;r.onresult=null;r.abort()}mic.textContent='🎤 ابدأ التسميع';[...box.children].forEach(x=>x.removeAttribute('data-cur'))}
function listen(){const r=rec=new SR();r.lang='ar-SA';r.continuous=true;r.interimResults=true;r.onresult=hear;
 r.onerror=e=>{if(e.error=='not-allowed'||e.error=='service-not-allowed'){stop();msg.textContent='لازم تسمح للموقع باستخدام المايك.'}else if(e.error=='unavailable'){stop();msg.textContent='الموبايل مفيهوش خدمة التعرف على الصوت العربي. حدّث تطبيق Google وجرب تاني.'}else if(e.error=='network'){stop();msg.textContent='التسميع محتاج نت.'}};
 /* المتصفح بيقفل المايك مع السكوت، فبنفتحه تاني */
 r.onend=()=>{if(on2&&rec==r)setTimeout(()=>{if(on2&&rec==r)listen()},250)};
 try{r.start()}catch(e){stop();msg.textContent='المايك مشتغلش.'}}
async function start(){if(on2){stop();status();return}if(!rest().length)return;au.pause();sura=0;const wait=loadClean();build();on2=true;mic.textContent='⏹ وقّف';listen();status();
 await Promise.race([wait,new Promise(o=>setTimeout(o,2500))]);if(on2&&!pos&&!done)build()}
const manual=v=>{const x=rest()[0];if(!x)return;const was=on2;stop();mark(x,v);if(was&&!rest().length){cont=true;if(!nextSura())cont=false}status();if(was&&rest().length)start();else if(rest()[0]?.hidden)window.qShow?.(rest()[0].dataset.p)};
const mic=add('🎤 ابدأ التسميع',start);if(!SR)mic.hidden=true;
add('✅ صح',()=>manual('ok'));
add('❌ نسيت',()=>manual('no'));
function reset(){stop();[...box.children].forEach(x=>{delete x.dataset.r;x.removeAttribute('data-sh')});
 msg.textContent=SR?'دوس «ابدأ التسميع» واقرا على طول من غير ما تقف عند كل آية':'المتصفح ده مبيسمعش الصوت. استخدم «صح» و«نسيت»، أو افتح الموقع في Chrome.'}
add('🔁 من الأول',reset);
box.before(panel);
let on=false;
new MutationObserver(()=>{const t=box.classList.contains('test');panel.hidden=!t||!box.children.length;if(t!=on){on=t;reset();if(t){au.pause();loadClean()}}}).observe(box,{attributes:true,attributeFilter:['class']});
new MutationObserver(()=>{panel.hidden=!on||!box.children.length;stop();if(on){reset();loadClean();if(cont&&box.children.length){cont=false;start()}}}).observe(box,{childList:true});
addEventListener('hashchange',stop);
})();

/* مفتاح القراية ومفتاح الصوت فوق المصحف، والسورة اللي بعدها لوحدها */
(()=>{
const m=document.getElementById('mushaf'),s=document.getElementById('sura'),au=document.getElementById('au');if(!m||!s||!au)return;
const ld=k=>{try{return localStorage.getItem(k)}catch(e){return null}},st=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const css=document.createElement('style');
css.textContent='#mushaf.noread #ayat,#mushaf.noread .pager,#mushaf.noread #hifz,#mushaf.noread #gomark,#mushaf.noread #gomark+small,#mushaf.nosound #au,#mushaf.nosound #qari,#mushaf.nosound #amsg{display:none!important}';
document.head.append(css);
const sw={};
function apply(){m.classList.toggle('noread',!sw.read.checked);m.classList.toggle('nosound',!sw.sound.checked);if(!sw.sound.checked)au.pause();st('q-read',sw.read.checked?'1':'0');st('q-sound',sw.sound.checked?'1':'0')}
for(const[k,name,other]of[['read','📖 القراية','sound'],['sound','🔊 الصوت','read']]){
 const row=document.createElement('label'),c=document.createElement('input'),t=document.createElement('span');row.className='row swrow';t.textContent=name;c.type='checkbox';c.className='tg';c.checked=ld('q-'+k)!='0';sw[k]=c;
 c.onchange=()=>{if(!c.checked&&!sw[other].checked)sw[other].checked=true;apply()};row.append(t,c);s.before(row)}
apply();
/* آخر السورة في الصوت: كمّل على اللي بعدها */
au.addEventListener('ended',e=>{const n=document.getElementById('ayat').children.length,last=document.getElementById('qari').value.startsWith('http')||(n&&vs>=n);
 if(!last||s.selectedIndex>=s.options.length-1)return;e.stopImmediatePropagation();s.selectedIndex++;s.onchange();au.play().catch(()=>{})},true);
})();
