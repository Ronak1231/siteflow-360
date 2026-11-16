/**
 * @file 50-ui-kit.js
 * @purpose Reusable UI building blocks: Lucide icon set, page/panel/stat/badge builders, lifecycle badges, toasts,
 *          confirm dialog (ask), busy overlay, activity logging (act) and the dotted "working" orb animation.
 * @provides IC ic NL NI navLabel head pan stat badge prog life lifeBtn qm toast act ask withBusy orbFrame hd
 * @uses 00-core, 10-auth (can), 20-model (S.mode/S.rev), 90-report (genPdf, wa – called at click time)
 * @usedBy every page/render file
 * @credit Orb animation ported from github.com/Jakubantalik/thinking-orbs (MIT)
 */
/* ===== SiteFlow UI kit (icons: Lucide paths) ===== */
const IC={dash:'<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
bld:'<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4M10 10h4M10 14h4M10 18h4"/>',
pkg:'<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
truck:'<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
clip:'<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
warn:'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
act:'<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
cog:'<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
file:'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8"/>',
bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
plus:'<path d="M5 12h14M12 5v14"/>',down:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',send:'<path d="M7 7h10v10M7 17 17 7"/>',chev:'<path d="m9 18 6-6-6-6"/>',
cam:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
con:'<rect x="2" y="6" width="20" height="8" rx="1"/><path d="M17 14v7M7 14v7M17 3v3M7 3v3M10 14 2.3 6.3M14 6l7.7 7.7M8 6l8 8"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',
shield:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
tool:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',check:'<path d="M20 6 9 17l-5-5"/>',
key:'<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',lock:'<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
trash:'<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',pencil:'<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',copy:'<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>'};
const ic=(n,s=17)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`;
const head=(ey,t,p,ac='')=>`<div class="page-heading"><div><div class="eyebrow">${ey}</div><h1>${t}</h1><p>${p}</p></div><div class="heading-actions">${ac}</div></div>`;
const pan=(ey,t,p,body,ac='')=>`<section class="panel"><div class="panel-head"><div><span class="eyebrow">${ey}</span><h2>${t}</h2>${p?`<p>${p}</p>`:''}</div>${ac}</div>${body}</section>`;
const stat=(l,v,sub,i,tone,cnt)=>`<div class="stat-card"><div class="stat-icon ${tone}">${ic(i,19)}</div><div class="stat-copy"><span>${l}</span><strong ${cnt?`data-count="${cnt}"`:''}>${v}</strong><small>${sub}</small></div></div>`;
const badge=(t,c)=>`<span class="status-badge ${c||String(t).toLowerCase().replace(/ /g,'-')}">${t}</span>`,prog=p=>`<div class="progress-track"><span data-w="${Math.round(p*100)}" style="width:${Math.round(p*100)}%"></span></div>`;
const qm=s=>!Q||String(s).toLowerCase().includes(Q.toLowerCase());
/* ===== toasts, busy overlay, WhatsApp/PDF ===== */
function toast(msg,e){const t=document.createElement('div');t.className='toast';t.innerHTML=`<span class="ok">✓</span><span>${esc(msg)}</span>`;
if(e)[['PDF',()=>genPdf(e)],['WhatsApp supervisor',()=>wa('sup',msg,e)],['WhatsApp owner',()=>wa('own',msg,e)]].forEach(([l,f])=>{const b=document.createElement('button');b.textContent=l;b.onclick=f;t.appendChild(b)});
const kill=()=>{if(!t.parentNode)return;try{const a=Motion.animate(t,{opacity:[1,0]},{duration:.2});(a.finished||a).then(()=>t.remove())}catch(x){t.remove()}},x=document.createElement('button');x.textContent='✕';x.onclick=kill;t.appendChild(x);
const box=$('#toasts');box.appendChild(t);try{Motion.animate(t,{opacity:[0,1],transform:['translateY(14px)','translateY(0)']},{duration:.3})}catch(z){}setTimeout(kill,e?9000:4500);while(box.children.length>3)box.firstChild.remove()}
function withBusy(msg,fn){const b=$('#busy');b.innerHTML=`<div class="busy"><canvas class="orb" width="220" height="220"></canvas><span>${esc(msg)}</span></div>`;b.style.display='flex';setTimeout(()=>{try{fn()}finally{setTimeout(()=>b.style.display='none',450)}},140)}
/* ===== dotted "working" orb – ported from github.com/Jakubantalik/thinking-orbs (MIT) ===== */
const hd=(i,s)=>{const x=Math.sin(i*127.1+s*311.7)*43758.5453;return x-Math.floor(x)};
function orbFrame(c,t){const sz=c.width,x=c.getContext('2d');x.clearRect(0,0,sz,sz);const cx=sz/2,R=cx*.82,ry=t*.12,cr=Math.cos(ry),sr=Math.sin(ry),ct=Math.cos(.3),st=Math.sin(.3),rs=Math.pow(sz/64,.6),D=[];
const pr=(X,Y,Z)=>{const x1=X*cr+Z*sr,z1=-X*sr+Z*cr;return[cx+x1,cx+Y*ct-z1*st,Y*st+z1*ct]};
for(let o=0;o<12;o++){const h1=hd(o,1.7),h2=hd(o,5.2),h3=hd(o,8.9),ro=R*(.45+.52*h1),th=h1*6.2832,ph=Math.acos(2*h2-1),nx=Math.sin(ph)*Math.cos(th),ny=Math.cos(ph),nz=Math.sin(ph)*Math.sin(th);let ux=-ny,uy=nx;const ul=Math.max(1e-6,Math.hypot(ux,uy));ux/=ul;uy/=ul;const vx=-nz*uy,vy=nz*ux,vz=nx*uy-ny*ux,sp=(.25+.55*h3)*(h3>.5?1:-1),pt=a=>pr((ux*Math.cos(a)+vx*Math.sin(a))*ro,(uy*Math.cos(a)+vy*Math.sin(a))*ro,vz*Math.sin(a)*ro);
for(let k=0;k<40;k++){const p=pt(k/40*6.2832);D.push([p[0],p[1],p[2],.9*rs,.5*(.4+.6*((p[2]/ro+1)/2))])}
for(let m=0;m<3;m++){const p=pt(t*sp+m/3*6.2832+h2*6),d=(p[2]/ro+1)/2;D.push([p[0],p[1],p[2],(1.2+1.6*d)*rs,.55+.45*d])}}
D.sort((a,b)=>a[2]-b[2]).forEach(d=>{x.fillStyle=`rgba(255,255,255,${d[4]})`;x.beginPath();x.arc(d[0],d[1],d[3],0,6.2832);x.fill()})}
(function O(t){document.querySelectorAll('canvas.orb').forEach(c=>orbFrame(c,t/1000));requestAnimationFrame(O)})(0);

const NL={Dashboard:'Overview',Building:'Building Explorer',Materials:'Materials',Deliveries:'Deliveries',Requests:'Requests',Complaints:'Complaints',Activity:'Activity',Reports:'Reports',Design:'Design Studio',Settings:'Settings',Users:'Users & Access'},
NI={Dashboard:'dash',Building:'bld',Materials:'pkg',Deliveries:'truck',Requests:'clip',Complaints:'warn',Activity:'act',Reports:'file',Design:'pencil',Settings:'cog',Users:'users'};
const navLabel=t=>t=='Design'&&S&&S.mode=='live'?'Design Changes':NL[t];
const life=()=>`<span class="status-badge ${S.mode=='design'?'in-progress':'completed'}">${S.mode=='design'?(S.rev.open?'DESIGN CHANGE · REV '+(S.rev.n+1):'DESIGN MODE'):'DEVELOP MODE · DESIGN LOCKED'}</span>`;
const lifeBtn=()=>S.mode=='design'?(can('deploy')?`<button class="p" data-do="deploy">${ic('shield',15)} ${S.rev.open?'Finalize & redeploy':'Finalize & deploy'}</button>`:''):(can('redesign')?`<button data-do="tab" data-v="Design">${ic('pencil',15)} Design changes</button>`:'');
function act(text,o={}){S.act.push({t:now(),who:ME.name,role:RL[ME.role],text,img:o.img||''});MODAL=null;MARG=null;save();draw();can('feed')?toast(text,{type:o.type||'Update',text,img:o.img}):toast('Sent to supervisor & owner: '+text)}
function ask(msg,word,cb){const g=$('#lg');g.style.display='flex';g.innerHTML=`<div class="card"><h2>Please confirm</h2><div style="white-space:pre-line;margin:8px 0">${esc(msg)}</div>${word?`<label>Type ${word} to confirm</label><input id="ak" autocomplete="off">`:''}<div class="row"><button class="p" id="ay">Confirm</button><button id="an">Cancel</button></div></div>`;$('#an').onclick=()=>draw();$('#ay').onclick=()=>{if(word&&$('#ak').value.trim()!==word)return;draw();cb()};const k=$('#ak')||$('#ay');k.focus()}
