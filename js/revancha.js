/* ---------- votación de revancha (solo en línea) ----------
   Al terminar votan todos los que juegan. Más de la mitad por revancha: empieza otra con quienes la pidieron.
   Quien elige Menú, o no vota a tiempo, sale. Si no hay mayoría, quienes pidieron revancha se quedan juntos en la sala.
   Si el que se va es el anfitrión, la sala pasa a otro jugador con un código nuevo y los demás lo siguen solos.
   Viaja por el canal del chat: {v} voto · {vt} recuento · {vf} resultado. */
const VOTT=20,vnow=()=>performance.now(),vsl=ms=>new Promise(r=>setTimeout(r,ms));
let vot=null,votMsg='',votMv=0,votKey='';const votSeen=new Set;
const votL=()=>!vot?[]:vot.V?[...vot.V.values()]:vot.l||[];
function votStart(){votKey='';
 if(net.role==='h')vot=[...net.peers.values()].some(p=>p.slot<MP&&!p.downAt)?{at:vnow(),said:0,V:new Map([['yo',{slot:0,n:uname(),v:null}]])}:null;
 else if(!(net.role==='g'&&vot&&vnow()-vot.at<1500))vot=null;
 votTick();votDraw();if(!vot&&net.role!=='g')$('again').focus()}
function votar(v){if(net.role==='h'){if(!vot||vot.fin)return;vot.V.get('yo').v=v;vot.said=0;votTick()}
 else if(net.role==='g'){if(net.spec||net.slot>=MP){offline('Has salido de la sala.');return}vot=vot||{at:vnow(),s:VOTT,l:[]};if(vot.mine===0)return;vot.mine=v;vot.sent=vnow();if(net.t)net.t.say({i:chatId(),v});
  /* un momento para que el voto llegue antes de cerrar la conexión */
  if(!v){const k=net.key;setTimeout(()=>{if(net.key===k&&net.role==='g')offline('Has salido de la sala.')},450)}}
 votDraw()}
function votTick(){if(!vot)return;if(!net.role||state!=='play'){vot=null;return}const now=vnow();
 if(net.role==='g'){const m=votL().find(x=>x.slot===net.slot);if(vot.mine===1&&m&&m.v!==1&&now-vot.sent>1500&&net.t){vot.sent=now;net.t.say({i:chatId(),v:1})}if(phase==='done')votDraw();return}
 if(phase!=='done'){vot=null;return}if(vot.fin)return;
 for(const[id,p]of net.peers)if(p.slot<MP&&!vot.V.has(id))vot.V.set(id,{slot:p.slot,n:p.n,v:null});
 for(const[id,x]of vot.V)if(id!=='yo'){const p=net.peers.get(id);if(!p||p.downAt&&now-p.downAt>2500)x.v=0}
 const L=votL(),s=VOTT-(now-vot.at)/1000;const yo=vot.V.get('yo');/* si los demás ya se fueron, el anfitrión conserva su sala */if(yo.v===null&&L.every(x=>x===yo||x.v===0))yo.v=1;if(s<=0||L.every(x=>x.v!==null)){votEnd();return}
 if(now-vot.said>900&&net.t){vot.said=now;net.t.say({i:chatId(),vt:{s:Math.ceil(s),l:L.map(x=>[x.slot,x.n,x.v])}})}votDraw()}
function votEnd(){const L=votL(),yes=L.filter(x=>x.v===1).length,go=yes*2>L.length&&yes>1?1:0,stay=[...net.peers].filter(([id,p])=>p.slot>=MP||vot.V.get(id)&&vot.V.get(id).v===1),l=stay.map(([,p])=>p.slot),NO='No hubo mayoría para la revancha. La sala sigue abierta.';
 vot.fin=1;const say=o=>net.t&&net.t.say({i:chatId(),vf:{go,l,h:0,...o}});
 if(vot.V.get('yo').v===1){say({});for(const id of[...net.peers.keys()])if(!stay.some(s=>s[0]===id))net.peers.delete(id);net.ok=net.peers.size>0;vot=null;if(go)startMatch();else{toMenu();nmsg(NO);drawMenu()}return}
 const nx=l.filter(s=>s<MP).sort((a,b)=>a-b)[0],k=net.key;if(nx)say({h:nx,c:newCode(),n:l.length,p:net.pub?1:0,k:Object.fromEntries(VOTK.map(k=>[k,cfg[k]]))});else say({l:[]});
 votDraw();setTimeout(()=>{if(net.key===k)offline(L[0].v===0?'Has salido de la sala.':'No votaste a tiempo y saliste de la sala.')},nx?900:500)}
/* ajustes que hereda el nuevo anfitrión; se revisan porque llegan de otro equipo */
const VOTK=['mode','map','rule','bots','diff','rounds','dig','mod','modt','modx'],VOTC={mode:v=>MODES.includes(v),map:v=>Number.isInteger(v)&&v>=-1&&v<MAPS.length,rule:v=>RU.includes(v),bots:v=>Number.isInteger(v)&&v>=0&&v<7,diff:v=>[0,1,2].includes(v),rounds:v=>[3,5,7].includes(v),dig:v=>[0,1,true,false].includes(v),mod:v=>[0,1,true,false].includes(v),modt:v=>[15,25,40].includes(v),modx:v=>Array.isArray(v)&&v.length<=MDK.length&&v.every(x=>MDK.includes(x))};
function votRx(p,d){
 if(net.role==='h'){if(!p||!vot||vot.fin||d.v!==0&&d.v!==1)return;for(const[id,q]of net.peers)if(q===p&&p.slot<MP){const x=vot.V.get(id)||{slot:p.slot,n:p.n};if(x.v===0)return;x.v=d.v;vot.V.set(id,x);vot.said=0}votTick();return}
 if(net.role!=='g')return;
 if(d.vt&&Array.isArray(d.vt.l)){if(state!=='play')return;vot={...vot,at:vnow(),s:clamp(+d.vt.s||0,0,VOTT),l:d.vt.l.slice(0,MP).filter(Array.isArray).map(x=>({slot:x[0]|0,n:cleanName(x[1])||'Invitado',v:x[2]===1?1:x[2]===0?0:null}))};if(phase==='done')votDraw();return}
 const f=d.vf;if(!f||!Array.isArray(f.l)||votSeen.has(d.i))return;votSeen.add(d.i);const mine=vot&&vot.mine;vot=null;
 if(!f.l.includes(net.slot)){offline(net.slot>=MP?'La sala se cerró.':mine===0?'Has salido de la sala.':'No votaste a tiempo y saliste de la sala.');return}
 if(f.h){if(/^[a-z]{5}$/.test(f.c))votMove(f)}else votMsg=f.go?'':'No hubo mayoría para la revancha. La sala sigue abierta.'}
/* el anfitrión se fue: uno abre la sala nueva y el resto entra sin tocar nada */
async function votMove(f){const my=++votMv,me=net.slot===f.h,spec=net.spec,c=f.c,ok=()=>my===votMv&&(net.role?net.code===c:state!=='play'),TX='El anfitrión salió. Pasando la sala a otro jugador…';offline('');nmsg(TX);
 if(me){for(const k of VOTK)if(f.k&&VOTC[k](f.k[k]))cfg[k]=f.k[k];await goOnline('h',c,{pub:!!f.p});const t=vnow(),n=clamp(f.n|0,1,15)-1;while(ok()&&net.role&&net.peers.size<n&&vnow()-t<12000)await vsl(150);await vsl(500);if(!ok()||!net.role)return;
  if(f.go&&[...net.peers.values()].some(p=>p.slot<MP)&&state!=='play'){startMatch();return}if(state!=='play'){nmsg('Ahora tú llevas la sala. Puedes empezar cuando quieras.');drawMenu()}return}
 for(let i=0;i<7&&ok();i++){await vsl(i?900:1300);if(!ok()||net.role)return;goOnline('g',c,{spec});nmsg(TX);const t=vnow();while(ok()&&net.role&&!net.ok&&vnow()-t<6000)await vsl(120);if(net.ok||!ok())return;if(net.role)offline('');nmsg(TX)}
 if(ok()&&!net.role)nmsg('No se pudo entrar en la sala nueva. Pide el código a tus amigos.')}
function votDraw(){const on=!!vot&&!!net.role,L=votL(),B=$('vota'),sp=net.role==='g'&&net.slot>=MP,mine=!on?null:vot.V?vot.V.get('yo').v:vot.mine??null;B.hidden=!on;$('again').hidden=sp;$('tosala').hidden=net.role!=='h';
 const s=!on?0:Math.max(0,Math.ceil(vot.V?VOTT-(vnow()-vot.at)/1000:(vot.s??VOTT)-(vnow()-vot.at)/1000)),k=JSON.stringify([on,s,L,mine,sp,on&&vot.fin]);if(k===votKey)return;votKey=k;
 const c=v=>L.filter(x=>x.v===v).length;$('again').textContent=on?`Revancha (${c(1)})`:'Revancha';$('tomenu').textContent=on?`Salir (${c(0)})`:net.role?'Salir':'Menú';$('again').setAttribute('aria-pressed',mine===1);$('tomenu').setAttribute('aria-pressed',mine===0);if(!on)return;
 $('vseg').textContent=s+' s';$('vlist').replaceChildren(...L.map(x=>{const li=document.createElement('li'),n=document.createElement('span'),e=document.createElement('b');n.setAttribute('translate','no');n.textContent=x.n;e.textContent=x.v===1?'Revancha':x.v===0?'Salir':'…';li.className=x.v===1?'si':x.v===0?'no':'';li.style.setProperty('--c',PC[x.slot]||'#fff');li.append(n,e);return li}));
 $('vhint').textContent=mine===0&&vot.V?'Sales cuando termine la votación.':sp?'Votan los que juegan. Tú sigues mirando.':'Con mayoría hay revancha para quienes la votaron. Los demás salen.'}
setInterval(votTick,250);
