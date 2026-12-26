/* Salón: quién está conectado y qué salas públicas hay. No hay servidor propio: el primero que entra atiende el
   directorio (una conexión PeerJS con nombre fijo) y los demás se conectan a él; si se va, otro toma su lugar.
   El usuario es solo un apodo, sin contraseña: no prueba quién es nadie. Los códigos privados nunca se envían aquí. */
const salon={on:false,lead:false,peer:null,conn:null,C:new Map,list:[],ok:false,fail:0,rx:0,gen:0,alt:false,altN:0,altT:0,id:[...crypto.getRandomValues(new Uint8Array(6))].map(x=>x.toString(16).padStart(2,'0')).join(''),last:''},SALON=NETID+'salon';
const cleanName=s=>(typeof s==='string'?s:'').slice(0,80).normalize('NFC').replace(/[^\p{L}\p{N}_ .-]/gu,'').replace(/\s+/g,' ').trim().slice(0,20).replace(/^.+$/,n=>hasBad(n)?'Player':n);
const uname=()=>{const m=salon.list.find(p=>p.i===salon.id);return m?m.n:cleanName(cfg.user)};
function mePkt(){const o={i:salon.id,n:cleanName(cfg.user),s:state==='play'?2:net.role?1:0};if(frMe&&frPr){o.h=frMe;o.k=frPr}if(frOut.length)o.q=frOut;if(net.role==='h'&&net.pub&&net.t){const P=[...net.peers.values()];o.r={c:net.code,m:cfg.mode,p:1+P.filter(p=>p.slot<MP).length,v:P.filter(p=>p.slot>=MP).length,g:state==='play'?1:0}}return o}
/* todo lo que llega de otros se revisa antes de usarlo */
function salonRow(d){if(!d||typeof d!=='object')return null;const n=cleanName(d.n),i=String(d.i||'').replace(/[^a-z0-9]/g,'').slice(0,12);if(!n||!i)return null;const o={i,n,s:clamp(d.s|0,0,2)},r=d.r;if(typeof d.h==='string'&&typeof d.k==='string'&&/^[0-9a-f]{16}$/.test(d.h)&&/^[0-9a-f]{16}$/.test(d.k)){o.h=d.h;o.k=d.k}if(Array.isArray(d.q)){const q=d.q.slice(0,3).filter(x=>x&&typeof x.t==='string'&&typeof x.d==='string'&&/^[0-9a-f]{16}$/.test(x.t)&&/^[A-Za-z0-9+/=]{20,300}$/.test(x.d)).map(x=>({t:x.t,d:x.d}));if(q.length)o.q=q}
 if(r&&typeof r.c==='string'&&/^[a-z]{5}$/.test(r.c)&&MODE.some(m=>m[0]===r.m))o.r={c:r.c,m:r.m,p:clamp(r.p|0,1,MP),v:clamp(r.v|0,0,9),g:r.g?1:0};return o}
function salonSet(L){const seen={},out=[];for(const p of L.map(salonRow).filter(Boolean).sort((a,b)=>a.i<b.i?-1:1).slice(0,200)){if(out.some(o=>o.i===p.i))continue;const k=p.n.toLowerCase();seen[k]=(seen[k]||0)+1;if(seen[k]>1)p.n=p.n.slice(0,18)+seen[k];out.push(p)}salon.list=out;salon.ok=true;salon.fail=0;drawSalon();frRead(out)}
const peerLib=()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{const e=document.createElement('script');e.src='js/lib/peerjs.min.js';e.onload=ok;e.onerror=no;document.head.append(e)});
function salonStop(){salon.gen++;salon.on=salon.ok=salon.lead=false;salon.C.clear();salon.conn=null;const p=salon.peer;salon.peer=null;if(p)try{p.destroy?p.destroy():p.leave()}catch(e){}}
function salonRetry(g,ms){if(g!==salon.gen)return;salonStop();salon.fail++;if(salon.fail>2)salon.list=[];drawSalon();const n=salon.gen;setTimeout(()=>{if(n===salon.gen)salonStart()},(ms??rnd(400,2200))+Math.min(20000,salon.fail*1500))}
const salonAll=()=>[mePkt(),...[...salon.C.values()].map(c=>c.d)];
function salonCast(){const L=salonAll();salonSet(L);for(const k of salon.C.keys())if(k.open)try{k.send({l:L})}catch(e){}}
/* si PeerJS falla, el salón se muda al respaldo (respaldo.js); desde ahí prueba cada tanto si PeerJS volvió, para que todos terminen en el mismo sitio */
const salonPeer=id=>salon.alt?new PeerR(id):id?new Peer(id,RTC):new Peer(RTC);
function salonCambia(e,g){if(g!==salon.gen||!peerCaido(e))return false;salon.alt=!salon.alt;if(salon.alt){salon.altN++;salon.altT=performance.now()+Math.min(600,45*salon.altN)*1000}salonRetry(g,rnd(200,900));return true}
function salonGuard(P,g){setTimeout(()=>{if(g===salon.gen&&salon.peer===P&&!P.open&&!P.destroyed)salonCambia({type:'network'},g)},10000)}
async function salonVuelve(){salon.altT=performance.now()+45000;const g=salon.gen;try{const r=await fetch('https://0.peerjs.com/peerjs/id?ts='+Date.now(),{cache:'no-store'});if(!r.ok||g!==salon.gen||!salon.alt)return;salon.alt=false;salonRetry(g,rnd(200,900))}catch(e){}}
async function salonStart(){
 if(salon.on||cfg.prv||!cleanName(cfg.user))return;salon.on=true;salon.last='';const g=++salon.gen,live=()=>g===salon.gen;drawSalon();
 try{
  if(window.claude&&window.claude.use){const room=await window.claude.use('room');if(!room)throw 0;const R=await room.join(SALON);if(!live()){R.leave().catch(()=>{});return}
   salon.peer={leave:()=>R.leave().catch(()=>{}),push:d=>R.presence({u:d}).catch(()=>{})};R.onPeers(c=>{if(live()){const O=c.peers.filter(p=>!p.sameTab&&p.presence.u);salonSet([mePkt(),...O.map(p=>p.presence.u)]);}},()=>salonRetry(g));salonTick();return}
  await peerLib();if(!live())return;
  const P=salon.peer=salonPeer(SALON);salonGuard(P,g);
  P.on('open',()=>{if(!live()){P.destroy();return}salon.lead=true;salonCast()});
  /* límites: conexiones abiertas, un mensaje cada 300 ms y nadie puede usar la ficha de otro */
  let nk=0;P.on('connection',k=>{if(!live())return;if(nk>220){k.on('open',()=>k.close());return}nk++;k.on('close',()=>nk--);k.on('data',d=>{const v=salon.C.get(k),now=performance.now();if(now-(k.t0??-1e9)<300)return;k.t0=now;
   const r=salonRow(d);if(!r||!v&&salon.C.size>150||r.i===salon.id)return;for(const[q,o]of salon.C)if(q!==k&&o.d.i===r.i){if(now-o.at<9000)return;salon.C.delete(q)}salon.C.set(k,{...v,d:r,at:performance.now()});salonCast()});k.on('close',()=>{if(salon.C.delete(k)&&live())salonCast()});k.on('error',()=>{})});
  P.on('error',e=>{if(!live())return;if(e.type==='unavailable-id'){P.destroy();salonFollow(g)}else if(salonCambia(e,g))return;else if(!salon.lead)salonRetry(g)});
  P.on('disconnected',()=>{if(live()&&salon.lead&&!P.destroyed)salonRetry(g,300)})
 }catch(e){salonRetry(g,8000)}}
function salonFollow(g){const live=()=>g===salon.gen;if(!live())return;const P=salon.peer=salonPeer();salonGuard(P,g);
 P.on('open',()=>{if(!live()){P.destroy();return}const k=salon.conn=P.connect(SALON,{reliable:true,serialization:'json'});salon.rx=performance.now();
  k.on('open',()=>{salon.rx=performance.now();salonTick()});k.on('data',d=>{if(live()&&d&&Array.isArray(d.l)){salon.rx=performance.now();salonSet(d.l)}});k.on('close',()=>salonRetry(g));k.on('error',()=>salonRetry(g))});
 P.on('error',e=>{if(!salonCambia(e,g))salonRetry(g)})}
/* latido: avisa al cambiar de estado y cada 5 s */
let salonN=0;function salonTick(){if(!salon.on)return;if(salon.alt&&performance.now()>salon.altT)salonVuelve();const m=mePkt(),s=JSON.stringify(m),t=performance.now(),due=++salonN%5===0||s!==salon.last;
 if(salon.lead){let c=0;for(const[k,v]of salon.C)if(t-v.at>20000){salon.C.delete(k);try{k.close()}catch(e){}c=1}if(due||c){salon.last=s;salonCast()}}
 else if(salon.conn){if(t-salon.rx>16000){salonRetry(salon.gen);return}if(due&&salon.conn.open){salon.last=s;salon.conn.send(m)}}
 else if(salon.peer&&salon.peer.push&&s!==salon.last){salon.last=s;salon.peer.push(m)}}
setInterval(salonTick,1000);
/* un celular en segundo plano se congela: que otro atienda el directorio */
document.addEventListener('visibilitychange',()=>{if(!coarse)return;if(document.hidden){if(salon.lead)salonStop()}else if(!salon.on)salonStart()});
addEventListener('pagehide',salonStop);
function drawSalon(){const u=cleanName(cfg.user),L=salon.list,n=L.length;chatDraw();$('ulog').hidden=!!u;$('uin').hidden=!u;$('uout').hidden=!!cgUser;if(!u){$('rooms').innerHTML='';return}
 $('uname').textContent=uname();$('ucnt').textContent=cfg.prv?'Modo privado: no apareces en la lista':salon.ok?n===1?'1 persona conectada (tú)':n+' personas conectadas':salon.fail>1?'Sin conexión con el salón. Reintentando…':'Conectando…';
 $('ulist').innerHTML=salon.ok?L.slice(0,40).map(p=>`<li><b translate="no">${p.n}</b> ${p.i===salon.id?'(tú)':['en el menú','en una sala','jugando'][p.s]}</li>`).join('')+(n>40?`<li>y ${n-40} más</li>`:''):'';
 const Q=L.filter(p=>p.r&&p.i!==salon.id);$('rooms').innerHTML=(Q.length?Q.map(p=>`<div class="room"><div><b>Sala de ${p.n}</b><small>${MODE.find(m=>m[0]===p.r.m)[1]} · ${p.r.p} de 8${p.r.v?` · ${p.r.v} mirando`:''} · ${p.r.g?'en partida':'esperando'}</small></div>${p.r.p<MP?`<button data-c="${p.r.c}">Jugar</button>`:''}<button data-c="${p.r.c}" data-v="1">Mirar</button></div>`).join(''):`<small>${cfg.prv?'Estás en modo privado. Entra con un código o cámbialo en Configuración.':salon.ok?'Ahora no hay ninguna. ¡Crea la primera!':'Buscando…'}</small>`)}
$('ulog').onsubmit=e=>{e.preventDefault();const n=cleanName($('uinp').value);if(n==='Player'&&hasBad($('uinp').value)){$('uerr').textContent='Elige otro nombre.';return}if(n.length<2){$('uerr').textContent='Usa de 2 a 12 letras o números.';return}$('uerr').textContent='';cfg.user=n;save();salonStart();drawSalon();drawMenu()};
$('uout').onclick=()=>{salonStop();salon.list=[];$('uinp').value=cfg.user||'';cfg.user='';save();drawSalon();$('uinp').focus()};
$('rooms').onclick=e=>{const b=e.target.closest('button');if(b)enterRoom(b.dataset.c,!!b.dataset.v)};
const needUser=()=>{if(cleanName(cfg.user))return false;nmsg('Primero elige tu nombre aquí arriba.');$('uinp').focus();return true};
function enterRoom(c,spec){if(needUser())return;audio();if(ac)ac.resume();goOnline('g',c,{spec})}
