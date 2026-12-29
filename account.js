(()=>{
const URL_='https://xnocuvyyckouflpevuvu.supabase.co',KEY='sb_publishable_jjyykrRmWx5fhDlEYpb8vg_arsXmgb1';
const MUST=true; /* خليها false لو عايز التسجيل يبقى اختياري */
const ld=k=>{try{return localStorage.getItem(k)}catch(e){return null}},st=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
const jl=(k,d)=>{try{return JSON.parse(ld(k))??d}catch(e){return d}};
const el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e},btn=(t,f)=>{const b=el('button',t);b.type='button';b.onclick=f;return b};
let ses=jl('sb-ses',null),busy=null,conflict=null,skipped=false;
const setSes=s=>{ses=s&&{at:s.access_token,rt:s.refresh_token,exp:Date.now()+(s.expires_in-60)*1000,uid:s.user.id,email:s.user.email};st('sb-ses',ses&&JSON.stringify(ses))};

/* الاتصال */
async function call(path,{method='GET',body,token,headers={},raw}={}){
 const h={apikey:KEY,...headers};if(token)h.Authorization='Bearer '+token;
 if(body&&!(body instanceof Blob)){h['Content-Type']='application/json';body=JSON.stringify(body)}
 const r=await fetch(URL_+path,{method,headers:h,body,cache:'no-store'});
 if(!r.ok){let j={};try{j=await r.json()}catch(e){}const err=new Error(j.msg||j.message||j.error_description||j.error||r.status);err.status=r.status;err.code=j.error_code||j.code;throw err}
 if(raw)return r.blob();const t=await r.text();return t?JSON.parse(t):null}
async function token(){if(!ses)throw new Error('out');
 if(Date.now()>ses.exp){try{setSes(await call('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:ses.rt}}))}catch(e){if(e.status==400||e.status==401){setSes(null);draw('الجلسة خلصت، سجّل دخول تاني.')}throw e}}
 return ses.at}
const api=async(path,o={})=>call(path,{...o,token:await token()});

/* البيانات */
const LOCAL=/^(sb-|cust-|qp-del$|lastbk$|webAlarms$|onesignal|os_|isOptedOut|isPushNotifications)/i;
const keys=()=>{const a=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!LOCAL.test(k))a.push(k)}return a.sort()};
const snap=()=>Object.fromEntries(keys().map(k=>[k,ld(k)]));
const hash=o=>{const s=JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]));let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))|0;return String(h)};
const apply=kv=>{keys().forEach(k=>{if(!(k in kv))st(k,null)});Object.entries(kv).forEach(([k,v])=>{if(!LOCAL.test(k))st(k,v)})};
const photoKeys=()=>window.mineDB('readonly',o=>o.getAllKeys(IDBKeyRange.bound('qp-','qp-~')));
const hasWork=async()=>{if(ld('name')||ld('lessons')||ld('mark'))return true;if((await photoKeys()).length)return true;for(const x of SOUNDS)if(await getRec(x))return true;
 return keys().some(k=>{const v=jl(k,null);return v&&v.d&&Object.keys(v.d).length>0})};

/* الصور */
const MAX=1048576,SMAX=5*MAX; /* صور 1 ميجا، أصوات 5 ميجا */
const tooBig=e=>e.status==413||/maximum allowed size/i.test(e.message);
const obj=(key,p)=>'photos/'+ses.uid+'/'+key+'-'+p+'.jpg';
async function syncPhotos(remote){
 const del=new Set([...jl('qp-del',[]),...(remote.del||[])]),photos={...(remote.photos||{})},local=await photoKeys();let changed=false;
 for(const k of del){if(photos[k]){for(const p of photos[k].a?['q','a']:['q'])await api('/storage/v1/object/'+obj(k,p),{method:'DELETE'}).catch(e=>{if(e.status!=404&&e.status!=400)throw e});delete photos[k]}
  if(local.includes(k)){await window.mineDB('readwrite',o=>o.delete(k));changed=true}}
 for(const k of local){if(del.has(k)||photos[k])continue;const v=await window.mineDB('readonly',o=>o.get(k));if(v.q.size>MAX||v.a?.size>MAX){skipped=true;continue}
  try{for(const p of ['q','a'])if(v[p])await api('/storage/v1/object/'+obj(k,p),{method:'POST',body:v[p],headers:{'Content-Type':'image/jpeg','x-upsert':'true'}})}catch(e){if(!tooBig(e))throw e;skipped=true;continue}
  photos[k]={t:v.t,a:!!v.a}}
 for(const [k,m] of Object.entries(photos)){if(local.includes(k))continue;
  const get=p=>api('/storage/v1/object/authenticated/'+obj(k,p),{raw:true}),q=await get('q'),a=m.a?await get('a'):null;
  await window.mineDB('readwrite',o=>o.put({t:m.t,q,a},k));changed=true}
 st('qp-del',JSON.stringify([...del]));if(changed)window.drawPhotos?.();
 return{photos,del:[...del]}}

/* صورة خلفية الأذان: النسخة اللي رقمها في bgv هي المعتمدة */
async function syncBg(remote){
 const v=ld('bgv'),path='photos/'+ses.uid+'/background.jpg';if(!v)return remote.bg||null;
 const f=await window.mineDB('readonly',o=>o.get('photo')),have=f&&(f.v||'1')==v;
 if(remote.bg!=v){if(!have)return remote.bg||null;if(f.blob.size>MAX){skipped=true;return remote.bg||null}try{await api('/storage/v1/object/'+path,{method:'POST',body:f.blob,headers:{'Content-Type':f.blob.type||'image/jpeg','x-upsert':'true'}})}catch(e){if(!tooBig(e))throw e;skipped=true;return remote.bg||null}}
 else if(!have){const blob=await api('/storage/v1/object/authenticated/'+path,{raw:true});await window.mineDB('readwrite',o=>o.put({blob,v},'photo'));window.loadBg?.()}
 return v}

/* أصوات الأذان والإقامة: رقم النسخة في av-... */
const SOUNDS=['adhan-Fajr','adhan-Dhuhr','adhan-Asr','adhan-Maghrib','adhan-Isha','iqama'];
const custKey=x=>x=='iqama'?'cust-iqama':'cust-'+x.slice(6);
const getRec=x=>window.mineDB('readonly',o=>o.get(x)),putRec=(x,r)=>window.mineDB('readwrite',o=>o.put(r,x));
async function syncSounds(remote,kv){
 const out={},old=remote.snd||{};let changed=false;
 for(const x of SOUNDS){const key='av-'+x,path='photos/'+ses.uid+'/sound-'+x;let f=await getRec(x),want=ld(key);
  if(f&&!f.v){f={...f,v:'1'};await putRec(x,f);if(!want&&!old[x]){want='1';st(key,want);kv[key]=want}}
  if(!want){if(old[x])await api('/storage/v1/object/'+path,{method:'DELETE'}).catch(e=>{if(e.status!=404&&e.status!=400)throw e});
   if(f){await window.mineDB('readwrite',o=>o.delete(x));st(custKey(x),null);changed=true}continue}
  const have=f&&f.v==want;
  if(old[x]?.v==want){out[x]=old[x];
   if(!have){const blob=await api('/storage/v1/object/authenticated/'+path,{raw:true});await putRec(x,{name:old[x].name,blob,v:want});st(custKey(x),want);changed=true}}
  else if(have&&f.blob.size>SMAX){skipped=true;if(old[x])out[x]=old[x]}
  else if(have){try{await api('/storage/v1/object/'+path,{method:'POST',body:f.blob,headers:{'Content-Type':f.blob.type||'audio/mpeg','x-upsert':'true'}});out[x]={v:want,name:f.name}}
    catch(e){if(!tooBig(e))throw e;skipped=true;if(old[x])out[x]=old[x]}}
  else if(old[x])out[x]=old[x]}
 if(changed)await window.loadSounds?.();
 return out}

/* المزامنة */
async function run(choice){
 if(!ses)return false;skipped=false;
 const row=(await api('/rest/v1/user_data?select=data,updated_at&user_id=eq.'+ses.uid))[0],remote=row?.data||{};
 let kv=snap();const mine=ld('sb-uid')==ses.uid,foreign=ld('sb-uid')&&!mine;let reload=false,push=false;
 if(!choice){
  if(!row){if(foreign&&await hasWork())choice='ask';else push=true}
  else if(mine&&row.updated_at==ld('sb-at'))push=hash(kv)!=ld('sb-hash');
  else if(mine&&hash(kv)==ld('sb-hash'))choice='cloud';
  else if(!await hasWork())choice='cloud';
  else if(hash(kv)==hash(remote.kv||{}))choice='same';
  else choice='ask'}
 if(choice=='ask'){conflict=true;draw('');return false}
 if(choice=='cloud'){
  if(foreign||!row){for(const k of await photoKeys())if(!remote.photos?.[k])await window.mineDB('readwrite',o=>o.delete(k));await window.mineDB('readwrite',o=>o.delete('photo'));for(const x of SOUNDS){await window.mineDB('readwrite',o=>o.delete(x));st(custKey(x),null)}st('qp-del',null)}
  const next=remote.kv||{};reload=hash(next)!=hash(kv);apply(next);kv=snap()}
 if(choice=='device')push=true;
 if(foreign&&choice=='device')st('qp-del',null);
 const ph=await syncPhotos(remote),bg=await syncBg(remote),snd=await syncSounds(remote,kv);
 const same=JSON.stringify(ph.photos)==JSON.stringify(remote.photos||{})&&JSON.stringify(ph.del)==JSON.stringify(remote.del||[])&&bg==(remote.bg||null)&&JSON.stringify(Object.entries(snd).map(([k,v])=>[k,v.v]).sort())==JSON.stringify(Object.entries(remote.snd||{}).map(([k,v])=>[k,v.v]).sort());
 let at=row?.updated_at;
 if(push||!same||!row){const out=await api('/rest/v1/user_data?on_conflict=user_id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=representation'},
   body:{user_id:ses.uid,data:{kv,...ph,bg,snd},updated_at:new Date().toISOString()}});at=out[0].updated_at}
 st('sb-uid',ses.uid);st('sb-at',at);st('sb-hash',hash(kv));st('sb-ok',String(Date.now()));conflict=null;
 if(reload){location.reload();return true}
 draw(skipped?'الملف كبير: في صورة أكبر من 1 ميجا أو صوت أكبر من 5 ميجا ومترفعش.':'');return true}
const sync=choice=>{if(busy)return busy.then(()=>sync(choice));busy=run(choice).catch(e=>{if(ses)draw('المزامنة ماتمتش. اتأكد من النت وجرب تاني. ('+e.message+')');return false}).finally(()=>busy=null);return busy};
window.syncNow=()=>{if(ses&&!conflict)sync()};

/* الشاشة */
const box=el('div',null,'z');box.id='account';document.getElementById('setpage').prepend(box);
let mode='login',mail='',pass='';
const input=(type,ph,val,ac)=>{const i=el('input');i.type=type;i.placeholder=ph;i.value=val||'';i.autocomplete=ac;i.style.cssText='width:100%!important;margin:4px 0';return i};
const explain=e=>{const m=e.message||'';if(e.status==429||/rate limit/i.test(m))return'طلبات كتير. استنى شوية وجرب تاني.';if(/Invalid login/i.test(m))return'الإيميل أو الباسوورد غلط.';if(/not confirmed/i.test(m))return'الإيميل لسه متأكدش.';if(/expired|invalid/i.test(m)&&/token|otp/i.test(m))return'الكود غلط أو انتهى.';if(/password/i.test(m))return'الباسوورد ضعيف أو زي القديم. اكتب 6 حروف أو أكتر.';if(e instanceof TypeError)return'مفيش اتصال بالنت.';return'حصلت مشكلة: '+m};
function draw(note){
 box.textContent='';box.append(el('b','👤 حسابي (نسخة 4)'));
 if(!ses&&MUST)box.append(el('div','اعمل حساب أو ادخل بحسابك. بياناتك وصورك وأصواتك بتتحفظ على السيرفر عشان ترجعلك على أي موبايل.'));const msg=el('small',note||'');msg.style.display='block';
 const go=(b,f)=>async()=>{b.disabled=true;msg.textContent='لحظة...';try{await f()}catch(e){msg.textContent=explain(e)}b.disabled=false};
 const add=(label,f)=>{const b=btn(label);b.onclick=go(b,f);b.style.cssText='width:100%;margin-top:6px';box.append(b);return b};
 const link=(label,m)=>add(label,async()=>{mode=m;draw('')});
 if(ses){
  box.append(el('div',ses.email));
  if(conflict){box.append(el('div','في بيانات مختلفة على الموبايل ده وفي الحساب. تحتفظ بأنهي؟ التانية هتتمسح.'));
   add('☁️ خد اللي في الحساب',()=>sync('cloud'));add('📱 ارفع اللي على الموبايل ده',()=>sync('device'))}
  else{const t=+ld('sb-ok');box.append(el('small',t?'آخر مزامنة: '+new Date(t).toLocaleString('ar-EG'):'لسه متمتش مزامنة'));add('🔄 زامن دلوقتي',()=>sync())}
  add('خروج من الحساب',async()=>{if(!await sync()){msg.textContent=conflict?'اختار الأول تحتفظ بأنهي بيانات.':'مقدرتش أرفع آخر بيانات، فمخرجتش عشان متضيعش.';return}
   await call('/auth/v1/logout?scope=local',{method:'POST',token:ses.at}).catch(()=>{});
   for(const k of [...await photoKeys(),'photo',...SOUNDS])await window.mineDB('readwrite',o=>o.delete(k));SOUNDS.forEach(x=>st(custKey(x),null));apply({});['sb-uid','sb-at','sb-hash','sb-ok','qp-del'].forEach(k=>st(k,null));setSes(null);location.reload()});
  box.append(el('small','صور الأسئلة والخلفية وأصوات الأذان والإقامة بتترفع مع الحساب.'))}
 else{
  const em=input('email','الإيميل',mail,'email'),pw=input('password',mode=='newpass'?'الباسوورد الجديد':'الباسوورد (6 حروف أو أكتر)',mode=='newpass'?'':pass,mode=='login'?'current-password':'new-password');
  const code=input('text','الكود اللي وصلك (6 أرقام)','','one-time-code');code.inputMode='numeric';code.maxLength=8;
  const keep=()=>{mail=em.value.trim().toLowerCase();pass=pw.value};
  const need=(p=true)=>{keep();if(!/^\S+@\S+\.\S+$/.test(mail)){msg.textContent='اكتب إيميل صح.';return false}if(p&&pass.length<6){msg.textContent='الباسوورد لازم 6 حروف أو أكتر.';return false}return true};
  const done=async s=>{setSes(s);pass='';mode='login';draw('أهلاً بيك ✅');await sync()};
  if(mode=='login'){box.append(em,pw);
   add('دخول',async()=>{if(!need())return;try{await done(await call('/auth/v1/token?grant_type=password',{method:'POST',body:{email:mail,password:pass}}))}
     catch(e){if(!/not confirmed/i.test(e.message))throw e;await call('/auth/v1/resend',{method:'POST',body:{type:'signup',email:mail}});mode='code';draw('بعتنالك كود على الإيميل.')}});
   link('إنشاء حساب جديد','signup');link('نسيت الباسوورد','forgot')}
  if(mode=='signup'){box.append(em,pw);
   add('اعمل الحساب',async()=>{if(!need())return;const r=await call('/auth/v1/signup',{method:'POST',body:{email:mail,password:pass}});
     if(r.access_token)return done(r);if(r.identities&&!r.identities.length){msg.textContent='الإيميل ده ليه حساب. ادخل بيه أو دوس نسيت الباسوورد.';return}mode='code';draw('بعتنالك كود على الإيميل. بص في Spam كمان.')});
   link('عندي حساب','login')}
  if(mode=='code'){box.append(el('div',mail),code);
   add('تأكيد',async()=>done(await call('/auth/v1/verify',{method:'POST',body:{type:'signup',email:mail,token:code.value.trim()}})));
   add('ابعت الكود تاني',async()=>{await call('/auth/v1/resend',{method:'POST',body:{type:'signup',email:mail}});msg.textContent='اتبعت.'});link('رجوع','login')}
  if(mode=='forgot'){box.append(em);
   add('ابعت كود',async()=>{if(!need(false))return;await call('/auth/v1/recover',{method:'POST',body:{email:mail}});mode='newpass';draw('لو الإيميل ليه حساب هيوصلك كود.')});link('رجوع','login')}
  if(mode=='newpass'){box.append(el('div',mail),code,pw);let rec=null;
   add('غيّر الباسوورد',async()=>{if(pw.value.length<6){msg.textContent='الباسوورد لازم 6 حروف أو أكتر.';return}
     rec=rec||await call('/auth/v1/verify',{method:'POST',body:{type:'recovery',email:mail,token:code.value.trim()}});
     await call('/auth/v1/user',{method:'PUT',body:{password:pw.value},token:rec.access_token});await done(rec)});link('رجوع','login')}
 }
 box.append(msg);gate()}

/* إجبار الدخول (لو MUST) */
function gate(){if(!MUST)return;const locked=!ses;const main=document.querySelector('main');
 if(locked){if(box.parentElement!==document.body){box.style.cssText='position:fixed;inset:0;margin:0;z-index:45;overflow:auto;padding:40px 20px;background:var(--bg,#e6e8e2)';document.body.append(box)}main.inert=true}
 else if(box.parentElement===document.body){box.style.cssText='';document.getElementById('setpage').prepend(box);main.inert=false}}

draw('');
if(!ses){const h=btn('👤 سجّل دخول عشان بياناتك متضيعش',()=>location.hash='settings');h.style.cssText='width:100%;margin-block:4px';
 const main=document.querySelector('main'),show=()=>h.classList.toggle('nostudy',location.hash.length>1||!!ses);main.append(h);addEventListener('hashchange',()=>{show();if(!location.hash)main.append(h)});show()}
sync();setInterval(window.syncNow,60000);
document.addEventListener('visibilitychange',()=>window.syncNow());
})();
