/**
 * @file 20-model.js
 * @purpose Building data model: project creation, apartment/room geometry (polygons), area calculation,
 *          presets, cloning/copying, progress and material maths.
 * @provides GW GH K FS DS TC PRE, rectPts bb polyArea inPoly cellsOf cen ovl free pack geo notch mkR clone areas,
 *           init, A aptNo rp ap fp bp al us stock totUsed remArea need cnt desc, MATS0, pruneWork
 * @uses 00-core, 10-auth (ME for init)
 * @usedBy 30-design, 40-scene3d, 60-pages, 70-actions, 90-report
 * @model S = { name, floors, units[f][u]={area, rooms:[{id,t(type),n(name),at(attached room id),pts:[[x,y]..],ao(manual sqft)}]},
 *             work{roomId|task:0..2}, mats[{n,u,norm,min}], recv, alloc{f|mat}, used{f|mat}, log, req, cmp, act,
 *             mode:'design'|'live', rev:{n,open,hist[]}, snap, dep, ph }
 */
const GW=24,GH=16,K=22,FS=.18,DS={'Living Room':[6,5],Dining:[4,4],Kitchen:[4,4],Bedroom:[5,5],'Master Bedroom':[6,5],Bathroom:[3,3],Balcony:[5,2],Utility:[3,2]},
TC={'Living Room':'#f6d9a8',Dining:'#f3e3b5',Kitchen:'#f5c6a5',Bedroom:'#c9def5','Master Bedroom':'#b5cdf0',Bathroom:'#bfe8e3',Balcony:'#d8efc4',Utility:'#e0d9ee'};
const PRE={1:[['Living Room','Living Room'],['Kitchen','Kitchen'],['Bedroom','Bedroom'],['Bathroom','Bathroom','Bedroom'],['Balcony','Balcony','Living Room']],
2:[['Living Room','Living Room'],['Kitchen','Kitchen'],['Master Bedroom','Master Bedroom'],['Bedroom','Bedroom 2'],['Bathroom','Bathroom 1','Master Bedroom'],['Bathroom','Bathroom 2'],['Balcony','Balcony','Living Room']],
3:[['Living Room','Living Room'],['Kitchen','Kitchen'],['Dining','Dining'],['Master Bedroom','Master Bedroom'],['Bedroom','Bedroom 2'],['Bedroom','Bedroom 3'],['Bathroom','Bathroom 1','Master Bedroom'],['Bathroom','Bathroom 2','Bedroom 2'],['Bathroom','Bathroom 3'],['Balcony','Balcony 1','Living Room'],['Balcony','Balcony 2','Master Bedroom']]};
const MATS0=[['Cement','bags',.45,200],['Steel','kg',3.5,1500],['Bricks','nos',8,3000],['Sand','tons',.02,10],['Tiles','sqft',.9,500],['Paint','L',.06,50]];
/* ---- polygon geometry (grid units; 1 cell = 1x1) ---- */
const rectPts=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],
bb=r=>{const xs=r.pts.map(p=>p[0]),ys=r.pts.map(p=>p[1]);return{x0:Math.min(...xs),y0:Math.min(...ys),x1:Math.max(...xs),y1:Math.max(...ys)}},
polyArea=p=>Math.abs(p.reduce((s,q,i)=>{const n=p[(i+1)%p.length];return s+q[0]*n[1]-n[0]*q[1]},0))/2,
inPoly=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c},
cellsOf=r=>{const b=bb(r),o=[];for(let i=Math.floor(b.x0);i<b.x1;i++)for(let j=Math.floor(b.y0);j<b.y1;j++)if(inPoly(i+.5,j+.5,r.pts))o.push(i+','+j);return o},
cen=r=>{const c=cellsOf(r);if(!c.length){const b=bb(r);return[(b.x0+b.x1)/2,(b.y0+b.y1)/2]}let sx=0,sy=0;c.forEach(k=>{const q=k.split(',');sx+=+q[0]+.5;sy+=+q[1]+.5});return[sx/c.length,sy/c.length]},
ovl=(a,r)=>{const s=new Set(cellsOf(r));return a.rooms.some(z=>z.id!=r.id&&cellsOf(z).some(k=>s.has(k)))};
function free(a,w,h){for(let y=0;y<=GH-h;y++)for(let x=0;x<=GW-w;x++)if(!ovl(a,{id:'_',pts:rectPts(x,y,w,h)}))return[x,y];return[0,0]}
function geo(L){L.forEach(r=>{if(!r.pts&&r.x!==undefined){r.pts=rectPts(r.x,r.y,r.w,r.h);delete r.x;delete r.y;delete r.w;delete r.h}});return L}
function pack(L,keep){geo(L);if(keep&&L.every(r=>r.pts))return L;const ids=L.map(r=>r.id),o=[];L.filter(r=>!r.at||!ids.includes(r.at)).forEach(r=>{o.push(r);L.filter(z=>z.at==r.id).forEach(z=>o.push(z))});let x=0,y=0,rh=0;o.forEach(r=>{const d=DS[r.t]||[4,4];if(x+d[0]>GW){x=0;y+=rh;rh=0}r.pts=rectPts(x,Math.min(y,GH-d[1]),d[0],d[1]);x+=d[0];rh=Math.max(rh,d[1])});return L}
function notch(r,c,n){const b=bb(r),w=b.x1-b.x0,h=b.y1-b.y0;n=Math.max(1,Math.min(n,w-1,h-1));const{x0,y0,x1,y1}=b;
r.pts=c=='tl'?[[x0+n,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0+n],[x0+n,y0+n]]:c=='tr'?[[x0,y0],[x1-n,y0],[x1-n,y0+n],[x1,y0+n],[x1,y1],[x0,y1]]:c=='bl'?[[x0,y0],[x1,y0],[x1,y1],[x0+n,y1],[x0+n,y1-n],[x0,y1-n]]:[[x0,y0],[x1,y0],[x1,y1-n],[x1-n,y1-n],[x1-n,y1],[x0,y1]]}
function mkR(sp){const m={},L=sp.map(s=>m[s[1]]={id:rid(),t:s[0],n:s[1],at:''});sp.forEach((s,i)=>{if(s[2]&&m[s[2]])L[i].at=m[s[2]].id});return pack(L)}
function clone(a){const m={},rs=a.rooms.map(r=>m[r.id]={...r,id:rid(),pts:r.pts.map(p=>[...p])});rs.forEach(r=>r.at=m[r.at]?m[r.at].id:'');return{area:a.area,rooms:rs}}
/* sqft per room: proportional to polygon area, scaled so rooms add up to the apartment size; manual overrides (ao) win */
function areas(a){const Rm=a.rooms,ov=Rm.filter(r=>r.ao>0),sov=ov.reduce((s,r)=>s+r.ao,0),fr=Rm.filter(r=>!(r.ao>0)),sum=fr.reduce((s,r)=>s+polyArea(r.pts),0),k=sum?Math.max(0,a.area-sov)/sum:0,m={};
Rm.forEach(r=>m[r.id]=r.ao>0?Math.round(r.ao):Math.round(polyArea(r.pts)*k));return{m,k,sov,total:Object.values(m).reduce((x,y)=>x+y,0)}}
/* ---- project + progress maths ---- */
function init(n,fl,un,b,ar){S={name:n,floors:fl,units:Array.from({length:fl},()=>Array.from({length:un},()=>({area:ar,rooms:mkR(PRE[b])}))),work:{},mats:MATS0.map(m=>({n:m[0],u:m[1],norm:m[2],min:m[3]})),recv:{},alloc:{},used:{},log:[],req:[],cmp:[],act:[],mode:'design',rev:{n:0,open:null,hist:[]},snap:null,ph:{sup:'',own:''}};F=0;U=0;R=null;save();draw()}
const A=()=>S.units[F][U],aptNo=(f,u)=>(f+1)*100+u+1,rp=(f,u,r)=>{const T=tk(r.t);return T.reduce((a,t)=>a+(S.work[r.id+'|'+t]||0),0)/(T.length*2)};
const ap=(f,u)=>{const R_=S.units[f][u].rooms;return R_.length?R_.reduce((a,r)=>a+rp(f,u,r),0)/R_.length:0},fp=f=>S.units[f].reduce((a,_,u)=>a+ap(f,u),0)/S.units[f].length,bp=()=>S.units.reduce((a,_,f)=>a+fp(f),0)/S.floors;
const al=(f,m)=>S.alloc[f+'|'+m]||0,us=(f,m)=>S.used[f+'|'+m]||0,stock=m=>(S.recv[m]||0)-S.units.reduce((a,_,f)=>a+al(f,m),0),totUsed=m=>S.units.reduce((a,_,f)=>a+us(f,m),0);
const remArea=f=>S.units[f].reduce((a,x,u)=>a+x.area*(1-ap(f,u)),0),need=(f,mt)=>Math.ceil(remArea(f)*mt.norm),cnt=(a,t)=>a.rooms.filter(r=>r.t==t||(t=='Bedroom'&&r.t=='Master Bedroom')).length;
const desc=a=>`${cnt(a,'Bedroom')} bed · ${cnt(a,'Bathroom')} bath · ${cnt(a,'Balcony')} balcony · ${cnt(a,'Kitchen')} kitchen · ${a.area} sqft`;
function pruneWork(){const ids=new Set(S.units.flat().flatMap(a=>a.rooms.map(r=>r.id)));Object.keys(S.work).forEach(k=>{if(!ids.has(k.split('|')[0]))delete S.work[k]})}
