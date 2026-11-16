/**
 * @file 90-report.js
 * @purpose PDF report generation (jsPDF), image compression for photos, and the WhatsApp share helper.
 * @provides pdf img genPdf wa
 * @uses 00-core, 20-model (progress/material maths, areas), 50-ui-kit (withBusy), jsPDF (window.jspdf)
 * @usedBy 50-ui-kit (toast buttons), 60-pages (Reports page), 70-actions (repPdf/repWa, photo forms)
 */
function pdf(e,dl){const D=new jspdf.jsPDF();let y=18;const L=(t,s=10,b)=>{D.setFontSize(s);D.setFont('helvetica',b?'bold':'normal');D.splitTextToSize(String(t),190).forEach(x=>{if(y>282){D.addPage();y=18}D.text(x,10,y);y+=s*.5+2})};
L(S.name+' - Progress Report',16,1);L(now()+' | by '+ME.name+' ('+RL[ME.role]+')');L('Overall progress: '+pc(bp()),12,1);y+=2;
S.units.forEach((_,f)=>{L(`Floor ${f+1} - ${pc(fp(f))}`,11,1);S.units[f].forEach((a,u)=>{L(`Apt ${aptNo(f,u)} (${desc(a)}) - ${pc(ap(f,u))}`,9,1);L('   '+a.rooms.map(r=>r.n+' '+areas(a).m[r.id]+' sqft '+pc(rp(f,u,r))).join(', '),8)})});y+=2;
L('Materials',12,1);S.mats.forEach(m=>L(`${m.n} (${m.u}): received ${S.recv[m.n]||0}, site stock ${stock(m.n)}, used ${totUsed(m.n)}, est. needed for remaining work ${S.units.reduce((a,_,f)=>a+need(f,m),0)}`,9));y+=2;
if(e){L('This update ('+e.type+')',12,1);L(e.text);if(e.img){try{if(y>200){D.addPage();y=18}D.addImage(e.img,'JPEG',10,y,90,68);y+=72}catch(x){}}}
const o=S.cmp.filter(c=>c.st!='Resolved');if(o.length){y+=2;L('Open complaints',12,1);o.forEach(c=>L(`${c.date} | ${c.name} (${c.flat}) | ${c.cat}: ${c.desc}`,9))}
const q=S.req.filter(r=>r.st=='Pending');if(q.length){y+=2;L('Pending material requests',12,1);q.forEach(r=>L(`Floor ${r.f+1}: ${r.q} ${r.m} (${r.pr}) by ${r.by}`,9))}
if(dl)D.save('Site360-report.pdf');return D}
function img(file){return new Promise(r=>{if(!file)return r('');const fr=new FileReader();fr.onload=()=>{const i=new Image();i.onload=()=>{const k=Math.min(1,560/i.width),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);r(c.toDataURL('image/jpeg',.6))};i.src=fr.result};fr.readAsDataURL(file)})}
const genPdf=e=>withBusy('Generating PDF report…',()=>pdf(e,true));
function wa(w,msg,e){let t=`*${S.name} – site update* (${now()})\n${msg}\nBy ${ME.name} (${RL[ME.role]})\nOverall: ${pc(bp())}\n`;S.units.forEach((_,f)=>t+=`Floor ${f+1}: ${pc(fp(f))}\n`);t+='\nPDF report attached.';window.open(`https://wa.me/${(S.ph[w]||'').replace(/\D/g,'')}?text=${encodeURIComponent(t)}`,'_blank');genPdf(e)}
