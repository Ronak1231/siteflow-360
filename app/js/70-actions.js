/**
 * @file 70-actions.js
 * @purpose Every user action: the D table (data-do handlers), the guarded click/change delegation and user-admin logic.
 * @provides D, V, v, rs_, logA and the document click/change listeners
 * @uses all earlier files. Guards: STRUCT (needs DM()), ACTR (needs can(cap)), UADM (needs can('users'))
 * @usedBy HTML data-do="name" attributes produced by 30-design, 50-ui-kit, 60-pages, 80-main
 * @rule UI hides buttons the user may not use, but THESE GUARDS are the real enforcement – always add a guard for new actions.
 */
const V=e=>e.dataset.v,v=id=>$('#'+id).value,logA=t=>{if(S){S.act.push({t:now(),who:ME.name,role:RL[ME.role],text:t,img:''});save()}},
rs_=(f,n)=>{while(S.units[f].length<n)S.units[f].push(clone(S.units[f][0]));S.units[f].length=n},
errBox=(id,m)=>{const e=$('#'+id);if(e)e.innerHTML=m?`<div class="err">${esc(m)}</div>`:''};
const selRoom=()=>A().rooms.find(z=>z.id==R);
const D={
tab:e=>{TAB=V(e);INT=TAB=='Design';SV=null;draw()},floor:e=>{F=+V(e);U=0;R=null;SV=null;draw()},apt:e=>{U=+V(e);R=null;SV=null;draw()},room:e=>{R=V(e);SV=null;draw()},view:e=>{EV=V(e);draw()},
mopen:e=>{MODAL=V(e);MARG=null;draw()},mclose:()=>{MODAL=null;MARG=null;draw()},
create:()=>init(v('nn').trim()||'Project',Math.max(1,Math.min(30,+v('nf')||1)),Math.max(1,Math.min(12,+v('nu')||1)),+v('nb'),+v('na')||900),
/* ---- site work (develop mode) ---- */
task:e=>{const r=selRoom(),k=R+'|'+V(e);S.work[k]=((S.work[k]||0)+1)%3;act(`Apt ${aptNo(F,U)} ${r.n}: ${V(e)} → ${SL[S.work[k]]}`,{type:'Work update'})},
roomDone:()=>{const r=selRoom();tk(r.t).forEach(t=>S.work[R+'|'+t]=2);act(`Apt ${aptNo(F,U)} ${r.n} completed`,{type:'Work update'})},
aptDone:()=>{A().rooms.forEach(r=>tk(r.t).forEach(t=>S.work[r.id+'|'+t]=2));act(`Apt ${aptNo(F,U)} fully completed`,{type:'Work update'})},
use:()=>{const m=v('um'),q=+v('uq');if(!(q>0&&q<=al(F,m)-us(F,m)))return alert('Quantity must be positive and within the material left on this floor.');S.used[F+'|'+m]=us(F,m)+q;const t=`${q} ${m} used on Floor ${F+1}`;S.log.push({t:now(),text:t,k:'usage'});act(t,{type:'Usage'})},
allot:()=>{const m=v('am'),q=+v('aq');if(!(q>0&&q<=stock(m)))return alert('Not enough site stock.');S.alloc[F+'|'+m]=al(F,m)+q;const t=`${q} ${m} allotted to Floor ${F+1}`;S.log.push({t:now(),text:t,k:'allot'});act(t,{type:'Allotment'})},
deliver:async()=>{const ty=v('dt'),m=v('dm'),q=+v('dq'),f=+v('df'),ds_=v('ds'),rc=ty[0]=='R';if(!(q>0))return alert('Enter a quantity.');if(!rc&&q>stock(m))return alert('Not enough site stock.');const im=await img($('#di').files[0]);if(rc)S.recv[m]=(S.recv[m]||0)+q;else S.alloc[f+'|'+m]=al(f,m)+q;
const t=`${ty}: ${q} ${m}${rc?'':' to Floor '+(f+1)}${ds_?' · '+ds_:''}`;S.log.push({t:now(),text:t,img:im,k:'delivery',ty,m,q,u:(S.mats.find(x=>x.n==m)||{}).u||'',sup:ds_,f:rc?null:f,by:ME.name});act(t,{type:ty,img:im})},
request:()=>{const q=+v('rq');if(!(q>0))return alert('Enter a quantity.');S.req.push({t:now(),f:+v('rf'),m:v('rm'),q,pr:v('ru'),by:ME.name,st:'Pending'});act(`Material request: ${q} ${v('rm')} for Floor ${+v('rf')+1} (${v('ru')})`,{type:'Request'})},
rOk:e=>{const r=S.req[V(e)];if(r.q>stock(r.m))return alert('Site stock is too low – receive material first.');S.alloc[r.f+'|'+r.m]=al(r.f,r.m)+r.q;r.st='Approved';act(`Approved ${r.q} ${r.m} for Floor ${r.f+1}`,{type:'Approval'})},
rNo:e=>{const r=S.req[V(e)];r.st='Rejected';act(`Rejected request: ${r.q} ${r.m} Floor ${r.f+1}`,{type:'Request'})},
cmp:async()=>{const d=v('cd').trim();if(!d||!v('cn'))return alert('Enter your name and a description.');const nm=v('cn'),fl_=v('cf')||'-',ct=v('cc'),pr_=v('cp'),im=await img($('#ci').files[0]);S.cmp.push({date:now(),name:nm,flat:fl_,cat:ct,desc:d,img:im,st:'Open',pr:pr_,by:ME.name});act(`Complaint (${ct}) from ${nm}: ${d}`,{type:'Complaint',img:im})},
cTog:e=>{const c=S.cmp[V(e)];c.st=c.st=='Open'?'Resolved':'Open';act(`Complaint by ${c.name} marked ${c.st}`,{type:'Complaint'})},
rep:()=>{TAB='Reports';draw()},repPdf:()=>genPdf(REPE),repWa:e=>wa(V(e),'Full progress report',REPE),
/* ---- design studio (design mode only) ---- */
sFl:()=>{const n=Math.max(1,Math.min(30,+v('sf')||1));while(S.units.length<n)S.units.push(S.units[S.units.length-1].map(clone));S.units.length=n;S.floors=n;F=Math.min(F,n-1);save();draw()},
sUn:()=>{rs_(F,Math.max(1,Math.min(12,+v('su')||1)));save();draw()},sUa:()=>{const n=Math.max(1,Math.min(12,+v('su')||1));S.units.forEach((_,f)=>rs_(f,n));save();draw()},
preset:()=>{A().rooms=mkR(PRE[+v('pb')]);R=null;SV=null;save();draw()},arr:()=>{pack(A().rooms);save();draw()},
rAdd:e=>{const a=A(),t=V(e),n=cnt(a,t)+1,d=DS[t]||[4,4],p=free(a,d[0],d[1]),r={id:rid(),t,n:n>1||t=='Bathroom'||t=='Balcony'?t+' '+n:t,at:'',pts:rectPts(p[0],p[1],d[0],d[1])};a.rooms.push(r);R=r.id;SV=null;save();draw()},
rDel:e=>{const a=A(),id=V(e);if(R==id)R=null;SV=null;a.rooms=a.rooms.filter(r=>r.id!=id);a.rooms.forEach(r=>{if(r.at==id)r.at=''});save();draw()},
notch:e=>{const r=selRoom();if(!r)return alert('Select a room first.');notch(r,V(e),Math.max(1,Math.min(6,+$('#nsz').value||2)));SV=null;save();draw()},
rrect:()=>{const r=selRoom();if(!r)return;const b=bb(r),o=r.pts;r.pts=rectPts(b.x0,b.y0,b.x1-b.x0,b.y1-b.y0);if(ovl(A(),r)){r.pts=o;return alert('A rectangle would overlap another room.')}SV=null;save();draw()},
cpT:e=>{CP[V(e)]=e.checked},cpRow:e=>{const f=+V(e);S.units[f].forEach((_,u)=>{if(!(f==F&&u==U))CP[f+'-'+u]=true});draw()},
cpAll:()=>{S.units.forEach((r,f)=>r.forEach((_,u)=>{if(!(f==F&&u==U))CP[f+'-'+u]=true}));draw()},cpPos:()=>{S.units.forEach((r,f)=>{if(f!=F&&r[U])CP[f+'-'+U]=true});draw()},cpClr:()=>{CP={};draw()},
cpGo:()=>{const ks=Object.keys(CP).filter(k=>CP[k]);if(!ks.length)return alert('Tick at least one target apartment.');const sz=$('#cps').checked,src=A();
ks.forEach(k=>{const q=k.split('-').map(Number);if(q[0]==F&&q[1]==U)return;const c=clone(src);if(S.units[q[0]]&&S.units[q[0]][q[1]])S.units[q[0]][q[1]]={area:sz?src.area:S.units[q[0]][q[1]].area,rooms:c.rooms}});CP={};save();draw();toast(`Layout copied to ${ks.length} apartment(s).`)},
cApt:()=>{if(!confirm('Overwrite the other apartments on this floor with this layout?'))return;S.units[F]=S.units[F].map((x,u)=>u==U?x:{area:x.area,rooms:clone(A()).rooms});save();draw()},
cAll:()=>{if(!confirm('Overwrite every other apartment in the building with this layout?'))return;const s=A();S.units=S.units.map((r,f)=>r.map((x,u)=>f==F&&u==U?x:{area:x.area,rooms:clone(s).rooms}));save();draw()},
cpfT:e=>{CPF[V(e)]=e.checked},
cpfGo:()=>{const fs=Object.keys(CPF).filter(k=>CPF[k]).map(Number);if(!fs.length)return alert('Tick at least one floor.');fs.forEach(f=>{S.units[f]=S.units[F].map(clone)});CPF={};save();draw();toast(`Floor ${F+1} arrangement copied to ${fs.length} floor(s).`)},
cFl:()=>{if(!confirm('Overwrite all other floors with this floor?'))return;const src=S.units[F];S.units=S.units.map((r,f)=>f==F?r:src.map(clone));save();draw()},
/* ---- deploy / design changes ---- */
deploy:()=>{if(S.mode!='design')return;const bad=[],w=[];S.units.forEach((r,f)=>r.forEach((a,u)=>{const n=aptNo(f,u);if(!a.rooms.length)bad.push(`Apt ${n} has no rooms`);else{if(!cnt(a,'Bedroom'))w.push(`Apt ${n}: no bedroom`);if(!cnt(a,'Bathroom'))w.push(`Apt ${n}: no bathroom`);if(!cnt(a,'Kitchen'))w.push(`Apt ${n}: no kitchen`)}}));if(bad.length)return alert('Cannot deploy:\n'+bad.join('\n'));
const O=S.rev.open,d=revDiff();ask((w.length?'⚠ '+w.slice(0,6).join('\n')+(w.length>6?'\n…and '+(w.length-6)+' more':'')+'\n\n':'')+`${O?'Redeploy':'Deploy'} "${S.name}"?\n${d?d.text+'\n':''}Floors, apartments and layouts will be LOCKED in develop mode and site work can ${O?'resume':'start'}.`,'DEPLOY',()=>{pruneWork();S.rev.n=O?S.rev.n+1:1;S.rev.hist.push({n:S.rev.n,by:ME.name,at:now(),reason:O?O.reason:'Initial design',changes:d?d.text:S.floors+' floors, '+S.units.flat().length+' apartments'});S.rev.open=null;S.snap=null;S.mode='live';S.dep={by:ME.name,t:now()};TAB='Dashboard';INT=false;act(`Design revision ${S.rev.n} deployed – develop mode`,{type:'Deployed'})})},
revGo:async()=>{if(S.mode!='live')return;const why=v('rv1').trim(),pw=v('rv2');if(why.length<4)return errBox('rve','Please describe the reason for the change.');if((await hashPw(pw,ME.salt,ME.sch))!=ME.hash)return errBox('rve','Your password is not correct.');
S.snap=JSON.stringify(S.units);S.rev.open={by:ME.name,at:now(),reason:why,from:S.rev.n};S.mode='design';TAB='Design';INT=true;act('Design change started: '+why,{type:'Design change'})},
revCancel:()=>ask(`Discard every change made since revision ${S.rev.n} and restore that design?`,null,()=>{S.units=JSON.parse(S.snap);S.floors=S.units.length;S.mode='live';S.rev.open=null;S.snap=null;F=Math.min(F,S.floors-1);TAB='Dashboard';INT=false;act('Design change discarded – revision '+S.rev.n+' restored',{type:'Design change'})}),
/* ---- settings ---- */
sSave:()=>{S.name=v('pj').trim()||S.name;S.ph.sup=v('ps');S.ph.own=v('po');save();draw();toast('Settings saved.')},
mDel:e=>{S.mats.splice(V(e),1);save();draw()},mAdd:()=>{if(!v('xn').trim())return;S.mats.push({n:v('xn').trim(),u:v('xu')||'nos',norm:+v('xo')||0,min:0});save();draw()},
newP:()=>ask('Delete the building, work records, deliveries and complaints on this PC? User accounts are kept.','DELETE',()=>{S=null;ST.del('s360');TAB='Dashboard';draw()}),
/* ---- accounts ---- */
signin:async()=>{const r=await doLogin(v('lu'),v('lp'));if(r.err)return errBox('lerr',r.err);afterLogin()},
chpw:async()=>{const a=v('c1'),b=v('c2'),e=pwErr(a,ME)||(a!=b?'The two passwords do not match.':'');if(e)return errBox('lerr',e);await setPw(ME,a,false);logA('Password changed by '+ME.name);afterLogin()},
logout:()=>{ME=null;SS.del('s360sess');MODAL=null;draw()},
pwOpen:()=>{MODAL='pw';draw()},
pwSave:async()=>{const c=v('pw0'),a=v('pw1'),b=v('pw2');if((await hashPw(c,ME.salt,ME.sch))!=ME.hash)return errBox('pwe','Current password is not correct.');const e=pwErr(a,ME)||(a!=b?'The two passwords do not match.':'');if(e)return errBox('pwe',e);await setPw(ME,a,false);logA('Password changed by '+ME.name);MODAL=null;draw();toast('Password updated.')},
uGen:()=>{$('#rp1').value=genPw()},uGen2:()=>{$('#un6').value=genPw()},
uAdd:async()=>{const name=v('un1').trim(),un=v('un2').trim().toLowerCase(),role=v('un3'),pw=v('un6');if(name.length<2)return errBox('une','Enter the full name.');if(!/^[a-z0-9._-]{3,24}$/.test(un))return errBox('une','Username: 3–24 letters, digits, . _ -');if(uName(un))return errBox('une','That username is already taken.');if(!grantable().includes(role))return errBox('une','You cannot create that role.');const pe=pwErr(pw,{username:un});if(pe)return errBox('une',pe);
const u=await mkUser({username:un,name,role,password:pw,phone:v('un4'),flat:v('un5'),floors:role=='worker'?[...document.querySelectorAll('.ufl:checked')].map(x=>+x.value):[],mustChange:true,by:ME.name});USERS.list.push(u);saveUsers();logA(`${RL[role]} account created for ${name} by ${ME.name}`);MARG={name,username:un,password:pw,reset:false};MODAL='tmp';draw()},
uReset:e=>{MARG=V(e);MODAL='rst';draw()},
uResetGo:async()=>{const u=uBy(MARG),pw=v('rp1'),pe=pwErr(pw,u);if(!u||!manages(u))return;if(pe)return errBox('rpe',pe);await setPw(u,pw,true);logA(`Password reset for ${u.name} by ${ME.name}`);MARG={name:u.name,username:u.username,password:pw,reset:true};MODAL='tmp';draw()},
copyTmp:()=>{try{navigator.clipboard.writeText(`Username: ${MARG.username}\nPassword: ${MARG.password}`);toast('Copied.')}catch(e){}},
uTog:e=>{const u=uBy(V(e));if(!u||!manages(u))return;if(u.active&&u.role=='admin'&&USERS.list.filter(x=>x.role=='admin'&&x.active).length<2)return alert('At least one active Super Admin is required.');u.active=!u.active;saveUsers();logA(`${u.name} ${u.active?'enabled':'disabled'} by ${ME.name}`);draw()},
uDel:e=>{const u=uBy(V(e));if(!u||!manages(u))return;if(u.role=='admin'&&USERS.list.filter(x=>x.role=='admin').length<2)return alert('You cannot delete the last Super Admin.');ask(`Delete the account of ${u.name}?`,null,()=>{USERS.list=USERS.list.filter(x=>x.id!=u.id);saveUsers();logA(`Account of ${u.name} deleted by ${ME.name}`);draw()})}};
const STRUCT=['sFl','sUn','sUa','preset','arr','rAdd','rDel','notch','rrect','cpGo','cApt','cAll','cFl','cpfGo'],UADM=['uAdd','uReset','uResetGo','uTog','uDel'],
ACTR={task:'work',roomDone:'work',aptDone:'work',use:'log',allot:'stock',deliver:'log',request:'req',rOk:'appr',rNo:'appr',cTog:'appr',deploy:'deploy',revGo:'redesign',revCancel:'redesign',sSave:'design',mDel:'design',mAdd:'design'};
document.addEventListener('click',e=>{const t=e.target.closest('[data-do]');if(!t||!D[t.dataset.do])return;const n=t.dataset.do;
if(n=='mclose'&&t.classList.contains('modal-backdrop')&&e.target!==t)return;
if(ME&&S){if(STRUCT.includes(n)&&!DM())return alert('The design is locked in develop mode. Admins and supervisors can start a design change from the Design tab.');if(ACTR[n]&&!can(ACTR[n]))return alert('Not allowed for your role or in the current mode.');
if(['task','roomDone','aptDone','use'].includes(n)&&!fOK(F))return alert('This floor is not assigned to you.');if(n=='cmp'&&S.mode!='live')return alert('Complaints open after the building is deployed.');if(n=='newP'&&ME.role!='admin')return}
if(ME&&UADM.includes(n)&&!can('users'))return alert('Only Super Admins and Supervisors can manage users.');
D[n](t)});
document.addEventListener('change',e=>{const t=e.target,c=t.dataset.ch;if(t.id=='mf'){F=+t.value;U=0;return draw()}if(!c||!S||!ME)return;
if(['rn','rt','ra','ao','ar'].includes(c)){if(!DM()){alert('The design is locked.');return draw()}const a=A(),r=a.rooms.find(z=>z.id==t.dataset.v);
if(c=='rn'&&r)r.n=t.value.trim()||r.n;if(c=='rt'&&r)r.t=t.value;if(c=='ra'&&r)r.at=t.value;if(c=='ao'&&r){const x=+t.value;if(x>0)r.ao=x;else delete r.ao}if(c=='ar')a.area=Math.max(100,+t.value||a.area)}
else if(['mn','mu','mo','mm'].includes(c)){if(!can('design'))return;const m=S.mats[t.dataset.v];if(c=='mn')m.n=t.value;if(c=='mu')m.u=t.value;if(c=='mo')m.norm=+t.value||0;if(c=='mm')m.min=+t.value||0}else return;save();draw()});
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.closest&&e.target.closest('#lg .login-form')&&e.target.tagName=='INPUT'){const b=$('#lg .login-form [data-do="signin"],#lg .login-form [data-do="chpw"]');if(b)b.click()}});
