/**
 * @file 99-boot.js
 * @purpose Application start-up: wires the static header/viewer buttons, smooth scrolling (Lenis), restores the session,
 *          migrates saved data from older versions and performs the first draw().
 * @uses all other files (must be loaded LAST)
 */
$('#bm').innerHTML=ic('con',20);$('#bB').innerHTML=ic('bell',17)+'<i id="bd"></i>';$('#bT').innerHTML=ic('moon',17);$('#bK').innerHTML=ic('key',14);$('#sb').insertAdjacentHTML('afterbegin',ic('search',15));
$('#bX').onclick=()=>{EX=!EX;$('#bX').textContent=EX?'Stack floors':'Exploded view';build()};
$('#bM').onclick=()=>{MODE=MODE=='real'?'prog':'real';$('#bM').textContent='Mode: '+(MODE=='real'?'Realistic':'Progress');build()};
$('#bI').onclick=()=>{INT=!INT;$('#bI').textContent='Interior: '+(INT?'On':'Off');build()};
$('#bV').onclick=()=>{const c={th:.6,ph:1.15,ds:Math.max(36,CV.ds)};window.gsap?gsap.to(CV,{...c,duration:.9,ease:'power3.inOut',onUpdate:cm}):(Object.assign(CV,c),cm())};
$('#bT').onclick=()=>{const d=document.documentElement;d.dataset.theme=(d.dataset.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'))=='dark'?'light':'dark'};
$('#bO').onclick=()=>D.logout();$('#bK').onclick=()=>{if(ME&&!ME.mustChange)D.pwOpen()};
$('#bB').onclick=()=>{if(!S||!ME)return;MODAL='notif';SEEN=S.act.length;try{localStorage.setItem('s360seen_'+ME.id,SEEN)}catch(e){}draw()};
$('#q').oninput=e=>{Q=e.target.value;if(!S||!ME)return;if(!['Activity','Requests','Complaints','Deliveries'].includes(TAB)){const t=tabs();TAB=t.includes('Activity')?'Activity':'Complaints'}draw()};
addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()=='k'){e.preventDefault();$('#q').focus()}});addEventListener('resize',rs);
try{if(window.Lenis&&!matchMedia('(prefers-reduced-motion: reduce)').matches)new Lenis({autoRaf:true,duration:1.05,smoothWheel:true,prevent:n=>!!(n.closest&&n.closest('.viewer-canvas,.modal,.sc,#lg,#md'))})}catch(e){}
(async()=>{if(CLOUD_ENABLED){$('#lg').innerHTML='<div class="card"><h2>Opening demo workspace…</h2><p class="mu">The free API may take a moment to wake up.</p></div>';$('#lg').style.display='flex';await cloudInitialize()}await bootUsers();const sid=SS.get('s360sess');if(sid){const u=uBy(sid);if(u&&u.active)ME=u}
if(S){S.units.forEach(r=>r.forEach(a=>pack(a.rooms,true)));delete S.team;if(!S.mode)S.mode=(Object.keys(S.work||{}).length||(S.log||[]).length)?'live':'design';S.rev=S.rev||{n:S.mode=='live'?1:0,open:null,hist:[]};if(S.mode=='live'&&!S.rev.n){S.rev.n=1;S.rev.hist.push({n:1,by:'migrated',at:now(),reason:'Existing design',changes:''})}}
draw()})();
