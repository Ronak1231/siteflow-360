/**
 * @file 40-scene3d.js
 * @purpose The three.js building model (r128 UMD): floors, apartments, labels, hover/select, camera tweens (GSAP),
 *          exploded view, progress/realistic colouring and the "Interior" view that extrudes the real room polygons.
 * @provides V3W STORE cv rd sc cam CV tg rs cm build interior (and the pointer handlers on #cv)
 * @uses 00-core (S F U R INT MODE EX), 20-model (ap areas cnt aptNo TC rp), THREE, gsap (optional)
 * @usedBy 80-main (draw calls build/rs after moving #v3w into #vslot), 99-boot (button wiring)
 */
const V3W=$('#v3w'),STORE=$('#store'),cv=$('#cv'),rd=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true}),sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,1,.1,600),grp=new THREE.Group(),ray=new THREE.Raycaster(),CV={th:.6,ph:1.15,ds:45},tg=new THREE.Vector3(0,6,0);
rd.setPixelRatio(Math.min(window.devicePixelRatio||1,2));rd.shadowMap.enabled=true;sc.add(grp,new THREE.HemisphereLight(0xffffff,0xaebbd0,.95));sc.fog=new THREE.Fog(0xeef3f8,90,260);
const sun=new THREE.DirectionalLight(0xfff4e0,.8);sun.position.set(30,60,40);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,far:200});sc.add(sun);
const gd=new THREE.Mesh(new THREE.CircleGeometry(80,64),new THREE.MeshLambertMaterial({color:0xe4ebf4}));gd.rotation.x=-Math.PI/2;gd.receiveShadow=true;const gh=new THREE.GridHelper(160,64,0xc3cfe0,0xd8e0ec);gh.position.y=.02;sc.add(gd,gh);
const bx=(w,h,d,c,x,y,z,sh=1,o={})=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c,...o}));m.position.set(x,y,z);if(sh){m.castShadow=m.receiveShadow=true}return m};
const cm=()=>{cam.position.set(tg.x+CV.ds*Math.sin(CV.ph)*Math.sin(CV.th),tg.y+CV.ds*Math.cos(CV.ph),tg.z+CV.ds*Math.sin(CV.ph)*Math.cos(CV.th));cam.lookAt(tg)};
function rs(){const b=cv.parentElement;if(!b||!b.clientWidth)return;rd.setSize(b.clientWidth,b.clientHeight,false);cam.aspect=b.clientWidth/b.clientHeight;cam.updateProjectionMatrix()}
try{new ResizeObserver(rs).observe(V3W)}catch(e){}
const LC={};function lab(t,s){const k=t+s;if(LC[k])return LC[k];const c=document.createElement('canvas');c.width=160;c.height=64;const x=c.getContext('2d'),f=s=='on'?'#2563eb':s=='fl'?'#172554':'#ffffff';x.beginPath();x.moveTo(16,6);x.arcTo(154,6,154,58,14);x.arcTo(154,58,6,58,14);x.arcTo(6,58,6,6,14);x.arcTo(6,6,154,6,14);x.closePath();x.fillStyle=f;x.fill();x.lineWidth=3;x.strokeStyle=s=='off'?'#cbd5e1':f;x.stroke();x.fillStyle=s=='off'?'#475569':'#fff';x.font='700 30px "DM Sans",system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,80,33);return LC[k]=new THREE.CanvasTexture(c)}
const spr=(t,s,x,y,z,w)=>{const p=new THREE.Sprite(new THREE.SpriteMaterial({map:lab(t,s),depthTest:false,transparent:true}));p.scale.set(w,w*.4,1);p.position.set(x,y,z);p.renderOrder=5;return p};
let LK='',DK='',HV=null;
function build(){while(grp.children.length)grp.remove(grp.children[0]);HV=null;if(!S)return;const H=3.2,gap=EX?2.6:0,wd=S.units.map(r=>r.map(a=>Math.max(3.8,Math.min(10,a.area/130)))),tw=Math.max(...wd.map(r=>r.reduce((a,b)=>a+b,0)));
[[-24,18],[26,20],[-30,-14],[32,-12],[0,-24]].forEach(p=>{grp.add(bx(.5,2,.5,0x7a5a3a,p[0],1,p[1]));const c=new THREE.Mesh(new THREE.ConeGeometry(2,5,8),new THREE.MeshLambertMaterial({color:0x5a9a6a}));c.position.set(p[0],4.2,p[1]);c.castShadow=true;grp.add(c)});
for(let f=0;f<S.floors;f++){let x=-tw/2;const y=f*(H+gap);grp.add(spr('F'+(f+1),'fl',-tw/2-2,y+H/2,0,2.4));
S.units[f].forEach((a,u)=>{const w=wd[f][u],p=ap(f,u),on=f==F&&u==U,c=on?0x7db4fa:MODE=='prog'?(p>=.999?0x4fbf82:p>0?0xf0c25a:0xb5bdca):(p<.3?0xb9bec6:p<.7?0xdccdb0:0xf1eadd),
m=bx(w-.05,H-.15,7,c,x+w/2,y+H/2,0);m.userData={f,u};const IN=on&&INT;if(IN)interior(a,x,y,w,H,f,u);else grp.add(m);
if(on&&!IN){const e=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),new THREE.LineBasicMaterial({color:0x1d4ed8}));e.position.copy(m.position);grp.add(e)}
const nw=Math.min(4,cnt(a,'Bedroom')+cnt(a,'Living Room')),nb=cnt(a,'Balcony');
if(!IN&&(MODE=='prog'||p>.4))for(let i=0;i<nw;i++)grp.add(bx(1,1.2,.08,0x7fb2e0,x+w*(i+.5)/Math.max(nw,1),y+1.9,3.55,0,{emissive:0x15375c}));
for(let i=0;i<(IN?0:nb);i++){const q=x+w*(i+.5)/Math.max(nb,1);grp.add(bx(1.8,.15,1.4,0xa8b0bd,q,y+.2,4.2),bx(1.8,.8,.05,0xa9cdf0,q,y+.65,4.85,0,{transparent:true,opacity:.45}))}
if(!IN&&f==0&&MODE=='real'&&p>.3)grp.add(bx(1,2,.08,0x5a3b24,x+w/2,1,3.55,0));
grp.add(spr(aptNo(f,u),on?'on':'off',x+w/2,y+H-.55,4.3,on?3.4:2.6));x+=w});
grp.add(bx(tw+1,.25,8.5,0x6b7280,0,y,0))}
grp.add(bx(tw+1.2,.6,8.7,0x7b8190,0,S.floors*(H+gap)+.1,0));
const dk=S.floors+'-'+Math.round(tw);if(dk!==DK){DK=dk;CV.ds=Math.max(36,tw*1.5+S.floors*5)}
const key=F+'-'+U+'-'+EX,fy=F*(H+gap)+H/2,cy=S.floors*(H+gap)/2,ty=(cy+fy)/2;tg.x=0;tg.z=0;
if(key!==LK){LK=key;window.gsap?gsap.to(tg,{y:ty,duration:.9,ease:'power3.inOut',onUpdate:cm}):(tg.y=ty)}cm()}
let dn=null,mv=0;const pk=e=>{const r=cv.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-(e.clientY-r.top)/r.height*2+1},cam);return ray.intersectObjects(grp.children).find(i=>i.object.userData.f!==undefined)};
cv.onpointerdown=e=>{dn=[e.clientX,e.clientY];mv=0;cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing'};
cv.onpointermove=e=>{if(!dn){const h=pk(e),m=h&&h.object;if(HV&&HV!==m&&HV.material&&HV.material.emissive)HV.material.emissive.setHex(0);if(m&&m.material.emissive){m.material.emissive.setHex(0x1e3a8a);HV=m}else HV=null;cv.style.cursor=h?'pointer':'grab';return}
const dx=e.clientX-dn[0],dy=e.clientY-dn[1];mv+=Math.abs(dx)+Math.abs(dy);CV.th-=dx*.008;CV.ph=Math.max(.2,Math.min(1.6,CV.ph-dy*.008));dn=[e.clientX,e.clientY];cm()};
cv.onpointerup=e=>{dn=null;cv.style.cursor='grab';if(mv>5)return;const h=pk(e);if(h){F=h.object.userData.f;U=h.object.userData.u;R=h.object.userData.room||null;SV=null;draw()}};
cv.onwheel=e=>{e.preventDefault();CV.ds=Math.max(12,Math.min(160,CV.ds*(1+e.deltaY*.001)));cm()};
(function L(){rd.render(sc,cam);requestAnimationFrame(L)})();

function interior(a,x,y,w,H,f,u){const Rm=a.rooms;if(!Rm.length)return;const xs=[],ys=[];Rm.forEach(r=>r.pts.forEach(p=>{xs.push(p[0]);ys.push(p[1])}));
const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),W=w-.4,Dp=6.4,sx=W/Math.max(1,x1-x0),sz=Dp/Math.max(1,y1-y0),cx=x+w/2;
grp.add(bx(w-.05,.2,7,0xcfd6e2,cx,y+.1,0));
Rm.forEach(r=>{const sh=new THREE.Shape(r.pts.map(p=>new THREE.Vector2((p[0]-x0)*sx-W/2,-((p[1]-y0)*sz-Dp/2)))),g=new THREE.ExtrudeGeometry(sh,{depth:r.t=='Balcony'?.5:2.3,bevelEnabled:false}),on=r.id==R&&f==F&&u==U,pr=rp(f,u,r),
c=MODE=='prog'?(pr>=.999?0x4fbf82:pr>0?0xf0c25a:0xb5bdca):parseInt((TC[r.t]||'#dddddd').slice(1),16),m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:c,emissive:on?0x1e3a8a:0}));
m.rotation.x=-Math.PI/2;m.position.set(cx,y+.2,0);m.castShadow=true;m.userData={f,u,room:r.id};grp.add(m);
const e=new THREE.LineSegments(new THREE.EdgesGeometry(g),new THREE.LineBasicMaterial({color:on?0x1d4ed8:0x475569}));e.rotation.x=-Math.PI/2;e.position.set(cx,y+.2,0);grp.add(e)})}
