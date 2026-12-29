
(() => {
'use strict';
const {events, movable, marks, temples} = window.ROMAN_DATA;
const $ = s => document.querySelector(s);
const EN = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const LA = ['Ianuarius','Februarius','Martius','Aprilis','Maius','Iunius','Iulius','Augustus','September','October','November','December'];
const nominative=['Ianuariæ','Februariæ','Martiæ','Apriles','Maiæ','Iuniæ','Iuliæ','Augustæ','Septembres','Octobres','Novembres','Decembres'].map(s=>s.replace('æ','ae'));
const accusative=['Ianuariæ','Februariæ','Martiæ','Apriles','Maiæ','Iuniæ','Iuliæ','Augustæ','Septembres','Octobres','Novembres','Decembres'].map(s=>s.endsWith('æ')?s.slice(0,-1)+'as':s);
const types = {
 F:{name:'Dies fastus',color:'#c9b88d',desc:'A day on which the praetor could administer civil justice.'},
 C:{name:'Dies comitialis',color:'#477d78',desc:'A day on which public assemblies could meet. Legal business was also permitted.'},
 N:{name:'Dies nefastus',color:'#8e3046',desc:'A restricted day on which the formal actions of the civil courts were prohibited.'},
 NP:{name:'NP · Public festival',color:'#d9ad50',desc:'A marking generally associated with public religious festivals. The exact expansion of NP is uncertain.'},
 EN:{name:'Dies intercisus',color:'#b77e58',desc:'A divided day. The morning and evening were restricted, while the middle of the day permitted legal business.'},
 QRCF:{name:'Quando Rex Comitiavit Fas',color:'#b77e58',desc:'The day became available for legal business after the Rex sacrorum completed his rites in the Comitium.'},
 QSTDF:{name:'Quando Stercum Delatum Fas',color:'#b77e58',desc:'The day became available for legal business after refuse was removed from the Temple of Vesta.'},
 FM:{name:'Fastus in the morning',color:'#c9b88d',desc:'The translation of the Antium calendar describes this day as permitting court business in the morning.'},
 '?':{name:'Marking not recorded',color:'#51434a',desc:'No daily letter is supplied here, either because the Antium record gives none or because the day was added by a later calendar reform.'}
};
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key=(m,d)=>m+'-'+d;
const leap=y=>y%4===0 && (y%100!==0||y%400===0);
const dim=(y,m)=>new Date(y,m,0).getDate();
const make=(y,m,d)=>new Date(y,m-1,d,12,0,0);
const localToday=()=>{const n=new Date();return make(n.getFullYear(),n.getMonth()+1,n.getDate());};
const same=(a,b)=>a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();
const add=(dt,n)=>make(dt.getFullYear(),dt.getMonth()+1,dt.getDate()+n);
const fmt=dt=>dt.getDate()+' '+EN[dt.getMonth()];
const longFmt=dt=>dt.getDate()+' '+EN[dt.getMonth()]+' '+dt.getFullYear();
const roman=n=>{const vals=[[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];let o='';for(const [v,s] of vals){while(n>=v){o+=s;n-=v;}}return o;};

function latinDate(dt){
 const m=dt.getMonth()+1,d=dt.getDate(),y=dt.getFullYear();
 const long=[3,5,7,10].includes(m), nones=long?7:5, ides=long?15:13;
 if(d===1)return 'Kalendae '+nominative[m-1];
 if(d===nones)return 'Nonae '+nominative[m-1];
 if(d===ides)return 'Idus '+nominative[m-1];
 if(m===2&&leap(y)){
   if(d===24)return 'Ante diem VI Kalendas Martias';
   if(d===25)return 'Ante diem bis VI Kalendas Martias';
 }
 let target,anchor,mm=m;
 if(d<nones){target=nones;anchor='Nonas';}
 else if(d<ides){target=ides;anchor='Idus';}
 else{anchor='Kalendas';mm=m%12+1;target=dim(y,m)+1;}
 const n=target-d+1;
 return (n===2?'Pridie ':'Ante diem '+roman(n)+' ')+anchor+' '+accusative[mm-1];
}
function anchorOf(m,d){
 const long=[3,5,7,10].includes(m);
 if(d===1)return {s:'K',name:'Kalendae'};
 if(d===(long?7:5))return {s:'N',name:'Nonae'};
 if(d===(long?15:13))return {s:'I',name:'Idus'};
 return null;
}
function occurs(e,m,d){
 if(e.days)return e.m===m&&e.days.includes(d);
 if(e.cross)return (m===e.m&&d>=e.d)||(m===e.cross[0]&&d<=e.cross[1]);
 return e.m===m&&d>=e.d&&d<=e.end;
}
const rank=e=>({women:5,major:4,feriae:3,late:2,temple:2,ater:1,games:0}[e.cat]||0);
const eventsOn=(m,d)=>events.filter(e=>occurs(e,m,d)).sort((a,b)=>rank(b)-rank(a));
function dateRange(e){
 if(e.la==='Sacra Bonae Deae')return 'Early December';
 if(e.days)return e.days.slice(0,-1).join(', ')+' & '+e.days[e.days.length-1]+' '+EN[e.m-1];
 if(e.cross)return e.d+' '+EN[e.m-1]+' – '+e.cross[1]+' '+EN[e.cross[0]-1];
 if(e.end!==e.d)return e.d+'–'+e.end+' '+EN[e.m-1];
 return e.d+' '+EN[e.m-1];
}
const catName={women:'Women’s rites',major:'Major festival',feriae:'Religious observance',late:'Late imperial',temple:'Temple anniversary',ater:'Restricted observance',games:'Public games'};
function mark(m,d){const v=marks[key(m,d)];return v?{code:v[0],unc:!!v[1],...types[v[0]]}:{code:'?',unc:false,...types['?']};}
const shortCode=c=>c==='?'?'—':c==='FM'?'F':c==='QSTDF'?'QSDF':c;

let today=localToday(),selected=new Date(today),viewMonth=selected.getMonth()+1;
const dialDays=[];
for(let m=1;m<=12;m++)for(let d=1;d<=dim(2025,m);d++)dialDays.push({m,d,i:dialDays.length});
const index=Object.fromEntries(dialDays.map(x=>[key(x.m,x.d),x.i]));
const step=360/365;
const position=(m,d)=>m===2&&d===29?index['2-28']+.5:index[key(m,d)];
const pt=(r,a)=>{const t=(a-90)*Math.PI/180;return [500+r*Math.cos(t),500+r*Math.sin(t)];};
const xy=(r,a)=>pt(r,a).map(v=>v.toFixed(2)).join(' ');
function sector(r1,r2,a1,a2){
 return `M${xy(r2,a1)} A${r2},${r2} 0 0 1 ${xy(r2,a2)} L${xy(r1,a2)} A${r1},${r1} 0 0 0 ${xy(r1,a1)} Z`;
}
const svg=$('#wheel');
let rotation=0,animation=null,spinning=false;
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');

function buildWheel(){
 let s=`<defs>
 <radialGradient id="bronze"><stop offset=".75" stop-color="#5d3d20"/><stop offset=".91" stop-color="#d8b775"/><stop offset=".96" stop-color="#8b6331"/><stop offset="1" stop-color="#f0d69d"/></radialGradient>
 <radialGradient id="porphyry"><stop offset=".3" stop-color="#421625"/><stop offset=".72" stop-color="#70283e"/><stop offset="1" stop-color="#481827"/></radialGradient>
 <radialGradient id="porphyry2"><stop offset=".3" stop-color="#31121e"/><stop offset=".72" stop-color="#511c2e"/><stop offset="1" stop-color="#38121f"/></radialGradient>
 <radialGradient id="stone"><stop stop-color="#f5ecd9"/><stop offset=".72" stop-color="#e8dcc3"/><stop offset=".94" stop-color="#d4c4a5"/><stop offset="1" stop-color="#bba77f"/></radialGradient>
 <radialGradient id="stone2"><stop stop-color="#eadfc8"/><stop offset=".72" stop-color="#dccdaf"/><stop offset="1" stop-color="#b9a681"/></radialGradient>
 <radialGradient id="center"><stop stop-color="#6d2b40"/><stop offset=".65" stop-color="#3d1423"/><stop offset="1" stop-color="#250c16"/></radialGradient>
 <linearGradient id="gold" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#f6e3b2"/><stop offset=".35" stop-color="#b88d43"/><stop offset=".6" stop-color="#f0d391"/><stop offset="1" stop-color="#9c7134"/></linearGradient>
 <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".72" numOctaves="3" seed="7"/><feColorMatrix type="matrix" values="0 0 0 0 .15  0 0 0 0 .1  0 0 0 0 .08  0 0 0 .2 0"/></filter>
 <filter id="veins" x="0" y="0" width="100%" height="100%"><feTurbulence type="turbulence" baseFrequency=".008 .018" numOctaves="4" seed="11"/><feColorMatrix type="matrix" values="0 0 0 0 .4  0 0 0 0 .3  0 0 0 0 .2  1.4 0 0 0 -.15"/></filter>
 <clipPath id="dialClip"><circle cx="500" cy="500" r="475"/></clipPath>
 </defs>
 <circle cx="500" cy="500" r="493" fill="#1d0b12" stroke="url(#gold)" stroke-width="3"/>
 <circle cx="500" cy="500" r="486" fill="url(#bronze)"/>
 <circle cx="500" cy="500" r="477" fill="#e4d7bd" stroke="#3c251c" stroke-width="2"/>
 <g id="rotor">`;
 for(let m=1;m<=12;m++){
  const first=index[key(m,1)],last=index[key(m,dim(2025,m))];
  const a=first*step-step/2,b=last*step+step/2,mid=(a+b)/2;
  s+=`<path d="${sector(205,475,a,b)}" fill="url(#${m%2?'stone':'stone2'})" stroke="#8c7047" stroke-width="1"/>
  <path d="${sector(402,475,a,b)}" fill="url(#${m%2?'porphyry':'porphyry2'})" stroke="#b89555" stroke-width="1.2"/>
  <path d="${sector(205,260,a,b)}" fill="#3d1422" stroke="#a98449" stroke-width="1"/>
  <g class="month-label" data-month="${m}" transform="rotate(${mid} 500 500)">
   <text x="500" y="65" text-anchor="middle" fill="#f3dda9" font-family="Cinzel,serif" font-size="23" font-weight="600" letter-spacing="2.5">${LA[m-1].toUpperCase()}</text>
   <text x="500" y="86" text-anchor="middle" fill="#d7b982" font-family="Cinzel,serif" font-size="12" letter-spacing="2">${roman(m)}</text>
  </g>`;
 }
 s+=`<g clip-path="url(#dialClip)" pointer-events="none" style="mix-blend-mode:multiply"><rect width="1000" height="1000" filter="url(#veins)" opacity=".5"/><rect width="1000" height="1000" filter="url(#grain)" opacity=".7"/></g>`;
 for(const {m,d,i} of dialDays){
  const a=i*step,ev=eventsOn(m,d),mk=mark(m,d),an=anchorOf(m,d);
  const woman=ev.some(e=>e.cat==='women');
  s+=`<g class="dial-day" data-m="${m}" data-d="${d}">
  <path d="${sector(261,401,a-step/2,a+step/2)}" fill="transparent"/>
  <path d="${sector(365,397,a-step/2+.08,a+step/2-.08)}" fill="${mk.color}" stroke="#3b2925" stroke-width=".35" ${mk.unc?'fill-opacity=".72"':''}/>
  ${d===1||d%5===0?`<text transform="translate(${xy(352,a)}) rotate(${a})" text-anchor="middle" dominant-baseline="middle" font-family="EB Garamond,serif" font-size="13" fill="#453326" pointer-events="none">${d}</text>`:`<path d="M${xy(358,a)}L${xy(362,a)}" stroke="#806a4d" stroke-width=".8" pointer-events="none"/>`}
  ${an?`<g pointer-events="none"><path d="${sector(287,317,a-step*.85,a+step*.85)}" fill="#6b263b"/><text transform="translate(${xy(302,a)}) rotate(${a})" text-anchor="middle" dominant-baseline="central" fill="#f8e6b9" font-family="Cinzel,serif" font-size="11" font-weight="700">${an.s}</text></g>`:''}
  ${ev.length?`<path pointer-events="none" d="${sector(ev.some(e=>e.cat==='major'||e.cat==='women')?320:326,339,a-step*.36,a+step*.36)}" fill="${woman?'#a04468':ev.every(e=>e.cat==='games')?'#477d78':'#9b6d28'}"/>`:''}
  </g>`;
 }
 s+=`<g fill="none" stroke="#9d7d4b" pointer-events="none"><circle cx="500" cy="500" r="475" stroke-width="2"/><circle cx="500" cy="500" r="402" stroke-width="2"/><circle cx="500" cy="500" r="363" stroke-width=".8"/><circle cx="500" cy="500" r="344" stroke-width=".6"/><circle cx="500" cy="500" r="282" stroke-width=".8"/><circle cx="500" cy="500" r="260" stroke-width="2"/></g>`;
 for(let i=0;i<72;i++){
  const a=i*5;
  s+=`<path d="M${xy(232,a-1.7)} L${xy(244,a)} L${xy(232,a+1.7)} L${xy(220,a)}Z" fill="none" stroke="#b99658" stroke-width=".9" pointer-events="none"/><circle cx="${pt(232,a)[0]}" cy="${pt(232,a)[1]}" r="1.5" fill="#e0c48d" pointer-events="none"/>`;
 }
 s+=`<g id="selection" pointer-events="none"></g></g>`;
 for(let i=0;i<120;i++){
  const a=i*3;
  s+=`<path d="M${xy(480,a)}L${xy(i%5===0?490:485,a)}" stroke="#3c281b" stroke-width="${i%5===0?1.8:.8}" pointer-events="none"/>`;
 }
 s+=`<circle cx="500" cy="500" r="207" fill="url(#gold)" stroke="#261019" stroke-width="3"/>
 <circle cx="500" cy="500" r="197" fill="url(#center)" stroke="#f0d89e" stroke-width="1"/>
 <circle cx="500" cy="500" r="184" fill="none" stroke="#b89350" stroke-width="1"/>
 <circle cx="500" cy="500" r="177" fill="none" stroke="#b89350" stroke-width=".7" stroke-dasharray="1 6"/>
 <defs><path id="centerText" d="M 344,500 a 156,156 0 1,1 312,0 a 156,156 0 1,1 -312,0"/></defs>
 <text fill="#e3c58d" font-family="Cinzel,serif" font-size="15" letter-spacing="3"><textPath href="#centerText" startOffset="0" textLength="960" lengthAdjust="spacing">KALENDAE · NONAE · IDVS · FASTI · NEFASTI ·</textPath></text>
 <g fill="none" stroke="url(#gold)" stroke-width="2" stroke-linejoin="round">
 <path d="M500 365v-15m-36 25-8-12m80 12 8-12M447 391h-15m136 0h15"/>
 <path d="M414 414L500 374L586 414Z" fill="#4e1b2c"/>
 <path d="M432 408L500 383L568 408"/>
 <circle cx="500" cy="399" r="5" fill="#d9b874" stroke="none"/>
 <path d="M416 419H584V429H416Z"/>
 ${[0,1,2,3,4,5].map(i=>{const x=431+i*27.6;return `<path d="M${x-7} 434h14v6h-14z M${x-4} 440v65m8-65v65 M${x-7} 505h14v6h-14z"/>`;}).join('')}
 <path d="M414 512H586V520H414Z M405 521H595V530H405Z"/>
 </g>
 <text id="hubDay" x="500" y="586" text-anchor="middle" fill="#f5e4ba" font-family="Cinzel,serif" font-size="43" font-weight="600"></text>
 <text id="hubMonth" x="500" y="615" text-anchor="middle" fill="#dfc08a" font-family="Cinzel,serif" font-size="19" letter-spacing="3"></text>
 <path d="M500 632l6 6-6 6-6-6z" fill="#d9b874"/><path d="M450 638h38m24 0h38" stroke="#b89350"/>
 <g pointer-events="none"><path d="M500 76 L480 24 Q500 31 520 24Z" fill="url(#gold)" stroke="#2a1019" stroke-width="3"/><circle cx="500" cy="23" r="10" fill="#f3dda9" stroke="#3b1a20" stroke-width="3"/><circle cx="500" cy="23" r="3.5" fill="#67283b"/></g>`;
 svg.innerHTML=s;
}

function applyRotation(r){
 rotation=r;
 $('#rotor').setAttribute('transform',`rotate(${r.toFixed(3)} 500 500)`);
 // Month names remain upright, regardless of the wheel's orientation.
 document.querySelectorAll('.month-label').forEach(g=>{
  const m=Number(g.dataset.month);
  const mid=(index[key(m,1)]+index[key(m,dim(2025,m))])/2*step;
  let a=((mid+r)%360+360)%360;
  if(a>90&&a<270){
   g.setAttribute('transform',`rotate(${mid} 500 500) rotate(180 500 62)`);
  }else g.setAttribute('transform',`rotate(${mid} 500 500)`);
 });
}
function turnTo(initial=false){
 const m=selected.getMonth()+1,d=selected.getDate();
 const target=-position(m,d)*step;
 const delta=((target-rotation)%360+540)%360-180;
 let end=rotation+delta;
 if(initial){rotation=target-720;end=target;}
 else if(spinning)end=rotation+360+((target-rotation)%360+360)%360;
 spinning=false;
 if(animation)cancelAnimationFrame(animation);
 const a=position(m,d)*step,ta=position(today.getMonth()+1,today.getDate())*step;
 let sel=`<path d="${sector(260,475,a-step/2,a+step/2)}" fill="#fff3c4" fill-opacity=".32" stroke="#fff4cf" stroke-width="2.5"/><path d="M${xy(257,a)} L${xy(209,a)}" stroke="#fff4cf" stroke-width="3"/><circle cx="${pt(274,a)[0]}" cy="${pt(274,a)[1]}" r="7" fill="#fff4cf" stroke="#4b1b29" stroke-width="2"/>`;
 if(!same(selected,today))sel+=`<circle cx="${pt(274,ta)[0]}" cy="${pt(274,ta)[1]}" r="5" fill="#6eaf9f" stroke="#f8ebd0" stroke-width="1.5"/>`;
 $('#selection').innerHTML=sel;
 if(reduced.matches){applyRotation(end);return;}
 const start=rotation,t0=performance.now(),duration=initial?2600:1100;
 function frame(t){
  const p=Math.min(1,(t-t0)/duration),eased=1-Math.pow(1-p,4);
  applyRotation(start+(end-start)*eased);
  animation=p<1?requestAnimationFrame(frame):null;
 }
 animation=requestAnimationFrame(frame);
}

function eventCard(e){
 return `<article class="rite">
 <div class="rite-meta"><span class="category ${e.cat}">${catName[e.cat]}</span><span>${esc(dateRange(e))}</span></div>
 <h3>${esc(e.la)}</h3><div class="rite-title">${esc(e.title)}</div>
 <div class="deity"><span>Deity</span>${esc(e.deity)}</div>
 <p class="rite-description">${esc(e.what)}</p>
 <dl><div><dt>Officiants</dt><dd>${esc(e.who)}</dd></div><div><dt>Participants</dt><dd>${esc(e.attend)}</dd></div></dl>
 ${e.note?`<p class="uncertainty"><strong>Note on the evidence.</strong> ${esc(e.note)}</p>`:''}
 <p class="source">${esc(e.src)}</p></article>`;
}
function monthlyRite(m,d){
 const an=anchorOf(m,d);if(!an)return '';
 if(an.s==='K')return `<div class="recurring"><span class="recurring-icon">K</span><div><b>Kalendae · Monthly rite of Juno</b><p>Every Kalends was sacred to Juno. The Regina sacrorum offered a sow or a female lamb to the goddess in the Regia.</p><p class="source">Macrobius, <i>Saturnalia</i> 1.15.18–19</p></div></div>`;
 if(an.s==='I')return `<div class="recurring"><span class="recurring-icon">I</span><div><b>Idus · Monthly rite of Jupiter</b><p>Every Ides was sacred to Jupiter. The flamen Dialis sacrificed a sheep, the <i>ovis Idulis</i>, to Jupiter.</p><p class="source">Ovid, <i>Fasti</i> 1.587–588; Festus, <i>s.v.</i> Idulis ovis</p></div></div>`;
 return `<div class="recurring"><span class="recurring-icon">N</span><div><b>Nonae · Announcement of the festivals</b><p>Country people assembled in the city, and the Rex sacrorum announced the festivals to be observed during that month.</p><p class="source">Macrobius, <i>Saturnalia</i> 1.15.12</p></div></div>`;
}
function upcoming(from,limit=4){
 const out=[];
 for(let n=1;n<=370&&out.length<limit;n++){
  const dt=add(from,n),m=dt.getMonth()+1,d=dt.getDate();
  for(const e of events){
   if(e.m===m&&e.d===d&&e.cat!=='games')out.push({e,dt,n});
   if(out.length>=limit)break;
  }
 }
 return out;
}
const iso=dt=>dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0');
function render(){
 const m=selected.getMonth()+1,d=selected.getDate(),isToday=same(selected,today);
 const mk=mark(m,d),ev=eventsOn(m,d);
 $('#selectedStatus').textContent=isToday?'Today':'Selected day';
 $('#selectedHeading').textContent=longFmt(selected);
 $('#romanDate').textContent=latinDate(selected);
 $('#dayTypeBadge').innerHTML=`<i style="background:${mk.color}"></i>${shortCode(mk.code)}${mk.unc?' ?':''}`;
 $('#dayTypeText').innerHTML=`<b>${esc(mk.name)}${mk.unc?' (uncertain)':''}.</b> ${esc(mk.desc)}`;
 if(ev.length)$('#selectedEvents').innerHTML=ev.map(eventCard).join('');
 else{
  const next=upcoming(selected,1)[0];
  $('#selectedEvents').innerHTML='<div class="empty-day"><h3>No annual festival listed</h3><p>No specific annual festival is listed for '+esc(fmt(selected))+'. The next observance is shown below.</p></div>'+
   (next?'<div class="next-preview"><div class="next-preview-label">Coming next · '+esc(fmt(next.dt))+' · '+(next.n===1?'Tomorrow':'In '+next.n+' days')+'</div>'+eventCard(next.e)+'<button class="preview-btn" type="button" data-date="'+iso(next.dt)+'">Go to '+esc(fmt(next.dt))+' →</button></div>':'');
 }
 $('#monthlyRites').innerHTML=monthlyRite(m,d);
 const temple=temples[key(m,d)];
 $('#inscription').innerHTML=temple?`<b>Fasti Antiates Maiores</b><span>The Republican calendar records a dedication to ${esc(temple)}.</span>`:`<b>${anchorOf(m,d)?'Monthly sacred marker':'The Roman count'}</b><span>${anchorOf(m,d)?'Kalendae, Nonae, and Idus were the three reference points used to date the days of each Roman month.':'Roman dates counted inclusively toward the coming Nonae, Idus, or Kalendae.'}</span>`;
 $('#hubDay').textContent=String(d).padStart(2,'0');
 $('#hubMonth').textContent=LA[m-1].toUpperCase();
 $('#dateInput').value=iso(selected);
 $('#upcomingIntro').textContent='The next festivals after '+(isToday?'today, ':'')+longFmt(selected)+'.';
 $('#upcomingGrid').innerHTML=upcoming(selected,4).map(({e,dt,n})=>`<button type="button" class="upcoming-card" data-date="${iso(dt)}">
 <span class="up-top"><span>${esc(fmt(dt))}</span><span>${n===1?'Tomorrow':'In '+n+' days'}</span></span>
 <span class="up-name">${esc(e.la)}</span><span class="up-title">${esc(e.title)}</span><span class="up-deity">${esc(e.deity)}</span>
 <span class="up-link">View festival <span aria-hidden="true">→</span></span></button>`).join('');
 renderMonth();
}
function select(dt,opts={}){
 if(!dt||isNaN(dt))return;
 selected=make(dt.getFullYear(),dt.getMonth()+1,dt.getDate());
 viewMonth=selected.getMonth()+1;
 render();turnTo(!!opts.initial);
 if(opts.scroll)$('#dayPanel').scrollIntoView({behavior:reduced.matches?'auto':'smooth',block:'start'});
}
function goMonthDay(m,d,scroll=true){
 const y=today.getFullYear();
 let dt=make(y,m,d);
 if(dt<today)dt=make(y+1,m,d);
 select(dt,{scroll});
}
function renderMonth(){
 const y=selected.getFullYear(),m=viewMonth;
 $('#monthTabs').innerHTML=LA.map((l,i)=>`<button type="button" data-month="${i+1}" class="${m===i+1?'active':''}" aria-pressed="${m===i+1}"><span>${l}</span><small>${EN[i]}</small></button>`).join('');
 $('#monthTitle').textContent=LA[m-1];
 const long=[3,5,7,10].includes(m);
 $('#monthInfo').textContent=`${EN[m-1]} ${y} · Kalendae 1 · Nonae ${long?7:5} · Idus ${long?15:13}`;
 let h='';
 for(let d=1;d<=dim(y,m);d++){
  const dt=make(y,m,d),ev=eventsOn(m,d),mk=mark(m,d),an=anchorOf(m,d);
  const active=selected.getMonth()+1===m&&selected.getDate()===d;
  h+=`<button type="button" class="day-cell ${active?'active':''} ${same(dt,today)?'is-today':''} ${ev.length?'has-event':''}" data-date="${iso(dt)}" aria-pressed="${active}" aria-label="${esc(longFmt(dt)+': '+(ev.length?ev.map(e=>e.la).join(', '):mk.name))}">
  <span class="cell-top"><b>${d}</b><span class="cell-code"><i style="background:${mk.color}"></i>${mk.code==='?'?'':shortCode(mk.code)}${mk.unc?'?':''}</span></span>
  ${an?`<span class="cell-anchor">${an.name}</span>`:''}
  <span class="cell-events">${ev.slice(0,2).map(e=>`<span class="${e.cat==='women'?'women-text':''}">${esc(e.la)}</span>`).join('')}${ev.length>2?'<span>+'+esc(ev.length-2)+' more</span>':''}</span>
  ${same(dt,today)?'<span class="cell-today">Today</span>':''}</button>`;
 }
 $('#dayGrid').innerHTML=h;
 $('#jumpText').textContent='Selected: '+longFmt(selected);
}

function buildStatic(){
 const legend=['F','C','N','NP','EN','?'].map(c=>`<span><i style="background:${types[c].color}"></i><b>${shortCode(c)}</b> ${c==='?'?'Unknown':c==='NP'?'Festival':c==='EN'?'Divided':types[c].name.replace('Dies ','')}</span>`).join('')+
 `<span class="anchor-legend"><b>K / N / I</b> Kalendae / Nonae / Idus</span>`;
 $('#legend').innerHTML=legend;$('#legend2').innerHTML=legend;
 $('#guideTypes').innerHTML=['F','C','N','NP','EN','QRCF'].map(c=>`<div><span class="guide-code" style="--c:${types[c].color}">${c}</span><div><b>${types[c].name}</b><p>${types[c].desc}</p></div></div>`).join('');
 $('#womenGrid').innerHTML=events.filter(e=>e.cat==='women'&&!['Bona Dea in Aventino','Sacra Bonae Deae'].includes(e.la)).map(e=>`
 <button type="button" class="women-card" data-go="${e.m}-${e.d}"><span class="mini-date">${esc(dateRange(e))}</span><span class="women-name">${esc(e.la)}</span><span class="women-deity">${esc(e.deity)}</span><span class="women-link">Read the rite →</span></button>`).join('');
 $('#movableGrid').innerHTML=movable.map(e=>`<article><span class="mini-date">${esc(e.when)}</span><h3>${esc(e.la)}</h3><div class="women-deity">${esc(e.deity)}</div><p>${esc(e.what)}</p><p class="source">${esc(e.src)}</p></article>`).join('');
}
let filter='all',expanded=false;
function renderArchive(){
 const q=$('#search').value.trim().toLocaleLowerCase();
 const list=events.filter(e=>(filter==='all'||e.cat===filter)&&(!q||[e.la,e.title,e.deity,e.what,e.who,e.attend,dateRange(e)].join(' ').toLocaleLowerCase().includes(q)));
 $('#resultCount').textContent=list.length+(list.length===1?' festival or observance':' festivals and observances');
 const visible=expanded||q||filter!=='all'?list:list.slice(0,12);
 $('#archiveGrid').innerHTML=visible.length?visible.map(e=>`<button type="button" class="archive-card" data-go="${e.m}-${e.d}"><span class="archive-date">${esc(dateRange(e))}</span><span class="archive-name">${esc(e.la)}</span><span class="archive-title">${esc(e.title)}</span><span class="archive-deity"><b>Deity</b> ${esc(e.deity)}</span><span class="archive-arrow" aria-hidden="true">↗</span></button>`).join(''):'<p class="no-results">No festivals match your search. Try another name or clear the filters.</p>';
 $('#showMore').hidden=!!(q||filter!=='all');
 $('#showMore').textContent=expanded?'Show fewer festivals':'Show all '+events.length+' festivals';
}
document.addEventListener('click',ev=>{
 const go=ev.target.closest('[data-go]');
 if(go){const [m,d]=go.dataset.go.split('-').map(Number);goMonthDay(m,d,true);return;}
 const date=ev.target.closest('[data-date]');
 if(date){
  const [y,m,d]=date.dataset.date.split('-').map(Number),inGrid=!!date.closest('#dayGrid');
  select(make(y,m,d),{scroll:!inGrid});
  if(inGrid){
   $('#jumpDetail').hidden=false;
   const again=document.querySelector(`#dayGrid [data-date="${iso(selected)}"]`);
   if(again)again.focus({preventScroll:true});
  }
  return;
 }
 const day=ev.target.closest('.dial-day');
 if(day){select(make(selected.getFullYear(),Number(day.dataset.m),Number(day.dataset.d)));$('#tooltip').hidden=true;return;}
 const tab=ev.target.closest('#monthTabs [data-month]');
 if(tab){viewMonth=Number(tab.dataset.month);renderMonth();document.querySelector(`#monthTabs [data-month="${viewMonth}"]`).focus({preventScroll:true});return;}
 const ml=ev.target.closest('.month-label');
 if(ml)goMonthDay(Number(ml.dataset.month),1,false);
});
$('#prevDay').addEventListener('click',()=>select(add(selected,-1)));
$('#nextDay').addEventListener('click',()=>select(add(selected,1)));
function returnToday(){today=localToday();select(new Date(today));}
$('#todayBtn').addEventListener('click',returnToday);
$('#headerToday').addEventListener('click',()=>{returnToday();$('#calendar').scrollIntoView({behavior:reduced.matches?'auto':'smooth'});});
$('#replayBtn').addEventListener('click',()=>{spinning=true;turnTo(false);});
$('#dateInput').addEventListener('change',e=>{
 if(!e.target.value)return;
 const [y,m,d]=e.target.value.split('-').map(Number);
 if(y<1900||y>2200){e.target.value=iso(selected);return;}
 select(make(y,m,d));
});
$('#search').addEventListener('input',renderArchive);
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{
 filter=b.dataset.filter;
 document.querySelectorAll('[data-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b));});
 renderArchive();
}));
$('#showMore').addEventListener('click',()=>{expanded=!expanded;renderArchive();if(!expanded)$('#archive').scrollIntoView({behavior:reduced.matches?'auto':'smooth'});});
const tooltip=$('#tooltip');
svg.addEventListener('pointermove',ev=>{
 if(ev.pointerType!=='mouse')return;
 const day=ev.target.closest('.dial-day');
 if(!day){tooltip.hidden=true;return;}
 const m=Number(day.dataset.m),d=Number(day.dataset.d),es=eventsOn(m,d);
 tooltip.innerHTML=`<b>${d} ${EN[m-1]}</b><span>${esc(es.length?es.map(e=>e.la).join(' · '):mark(m,d).name)}</span>`;
 const box=$('#wheelWrap').getBoundingClientRect();
 tooltip.hidden=false;
 tooltip.style.left=Math.max(8,Math.min(box.width-210,ev.clientX-box.left+14))+'px';
 tooltip.style.top=Math.max(8,Math.min(box.height-70,ev.clientY-box.top+14))+'px';
});
svg.addEventListener('pointerleave',()=>tooltip.hidden=true);
setInterval(()=>{
 const now=localToday();
 if(!same(now,today)){const wasToday=same(selected,today);today=now;if(wasToday)select(new Date(today));else render();}
},30000);
buildWheel();buildStatic();render();renderArchive();turnTo(true);
})();
