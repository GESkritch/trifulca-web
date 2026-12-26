/* Privacidad y copia de seguridad.
   Modo privado (cfg.prv): no se entra al salón, así que nadie te ve en la lista ni recibe tu IP; se juega solo con código.
   Expulsar: solo el anfitrión. Cierra la conexión y no deja volver desde la misma dirección mientras dure la sala (red.js, kick).
   Copia: un texto con nombre, controles, ajustes y amigos. Lo que se recupera se revisa campo por campo: puede venir de cualquiera. */
const COP='TRIFULCA1:',b64u=s=>{let r='';for(const x of te.encode(s))r+=String.fromCharCode(x);return btoa(r)};
const copMake=()=>{const c={...cfg};delete c.ban;return COP+b64u(JSON.stringify({c,k:keys}))};
const soloNum=(o,n=0)=>{const r={};if(!o||typeof o!=='object'||Array.isArray(o)||n>3)return r;for(const[k,v]of Object.entries(o).slice(0,40)){if(!/^[\w .:()&,-]{1,120}$/.test(k)||['__proto__','constructor','prototype'].includes(k))continue;if(Number.isFinite(v)||v===null||typeof v==='boolean')r[k]=v;else if(Array.isArray(v)){if(v.length<9&&v.every(Number.isFinite))r[k]=[...v]}else if(typeof v==='object')r[k]=soloNum(v,n+1)}return r};
/* devuelve {c,k} limpio, o null si no es una copia válida */
function copRead(s){let d;try{s=String(s).replace(/\s+/g,'');if(!s.startsWith(COP)||s.length>60000)return null;d=JSON.parse(td.decode(Uint8Array.from(atob(s.slice(COP.length)),x=>x.charCodeAt(0))))}catch(e){return null}
 if(!d||typeof d!=='object'||!d.c||typeof d.c!=='object')return null;const o=d.c,c={},R={...VOTC,mode:v=>MODE.some(m=>m[0]===v),players:v=>[1,2,3,4].includes(v),lang:v=>v==='es'||v==='en',tut:v=>v===0||v===1,cam:v=>v===0||v===1||v===2,best:v=>Number.isInteger(v)&&v>=0&&v<1e6,tpo:v=>Number.isFinite(v)&&v>=.1&&v<=1};
 for(const k in R)if(k in o&&R[k](o[k]))c[k]=o[k];for(const k of['snd','mus','shk','gore','chat','chatOn','prv'])if(typeof o[k]==='boolean')c[k]=o[k];
 if(Array.isArray(o.ch)&&o.ch.length===4&&o.ch.every(x=>Number.isInteger(x)&&x>=0&&x<8))c.ch=[...o.ch];c.user=cleanName(o.user);
 if(FCR.test(o.fsec||''))c.fsec=o.fsec;if(Array.isArray(o.fr))c.fr=o.fr.filter(f=>f&&typeof f.s==='string'&&FCR.test(f.s)).slice(0,60).map(f=>({s:f.s,n:cleanName(f.n)||'Amigo',h:'',p:f.p?1:0}));c.frv=0;c.frx=Array.isArray(o.frx)?o.frx.filter(x=>typeof x==='string'&&FCR.test(x)).slice(-50):[];
 if(o.log)c.log=logClean(o.log);if(o.tp)c.tp=soloNum(o.tp);if(o.pm)c.pm=soloNum(o.pm);
 const D=DEFK(),k=Array.isArray(d.k)&&d.k.length===2?D.map((x,i)=>{const r={...x},q=d.k[i];if(q&&typeof q==='object')for(const a in x)if(Array.isArray(q[a])&&q[a].length<5&&q[a].every(z=>typeof z==='string'&&/^\w{1,24}$/.test(z)))r[a]=[...q[a]];return r}):null;return{c,k}}
const copMsg=s=>{$('copm').textContent=s};
$('copmk').onclick=async()=>{const s=copMake();$('copt').value=s;try{await navigator.clipboard.writeText(s);copMsg('Copia lista y copiada. Pégala en un lugar seguro, como una nota tuya.')}catch(e){$('copt').select();copMsg('Copia lista. Selecciona todo el texto y cópialo.')}};
$('copgo').onclick=()=>{const b=$('copgo'),r=copRead($('copt').value);if(!r){b.dataset.ok='';b.textContent='Recuperar';copMsg('Pega aquí una copia completa. Empieza por TRIFULCA1.');return}
 if(!b.dataset.ok){b.dataset.ok=1;b.textContent='¿Reemplazar todo?';copMsg('Se cambiarán tu nombre, controles, ajustes y amigos de este equipo por los de la copia.');return}
 if(net.role)offline('');salonStop();cfg={...cfg,...r.c};if(r.k)keys=r.k;save();copMsg('Listo. Abriendo de nuevo…');setTimeout(()=>location.reload(),500)};
$('copt').oninput=()=>{const b=$('copgo');b.dataset.ok='';b.textContent='Recuperar'};
/* modo privado */
function prvSet(v){cfg.prv=!!v;save();salonStop();salon.list=[];if(!cfg.prv)salonStart();drawSalon();drawMenu();drawFr()}
/* código de amigo nuevo: los amigos de la lista reciben una solicitud con el código nuevo */
$('fnew').onclick=async()=>{const b=$('fnew');if(!b.dataset.ok){b.dataset.ok=1;b.textContent='¿Cambiarlo?';$('fmsg').textContent='El código viejo dejará de servir. Tus amigos de la lista recibirán una solicitud; quita antes a quien no quieras.';return}
 b.dataset.ok='';b.textContent='Cambiar código';cfg.fsec=frNew();cfg.fr=cfg.fr.map(f=>({...f,p:1}));frHr=0;frOut=[];frMsgs=[];frCache.clear();save();await frStart();$('fmsg').textContent='Código nuevo listo.'};
/* expulsar */
const kickL=()=>net.role==='h'&&net.t&&net.t.kick?[...net.peers].filter(([,p])=>!p.downAt).sort((a,b)=>a[1].slot-b[1].slot):[];
function kickOut(id){const p=net.peers.get(id);if(!p||net.role!=='h'||!net.t.kick)return;net.t.kick(id);p.downAt=-1e9;netTick();if(net.role)nmsg(p.n+' ya no está en la sala.');kickDraw()}
function kickDraw(){const L=kickL(),k=L.map(([id,p])=>id+p.n+p.slot).join();for(const e of document.querySelectorAll('.kicks')){e.hidden=!L.length;if(e.dataset.k===k)continue;e.dataset.k=k;const u=document.createElement('ul');u.append(...L.map(([id,p])=>{const li=document.createElement('li'),n=document.createElement('span'),b=document.createElement('button');n.translate=false;n.textContent=p.n;b.textContent='Expulsar';b.onclick=()=>{if(b.dataset.ok)kickOut(id);else{b.dataset.ok=1;b.textContent='¿Expulsar?'}};li.append(n,b);return li}));e.querySelector('ul').replaceWith(u)}}
setInterval(kickDraw,700);
for(const[a,c]of Object.entries({'Modo privado':'Private mode','No apareces en la lista ni ves las salas públicas o a tus amigos conectados. Entras solo con código.':'You are not listed and cannot see public rooms or friends online. You join by code only.',
 'Modo privado: no apareces en la lista':'Private mode: you are not listed','Estás en modo privado. Entra con un código o cámbialo en Configuración.':'You are in private mode. Join with a code or change it in Settings.','Estás en modo privado: la sala no se puede publicar.':'You are in private mode: the room cannot be public.',
 'Para jugar, los equipos se conectan entre sí. Quien esté en la sala podría averiguar tu dirección IP: con desconocidos, tenlo en cuenta.':'To play, devices connect to each other. Anyone in the room could find out your IP address: keep it in mind with strangers.',
 'Expulsar':'Kick','¿Expulsar?':'Kick out?','Expulsar de la sala':'Kick from the room','El anfitrión te sacó de la sala.':'The host removed you from the room.',
 'Copia de seguridad':'Backup','Guarda tu nombre, controles, ajustes y amigos en un texto, para recuperarlos aquí o en otro equipo. Incluye tu código de amigo: no se la pases a nadie.':'Save your name, controls, settings and friends as text, to restore them here or on another device. It includes your friend code: do not share it.',
 'Crear copia':'Create backup','Recuperar':'Restore','¿Reemplazar todo?':'Replace everything?','Texto de la copia':'Backup text','Aquí aparece tu copia, o pega una para recuperarla':'Your backup appears here, or paste one to restore it',
 'Copia lista y copiada. Pégala en un lugar seguro, como una nota tuya.':'Backup ready and copied. Paste it somewhere safe, like your own notes.','Copia lista. Selecciona todo el texto y cópialo.':'Backup ready. Select all the text and copy it.','Pega aquí una copia completa. Empieza por TRIFULCA1.':'Paste a complete backup here. It starts with TRIFULCA1.',
 'Se cambiarán tu nombre, controles, ajustes y amigos de este equipo por los de la copia.':'Your name, controls, settings and friends on this device will be replaced by the ones in the backup.','Listo. Abriendo de nuevo…':'Done. Reopening…',
 'Cambiar código':'Change code','¿Cambiarlo?':'Change it?','El código viejo dejará de servir. Tus amigos de la lista recibirán una solicitud; quita antes a quien no quieras.':'The old code will stop working. Friends on your list will get a request; first remove anyone you do not want.','Código nuevo listo.':'New code ready.'}))EN.set(a,c);
TXP.push([/^(.+) ya no está en la sala\.$/,'$1 is no longer in the room.']);
