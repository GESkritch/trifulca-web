/* Controles para el móvil: palanca a la izquierda y botones a la derecha. Cada quien los mueve y cambia de tamaño. */
const coarse=matchMedia('(pointer:coarse)').matches;
const touchOn=()=>{if(!document.body.classList.contains('touch')){document.body.classList.add('touch');padApply()}};
addEventListener('touchstart',touchOn,{once:true,passive:true});
/* iPhone y iPad hacen zoom al tocar dos veces o pellizcar aunque la página pida que no. Se frena aquí:
   en la pelea, siempre; en los menús, solo el segundo toque rápido fuera de botones y campos, para no perder pulsaciones */
{let last=0;const tap='button,a,input,select,textarea,summary,label,[role=button]';
 document.addEventListener('touchend',e=>{const q=e.timeStamp-last<400;last=e.timeStamp;const t=e.target.closest?e.target:document.body;if(!e.cancelable)return;if(t.closest('#tpad')||t===$('cv')||q&&!t.closest(tap))e.preventDefault()},{passive:false});
 document.addEventListener('touchmove',e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false});
 for(const k of['gesturestart','gesturechange','dblclick'])document.addEventListener(k,e=>{if(!(k==='dblclick'&&e.target.closest&&e.target.closest('input,textarea,#clog')))e.preventDefault()},{passive:false})}
let stickId=null,editing=false,sel=null;
const PADS=[...$('tpad').querySelectorAll('[data-p]'),$('bar')],padKey=()=>innerHeight>innerWidth?'p':'l',padLay=()=>{const t=cfg.tp||(cfg.tp={});return t[padKey()]||(t[padKey()]={})};
/* posiciones guardadas como fracción de la pantalla; sin guardar, manda la hoja de estilos */
function padApply(){const L=padLay(),on=document.body.classList.contains('touch');for(const e of PADS){const q=on&&L[e.dataset.p];e.style.cssText=q?`left:${q.x*100}%;top:${q.y*100}%;right:auto;bottom:auto;translate:none;transform:translate(-50%,-50%) scale(${q.s})`:''}
 $('tpad').style.opacity=cfg.tpo||1}
function padPut(e,ch){const r=e.getBoundingClientRect(),S=$('stage').getBoundingClientRect(),L=padLay(),q=L[e.dataset.p]||{x:(r.left+r.width/2-S.left)/S.width,y:(r.top+r.height/2-S.top)/S.height,s:1};Object.assign(q,ch(q,S));q.x=clamp(q.x,.03,.97);q.y=clamp(q.y,.05,.95);q.s=clamp(q.s,.5,2);L[e.dataset.p]=q;padApply();padSel(e)}
function padSel(e){sel=e;for(const p of PADS)p.classList.toggle('sel',p===e);const q=e&&padLay()[e.dataset.p];$('psize').value=q?q.s:1;$('psize').disabled=!e;$('pname').textContent=e?e.dataset.n:'Toca un botón'}
function padEdit(on){editing=on;touchReset();document.body.classList.toggle('edit',on);if(on){touchOn();$('ctl').classList.remove('on')}padSel(null);size();padApply();if(!on)save()}
{let drag=null;
 for(const e of PADS){e.addEventListener('pointerdown',v=>{if(!editing)return;v.preventDefault();v.stopImmediatePropagation();padSel(e);e.setPointerCapture(v.pointerId);const r=e.getBoundingClientRect();drag={e,id:v.pointerId,dx:v.clientX-r.left-r.width/2,dy:v.clientY-r.top-r.height/2,x:v.clientX,y:v.clientY}},true);
  e.addEventListener('pointermove',v=>{if(!editing||!drag||drag.id!==v.pointerId)return;v.stopImmediatePropagation();if(!drag.go&&Math.hypot(v.clientX-drag.x,v.clientY-drag.y)<5)return;drag.go=1;padPut(e,(q,S)=>({x:(v.clientX-drag.dx-S.left)/S.width,y:(v.clientY-drag.dy-S.top)/S.height}))},true);
  for(const n of['pointerup','pointercancel'])e.addEventListener(n,v=>{if(editing){v.stopImmediatePropagation();drag=null}},true);
  e.addEventListener('click',v=>{if(editing){v.preventDefault();v.stopImmediatePropagation()}},true)}
 $('psize').oninput=e=>{if(sel)padPut(sel,()=>({s:+e.target.value}))};
 $('palpha').oninput=e=>{cfg.tpo=+e.target.value;padApply()};$('palpha').value=cfg.tpo||1;
 $('preset').onclick=()=>{cfg.tp={};cfg.tpo=1;$('palpha').value=1;padApply();padSel(null)};$('pdone').onclick=()=>padEdit(false)}
function stickSet(x,y){const o={l:x<-.35,r:x>.35,u:y<-.45,d:y>.45};for(const a in o){if(o[a]&&!touch[a])touchTap.add(a);touch[a]=o[a]}const m=Math.hypot(x,y)||1,k=Math.min(1,m)/m*34;$('nub').style.transform=`translate(${x*k}px,${y*k}px)`}
function touchReset(){for(const a in touch)touch[a]=false;stickId=null;stickSet(0,0);touchTap.clear();for(const p of $('tpad').querySelectorAll('.on'))p.classList.remove('on')}
{const s=$('stick'),mv=e=>{const r=s.getBoundingClientRect();stickSet((e.clientX-r.left-r.width/2)/(r.width/2),(e.clientY-r.top-r.height/2)/(r.height/2))};
 s.onpointerdown=e=>{if(editing)return;e.preventDefault();stickId=e.pointerId;s.setPointerCapture(e.pointerId);mv(e)};
 s.onpointermove=e=>{if(e.pointerId===stickId)mv(e)};
 s.onpointerup=s.onpointercancel=e=>{if(e.pointerId===stickId){stickId=null;stickSet(0,0)}};
 /* tocar en cualquier parte de la izquierda trae la palanca debajo del dedo */
 const z=$('szone'),back=()=>{s.style.translate=padLay().stick?'none':''};
 z.onpointerdown=e=>{if(editing||stickId!==null)return;e.preventDefault();back();const r=s.getBoundingClientRect(),S=$('stage').getBoundingClientRect(),h=r.width/2,x=clamp(e.clientX,S.left+h,S.right-h),y=clamp(e.clientY,S.top+h,S.bottom-h);s.style.translate=`${x-r.left-h}px ${y-r.top-h}px`;stickId=e.pointerId;z.setPointerCapture(e.pointerId);mv(e)};
 z.onpointermove=s.onpointermove;z.onpointerup=z.onpointercancel=e=>{if(e.pointerId===stickId){stickId=null;stickSet(0,0);back()}};
 for(const k of $('tpad').querySelectorAll('[data-a]')){const a=k.dataset.a;
  k.onpointerdown=e=>{if(editing)return;e.preventDefault();k.setPointerCapture(e.pointerId);touch[a]=true;touchTap.add(a);k.classList.add('on')};
  k.onpointerup=k.onpointercancel=()=>{touch[a]=false;k.classList.remove('on')}}
 $('tpad').addEventListener('contextmenu',e=>e.preventDefault())}
addEventListener('resize',padApply);
if(coarse){touchOn();try{if(!store.getItem('trifulca')){cfg.players=1;cfg.bots=2}}catch(e){}}
