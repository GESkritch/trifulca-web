/* Lista de amigos, sin servidor ni cuentas. Cada quien tiene un código secreto que solo da a sus amigos.
   Por el salón público viaja únicamente su huella (h), que no permite volver al código. Las invitaciones y solicitudes
   van cifradas con el código de quien las recibe, así nadie más ve el código de una sala privada.
   Cuidado: el código no prueba quién es la persona, solo que alguien se lo pasó. */
const FAB='abcdefghjkmnpqrstuvwxyz23456789',FCR=/^[a-hjkmnp-z2-9]{10}$/,frOk=!!(window.crypto&&crypto.subtle);
if(!Array.isArray(cfg.fr))cfg.fr=[];cfg.fr=cfg.fr.filter(f=>f&&FCR.test(f.s)).slice(0,60).map(f=>({s:f.s,n:cleanName(f.n)||'Amigo',h:cfg.frv===2&&/^[0-9a-f]{16}$/.test(f.h)?f.h:'',p:f.p?1:0}));
let frMe='',frPr='',frHr=0,frOut=[],frAsk=[],frMsgs=[];const frSeen=new Set,frCache=new Map;
const frSha=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',te.encode(s))),/* el código se estira con PBKDF2 para que probar códigos contra una huella pública sea carísimo; de ahí salen huella, clave y pruebas */
 frB=new Map,frBase=s=>{let p=frB.get(s);if(!p){p=(async()=>b64(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode('trifulca-amigos-2'),iterations:150000},await crypto.subtle.importKey('raw',te.encode(s),'PBKDF2',false,['deriveBits']),256))))();frB.set(s,p)}return p},
 frTag=async(s,t)=>[...(await frSha(await frBase(s)+'|'+t)).slice(0,8)].map(x=>x.toString(16).padStart(2,'0')).join(''),frHash=s=>frTag(s,'huella');
/* prueba de que quien dice ser tu amigo tiene de verdad su código: vale para una conexión y una hora. frV guarda las ya revisadas */
const frHour=()=>Date.now()/36e5|0,frVivo=(s,i,h)=>frTag(s,'vivo'+i+h),frV=new Map;
async function frCheck(L){let ch=0;for(const p of L){const f=p.h&&p.i!==salon.id&&cfg.fr.find(f=>f.h===p.h);if(!f)continue;const id=p.h+p.i+p.k;if(frV.has(id))continue;let ok=false;for(const d of[0,-1,1])ok=ok||await frVivo(f.s,p.i,frHour()+d)===p.k;if(frV.size>300)frV.clear();frV.set(id,ok);ch=1}return ch}
const frKey=async s=>crypto.subtle.importKey('raw',await frSha(await frBase(s)+'|clave'),'AES-GCM',false,['encrypt','decrypt']);
async function frEnc(s,o){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await frKey(s),te.encode(JSON.stringify(o)))),b=new Uint8Array(12+c.length);b.set(iv);b.set(c,12);return b64(b)}
async function frDec(d){const b=un64(d);return JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},await frKey(cfg.fsec),b.slice(12))))}
const frNew=()=>{const a=new Uint32Array(10);crypto.getRandomValues(a);return[...a].map(x=>FAB[x%FAB.length]).join('')};
async function frStart(){if(!frOk)return;if(!FCR.test(cfg.fsec||'')){cfg.fsec=frNew();save()}frMe=await frHash(cfg.fsec);for(const f of[...cfg.fr])if(!f.h)f.h=await frHash(f.s);if(cfg.frv!==2){cfg.frv=2;save()}await frTick();drawFr();salonTick()}
const frRow=f=>salon.list.find(p=>p.h===f.h&&p.i!==salon.id&&frV.get(p.h+p.i+p.k));
/* mensajes por mandar: {s destino, o contenido, t hasta cuándo} */
const frSend=(s,o,ms)=>{const k=s+o.k;frMsgs=frMsgs.filter(m=>m.s+m.o.k!==k);frMsgs.push({s,o,t:Date.now()+ms});frTick()};
let frBusy=false;async function frTick(){if(!frMe||frBusy)return;frBusy=true;try{const now=Date.now();if(frHr!==frHour()){const h=frHour();frPr=await frVivo(cfg.fsec,salon.id,h);frHr=h}frMsgs=frMsgs.filter(m=>m.t>now);frAsk=frAsk.filter(a=>a.t>now);const L=[...frMsgs];for(const f of cfg.fr)if(f.p&&frRow(f))L.push({s:f.s,o:{k:'r',w:1}});
  const out=[];for(const m of L.slice(0,3)){const o=m.o.k==='r'?{...m.o,s:cfg.fsec,n:uname()}:{...m.o,h:frMe,n:uname(),p:await frTag(cfg.fsec,'inv'+m.o.c)},id=m.s+JSON.stringify(o);let d=frCache.get(id);if(!d){d=await frEnc(m.s,o);if(frCache.size>40)frCache.clear();frCache.set(id,d)}out.push({t:await frHash(m.s),d})}
  frOut=out;drawAsk()}finally{frBusy=false}}
/* lo que llega del salón dirigido a mí */
async function frRead(L){if(!frMe)return;await frCheck(L);for(const p of L)if(p.i!==salon.id&&p.q)for(const q of p.q)if(q.t===frMe&&!frSeen.has(q.d)){frSeen.add(q.d);if(frSeen.size>400)frSeen.clear();let o;try{o=await frDec(q.d)}catch(e){continue}if(!o||typeof o!=='object')continue;const n=cleanName(o.n)||'Amigo';
  if(o.k==='r'&&typeof o.s==='string'&&FCR.test(o.s)&&o.s!==cfg.fsec){const f=cfg.fr.find(f=>f.s===o.s);if(f){f.p=0;f.n=n;save();if(o.w)frSend(f.s,{k:'r'},25000)}else if(!frAsk.some(a=>a.s===o.s)&&!(cfg.frx||[]).includes(o.s)&&frAsk.length<5)frAsk.push({k:'r',s:o.s,n,t:Date.now()+3e5})}
  else if(o.k==='c'&&typeof o.c==='string'&&/^[a-z]{5}$/.test(o.c)){const f=cfg.fr.find(f=>f.h===o.h);if(f&&o.p===await frTag(f.s,'inv'+o.c)&&!(net.role&&net.code===o.c)){frAsk=frAsk.filter(a=>!(a.k==='c'&&a.s===f.s));frAsk.push({k:'c',s:f.s,n:f.n,c:o.c,t:Date.now()+45000});if(ac)sfx('bell')}}}
 drawFr();drawAsk()}
async function frAdd(c){c=String(c).toLowerCase().replace(/[^a-z0-9]/g,'');if(!FCR.test(c))return'El código de amigo tiene 10 letras o números.';if(c===cfg.fsec)return'Ese es tu propio código.';if(cfg.fr.some(f=>f.s===c))return'Ya está en tu lista.';if(cfg.fr.length>=60)return'Tu lista está llena.';
 const h=await frHash(c),r=salon.list.find(p=>p.h===h);cfg.fr.push({s:c,n:r?r.n:'Amigo',h,p:1});cfg.frx=(cfg.frx||[]).filter(x=>x!==c);save();drawFr();frTick();return'Solicitud lista. Le llegará cuando los dos estén conectados.'}
const frJoin=(c)=>{if(state==='play')toMenu();if(net.role)offline('');online=true;view('prep');enterRoom(c,false)};
const frFmt=c=>c.slice(0,5).toUpperCase()+'-'+c.slice(5).toUpperCase();
function drawFr(){if(!frOk||!frMe){$('fbox').hidden=true;return}$('fbox').hidden=false;const L=cfg.fr.map(f=>({f,r:frRow(f)})).sort((a,b)=>!!b.r-!!a.r||(a.f.n<b.f.n?-1:1)),on=L.filter(x=>x.r).length;for(const{f,r}of L)if(r&&!f.p&&f.n!==r.n){f.n=r.n}
 $('fsum').textContent=cfg.fr.length?`Amigos: ${on} de ${cfg.fr.length} en línea`:'Amigos';$('fcode').textContent=frFmt(cfg.fsec);
 const h=L.map(({f,r})=>`<li><span><b translate="no">${f.n}</b> <small>${f.p?'Solicitud enviada':r?['en el menú','en una sala','jugando'][r.s]:'Desconectado'}</small></span>${r&&r.r&&r.r.p<MP&&!f.p?`<button data-j="${r.r.c}">Unirme</button>`:''}<button data-x="${f.s}" aria-label="Quitar">✕</button></li>`).join('')||'<li><small>Pásale tu código a un amigo o agrega el suyo.</small></li>';if($('flist').dataset.h!==h){$('flist').dataset.h=h;$('flist').innerHTML=h}
 const I=net.role?L.filter(x=>x.r&&!x.f.p):[],k=I.map(({f})=>`<li><b translate="no">${f.n}</b><button data-i="${f.s}">Invitar</button></li>`).join('');$('finv').hidden=!I.length;if($('finvl').dataset.h!==k){$('finvl').dataset.h=k;$('finvl').innerHTML=k}}
function drawAsk(){const a=state==='play'?null:frAsk[0],e=$('ftoast');e.hidden=!a;if(!a)return;const k=a.k+a.s+a.c;if(e.dataset.k===k)return;e.dataset.k=k;e.innerHTML=`<p><b translate="no">${a.n}</b> <span>${a.k==='c'?'te invita a su sala':'quiere ser tu amigo'}</span></p><div class="row"><button data-y="1">${a.k==='c'?'Entrar':'Aceptar'}</button><button data-y="0">Ignorar</button></div>`}
$('ftoast').onclick=async e=>{const b=e.target.closest('button'),a=frAsk[0];if(!b||!a)return;frAsk.shift();$('ftoast').dataset.k='';if(b.dataset.y==='1'){if(a.k==='c')frJoin(a.c);else{cfg.fr.push({s:a.s,n:a.n,h:await frHash(a.s),p:0});save();frSend(a.s,{k:'r'},25000)}}else if(a.k==='r'){cfg.frx=[...(cfg.frx||[]),a.s].slice(-50);save()}drawFr();drawAsk()};
$('fadd').onsubmit=async e=>{e.preventDefault();const m=await frAdd($('finp').value);$('fmsg').textContent=m;if(m.startsWith('Solicitud'))$('finp').value=''};
$('fcopy').onclick=async()=>{try{await navigator.clipboard.writeText(frFmt(cfg.fsec));$('fmsg').textContent='Código copiado.'}catch(e){$('fmsg').textContent='Mantén pulsado el código para copiarlo.'}};
$('flist').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.j)frJoin(b.dataset.j);else if(b.dataset.ok){cfg.fr=cfg.fr.filter(f=>f.s!==b.dataset.x);save();drawFr()}else{b.dataset.ok=1;b.textContent='¿Quitar?'}};
$('finvl').onclick=e=>{const b=e.target.closest('button');if(!b||!net.role)return;frSend(b.dataset.i,{k:'c',c:net.code},30000);b.textContent='Invitado';b.disabled=true;setTimeout(()=>{$('finvl').dataset.h='';drawFr()},15000)};
setInterval(()=>{frTick();if(state!=='play')drawFr()},2000);
