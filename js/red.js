/* ---------- en línea ----------
   Hasta 8 personas (MP) y 8 mirando. El anfitrión simula y difunde paquetes binarios pequeños (20 a 60 por segundo): lo que se mueve va siempre;
   cajas, objetos, fuego y marcador solo cuando cambian. Las balas viajan al nacer y cada equipo las continúa.
   El invitado predice su luchador y sus disparos. En Claude viaja por la sala de la página; en el archivo suelto, por
   WebRTC con un canal sin reenvíos, para que un paquete perdido no frene a los siguientes. */
/* prefijo de salas y salón, igual en web, aplicación y CrazyGames para que todos jueguen juntos: sube con cada cambio de formato; las pruebas en localhost no se mezclan con la gente */
const NETID='trifulca20-'+(/^(localhost|127\.)/.test(location.hostname)?'prueba-':'');
/* jugadores por sala; los huecos de MP en adelante son de quienes miran */
const MP=8,GS=[1,2,3,4,5,6,7],FMAX=12,none8=()=>Array(MP).fill('');
const net={role:null,ok:false,t:null,code:'',slot:0,peers:new Map(),lob:Array(MP).fill(-1),lastRx:0,downAt:0,sent:0,n:0,rxN:-1,rd:null,evSeen:null,cb:null,gapM:33,rxT:0,dv:0,ex:0,ping:0,bytes:0,max:0,spec:false,pub:false,names:none8(),eyes:0};
let uid=0,pred=false,evs=[],evN=0,evMute=false,evOwn=-1,seq=0,hist=[],cnt=ACT.map(()=>0),lastI={},lastKey='',matchN=0,seen=new Set,sentT=[];
const PC=['#ff6f5c','#35d0ba','#ffe45c','#c79bff','#6fb0ff','#a4e05a','#ff9f40','#ff9fd6'];
const nid=()=>uid=uid%65000+1,guest=()=>net.role==='g'&&state==='play',R0=Math.round;
const te=new TextEncoder,td=new TextDecoder;
function enc(n=6000){const b=new Uint8Array(n),v=new DataView(b.buffer);let o=0;const cl=(x,a,z)=>x>a?(x<z?Math.round(x):z):a;return{
 u8(x){v.setUint8(o,cl(x,0,255));o++},i8(x){v.setInt8(o,cl(x,-128,127));o++},u16(x){v.setUint16(o,cl(x,0,65535));o+=2},i16(x){v.setInt16(o,cl(x,-32768,32767));o+=2},
 u32(x){v.setUint32(o,x>>>0);o+=4},f32(x){v.setFloat32(o,x);o+=4},raw(a){b.set(a,o);o+=a.length},str(s){const a=te.encode(String(s)).slice(0,60);this.u8(a.length);this.raw(a)},get n(){return o},out:()=>b.slice(0,o)}}
function dec(b){const v=new DataView(b.buffer,b.byteOffset,b.byteLength);let o=0;return{
 u8:()=>v.getUint8(o++),i8:()=>v.getInt8(o++),u16(){o+=2;return v.getUint16(o-2)},i16(){o+=2;return v.getInt16(o-2)},u32(){o+=4;return v.getUint32(o-4)},f32(){o+=4;return v.getFloat32(o-4)},
 raw(n){if(o+n>b.length)throw new RangeError;o+=n;return b.subarray(o-n,o)},str(){return td.decode(this.raw(this.u8()))},get left(){return b.length-o}}}
const b64=a=>{let s='';for(const x of a)s+=String.fromCharCode(x);return btoa(s)},un64=s=>Uint8Array.from(atob(String(s).slice(0,9000)),c=>c.charCodeAt(0));

/* servidores STUN: solo sirven para que cada equipo averigüe su dirección. Los repetidores (TURN) que trae PeerJS por defecto ya no existen */
const RTC={config:{iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}],sdpSemantics:'unified-plan'}};
/* dirección del otro lado de una conexión; solo se usa para que un expulsado no vuelva a entrar, y no se guarda */
const kAddr=k=>{try{return[...k.peerConnection.remoteDescription.sdp.matchAll(/^a=candidate:\S+ \d+ \S+ \d+ (\S+) /gm)].map(m=>m[1].toLowerCase()).filter(a=>!/\.local$|^(10|127|192\.168|172\.(1[6-9]|2\d|3[01])|169\.254)\.|^(fe80|f[cd])|^::1$/.test(a))}catch(e){return[]}},kName=k=>'n:'+cleanName((k.metadata||{}).n).toLowerCase();
/* transporte: h.up(id)→hueco 1..15 (0 = llena), h.left(id), h.msg(id,bytes,hueco), h.fail(texto) */
async function transport(role,code,h,info={}){
 if(window.claude&&window.claude.use){
  const room=await window.claude.use('room');if(!room)throw new Error('room');
  const R=await room.join(NETID+code),known=new Map,to={},told=new Set;let last=null,mine=[],ct;
  const push=p=>R.presence(p).catch(()=>{});
  const off=R.onPeers(c=>{const me=c.peers.find(x=>x.sameTab),L=c.peers.filter(x=>!x.sameTab&&x.presence.r===(role==='h'?'g':'h'));
   if(role==='h'){let ch=0;for(const id of known.keys())if(!L.some(x=>x.peer===id)){known.delete(id);delete to[id];ch=1;h.left(id)}
    let full=null;for(const p of L){if(!known.has(p.peer)){const s=h.up(p.peer,p.presence);if(!s){full=1;continue}known.set(p.peer,null);to[p.peer]=s;ch=1}
     const d=p.presence.d;if(typeof d==='string'&&d!==known.get(p.peer)){known.set(p.peer,d);h.msg(p.peer,un64(d))}
     if(Array.isArray(p.presence.c))for(const m of p.presence.c.slice(-2))if(m&&!told.has(m.i)){told.add(m.i);h.chat(p.peer,m)}}
    if(ch||full)push({to:{...to},full});return}
   const p=L.find(x=>me&&x.presence.to&&x.presence.to[me.peer])||L[0];if(!p){if(last){last=null;h.left('h')}return}
   const s=me&&p.presence.to?p.presence.to[me.peer]|0:0;if(!s){if(p.presence.full&&!last)h.fail('Esa sala ya está completa.');return}
   if(!last){last=' ';h.up('h')}const d=p.presence.d;if(typeof d==='string'&&d!==last){last=d;h.msg('h',un64(d),s)}if(Array.isArray(p.presence.c))for(const m of p.presence.c.slice(-2))h.chat('h',m)},()=>h.fail('Se perdió la conexión con la sala.'));
  push({r:role,...info});
  return{max:2750,gap:32,keep:220,send:b=>push({d:b64(b)}),say(m){mine=[...mine,m].slice(-2);push({c:mine});clearTimeout(ct);ct=setTimeout(()=>push({c:mine=[]}),4000)},close(){clearTimeout(ct);off();R.leave().catch(()=>{})}}}
 await peerLib();
 return new Promise((ok,mal)=>{const id=NETID+'sala-'+code,C=new Map,no=new Set;let P=null,Q=null,opened=false,cerrado=false,tFail=0,vig=0;
  const drop=k=>{if(C.delete(k))h.left(k.kid)};
  const fuera=k=>{try{k.send({kick:1})}catch(e){}setTimeout(()=>k.close(),400)};
  let kn=0;const use=k=>{/* el número de cada invitado lo pone el anfitrión: el que trae la conexión lo elige el otro lado */k.kid=role==='h'?'i'+(++kn):'h';k.on('open',()=>{const kid=k.kid;if(role==='h'&&[...C.keys()].some(q=>q!==k&&q.peer===k.peer)){k.close();return}const s=h.up(kid,k.metadata||{});
    if(role==='h'&&!s){k.send({full:1});setTimeout(()=>k.close(),800);return}
    if(no.size)for(const q of[0,900,3000])setTimeout(()=>{if(C.has(k)&&[kName(k),...kAddr(k)].some(a=>no.has(a))){fuera(k);drop(k)}},q);
    const c={k,s,f:null},rx=b=>{b=new Uint8Array(b);if(b.length<2||b.length>9000)return;if(role==='h'){const t=performance.now();if(!(t-c.t0<1000)){c.t0=t;c.n0=0}if(++c.n0>400)return}role==='h'?h.msg(kid,b):h.msg(kid,b.subarray(1),b[0])};C.set(k,c);
    try{const f=k.peerConnection.createDataChannel('rapido',{negotiated:true,id:100,ordered:false,maxRetransmits:0});f.binaryType='arraybuffer';f.onmessage=e=>e.data instanceof ArrayBuffer&&rx(e.data);c.f=f}catch(e){}
    c.rx=rx});
   k.on('data',d=>{if(role==='h'){/* freno: nadie necesita mandar tanto */const t=performance.now();if(!(t-k.t0<1000)){k.t0=t;k.n0=0}if(++k.n0>120)return}if(role==='g'&&d&&d.kick){h.fail('El anfitrión te sacó de la sala.');return}if(role==='g'&&d&&d.full){h.fail('Esa sala ya está completa.');return}if(d&&d.c){if(C.has(k))h.chat(k.kid,d.c);return}const c=C.get(k);if(c&&d&&typeof d.d==='string')try{c.rx(un64(d.d))}catch(e){}});
   k.on('close',()=>drop(k));k.on('error',()=>drop(k))};
  const entra=p=>use(p.connect(id,{reliable:true,serialization:'json',metadata:info}));
  const listo=()=>{if(opened)return;opened=true;
   ok({max:1150,gap:28,keep:125,rtc:true,send(b){for(const c of C.values()){let m=b;if(role==='h'){m=new Uint8Array(b.length+1);m[0]=c.s;m.set(b,1)}
     try{if(c.f&&c.f.readyState==='open'){if(c.f.bufferedAmount<6000)c.f.send(m)}else if(c.k.open&&(c.n=(c.n||0)+1)%3===0)c.k.send({d:b64(m)})}catch(e){}}},say(m){for(const c of C.values())if(c.k.open)try{c.k.send({c:m})}catch(e){}},kick(id){for(const k of C.keys())if(k.kid===id){for(const a of[kName(k),...kAddr(k)])no.add(a);fuera(k);C.delete(k);return}},close(){cerrado=true;clearTimeout(tFail);clearInterval(vig);P.destroy();if(Q)Q.destroy()}})};
  /* segundo camino (respaldo.js): solo se abre si PeerJS falla, o si el invitado no encuentra ahí la sala (puede que al anfitrión le fallara) */
  const plan2=()=>{if(Q||cerrado)return;Q=new PeerR(role==='h'?id:null);
   Q.on('open',()=>{if(role==='g')entra(Q);listo()});Q.on('connection',use);
   Q.on('error',e=>{if(cerrado)return;if(role==='h'&&opened){/* la sala sigue abierta por PeerJS: reintenta */Q.destroy();setTimeout(()=>{Q=null;if(!P.open)plan2()},15000);return}
    if(e.type==='peer-unavailable'||opened)h.fail('No hay ninguna sala con ese código.');else{Q.destroy();mal(e)}})};
  /* PeerJS puede tardar en caer sin avisar: a los 7 s se prueba el otro camino */
  const cae=()=>{if(!opened&&!Q){P.destroy();plan2()}};tFail=setTimeout(cae,7000);
  P=role==='h'?new Peer(id,RTC):new Peer(RTC);
  P.on('open',()=>{clearTimeout(tFail);if(Q||opened)return;if(role==='g')entra(P);listo()});
  P.on('connection',use);
  /* vigía: PeerJS no siempre avisa cuando se corta. Reconecta con calma y, si pasan 4 s, el anfitrión abre también el otro camino */
  let mal0=0,rint=0;vig=setInterval(()=>{if(P.destroyed||!opened)return;if(P.open){mal0=rint=0;return}const t=performance.now();mal0=mal0||t;if(role==='h'&&t-mal0>4000)plan2();
   if(t>rint){rint=t+Math.min(30000,6000+(t-mal0)/4);try{if(!P.disconnected)P.disconnect();P.reconnect()}catch(e){}}},1000);
  P.on('error',e=>{if(e.type==='peer-unavailable')plan2();else if(!opened){if(peerCaido(e))cae();else if(!Q){clearTimeout(tFail);P.destroy();mal(e)}}})})}
const nmsg=s=>{$('nmsg').textContent=s};
/* nombres de los jugadores (hueco 0..7) y cuántos miran */
const nameOf=(h,c)=>net.role&&net.names[h]||'J'+(h+1)+' '+ROSTER[c].n;
function netNames(){if(net.role!=='h')return;const P=[...net.peers.values()];net.names=[uname(),...GS.map(s=>{const p=P.find(p=>p.slot===s);return p?p.n:''})];net.eyes=P.filter(p=>p.slot>=MP).length}
const names=(w)=>{netNames();w.u8(net.eyes);for(const s of net.names)w.str(s||'')},rnames=(r,c)=>{net.eyes=c;net.names=none8().map(()=>cleanName(r.str()))};
async function goOnline(role,code,opt={}){
 if(net.role)return;Object.assign(net,{role,code,ok:false,rxN:-1,rd:null,evSeen:null,cb:null,gapM:33,rxT:0,dv:0,ex:0,lastRx:performance.now(),downAt:0,n:0,slot:0,ping:0,lob:Array(MP).fill(-1),spec:!!opt.spec,pub:!!opt.pub,names:none8(),eyes:0});net.peers.clear();const my=net.key={};
 nmsg('Conectando…');drawMenu();
 const live=()=>net.key===my,now=()=>performance.now(),h={
  up(id,inf={}){if(!live())return 0;net.lastRx=now();
   if(role==='g'){net.ok=true;net.downAt=0;if(state!=='play')nmsg('¡Conectado! El anfitrión elige el modo y empieza.');drawMenu();return 1}
   const back=net.peers.get(id);if(back){back.downAt=0;back.lastRx=now();return back.slot}
   const used=[...net.peers.values()].map(p=>p.slot),free=L=>L.find(s=>!used.includes(s)),slot=(inf.v?0:free(GS))||free([8,9,10,11,12,13,14,15]);if(!slot)return 0;
   net.peers.set(id,{slot,ch:slot&7,n:cleanName(inf.n)||'Invitado',lastRx:now(),downAt:0,rem:{last:-1,bits:0,cnt:null,pulse:{},gap:{},ack:0,age:0}});net.ok=true;for(const f of F)if(f.human===slot&&state==='play')f.auto=false;
   if(state!=='play'){nmsg(roomTxt());drawMenu()}return slot},
  left(id){if(!live())return;if(role==='g'){net.downAt=now();return}const p=net.peers.get(id);if(p){p.downAt=now();if(state!=='play'){net.peers.delete(id);net.ok=net.peers.size>0;nmsg(net.ok?roomTxt():'La sala está vacía. Pueden entrar con el mismo código.');drawMenu()}}},
  fail(m){if(live())offline(m)},
  chat(id,d){if(live())chatRoom(net.peers.get(id),d)},
  msg(id,b,slot){if(!live())return;try{if(role==='g'){net.lastRx=now();if(net.slot!==slot){net.slot=slot;if(slot>=MP&&!net.spec){net.spec=true;nmsg('La sala ya tiene 8 jugadores: entras como espectador.')}drawMenu()}rxHost(dec(b))}else{const p=net.peers.get(id);if(p){p.lastRx=net.lastRx=now();rxGuest(p,dec(b))}}}catch(e){if(!(e instanceof RangeError))throw e}}};
 try{const t=await transport(role,code,h,role==='g'?{n:uname(),v:net.spec?1:0}:{});if(!live()){t.close();return}net.t=t;
  if(!net.ok)nmsg(role==='h'?(window.claude?'Pasa el código a tus amigos (hasta 7). Tienen que abrir esta misma página con su cuenta de Claude; invítalos desde Compartir.':net.pub?'Tu sala aparece en la lista pública. También puedes pasar el código.':'Pasa el código a tus amigos. Tienen que abrir esta misma página.'):'Buscando la sala…');
  if(role==='g')setTimeout(()=>{if(live()&&!net.ok)offline('No hay ninguna sala con ese código.')},30000)}
 catch(e){if(live())offline(window.claude?'No se pudo abrir la sala. Todos necesitan iniciar sesión en Claude y tener acceso a esta página.':'No se pudo conectar. Revisa tu internet e inténtalo otra vez.')}}
const roomTxt=()=>{const P=[...net.peers.values()],v=P.filter(p=>p.slot>=MP).length;return'Jugadores: '+(1+P.length-v)+' de 8'+(v?'. Mirando: '+v:'')+'.'};
function offline(m=''){const t=net.t;net.role=null;net.ok=false;net.t=null;net.spec=net.pub=false;net.key=null;net.peers.clear();if(t)try{t.close()}catch(e){}if(state==='play')toMenu();nmsg(m);drawMenu()}
/* teclas propias: en línea valen los dos juegos de teclas */
function localInp(){const a=human(0),b=human(1);for(const k in b)a[k]=a[k]||b[k];return a}
function rxGuest(p,r){
 const ch=r.u8()%8,q=r.u32(),B=r.u16(),bits=B&32767,c=ACT.map(()=>r.u8()),m=p.rem;if(ch!==p.ch){p.ch=ch;if(state!=='play')drawMenu()}
 if(q<m.last&&m.last-q<600)return;m.last=q;
 if(m.cnt)ACT.forEach(([a],i)=>{if(c[i]!==m.cnt[i]){if(!(bits>>i&1))m.pulse[a]=2;else if(m.bits>>i&1)m.gap[a]=1}});
 if(B&32768&&state==='play'){if(!m.cod)doubleHp(F.find(f=>f.human===p.slot));m.cod=1}else m.cod=0;
 m.cnt=c;m.bits=bits;m.ack=q;m.age=0;
 /* qué instante de la pelea estaba viendo al mandar esto: de ahí sale su retraso (rebobina.js) */
 if(r.left>=4&&state==='play'){const l=time-r.f32();if(l>-.1&&l<.6)m.lag=m.lag===undefined?l:m.lag+(l-m.lag)*.1}}
function remoteInp(slot){const o={},p=[...net.peers.values()].find(p=>p.slot===slot);if(!p)return o;const m=p.rem,old=performance.now()-p.lastRx>1000;if(m.age<12)m.age++;
 ACT.forEach(([a],i)=>{if(m.gap[a]>0){m.gap[a]--;o[a]=false}else{o[a]=!old&&!!(m.bits>>i&1)||m.pulse[a]>0;if(m.pulse[a]>0)m.pulse[a]--}});return o}
const GK=Object.keys(GUN),MK=Object.keys(MEL),NK=Object.keys(NADE),KK=['gun','mel','nade','hp'],AK=['puño','patada','arma','llave','gancho','barrida','embestida','cargado','plancha','patadon','onda','mega','cohetazo','remolino','cometa','suplex','terremoto','tormenta','poder','meteoro','codazo','hacha','giro','martillo','aereo','cabezazo','luna','tijera','sombrazo','rafaga','volcan','sierra','bicicleta','taladro','zarpazo','cadena','muro','respiro','voltereta','demoledora','contra','agarre','esfuerzo','paredon','clon','viento','titan','domo'],PH=['intro','fight','rest','over','done'],MODES=['duelo','equipo','superv','versus','jefe','rey'];
const SKIN=()=>Object.keys(SFX),HK=Object.keys(FOOD),idx=(k,id)=>(k==='gun'?GK:k==='mel'?MK:k==='nade'?NK:HK).indexOf(id);

/* sucesos (sonidos, chispas, textos): se codifican una vez y se repiten en unos pocos paquetes por si alguno se pierde */
const rgb=c=>{c=c.slice(1);if(c.length===3)c=[...c].map(x=>x+x).join('');return parseInt(c,16)||0};
function ev(k,...a){if(net.role!=='h'||state!=='play'||evMute||evs.length>150)return;const w=enc(160);w.u8('sptxfb'.indexOf(k));w.u8(evOwn+1);
 if(k==='s')w.u8(SKIN().indexOf(a[0]));
 else if(k==='p'){const[x,y,n,col,sp,vx,vy,g,life,shape,r]=a,C=Array.isArray(col)?col.slice(0,3):[col];w.i16(x);w.i16(y);w.u8(n|shape<<6);w.u8(C.length);for(const c of C){const v=rgb(c);w.u8(v>>16);w.u8(v>>8&255);w.u8(v&255)}w.u8(sp/4);w.i8(vx/8);w.i8(vy/8);w.i8(g/10);w.u8(life*40);w.u8(r*40)}
 else if(k==='t'){w.i16(a[0]);w.i16(a[1]);w.str(a[2]);const v=rgb(a[3]);w.u8(v>>16);w.u8(v>>8&255);w.u8(v&255)}
 else if(k==='x'){w.i16(a[0]);w.i16(a[1]);w.u8(a[2]);w.u8(a[3])}else if(k==='b'){w.i16(a[0]);w.i16(a[1]);w.u8(a[2])}else for(const s of a)w.str(s);
 evs.push({id:++evN,t:performance.now(),b:w.out()})}
function rxEvent(r,play){const k=r.u8(),own=r.u8()-1,mine=own===net.slot,hex=()=>'#'+[r.u8(),r.u8(),r.u8()].map(x=>x.toString(16).padStart(2,'0')).join('');
 if(k===0){const n=SKIN()[r.u8()];if(play&&n&&!mine&&!hitEcho(n))sfx(n)}
 else if(k===1){const x=r.i16(),y=r.i16(),n=r.u8(),C=Array.from({length:Math.min(3,r.u8())},hex),sp=r.u8()*4,o={vx:r.i8()*8,vy:r.i8()*8,g:r.i8()*10,life:r.u8()/40,shape:n>>6,r:r.u8()/40};if(play&&!mine&&C.length)part(x,y,n&63,C,sp,o)}
 else if(k===2){const x=r.i16(),y=r.i16(),s=r.str(),c=hex();if(play)pop(x,y,s,c)}
 else if(k===3){const x=r.i16(),y=r.i16(),R=r.u8(),z=r.u8();if(play){sfx('boom');boomFx(x,y,R,z)}}
 else if(k===4){const a=r.str(),b=r.str(),how=r.str();if(play){const d=F.find(f=>f.name===b);if(d)d.how=how;feed.unshift({a:a||null,b,how,t:0});feed.length=Math.min(4,feed.length)}}
 else if(k===5){const x=r.i16(),y=r.i16(),i=r.u8()%FK.length;if(play)boltFx(x,y,i)}
 else throw new RangeError}

/* secciones que solo viajan al cambiar */
let secs=[];const same=(a,b)=>a&&a.length===b.length&&a.every((x,i)=>x===b[i]);
const SEC=[
 w=>{w.u8(crates.length);for(const c of crates){const m=Math.abs(c.vx)+Math.abs(c.vy)+Math.abs(c.va)*20>12;w.u16(c.u);w.u8(c.k|(m?16:0)|(c.held?32:0)|(c.fly?64:0));w.i16(c.x);w.i16(c.y);w.u8(((c.a/TAU%1+1)%1*256|0)&255);if(m){w.i16(c.vx);w.i16(c.vy);w.i8(c.va*8)}}},
 w=>{const L=items.slice(0,40);w.u8(L.length);for(const i of L){w.u16(i.u);w.u8(KK.indexOf(i.k)|(i.para?8:0)|(i.ground?16:0));w.u8(idx(i.k,i.id));w.i16(i.x);w.i16(i.y);w.i16(i.ground?0:i.vx);w.i16(i.ground?0:i.vy);w.u16((time-i.t+60)*4)}},
 w=>{const L=fires.slice(-40);w.u8(L.length);for(const f of L){w.i16(f.x);w.i16(f.y);w.u16((time-f.t+f.life)*4)}},
 w=>{w.u8(F.length);for(const f of F){w.u16(f.u);w.u16(f.max);w.u8(f.wins);w.u16(f.kills);w.u16(f.dmg)}},
 w=>terrWrite(w),names,w=>gearWrite(w)];
function snapshot(){
 const now=performance.now(),w=enc();w.u8(state==='play'?1:0);w.u32(++net.n);
 if(state!=='play'){w.u8(cfg.ch[0]);for(const s of GS){const p=[...net.peers.values()].find(p=>p.slot===s);w.u8(p?p.ch:255)}names(w);return w.out()}
 const rd=(matchN*100+round)%65536;if(net.secRd!==rd){net.secRd=rd;secs=[]}
 w.u8(MAPS.indexOf(M));w.u8(RU.indexOf(rul())<<2|PH.indexOf(phase)<<4|(dig?128:0));w.u16(rd);w.u8(match.rounds);w.u8(round);w.u8(wave);w.u8(Math.min(255,phaseT*20));w.f32(time);w.u8(Math.max(0,MODES.indexOf(match.mode)));modWrite(w);
 w.u8((paused?1:0)|(slow?2:0)|(sign?4:0)|(banner?8:0));if(sign)w.i16(sign.x);if(banner){w.u8(banner.length);for(const b of banner)w.str(b)}
 {const P=[...net.peers.values()].filter(p=>p.slot<MP);w.u8(P.length);for(const p of P){w.u8(p.slot);w.u32(p.rem.ack);w.u8(p.rem.age)}}
 w.u8(F.length);for(const f of F){w.u16(f.u);w.u8(f.who|(f.human===undefined?0:f.human+1)<<3|(f.face>0?128:0));w.u8(f.team|(f.boss?128:0));w.i16(f.x);w.i16(f.y);w.i16(f.vx);w.i16(f.vy);w.u16(Math.ceil(f.hp));
  w.u8(f.sta??100);w.u8(f.fu>0?Math.max(1,f.fu):0);w.u8(FK.indexOf(f.form)+1);w.u8(f.sty|f.uu<<3|f.ua<<5|(f.dom>0?128:0));w.u16((f.hold?256:0)|(f.blk?512:0)|(f.swim?1024:0)|(f.hc>.2?2048:0)|(f.stun>.06?4096:0)|(f.psn>0?8192:0)|(f.caf>0?16384:0)|(f.clT>0?32768:0)|(f.dead?1:0)|(f.ground?2:0)|(f.climb?4:0)|(f.crouch?8:0)|(f.inv>0?16:0)|(f.flash>0?32:0)|(f.burn>0?64:0)|(f.frz>0?128:0));w.u8(GK.indexOf(f.gun)+1);w.u8(f.ammo);w.u8(MK.indexOf(f.mel)+1);w.u8(f.uses);w.u8(NK.indexOf(f.nade)<<4|Math.min(15,f.nq));
  w.u8(f.ko*100);w.u8(f.rollT*100);w.i8(f.aim*80);w.u8(f.atk?AK.indexOf(f.atk.k)*3+(f.atk.n||0)+1:0);w.u8(f.atk?f.atk.t*100:0);w.u8(f.charge*200);{const rm=f.remT>0&&F.includes(f.remB),q=rm?f.remB:f.cbT>0?f.cbS:null;w.u8(q?F.indexOf(q)+1|Math.min(7,f.cbN)<<4|(rm?128:0):0)}}
 lanceWrite(w);
 const S=shots.filter(s=>s.w.sync||s.t<(net.t&&net.t.rtc?.11:.2)).slice(-32);w.u8(S.length);for(const s of S){w.u16(s.u);w.u8(GK.indexOf(s.gun));w.u16(s.f.u);w.i16(s.x);w.i16(s.y);w.i16(s.vx);w.i16(s.vy);w.u8(s.t*60)}
 const B=bombs.slice(-20);w.u8(B.length);for(const b of B){w.u16(b.u);w.u8(NK.indexOf(b.k)|(b.lava?16:0)|(b.mini?32:0)|(b.st||b.on||b.ground?64:0));w.i16(b.x);w.i16(b.y);w.i16(b.vx);w.i16(b.vy);w.u8(Math.min(b.t,6)*40)}
 const max=net.t?net.t.max:1150;evs=evs.filter(e=>now-e.t<(net.t?net.t.keep:200));
 SEC.forEach((fn,i)=>{const s=secs[i]||(secs[i]={b:null,until:0,at:0}),q=enc(900);fn(q);const b=q.out();if(!same(s.b,b)){s.b=b;s.until=now+(net.t?net.t.keep:200);s.wait=s.wait||now}
  /* lo que cambió y no cupo espera su turno; a los 90 ms sale aunque el paquete crezca */
  if((s.wait||now<s.until||now-s.at>1000+i*90)&&(w.n+b.length+12<max||s.wait&&now-s.wait>90&&w.n+b.length<2400)){if(s.wait){s.wait=0;s.until=Math.max(s.until,now+(net.t?net.t.keep:200)*.6)}w.u8(i+1);w.u16(b.length);w.raw(b);s.at=now}});
 w.u8(0);let k=evs.length,room=max-w.n-6;while(k>0&&room-evs[k-1].b.length>=0&&evs.length-k<250)room-=evs[--k].b.length;
 w.u32(k<evs.length?evs[k].id:0);w.u8(evs.length-k);for(;k<evs.length;k++)w.raw(evs[k].b);
 return w.out()}

/* retraso de este paquete frente a los más rápidos, en segundos: lo que se mueve se adelanta ese rato para que un paquete tardío no tire hacia atrás */
let late=0;const lateOf=(tm,still)=>{const o=performance.now()-tm*1000;if(still||net.cb===null||!(Math.abs(o-net.cb)<300)){net.cb=still?null:o;return 0}net.cb+=o<net.cb?o-net.cb:(o-net.cb)*.01;return Math.min(.1,(o-net.cb)/1000)};
/* ¿cabe ahí un luchador? evita que un rival estimado atraviese pisos y paredes */
const estY=(f,ny)=>!(f.vy>0&&(inSolid(f.tx,ny-1)||plats.some(q=>f.tx>q.x&&f.tx<q.x+q.w&&f.ty<=q.y&&ny>q.y))),estX=(f,nx)=>!inSolid(nx+Math.sign(f.vx)*10,f.ty-24);
/* una corrección puede dejarte unos píxeles dentro del piso o del techo, y el choque te sacaría por el borde del mapa: primero se vuelve a la superficie */
const unbury=f=>{for(const s of solids)if(box(f,s)){const a=f.y-s.y,b=s.y+s.h-(f.y-f.h);if(a<26)f.y=s.y;else if(b<26)f.y=s.y+s.h+f.h}};
const near2=(o,x,y)=>{if(!(Math.hypot(o.x-x,o.y-y)<140)){o.x=x;o.y=y}o.tx=x;o.ty=y};
const byU=(L,u)=>L.find(o=>o.u===u);
function rxHost(r){
 const st=r.u8(),n=r.u32();if(n<=net.rxN&&net.rxN-n<2000)return;{const t=performance.now(),d=t-(net.rxT||t);net.rxT=t;if(d<200)net.gapM+=(d/Math.max(1,Math.min(9,n-net.rxN))-net.gapM)*.05}net.rxN=n;
 if(!st){const L=none8().map(()=>r.u8()).map(x=>x>7?-1:x),on=String(net.names)+net.eyes;rnames(r,r.u8());if(state==='play'){toMenu();nmsg(votMsg||'El anfitrión ha vuelto al menú. Espera a la próxima partida.');votMsg=''}if(String(L)!==String(net.lob)||on!==String(net.names)+net.eyes){net.lob=L;drawMenu()}return}
 const mi=Math.min(MAPS.length-1,r.u8()),a=r.u8(),rd=r.u16(),gr=r.u8(),ro=r.u8(),wv=r.u8(),pt=r.u8()/20,tm=r.f32(),md=MODES[r.u8()]||'duelo',mR=dec(r.raw(4).slice()),mB=[mR.u8(),mR.u8(),mR.u8(),mR.u8()],mZ=mB[3]?r.raw(7).slice():null,fl0=r.u8(),sg=fl0&4?r.i16():null,bn=fl0&8?Array.from({length:Math.min(2,r.u8())},()=>r.str()):null;
 const acks={};for(let j=Math.min(MP,r.u8());j>0;j--)acks[r.u8()]=[r.u32(),r.u8()];
 if(state!=='play'){net.rd=null;enterPlay()}
 if(net.rd!==rd){net.rd=rd;vot=null;votMsg='';$('end').classList.remove('on');match={mode:md,rounds:gr,rule:RU[a>>2&3]||'todo',dig:!!(a&128)};F=[];phase='intro';loadMap(mi);crates=[];items=[];hist=[];seen.clear();net.fresh=true}
 const was=phase;phase=PH[a>>4&7]||'fight';phaseT=pt;round=ro;wave=wv;banner=bn;slow=fl0&2?1:0;net.pause=!!(fl0&1);
 late=lateOf(tm,slow||net.pause||phase!=='fight');{const q=tm+late;if(!(Math.abs(time-q)<.15))time=q;else time+=(q-time)*.06}
 if(sg!==null){if(!sign)sign={x:sg};else sign.x+=(sg-sign.x)*.3}else sign=null;
 const ack=acks[net.slot]||[0,0],t0=sentT[ack[0]%512];if(acks[net.slot]&&t0&&t0[0]===ack[0]&&ack[1]<12){const p=performance.now()-t0[1]-ack[1]*16.7;net.ping+=(Math.max(1,p)-net.ping)*(net.ping?.08:1)}
 {const z=new Uint8Array(4+(mZ?7:0));z.set(mB);if(mZ)z.set(mZ,4);modRead(dec(z))}
 const NF=[],nf=Math.min(16,r.u8());
 for(let j=0;j<nf;j++){
  const u=r.u16(),q=r.u8(),tb=r.u8(),team=tb&127,x=r.i16(),y=r.i16(),vx=r.i16(),vy=r.i16(),hp=r.u16(),sta=r.u8(),fu=r.u8(),fo=r.u8(),us=r.u8(),fl=r.u16(),gun=r.u8(),ammo=r.u8(),mel=r.u8(),uses=r.u8(),nd=r.u8(),ko=r.u8()/100,roll=r.u8()/100,aim=r.i8()/80,at=r.u8(),att=r.u8()/100,chg=r.u8()/200,cbo=r.u8();
  let f=byU(F,u);if(!f){f=mkF({x,y});f.u=u}NF.push(f);f.cbo=cbo;
  f.who=q&7;const hs=(q>>3&15)-1;f.human=hs>=0?hs:undefined;f.team=team;f.boss=!!(tb&128);f.name=hs>=0?nameOf(hs,f.who):(f.boss?'Jefe ':'')+ROSTER[f.who].n;
  f.hp=hp;f.max=Math.max(f.max,hp);f.gun=GK[gun-1]||null;f.ammo=ammo;f.mel=MK[mel-1]||null;f.uses=uses;f.nade=NK[nd>>4]||'granada';f.nq=nd&15;
  const wasDead=f.dead;f.dead=!!(fl&1);f.sko=ko;if(fl&32)f.flash=Math.max(f.flash,.05);f.frz=fl&128?.15:0;f.burn=fl&64?.1:0;f.holdF=!!(fl&256);f.sta=sta;f.fu=fu;f.form=FK[fo-1]||'';f.sty=us&7;const uN=(us>>3&3)&~(f.uu||0);f.uu=us>>3&3;f.ua=us>>5&3;f.dom=us&128?Math.max(.9,f.dom||0):f.dom>DOMT-.5?f.dom:0;if(uN)ultFx(f,uN>>1);f.psn=fl&8192?.15:0;f.caf=fl&16384?.25:0;f.clT=fl&32768?Math.max(.2,f.clT||0):0;if(fl&4096&&f.stun<.07)f.stun=.07;
  if(f.dead){if(!wasDead){f.vx=vx;f.vy=vy;if(!f.rag){f.x=x;f.y=y}f.climb=null}continue}
  if(hs===net.slot&&canPred(f)&&!net.fresh){const k=ack[0]+ack[1],h=hist.find(e=>e[0]===k);
   if(h){const ex=x-h[1],ey=y-h[2],bx=Math.abs(ex),by=Math.abs(ey);net.ex=bx;
    /* muy lejos: se toma tal cual lo del anfitrión, velocidad incluida, y se vuelve a predecir desde ahí */
    if(bx>150||by>160){f.x=x;f.y=y;f.vx=vx;f.vy=vy;f.ground=null;if(!(fl&4))f.climb=null;hist=[]}
    else{const z=net.gapM<24?.09:.15,ax=bx>3?ex*z:0,ay=by>6&&!(f.ground&&ey>0&&by<40)?ey*z:0,dx=vx-h[3],dy=vy-h[4];
     /* si además lleva otra velocidad, corregir solo el sitio no basta: se volvería a separar */
     net.dv=bx>26&&Math.abs(dx)>150||by>30&&Math.abs(dy)>220?(net.dv||0)+1:0;const v=net.dv>2;if(v){net.dv=0;f.vx+=dx;f.vy=clamp(f.vy+dy,-1050,1050);if(dy<0||fl&2)f.climb=fl&4?f.climb:null}
     f.x+=ax;f.y+=ay;for(const e of hist){e[1]+=ax;e[2]+=ay;if(v){e[3]+=dx;e[4]+=dy}}}}
   else if(!hist.length&&Math.hypot(f.x-x,f.y-y)>60||Math.hypot(f.x-x,f.y-y)>260){f.x=x;f.y=y;f.vx=vx;f.vy=vy}
   if(fl&32&&Math.hypot(vx-(f.hvx||0),vy-(f.hvy||0))>160&&Math.hypot(f.vx-vx,f.vy-vy)>160){f.vx=vx;f.vy=vy;f.climb=null}f.hvx=vx;f.hvy=vy;f.ko=0;continue}
  near2(f,x+vx*late,fl&6?y+(fl&4?vy*late:0):y+vy*late+G*late*late/2);f.vx=vx;f.vy=vy;f.hvx=vx;f.hvy=vy;f.face=q&128?1:-1;f.ground=fl&2?{}:null;f.climb=fl&4?[x,0,H]:null;f.crouch=!!(fl&8);f.h=f.crouch?32:54;f.inv=fl&16?.1:0;f.blk=!!(fl&512);f.swim=!!(fl&1024);f.hc=fl&2048?.6:0;f.ko=ko;f.rollT=roll;f.aim=aim;
  if(at){const k=AK[(at-1)/3|0],N=(at-1)%3,d=k==='arma'?(MEL[f.mel]||MEL.tubo).t:k==='patada'?.5:k==='llave'?.4:ATK[k]?ATK[k].d:N===2?.36:.22;f.atk={k,n:N,t:att,d,hit:new Set}}else f.atk=null;f.charge=chg}
 F=NF;for(const f of F){const q=F[(f.cbo&15)-1]||null;f.cbS=q;f.cbT=q?1:0;f.cbN=f.cbo>>4&7;f.remT=f.cbo&128?1:0;f.remB=f.remT?q:null}lanceRead(r);
 const live=new Set;for(let j=r.u8();j>0;j--){const u=r.u16(),gun=GK[r.u8()],fu=r.u16(),x=r.i16(),y=r.i16(),vx=r.i16(),vy=r.i16(),t=r.u8()/60,w=GUN[gun],f=byU(F,fu);if(!w||!f)continue;live.add(u);
  const old=byU(shots,u);if(old){if(w.sync){near2(old,x+vx*late,y+vy*late);old.vx=vx;old.vy=vy}continue}
  if(seen.has(u)||f.human===net.slot&&!w.sync)continue;seen.add(u);shots.push({u,x,y,tx:x,ty:y,vx,vy,f,w,gun,t,life:w.life||1.3,hit:new Set,a:Math.atan2(vy,vx)})}
 shots=shots.filter(s=>!s.w.sync||live.has(s.u));
 const NB=[];for(let j=r.u8();j>0;j--){const u=r.u16(),k=r.u8(),x=r.i16(),y=r.i16(),vx=r.i16(),vy=r.i16(),t=r.u8()/40;let b=byU(bombs,u);if(!b)b={u,x,y,a:0,w:10,h:10};b.k=NK[k&15]||'granada';b.lava=k&16;b.mini=k&32;b.rest=k&64;near2(b,x+(b.rest?0:vx*late),y+(b.rest?0:vy*late));b.vx=vx;b.vy=vy;b.t=t;NB.push(b)}bombs=NB;
 for(let s=r.u8();s;s=r.u8()){const q=dec(r.raw(r.u16()).slice()),c=q.u8();
  if(s===1)crates=Array.from({length:c},()=>{const u=q.u16(),b=q.u8(),x=q.i16(),y=q.i16(),a=q.u8()/256*TAU,m=b&16,o=byU(crates,u)||mkCrate(x,y,b&7);o.u=u;near2(o,x,y);o.ta=a;if(o.fresh===undefined){o.fresh=0;o.a=a}o.held=b&32?1:null;o.fly=b&64;o.vx=m?q.i16():0;o.vy=m?q.i16():0;o.va=m?q.i8()/8:0;return o});
  else if(s===2)items=Array.from({length:c},()=>{const u=q.u16(),m=q.u8(),i=q.u8(),x=q.i16(),y=q.i16(),vx=q.i16(),vy=q.i16(),e=q.u16()/4-60,k=KK[m&3],id=(k==='gun'?GK:k==='mel'?MK:k==='nade'?NK:HK)[i]||'torta',o=byU(items,u)||mkItem(FOOD[id]?'hp':k,id,x,y);o.u=u;near2(o,x,y);o.vx=vx;o.vy=vy;o.para=m&8;o.ground=m&16?{}:null;o.t=time-e;return o});
  else if(s===3)fires=Array.from({length:c},()=>({x:q.i16(),y:q.i16(),t:0,life:q.u16()/4-time}));
  else if(s===4)for(let j=0;j<c;j++){const f=byU(F,q.u16()),mx=q.u16(),wi=q.u8(),ki=q.u16(),dm=q.u16();if(f){f.max=mx||HP0;f.wins=wi;f.kills=ki;f.dmg=dm}}else if(s===5)terrRead(q,c);else if(s===6)rnames(q,c);else if(s===7)gearRead(q,c)}
 if(net.fresh){net.fresh=false;camSnap()}
 let id=r.u32();for(let j=r.u8();j>0;j--,id++){const play=net.evSeen!==null&&id>net.evSeen;rxEvent(r,play);if(play||net.evSeen===null)net.evSeen=id}
 if(net.evSeen===null)net.evSeen=0;
 if(phase==='done'&&was!=='done')finish()}
const canPred=f=>!f.dead&&!(f.sko>0)&&(phase==='fight'||phase==='rest');
function guestStep(dt){
 time+=dt;phaseT+=dt;movStep();tops();seq++;
 const I=paused?{}:localInp();(tapped.clear(),touchTap.clear());ACT.forEach(([a],i)=>{if(I[a]&&!lastI[a])cnt[i]=cnt[i]+1&255});lastI=I;
 for(const f of F){
  formUpd(f,dt);if(f.dead){f.deadT+=dt;if(f.flash>0)f.flash-=dt;ragUpd(f,dt);continue}
  if(f.human===net.slot&&canPred(f)){pred=true;f.inp=I;unbury(f);stepF(f,dt);/* con un desvío grande quizá está al otro lado del rival: el choque no debe estorbar a la corrección */if(!(net.ex>22))for(const t of F)bump(f,t,1);gearF(f,dt);pred=false;ragUpd(f,dt);hist.push([seq,f.x,f.y,f.vx,f.vy]);if(hist.length>150)hist.shift();continue}
  if(f.human===net.slot){hist=[];f.pv={...I}}
  if(!f.ground&&!f.climb)f.vy=Math.min(1050,f.vy+G*dt);const vy=f.ground&&!f.climb?0:f.vy;
  if(estX(f,f.tx+f.vx*dt)){f.tx+=f.vx*dt;f.x+=f.vx*dt}if(f.climb||estY(f,f.ty+vy*dt)){f.ty+=vy*dt;f.y+=vy*dt}f.x+=(f.tx-f.x)*.16;f.y+=(f.ty-f.y)*.2;
  if(f.ground&&!f.wasG&&!f.climb)f.sq=-.16;f.wasG=!!f.ground;f.sq=(f.sq||0)*.82;
  f.anim+=(f.climb?Math.abs(f.vy)*.05:f.ground?Math.abs(f.vx)*.042:0)*dt;f.recoil=(f.recoil||0)*.8;
  for(const k of['flash','inv','rollT','frz','burn','stun','clT','dom'])if(f[k]>0)f[k]-=dt;if(f.atk&&(f.atk.t+=dt)>f.atk.d)f.atk=null;ragUpd(f,dt)}
 gearStep(dt);stepShots(dt);clonStep(dt);fatStep(dt);if(mdf.t>0)mdf.t-=dt;
 for(const L of[items,bombs])for(const o of L){o.t+=dt;if(!(o.ground||o.rest)&&!o.para)o.vy+=G*(L===bombs?.75:1)*dt;const m=o.ground||o.rest?0:1;o.tx+=o.vx*dt*m;o.ty+=o.vy*dt*m;o.x+=o.vx*dt*m+(o.tx-o.x)*.25;o.y+=o.vy*dt*m+(o.ty-o.y)*.25;if(L===bombs)o.a+=o.vx*dt*.03;else o.a=o.ground||o.para?(o.a||0)*.8:(o.a||0)+o.vx*dt*.05}
 for(const c of crates){c.tx+=c.vx*dt;c.ty+=c.vy*dt;c.ta+=c.va*dt;c.x+=c.vx*dt+(c.tx-c.x)*.25;c.y+=c.vy*dt+(c.ty-c.y)*.25;const q=c.ta-c.a;c.a+=c.va*dt+Math.atan2(Math.sin(q),Math.cos(q))*.25;if(c.fly)part(c.x+Math.sin(c.a)*-24,c.y+Math.cos(c.a)*24,2,['#fff3c4','#ffb020'],120,{g:-60,life:.5})}
 for(const f of fires)f.t+=dt;if(sign)sign.x-=900*dt;fxStep(dt)}
function netTick(){
 if(!net.role||!net.t)return;const now=performance.now();
 if(net.role==='h'){let gone=0;for(const[id,p]of net.peers)if(p.downAt&&now-p.downAt>4000||now-p.lastRx>15000){net.peers.delete(id);gone=1;if(state==='play')for(const f of F)if(f.human===p.slot){f.auto=true;pop(f.x,f.y-90,'Sigue un bot')}}
  if(gone){net.ok=net.peers.size>0;if(state==='play'){if(!net.ok){toMenu();nmsg('Tus amigos se han desconectado. Pueden volver a entrar con el mismo código.')}}else nmsg(net.ok?roomTxt():'La sala está vacía. Pueden entrar con el mismo código.');drawMenu()}}
 else if(net.ok&&(net.downAt&&now-net.downAt>5000||now-net.lastRx>20000)){offline('Se perdió la conexión con el anfitrión.');return}
 if(!net.ok)return;
 if(net.role==='h'){/* envíos por segundo: 60 con uno o dos invitados, 30 con tres o cuatro y 20 con más: cada invitado es una copia más que sube el anfitrión */
  net.t.k0??=net.t.keep;net.t.keep=net.t.k0*(net.peers.size>4?1.5:1);if(now-net.sent<(state==='play'?net.t.rtc&&net.peers.size<3?14:net.t.gap*(net.peers.size>4?1.4:1):200))return;net.sent=now;const b=snapshot();net.bytes+=b.length;net.max=Math.max(net.max,b.length);net.t.send(b);return}
 const bits=ACT.reduce((b,[a],i)=>b|(lastI[a]?1<<i:0),0)|(now<codUntil?32768:0),key=bits+'|'+cnt+'|'+cfg.ch[0],ch=key!==lastKey;if(ch)net.keyT=now;
 if(now-net.sent<(net.t.rtc?/* un botón recién pulsado se repite enseguida por si ese paquete se pierde */ch?8:now-net.keyT<110?15:bits?28:45:ch?net.t.gap:90))return;net.sent=now;lastKey=key;
 sentT[seq%512]=[seq,now];const w=enc(40);w.u8(cfg.ch[0]);w.u32(seq);w.u16(bits);for(const c of cnt)w.u8(c);w.f32(time);net.t.send(w.out())}

