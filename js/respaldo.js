/* ---------- respaldo de PeerJS ----------
   Si el servidor de PeerJS no responde, los jugadores se encuentran por dos servicios públicos de mensajes (MQTT) a la vez: basta con que
   funcione uno. Solo pasan los datos para conectarse; la pelea va siempre directa entre los equipos.
   Esos servicios los puede leer cualquiera, así que el código de la sala nunca se envía (solo una huella) y lo demás va cifrado.
   PeerR imita lo que el juego usa de Peer: open, connection, error, disconnected, connect, reconnect y destroy. */
const RESP=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
/* errores de PeerJS que significan «el servidor falla», no «esa sala no existe» */
const peerCaido=e=>['network','server-error','socket-error','socket-closed','disconnected'].includes(e&&e.type);
const hex=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join(''),azar=n=>crypto.getRandomValues(new Uint8Array(n));
class Oye{constructor(){this.L={}}on(k,f){(this.L[k]=this.L[k]||[]).push(f);return this}emit(k,...a){for(const f of this.L[k]||[])f(...a)}}
/* MQTT 3.1.1 mínimo: conectar, escuchar un tema, publicar sin acuse y latido */
function mqtt(url,topic,on){
 let ws,ok=false,fin=false,buf=new Uint8Array(0),lat,otra;
 const S=x=>{const b=te.encode(x);return[b.length>>8,b.length&255,...b]};
 const pk=(h,b)=>{const l=[];let n=b.length;do{let x=n%128;n=n>>7;if(n)x|=128;l.push(x)}while(n);const o=new Uint8Array(1+l.length+b.length);o[0]=h;o.set(l,1);o.set(b,1+l.length);if(ws.readyState===1)ws.send(o)};
 const lee=()=>{for(;;){let n=0,i=1,m=1;for(;;i++){if(i>=buf.length)return;n+=(buf[i]&127)*m;m*=128;if(!(buf[i]&128))break;if(i>3){ws.close();return}}i++;if(n>40000){ws.close();return}if(buf.length<i+n)return;
  const k=buf[0]>>4,b=buf.slice(i,i+n);buf=buf.slice(i+n);
  if(k===2){if(b[1])ws.close();else pk(130,[0,1,...S(topic),0])}else if(k===9){if(b[2]===128){ws.close();return}ok=true;on.listo()}else if(k===3){const t=b[0]<<8|b[1];on.msg(td.decode(b.subarray(2+t)))}}};
 const abre=()=>{if(fin)return;buf=new Uint8Array(0);try{ws=new WebSocket(url,'mqtt')}catch(e){return}ws.binaryType='arraybuffer';
  ws.onopen=()=>{pk(16,[...S('MQTT'),4,2,0,60,...S('tf'+hex(azar(9)))]);clearInterval(lat);lat=setInterval(()=>pk(192,[]),25000)};
  ws.onmessage=e=>{const a=new Uint8Array(e.data),o=new Uint8Array(buf.length+a.length);o.set(buf);o.set(a,buf.length);buf=o;lee()};
  ws.onclose=()=>{ok=false;clearInterval(lat);if(!fin)otra=setTimeout(abre,4000)}};
 abre();
 return{get ok(){return ok},pub(t,s){if(ok)pk(48,[...S(t),...te.encode(s)])},fin(){fin=true;clearInterval(lat);clearTimeout(otra);try{ws.close()}catch(e){}}}}
/* de un nombre de sala salen su dirección (pública) y una clave (secreta). Se calcula lento a propósito, para que cueste adivinar códigos */
const huella=async id=>{const k=await crypto.subtle.importKey('raw',te.encode(id),'PBKDF2',false,['deriveBits']),b=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode('trifulca-respaldo'),iterations:200000},k,256));return{t:hex(b.subarray(0,16)),s:b.slice(16)}};
class ConR extends Oye{
 constructor(peer,md){super();this.peer=peer;this.metadata=md;this.open=false;this.muerta=false;const pc=this.peerConnection=new RTCPeerConnection(RTC.config);
  pc.addEventListener('connectionstatechange',()=>{if(/failed|closed/.test(pc.connectionState))this.close()})}
 canal(d){this.dc=d;d.onopen=()=>{this.open=true;this.emit('open')};d.onmessage=e=>{if(typeof e.data!=='string'||e.data.length>300000)return;let v;try{v=JSON.parse(e.data)}catch(x){return}this.emit('data',v)};d.onclose=()=>this.close()}
 send(o){if(this.dc&&this.dc.readyState==='open')this.dc.send(JSON.stringify(o))}
 close(){if(this.muerta)return;this.muerta=true;this.open=false;try{this.peerConnection.close()}catch(e){}this.emit('close')}
 /* la descripción viaja entera, con sus direcciones: espera a reunirlas, como mucho 2,5 s */
 async sdp(d){const pc=this.peerConnection;await pc.setLocalDescription(d);await new Promise(ok=>{if(pc.iceGatheringState==='complete')return ok();setTimeout(ok,2500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete')ok()})});return pc.localDescription.sdp}}
class PeerR extends Oye{
 constructor(id){super();this.id=id||null;this.destroyed=false;this.E=new Map;this.vis=new Set;this.R=[];this.n=0;this.T=[];
  this.arranca().catch(()=>this.falla('network'))}
 falla(type){if(!this.destroyed)this.emit('error',{type})}
 luego(f,ms){this.T.push(setTimeout(()=>{if(!this.destroyed)f()},ms))}
 async arranca(){
  this.kp=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},false,['deriveBits']);this.pub=b64(new Uint8Array(await crypto.subtle.exportKey('raw',this.kp.publicKey)));
  const h=this.id?await huella(this.id):{t:hex(azar(16)),s:null};if(this.destroyed)return;this.t=h.t;this.s=h.s;this.n=parseInt(hex(azar(6)),16);let ya=false;
  const listo=()=>{if(this.destroyed||ya)return;ya=true;if(!this.id){this.open=true;this.emit('open');return}
   /* ¿ese nombre ya tiene dueño? Pregunta dos veces; si nadie contesta, es suyo */
   for(const q of[150,900])this.luego(()=>this.di(this.t,this.yo('quien')),q);
   this.luego(()=>{this.open=true;this.emit('open');this.T.push(setInterval(()=>this.di(this.t,this.yo('quien')),20000))},2200)};
  this.R=RESP.map(u=>mqtt(u,'trifulca/'+this.t,{listo,msg:s=>this.llega(s)}));this.luego(()=>{if(!ya)this.falla('network')},9000)}
 yo(k){return{k,n:this.n,o:this.open?1:0}}
 di(t,o){const m=hex(azar(8)),s=JSON.stringify({...o,m,f:this.t});this.vis.add(m);for(const r of this.R)r.pub('trifulca/'+t,s)}
 async clave(pub,s){const k=await crypto.subtle.importKey('raw',un64(pub),{name:'ECDH',namedCurve:'P-256'},false,[]),b=new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:k},this.kp.privateKey,256)),j=new Uint8Array(48);j.set(b);j.set(s,32);
  return crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',j),'AES-GCM',false,['encrypt','decrypt'])}
 async cierra(k,o,para){const iv=azar(12),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:te.encode(para)},k,te.encode(JSON.stringify(o))));return b64(iv)+'.'+b64(c)}
 async abre(k,x){const[a,b]=x.split('.');return JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(a),additionalData:te.encode(this.t)},k,un64(b))))}
 llega(s){if(this.destroyed||s.length>30000)return;let d;try{d=JSON.parse(s)}catch(e){return}
  if(!d||typeof d.m!=='string'||!/^[0-9a-f]{32}$/.test(d.f)||this.vis.has(d.m))return;/* llega repetido, uno por servicio */this.vis.add(d.m);if(this.vis.size>3000)this.vis=new Set([...this.vis].slice(-500));
  (this.id?this.dueno(d):this.visita(d)).catch(()=>{})}
 async dueno(d){
  if(d.f===this.t){/* otro con el mismo nombre: manda el que ya era dueño (o); entre iguales, el número mayor */if(typeof d.n!=='number')return;
   if(this.open?d.o&&d.n>this.n:d.o||d.n>this.n){if(this.open)this.emit('disconnected');else this.falla('unavailable-id')}else if(d.k==='quien')this.di(this.t,this.yo('aqui'));return}
  if(!this.open)return;let e=this.E.get(d.f);
  if(d.k==='hola'&&typeof d.p==='string'&&d.p.length<120){if(!e){if([...this.E.values()].filter(x=>!x.c||!x.c.open).length>40||this.E.size>260)return;e={};this.E.set(d.f,e);e.key=this.clave(d.p,this.s);this.luego(()=>{if(!e.c||!e.c.open){if(e.c)e.c.close();this.E.delete(d.f)}},30000)}
   await e.key;this.di(d.f,{k:'si',p:this.pub});return}
  if(d.k==='oferta'&&e&&typeof d.x==='string'){const k=await e.key,o=await this.abre(k,d.x);
   if(!e.re){const c=e.c=new ConR(d.f,o.md);c.on('close',()=>this.E.delete(d.f));c.peerConnection.ondatachannel=v=>{if(v.channel.label==='datos')c.canal(v.channel)};this.emit('connection',c);
    e.re=(async()=>{await c.peerConnection.setRemoteDescription({type:'offer',sdp:o.sdp});return c.sdp(await c.peerConnection.createAnswer())})()}
   this.di(d.f,{k:'re',x:await this.cierra(k,{sdp:await e.re},d.f)})}}
 async visita(d){const v=this.v;if(!v||d.f!==v.t)return;
  if(d.k==='si'&&!v.key&&typeof d.p==='string'){v.key=this.clave(d.p,v.s);const k=await v.key,c=v.c;c.canal(c.peerConnection.createDataChannel('datos'));const x=await this.cierra(k,{sdp:await c.sdp(await c.peerConnection.createOffer()),md:c.metadata},v.t);
   for(let i=0;i<4;i++)this.luego(()=>{if(!v.re&&!c.muerta)this.di(v.t,{k:'oferta',x})},i*2500)}
  else if(d.k==='re'&&v.key&&!v.re&&typeof d.x==='string'){const o=await this.abre(await v.key,d.x);if(v.re)return;v.re=1;await v.c.peerConnection.setRemoteDescription({type:'answer',sdp:o.sdp})}}
 connect(id,o={}){const c=new ConR(id,o.metadata);(async()=>{const h=await huella(id),v=this.v={...h,c};
   for(let i=0;i<4;i++)this.luego(()=>{if(!v.key)this.di(v.t,{k:'hola',p:this.pub})},i*1300);
   this.luego(()=>{if(!v.key){c.close();this.falla('peer-unavailable')}},6000);this.luego(()=>{if(!c.open)c.close()},22000);
   /* ya conectados no hace falta seguir en los servicios */c.on('open',()=>{for(const r of this.R)r.fin()})})().catch(()=>this.falla('network'));this.mia=c;return c}
 reconnect(){}
 destroy(){if(this.destroyed)return;this.destroyed=true;this.open=false;for(const t of this.T)clearTimeout(t);for(const r of this.R)r.fin();for(const e of[...this.E.values()])if(e.c)e.c.close();if(this.mia)this.mia.close()}}
