/**
 * @file 05-cloud.js
 * @purpose Optional persistence for disposable, per-browser web-demo workspaces.
 * @provides CLOUD_ENABLED, cloudInitialize, cloudPersist
 * @uses 00-core (ST, SS, S, USERS, ME), 50-ui-kit (toast)
 * @usedBy 00-core, 99-boot
 */
const API_BASE=(window.SF_API_URL||'').replace(/\/+$/,''),
CLOUD_ENABLED=!!API_BASE,DEMO_ID_KEY='s360demoid';
let cloudReady=false,cloudTimer=null,cloudBusy=false,cloudDirty=false,cloudIssue=false;

function cloudStatus(text){const e=$('#deploy-label');if(e)e.textContent=text}
function demoId(){
  let id=localStorage.getItem(DEMO_ID_KEY);
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id||'')){
    id=crypto.randomUUID?crypto.randomUUID():[...crypto.getRandomValues(new Uint8Array(16))].map((b,i)=>{if(i==6)b=(b&15)|64;if(i==8)b=(b&63)|128;return b.toString(16).padStart(2,'0')}).join('').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/,'$1-$2-$3-$4-$5');
    localStorage.setItem(DEMO_ID_KEY,id)
  }
  return id
}
async function cloudInitialize(){
  if(!CLOUD_ENABLED){cloudStatus('Desktop app · data saved on this computer');return}
  cloudStatus('Demo sandbox · connecting…');
  try{
    const r=await fetch(`${API_BASE}/api/demo/${demoId()}`,{cache:'no-store'});
    if(!r.ok)throw new Error(`Demo API returned HTTP ${r.status}`);
    const data=await r.json(),w=data.workspace;
    if(w){
      S=w.project||null;USERS=w.users||null;
      if(S)ST.set('s360',S);else ST.del('s360');
      if(USERS)ST.set('s360users',USERS);else ST.del('s360users');
    }else{
      S=null;USERS=null;ME=null;
      ST.del('s360');ST.del('s360users');SS.del('s360sess')
    }
    cloudReady=true;cloudStatus('Demo sandbox · resets after 24 hours of inactivity')
  }catch(e){
    cloudStatus('Cloud unavailable · using this browser only');
    console.error('Cloud demo could not load:',e);
    toast('Cloud demo is unavailable. Changes in this browser will not be shared or saved to the cloud.')
  }
}
function cloudPersist(){
  if(!CLOUD_ENABLED||!cloudReady)return;
  cloudDirty=true;
  clearTimeout(cloudTimer);
  cloudTimer=setTimeout(flushCloud,500)
}
async function flushCloud(){
  if(cloudBusy||!cloudDirty)return;
  cloudBusy=true;cloudDirty=false;
  try{
    const r=await fetch(`${API_BASE}/api/demo/${demoId()}`,{
      method:'PUT',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({project:ST.get('s360'),users:ST.get('s360users')})
    });
    if(!r.ok)throw new Error(`Demo API returned HTTP ${r.status}`);
    cloudIssue=false;cloudStatus('Demo sandbox · resets after 24 hours of inactivity')
  }catch(e){
    cloudIssue=true;cloudDirty=true;
    cloudStatus('Cloud sync failed · changes may not be saved');
    console.error('Cloud demo could not save:',e);
    toast('Cloud save failed. Check your connection before continuing.')
  }finally{
    cloudBusy=false;
    if(cloudDirty&&!cloudIssue)cloudPersist()
  }
}
