/**
 * @file 00-core.js
 * @purpose Global constants, tiny helpers, storage wrappers and the shared mutable UI/state variables.
 * @provides $, SL, TYPES, RL, TK, tk, ST, SS, rid, pc, now, esc, save; globals S (project), ME (signed-in user),
 *           F/U/R/SV (selected floor/apartment/room/vertex), TAB, EX, MODE, EV, INT, MODAL, MARG, Q, SEEN, SI, LT, CP, CPF, REPE
 * @uses nothing
 * @usedBy every other file
 */
const $=s=>document.querySelector(s),SL=['Pending','In progress','Done'],
TYPES=['Living Room','Dining','Kitchen','Bedroom','Master Bedroom','Bathroom','Balcony','Utility'],
RL={admin:'Super Admin',supervisor:'Site Supervisor',owner:'Owner',worker:'Site Worker',resident:'Resident'},
TK={dry:['Brickwork','Plaster','Electrical','Flooring','Doors & Windows','Painting'],Kitchen:['Brickwork','Plaster','Plumbing','Electrical','Platform','Tiling','Painting'],Bathroom:['Brickwork','Plaster','Waterproofing','Plumbing','Tiling','Fittings','Painting'],Balcony:['Brickwork','Plaster','Railing','Flooring','Painting']},
tk=t=>TK[t]||TK.dry;
const mkStore=s=>({get(k){try{return JSON.parse(s.getItem(k))}catch(e){return null}},set(k,v){try{s.setItem(k,JSON.stringify(v));if(s===window.localStorage&&['s360','s360users'].includes(k)&&typeof cloudPersist=='function')cloudPersist();return true}catch(e){return false}},del(k){try{s.removeItem(k)}catch(e){}}});
const ST=mkStore(window.localStorage),SS=mkStore(window.sessionStorage);
const rid=()=>Math.random().toString(36).slice(2,8),pc=x=>Math.round(x*100)+'%',now=()=>new Date().toLocaleString(),
esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let S=ST.get('s360'),ME=null,F=0,U=0,R=null,SV=null,TAB='Dashboard',EX=false,MODE='real',EV='3d',INT=false,MODAL=null,MARG=null,Q='',SEEN=0,SI=0,LT=null,CP={},CPF={},REPE={type:'Progress report',text:'Full site status report.'};
const save=()=>ST.set('s360',S);
