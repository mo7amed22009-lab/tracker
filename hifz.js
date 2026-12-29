/* اختبر حفظك بالصوت: أخضر للصح وأحمر للمنسي */
(()=>{
const box=document.getElementById('ayat'),au=document.getElementById('au');if(!box)return;
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const css=document.createElement('style');
css.textContent='#ayat span[data-r=ok]{background:#22c55e55;border-radius:6px;filter:none!important}#ayat span[data-r=no]{background:#ef444455;border-radius:6px;filter:none!important}#hifz{position:sticky;bottom:env(safe-area-inset-bottom,0px);z-index:6;text-align:center;padding:8px;background:var(--card,#fff);border-radius:10px}#hifz button{margin:4px;font-size:18px}';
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
let rec=null,buf='',fails=0;
function mark(x,v){x.dataset.r=v;fails=0;buf='';const all=[...box.children],ok=all.filter(y=>y.dataset.r=='ok').length,no=all.filter(y=>y.dataset.r=='no').length;
 x.scrollIntoView({block:'center',behavior:'smooth'});
 if(!rest().length){stop();msg.textContent='خلصت 🎉 صح: '+ok+'، محتاج مراجعة: '+no}
 else msg.textContent=(v=='ok'?'✅ أحسنت':'❌ راجع الآية دي')+' • صح: '+ok+'، نسيت: '+no}
const good=(said,t)=>t&&said.length>=t.length*.8&&sim(said.slice(-t.length),t)>=.72;
function check(){const L=rest(),said=norm(buf);if(!L.length)return;
 for(let i=0;i<Math.min(3,L.length);i++){const t=target(L[i]);if(good(said,t)&&(i==0||t.length>8)){L.slice(0,i).forEach(y=>y.dataset.r='no');mark(L[i],'ok');return}}}
function stop(){const r=rec;rec=null;if(r){r.onend=null;r.onresult=null;r.abort()}mic.textContent='🎤 سمّع'}
function start(){if(rec){finish();return}if(!rest().length)return;au.pause();loadClean();buf='';let done=0;
 const r=rec=new SR();r.lang='ar-SA';r.continuous=true;r.interimResults=false;
 r.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal){buf+=' '+e.results[i][0].transcript;done++}check()};
 r.onerror=e=>{if(e.error=='not-allowed'||e.error=='service-not-allowed')msg.textContent='لازم تسمح للموقع باستخدام المايك.';else if(e.error=='network')msg.textContent='التسميع محتاج نت.'};
 r.onend=()=>finish();
 try{r.start();mic.textContent='⏹ خلصت';msg.textContent='سامعك... اقرا الآية'}catch(e){rec=null;msg.textContent='المايك مشتغلش.'}}
function finish(){const heard=buf.trim();stop();buf='';if(!heard)return;const x=rest()[0];if(!x)return;
 if(++fails>=2)mark(x,'no');else msg.textContent='مش مظبوطة، جرّب تاني 🙂'}
const mic=add('🎤 سمّع',start);if(!SR)mic.hidden=true;
add('✅ صح',()=>{stop();const x=rest()[0];if(x)mark(x,'ok')});
add('❌ نسيت',()=>{stop();const x=rest()[0];if(x)mark(x,'no')});
function reset(){stop();fails=0;buf='';[...box.children].forEach(x=>{delete x.dataset.r;x.removeAttribute('data-sh')});
 msg.textContent=SR?'دوس «سمّع» واقرا الآية':'المتصفح ده مبيسمعش الصوت. استخدم «صح» و«نسيت»، أو افتح الموقع في Chrome.'}
add('🔁 من الأول',reset);
box.before(panel);
let on=false;
new MutationObserver(()=>{const t=box.classList.contains('test');panel.hidden=!t||!box.children.length;if(t!=on){on=t;reset();if(t){au.pause();loadClean()}}}).observe(box,{attributes:true,attributeFilter:['class']});
new MutationObserver(()=>{panel.hidden=!on||!box.children.length;stop();if(on){reset();loadClean()}}).observe(box,{childList:true});
addEventListener('hashchange',stop);
})();
