/**
 * @file 80-main.js
 * @purpose Screen composition: sign-in / forced password change screens, the app shell (sidebar, breadcrumbs, banners),
 *          page switching (draw) and entrance animations (GSAP).
 * @provides animIn draw loginScreen forcedScreen afterLogin
 * @uses everything above. draw() is THE re-render entry point: change state, call save(), then draw().
 * @usedBy 70-actions (calls draw), 99-boot (first draw)
 * @flow draw(): !ME -> loginScreen | ME.mustChange -> forcedScreen | !S -> project creation / users | else tab page.
 *       The single three.js viewer node (#v3w) is moved into #vslot when a page contains one.
 */
function animIn(){if(!window.gsap||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const q=s=>document.querySelectorAll(s),cl={clearProps:'opacity,transform'};
gsap.fromTo('.page-heading',{y:14,opacity:0},{y:0,opacity:1,duration:.5,ease:'power3.out',...cl});
gsap.fromTo('.stat-card',{y:16,opacity:0},{y:0,opacity:1,duration:.45,stagger:.07,ease:'power2.out',delay:.06,...cl});
gsap.fromTo('#pg .panel,#pg .card',{y:18,opacity:0},{y:0,opacity:1,duration:.5,stagger:.07,ease:'power2.out',delay:.12,...cl});
q('[data-count]').forEach(el=>{const m=/^(-?[\d.]+)(.*)$/.exec(el.dataset.count);if(!m)return;const o={v:0};gsap.to(o,{v:+m[1],duration:1,ease:'power2.out',onUpdate:()=>el.textContent=Math.round(o.v)+m[2]})});
q('.progress-track span').forEach(el=>gsap.fromTo(el,{width:'0%'},{width:el.dataset.w+'%',duration:.9,ease:'power2.out',delay:.15}));
q('.ring').forEach(el=>gsap.fromTo(el,{'--p':0},{'--p':+el.dataset.p,duration:1.1,ease:'power2.out'}))}

function afterLogin(){if(ME.mustChange)return forcedScreen();TAB='Dashboard';draw()}
function shell(inner,hero){const g=$('#lg');g.style.display='flex';g.innerHTML=`<div class="login"><div class="login-hero"><div class="brand" style="padding:0"><div class="brand-mark">${ic('con',20)}</div><div><b>SiteFlow <em>360</em></b><small>CONSTRUCTION OPS</small></div></div><canvas class="orb" width="400" height="400"></canvas><div><h2>Every floor, apartment and room in one place.</h2><p style="margin-top:10px">Design the building, then run the site: progress, materials, deliveries and complaints – with PDF reports ready for WhatsApp.</p></div></div><div class="login-form">${inner}</div></div>`;if(window.gsap)gsap.from('.login',{y:20,opacity:0,duration:.6,ease:'power3.out'});const f=$('#lg input');if(f)f.focus()}
function loginScreen(){const first=USERS.list.find(u=>u.username==DEF.user&&u.mustChange&&!u.last);
shell(`<h2>Sign in</h2><div class="mu">Use the account your supervisor or admin created for you.</div>${first?`<div class="hint"><b>First-time setup</b><br>Sign in as <b>${DEF.user}</b> with password <b>${DEF.pass}</b>. You will be asked to choose a new password immediately.</div>`:''}<label>Username<input id="lu" autocomplete="username" autocapitalize="none" spellcheck="false" value="${first?DEF.user:''}"></label><label>Password<input id="lp" type="password" autocomplete="current-password"></label><div id="lerr"></div><button class="p" style="margin-top:8px" data-do="signin">Sign in</button>`)}
function forcedScreen(){shell(`<h2>Set a new password</h2><div class="mu">Welcome, ${esc(ME.name)}. For security you must replace your temporary password before continuing.</div><label>New password<input id="c1" type="password" autocomplete="new-password"></label><label>Confirm new password<input id="c2" type="password" autocomplete="new-password"></label><div class="mu" style="margin-top:6px">At least 8 characters, with upper and lower case letters and a digit.</div><div id="lerr"></div><button class="p" style="margin-top:8px" data-do="chpw">Save and continue</button><button style="margin-top:6px" data-do="logout">Cancel</button>`)}
function draw(){if(!ME)return loginScreen();if(ME.mustChange)return forcedScreen();$('#lg').style.display='none';
if(!SI){try{SEEN=+(localStorage.getItem('s360seen_'+ME.id)||0)}catch(e){}SI=1}
const ini=(ME.name||'U').slice(0,1).toUpperCase();$('#ua').textContent=$('#ua2').textContent=ini;$('#un').textContent=ME.name;$('#ur').textContent=RL[ME.role];$('#uu').textContent=ME.name+' · '+RL[ME.role];STORE.appendChild(V3W);
const tl=tabs();if(!tl.includes(TAB))TAB='Dashboard';$('#nv').innerHTML=tl.map(t=>`<button class="nav-item ${t==TAB?'active':''}" data-do="tab" data-v="${t}">${ic(NI[t],17)}<span>${navLabel(t)}</span>${t=='Complaints'&&S&&S.cmp.some(c=>c.st!='Resolved')?`<i class="nav-count">${S.cmp.filter(c=>c.st!='Resolved').length}</i>`:''}</button>`).join('');
$('#md').innerHTML='';
if(!S){$('#pn').textContent='No project';$('#pa').textContent='SF';$('#ps').textContent='Not configured';$('#sd').className='live-dot amber';$('#st1').textContent='Setup needed';$('#st2').textContent='Create the project';$('#bd').style.display='none';$('#bc').innerHTML=`<span>Projects</span>${ic('chev',14)}<b>${TAB=='Users'?NL.Users:'New project'}</b>`;
if(TAB=='Users'){$('#pg').innerHTML=pageUsers();$('#md').innerHTML=modalHTML()}else if(!can('design'))$('#pg').innerHTML=head('WELCOME','Project not set up yet','A Super Admin or Site Supervisor must create the building first.')+`<div class="panel">Please check back later.</div>`;
else $('#pg').innerHTML=head('GETTING STARTED','Create the project','Set the building size once. Every floor, apartment and room can be reshaped in the Design Studio.')+`<div class="panel" style="max-width:640px"><div class="form-grid"><label class="span-2">Project name<input id="nn" value="Green Heights"></label><label>Floors<input id="nf" type="number" value="3"></label><label>Apartments per floor<input id="nu" type="number" value="4"></label><label>Default type${sel('nb',[[1,'1 BHK'],[2,'2 BHK'],[3,'3 BHK']],2)}</label><label>Apartment size (sqft)<input id="na" type="number" value="900"></label><div class="form-actions"><button class="p" data-do="create">${ic('bld',15)} Create building</button></div></div></div>`;
if(LT!==TAB){LT=TAB;animIn()}return}
F=Math.min(F,S.floors-1);U=Math.min(U,S.units[F].length-1);const tot=S.units.reduce((a,r)=>a+r.length,0),dm=S.mode=='design';
$('#pn').textContent=S.name;$('#pa').textContent=S.name.slice(0,2).toUpperCase();$('#ps').textContent=`${S.floors} floors · ${tot} apartments`;$('#sd').className='live-dot'+(dm?' amber':'');$('#st1').textContent=dm?(S.rev.open?'Design change':'Design mode'):'Develop mode';$('#st2').textContent=dm?'Structure editable':'Design locked · rev '+S.rev.n;
$('#bc').innerHTML=`<span>Projects</span>${ic('chev',14)}<span>${esc(S.name)}</span>${ic('chev',14)}<b>${navLabel(TAB)}</b>`;$('#bd').style.display=S.act.length>SEEN?'block':'none';$('#bI').textContent='Interior: '+(INT?'On':'Off');
const banner=dm&&TAB!='Design'?`<div class="banner design"><div><b>✏️ ${S.rev.open?'Design change in progress':'Design mode'}</b> – ${S.rev.open?'site updates are paused until the change is redeployed.':'floors, apartments and layouts are editable. Workers and residents can start only after the design is finalized.'}</div>${can('deploy')?`<button class="p" data-do="deploy">${ic('shield',15)} ${S.rev.open?'Finalize & redeploy':'Finalize & deploy'}</button>`:''}</div>`:'';
$('#pg').innerHTML=banner+{Dashboard:pageDash,Building:pageBuilding,Materials:pageMat,Deliveries:pageDel,Requests:pageReq,Complaints:pageCmp,Activity:pageAct,Reports:pageRep,Design:pageDesign,Settings:pageSettings,Users:pageUsers}[TAB]();$('#md').innerHTML=modalHTML();
const sl=$('#vslot');if(sl){sl.appendChild(V3W);$('#vf').textContent=`${S.floors} floors · ${tot} units`;rs();build()}
if(LT!==TAB){LT=TAB;animIn()}
if(MODAL)try{Motion.animate('.modal',{opacity:[0,1],transform:['translateY(10px) scale(.985)','translateY(0) scale(1)']},{duration:.25})}catch(e){}}
