/* التقويم الهجري والإمساكية */
(()=>{
const main=document.querySelector('main');if(!main)return;
const el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e},btn=(t,f)=>{const b=el('button',t);b.type='button';b.onclick=f;return b};
const ld=k=>{try{return localStorage.getItem(k)}catch(e){return null}},st=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const DAY=864e5,ar=n=>(+n).toLocaleString('ar-EG',{useGrouping:false});
const fmt=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric',timeZone:'UTC'});
const names=['محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'];
let off=+ld('hij-off')||0;
const hij=t=>{const o={};fmt.formatToParts(t+off*DAY).forEach(p=>o[p.type]=parseInt(p.value));return o};
const today=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),12)};
const first=t=>t-(hij(t).day-1)*DAY;
const days=s=>{const m=hij(s).month,L=[];for(let t=s;hij(t).month==m;t+=DAY)L.push(t);return L};
let start=first(today()),run=0;
const box=el('details',null,'z'),head=el('b'),grid=el('div'),tools=el('div'),tbl=el('div'),adj=el('small');
grid.style.cssText='display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;margin:8px 0';
tbl.style.overflowX='auto';
const go=s=>{start=s;draw()};
const shift=n=>{off+=n;if(Math.abs(off)>2){off-=n;return}st('hij-off',off);go(first(today()))};
tools.append(btn('السابق',()=>go(first(start-DAY))),btn('النهارده',()=>go(first(today()))),btn('التالي',()=>go(days(start).at(-1)+DAY)),
 btn('🌙 إمساكية رمضان',()=>{let s=first(today());for(let i=0;i<13&&hij(s).month!=9;i++)s=days(s).at(-1)+DAY;go(s)}));
const fix=el('div');fix.append(el('small','لو التاريخ مختلف عن الرؤية: '),btn('− يوم',()=>shift(-1)),btn('+ يوم',()=>shift(1)),adj);
box.append(el('summary','📅 التقويم الهجري والإمساكية'),head,tools,grid,fix,tbl);
main.append(box);
function draw(){
 const L=days(start),h=hij(start);head.textContent=names[h.month-1]+' '+ar(h.year);
 adj.textContent=off?' (التعديل '+ar(off)+')':'';
 grid.textContent='';['ح','ن','ث','ر','خ','ج','س'].forEach(d=>grid.append(el('small',d)));
 for(let k=new Date(start).getUTCDay();k>0;k--)grid.append(el('span'));
 L.forEach((t,i)=>{const c=el('div'),d=new Date(t);c.style.cssText='padding:4px 0;border-radius:6px;border:1px solid #8885';if(t==today())c.style.border='2px solid #f0c85a';
  c.append(el('b',ar(i+1)),el('br'),el('small',ar(d.getUTCDate())+'/'+ar(d.getUTCMonth()+1)));grid.append(c)});
 table(L)}
async function table(L){
 const me=++run;if(!box.open)return;
 const c=typeof cities!=='undefined'&&cities.find(x=>x.id==ld('city'));
 if(!c){tbl.textContent='اختار مدينتك من الإعدادات عشان الإمساكية تظهر.';return}
 const p=(typeof here!=='undefined'&&here)||c;tbl.textContent='بحمّل الإمساكية...';
 try{const got={};
  for(const key of new Set(L.map(t=>new Date(t).toISOString().slice(0,7)))){const[y,m]=key.split('-');
   const r=await(await fetch(`https://api.aladhan.com/v1/calendar/${y}/${+m}?latitude=${p.lat}&longitude=${p.lng}&method=${c.m}`)).json();
   r.data.forEach(x=>got[key+'-'+String(x.date.gregorian.day).padStart(2,'0')]=x.timings)}
  if(me!=run)return;
  const t=el('table');t.style.cssText='width:100%;border-collapse:collapse;text-align:center;font-size:14px';
  const row=(cells,tag)=>{const r=el('tr');cells.forEach(v=>{const d=el(tag,v);d.style.cssText='border:1px solid #8885;padding:4px';r.append(d)});t.append(r);return r};
  row(['اليوم','إمساك','فجر','ظهر','عصر','مغرب','عشاء'],'th');
  L.forEach((d,i)=>{const x=got[new Date(d).toISOString().slice(0,10)];
   const r=row([ar(i+1),...['Imsak','Fajr','Dhuhr','Asr','Maghrib','Isha'].map(k=>x[k].slice(0,5))],'td');if(d==today())r.style.background='#f0c85a44'});
  tbl.textContent='';tbl.append(el('small','مواقيت '+c.n),t)}
 catch(e){if(me==run)tbl.textContent='الإمساكية محملتش. اتأكد من النت.'}}
box.ontoggle=draw;
const view=()=>box.classList.toggle('nostudy',!!location.hash.slice(1));addEventListener('hashchange',view);view();
draw();
})();
