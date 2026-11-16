/**
 * @file 10-auth.js
 * @purpose Accounts, password hashing, sessions, role capabilities (permissions) and tab visibility.
 * @provides USERS, DEF, bootUsers, doLogin, setPw, pwErr, genPw, uBy, uName, saveUsers, mkUser, hashPw,
 *           CAPS, can, DM, grantable, manages, fOK, cw, tabs
 * @uses 00-core (ST, SS, rid, now, S, ME, RL)
 * @usedBy 60-pages (permission checks), 70-actions (user admin), 80-main (login/draw), 99-boot
 * @notes Passwords are salted + hashed (PBKDF2-SHA256 120k via WebCrypto, SHA-256 fallback). Storage is local to the PC,
 *        so this protects against casual access, not against someone who can read the app's data folder.
 */
const DEF={user:'admin',pass:'Admin@123'},UK='s360users';
let USERS=ST.get(UK),FAIL={n:0,until:0};
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''),enc=s=>new TextEncoder().encode(s);
function sha256(ascii){function rr(v,a){return(v>>>a)|(v<<(32-a))}var mp=Math.pow,mw=mp(2,32),i,j,res='',words=[],al=ascii.length*8,hash=[],k=[],pc_=0,ic={};
for(var c=2;pc_<64;c++){if(!ic[c]){for(i=0;i<313;i+=c)ic[i]=c;hash[pc_]=(mp(c,.5)*mw)|0;k[pc_++]=(mp(c,1/3)*mw)|0}}
ascii+='\x80';while(ascii.length%64-56)ascii+='\x00';for(i=0;i<ascii.length;i++){j=ascii.charCodeAt(i);words[i>>2]|=j<<((3-i)%4)*8}
words[words.length]=((al/mw)|0);words[words.length]=al;
for(j=0;j<words.length;){var w=words.slice(j,j+=16),old=hash;hash=hash.slice(0,8);for(i=0;i<64;i++){var w15=w[i-15],w2=w[i-2],a=hash[0],e=hash[4],t1=hash[7]+(rr(e,6)^rr(e,11)^rr(e,25))+((e&hash[5])^((~e)&hash[6]))+k[i]+(w[i]=(i<16)?w[i]:(w[i-16]+(rr(w15,7)^rr(w15,18)^(w15>>>3))+w[i-7]+(rr(w2,17)^rr(w2,19)^(w2>>>10)))|0),t2=(rr(a,2)^rr(a,13)^rr(a,22))+((a&hash[1])^(a&hash[2])^(hash[1]&hash[2]));hash=[(t1+t2)|0].concat(hash);hash[4]=(hash[4]+t1)|0}
for(i=0;i<8;i++)hash[i]=(hash[i]+old[i])|0}
for(i=0;i<8;i++)for(j=3;j+1;j--){var b=(hash[i]>>(j*8))&255;res+=((b<16)?0:'')+b.toString(16)}return res}
const hasSub=()=>!!(window.crypto&&crypto.subtle&&window.isSecureContext!==false);
async function hashPw(pw,salt,sch){if(sch=='p2'){const k=await crypto.subtle.importKey('raw',enc(pw),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc(salt),iterations:120000},k,256))}return sha256(unescape(encodeURIComponent(salt+':'+pw)))}
async function mkUser(o){const salt=rid()+rid()+rid(),sch=hasSub()?'p2':'s2';return{id:rid()+rid(),username:o.username.trim().toLowerCase(),name:o.name.trim(),role:o.role,phone:o.phone||'',flat:o.flat||'',floors:o.floors||[],salt,sch,hash:await hashPw(o.password,salt,sch),mustChange:!!o.mustChange,active:true,created:now(),by:o.by||'system',last:''}}
async function setPw(u,pw,must){u.salt=rid()+rid()+rid();u.sch=hasSub()?'p2':'s2';u.hash=await hashPw(pw,u.salt,u.sch);u.mustChange=!!must;saveUsers()}
const saveUsers=()=>ST.set(UK,USERS),uBy=id=>USERS.list.find(u=>u.id==id),uName=n=>USERS.list.find(u=>u.username==String(n).trim().toLowerCase());
async function bootUsers(){if(!USERS||!USERS.list||!USERS.list.length){USERS={list:[await mkUser({username:DEF.user,name:'Super Admin',role:'admin',password:DEF.pass,mustChange:true})]};saveUsers()}}
const pwErr=(pw,u)=>pw.length<8?'Use at least 8 characters.':(!/[a-z]/.test(pw)||!/[A-Z]/.test(pw)||!/\d/.test(pw))?'Use upper and lower case letters and at least one digit.':(pw==DEF.pass||(u&&pw.toLowerCase()==u.username))?'Choose a password that is not the default or your username.':'';
async function doLogin(un,pw){if(Date.now()<FAIL.until)return{err:'Too many attempts. Try again in '+Math.ceil((FAIL.until-Date.now())/1000)+' s.'};
const u=uName(un),ok=!!u&&(await hashPw(pw,u.salt,u.sch))==u.hash;if(!ok){if(++FAIL.n>=5)FAIL={n:0,until:Date.now()+30000};return{err:'Wrong username or password.'}}
if(!u.active)return{err:'This account is disabled. Ask your supervisor or admin.'};FAIL.n=0;u.last=now();saveUsers();ME=u;SS.set('s360sess',u.id);return{ok:1}}
const rnd=n=>{const x=new Uint32Array(1);crypto.getRandomValues(x);return x[0]%n};
const genPw=()=>{const A='ABCDEFGHJKMNPQRSTUVWXYZ',a='abcdefghijkmnpqrstuvwxyz',d='23456789',all=A+a+d;let s=A[rnd(A.length)]+a[rnd(a.length)]+d[rnd(d.length)];while(s.length<10)s+=all[rnd(all.length)];return s};
/* ---- capabilities: who may do what ---- */
const CAPS={design:['admin','supervisor'],deploy:['admin','owner','supervisor'],redesign:['admin','supervisor'],users:['admin','supervisor'],work:['admin','supervisor','worker'],stock:['admin','supervisor'],log:['admin','supervisor','worker'],req:['admin','supervisor','worker'],appr:['admin','owner','supervisor'],feed:['admin','owner','supervisor']},
LV={work:1,stock:1,log:1,req:1,appr:1};/* LV = only available in develop (live) mode */
const can=a=>!!ME&&CAPS[a].includes(ME.role)&&(!LV[a]||(S&&S.mode=='live')),DM=()=>!!S&&S.mode=='design'&&can('design');
const grantable=()=>ME.role=='admin'?['admin','supervisor','owner','worker','resident']:['worker','resident'],
manages=t=>!!ME&&t.id!=ME.id&&(ME.role=='admin'||(ME.role=='supervisor'&&['worker','resident'].includes(t.role)));
const fOK=f=>ME.role!='worker'||!ME.floors||!ME.floors.length||ME.floors.includes(f),cw=()=>can('work')&&fOK(F);
function tabs(){const r=ME.role,des=S&&S.mode=='design',dsg=CAPS.design.includes(r);
if(!S)return[];if(des)return dsg?['Dashboard','Building','Design','Settings','Users']:['Dashboard','Building'];
return{admin:['Dashboard','Building','Materials','Deliveries','Requests','Complaints','Activity','Reports','Design','Settings','Users'],supervisor:['Dashboard','Building','Materials','Deliveries','Requests','Complaints','Activity','Reports','Design','Settings','Users'],
owner:['Dashboard','Building','Materials','Deliveries','Requests','Complaints','Activity','Reports'],worker:['Dashboard','Building','Materials','Deliveries','Requests','Complaints'],resident:['Dashboard','Building','Complaints']}[r]}
