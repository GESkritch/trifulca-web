/* Chat de sala: solo existe dentro de una sala y lo reparte el anfitrión. Nada se guarda en ningún servidor.
   Lo que llega de otros se limpia y se pinta siempre como texto, nunca como HTML.
   Un mensaje inapropiado no se reparte y le cierra el chat a su autor: 5 minutos la primera vez, el doble si repite (hasta 20). */
const chat={open:false,L:[],un:0,mute:new Set,say:{},n:0,inRoom:false,ban:new Map,seen:new Set,tail:{}},CMAX=120,BANMS=300000;
const cleanMsg=s=>[...String(s??'').slice(0,600).normalize('NFC').replace(/[\p{Cc}\p{Z}]+/gu,' ').replace(/[\p{Cf}\p{Cs}\p{Co}]/gu,'').replace(/(\p{M}{2})\p{M}+/gu,'$1').trim()].slice(0,CMAX).join('');
/* freno: 6 mensajes cada 10 s y al menos medio segundo entre uno y otro */
const chatRate=(max=6,gap=500)=>{let a=[];return()=>{const t=performance.now();a=a.filter(x=>t-x<10000);if(a.length>=max||a.length&&t-a[a.length-1]<gap)return false;a.push(t);return true}};
const myRate=chatRate(),chatAllowed=()=>cfg.chat!==false&&!cgSet.disableChat,chatSeen=()=>chat.open&&!!net.role&&chatAllowed();
/* junta los mensajes muy cortos seguidos, para que no se escriba una grosería letra por letra */
function chatBad(who,t){const s=[...t].length<=3?((chat.tail[who]||'')+t).slice(-24):'';chat.tail[who]=s;if(isFoul(t)||s&&isFoul(s)){chat.tail[who]='';return true}return false}
/* castigos: el propio se guarda en este equipo; el anfitrión lleva además los de su sala por nombre */
const banLeft=()=>Math.max(0,Math.min(20*60000,(cfg.ban&&cfg.ban.u||0)-Date.now()));
const banStep=(b,now)=>{const n=b&&now-b.u<3600000?Math.min(3,b.n+1):1;return{n,u:now+Math.min(20*60000,BANMS*2**(n-1))}};
function banMe(ms){const now=Date.now();if(ms){if(!(banLeft()>=ms-2000))cfg.ban={n:Math.min(3,(cfg.ban&&cfg.ban.n||0)+1),u:now+Math.min(20*60000,ms)}}else cfg.ban=banStep(cfg.ban,now);save();$('cin').value='';chatDraw()}
function chatSys(n,ms){const t=`Se cerró el chat de ${n} por ${Math.ceil(ms/60000)} minutos.`;chat.L.push({i:'x'+(++chat.n),t,sys:1});chatLog();if(state==='play'&&!chatSeen()&&chatAllowed()){const e=document.createElement('p');e.textContent=tx(t);chatLine(e)}}
/* el anfitrión castiga y avisa a toda la sala */
function banPeer(p){const k=p.n.toLowerCase(),b=banStep(chat.ban.get(k),Date.now()),ms=b.u-Date.now();chat.ban.set(k,b);net.t.say({x:1,i:chatId(),s:p.slot,n:p.n,ms});chatSys(p.n,ms)}
const chatId=()=>salon.id+'-'+Date.now().toString(36)+(++chat.n);
function chatMsg(d){if(!d||typeof d!=='object')return null;const i=String(d.i||'').slice(0,24),n=cleanName(d.n),t=noLinks(censor(cleanMsg(d.t)));return n&&t&&/^[a-z0-9-]+$/.test(i)?{i,n,t,s:clamp(d.s|0,0,15)}:null}
/* devuelve el mensaje limpio, o null si no vale o ya estaba */
function chatAdd(d){const m=chatMsg(d),L=chat.L;if(!m||L.some(x=>x.i===m.i))return null;L.push(m);if(L.length>80)L.shift();
 if(!chat.mute.has(m.n)){if(!chatSeen())chat.un++;if(state==='play'&&chatAllowed()){chat.say[m.s]={t:m.t,at:performance.now()};if(!chatSeen())chatFeed(m)}}
 chatLog();chatBadge();return m}
function chatLine(e){$('cfeed').append(e);while($('cfeed').children.length>4)$('cfeed').firstChild.remove();setTimeout(()=>e.remove(),8000)}
function chatFeed(m){const e=document.createElement('p'),b=document.createElement('b');b.textContent=m.n+':';e.append(b,' '+m.t);chatLine(e)}
function chatLog(){const b=$('clog'),end=b.scrollHeight-b.scrollTop-b.clientHeight<40,L=chat.L,off=t=>Object.assign(document.createElement('p'),{className:'off',textContent:t});
 b.replaceChildren(...(L.length?L.map(m=>{if(m.sys)return off(m.t);const p=document.createElement('p'),q=document.createElement('button'),no=chat.mute.has(m.n);q.type='button';p.translate=false;q.textContent=m.n;q.dataset.n=m.n;q.title=tx((no?'Volver a leer a ':'Silenciar a ')+m.n);p.append(q,no?' '+tx('(silenciado)'):' '+m.t);if(no)p.className='off';return p}):[off('Solo lo ve la gente de tu sala.')]));
 if(end)b.scrollTop=b.scrollHeight}
function chatBadge(){const n=chat.un;$('cbad').textContent=n?n>9?'9+':n:'';$('cbad').hidden=!n;$('bchat').textContent=n?`Chat (${n})`:'Chat'}
/* pinta todo; se llama al entrar o salir de una sala, abrir, cerrar o cambiar de usuario */
function chatDraw(){const on=!!net.role;if(on!==chat.inRoom){chat.inRoom=on;chat.L=[];chat.un=0;chat.say={};chat.tail={};chat.ban.clear();$('cfeed').replaceChildren()}
 const show=on&&chatAllowed();document.body.classList.toggle('nochat',!show);$('chat').hidden=!chatSeen();$('bopen').hidden=!show||chat.open;if(chatSeen())chat.un=0;chatTimer();chatLog();chatBadge()}
/* mientras dura el castigo no se puede escribir y se ve cuánto falta */
function chatTimer(){const s=Math.ceil(banLeft()/1000),was=$('cin').disabled;$('cin').disabled=$('cform').lastElementChild.disabled=s>0;const t=s?`Chat cerrado: ${s/60|0}:${String(s%60).padStart(2,'0')}`:'Escribe un mensaje…';if(chat.ph!==t+cfg.lang){chat.ph=t+cfg.lang;$('cin').placeholder=t}if(was&&!s)chatNote('Ya puedes escribir otra vez.')}
setInterval(()=>{if(net.role)chatTimer()},1000);
function chatOpen(o,focus){if(o&&!(net.role&&chatAllowed()))return;chat.open=o;if(state!=='play'){cfg.chatOn=o;save()}chatDraw();$('clog').scrollTop=1e6;if(o&&focus&&!$('cin').disabled){down.clear();$('cin').focus({preventScroll:true})}else if(!o){$('cin').blur();if(state!=='play'&&focus)$('bopen').focus()}}
/* al empezar una partida se pliega; al volver al menú queda como la dejaste */
const chatPlay=p=>{chat.open=!p&&!!cfg.chatOn;chatDraw()};
const chatNote=s=>{$('cnote').textContent=s;clearTimeout(chat.nt);if(s)chat.nt=setTimeout(()=>$('cnote').textContent='',5000)};
function chatSend(text){const t=cleanMsg(text);if(!t)return true;if(!net.role||!chatAllowed())return false;if(banLeft()){chatTimer();return false}
 if(!(net.ok&&net.t)){chatNote('Aún no hay nadie más en la sala.');return false}
 if(chatBad('yo',t)){banMe();chatNote('Mensaje inapropiado: no se envió y se cerró tu chat.');const ms=banLeft();if(net.role==='h'){net.t.say({x:1,i:chatId(),s:0,n:uname(),ms});chatSys(uname(),ms)}else net.t.say({x:1,i:chatId()});return false}
 if(!myRate()){chatNote('Vas muy rápido. Espera un momento.');return false}
 const m={i:chatId(),n:uname(),t,s:net.role==='h'?0:net.slot};net.t.say(m);chatAdd(m);$('clog').scrollTop=1e6;return true}
/* llega algo por la conexión de la sala. El anfitrión no se fía: pone él el nombre y el hueco, revisa el texto y lo reenvía */
function chatRoom(p,d){if(!d||typeof d!=='object')return;if('v'in d||d.vt||d.vf){votRx(p,d);return}
 if(net.role==='g'){if(d.x){const i=String(d.i),ms=clamp(+d.ms||0,0,20*60000);if(chat.seen.has(i)||!ms)return;chat.seen.add(i);chatSys(cleanName(d.n)||'Invitado',ms);if((d.s|0)===net.slot)banMe(ms)}else chatAdd(d);return}
 if(!p)return;p.rate=p.rate||chatRate(8,300);if(!p.rate())return;const b=chat.ban.get(p.n.toLowerCase());if(b&&b.u>Date.now())return;
 if(d.x||chatBad(p.slot,cleanMsg(d.t))){banPeer(p);return}const m=chatAdd({i:d.i,t:d.t,n:p.n,s:p.slot});if(m&&net.t)net.t.say(m)}
$('cform').onsubmit=e=>{e.preventDefault();const v=$('cin').value,had=!!v.trim();if(chatSend(v)){$('cin').value='';if(state==='play'&&!had||state==='play'&&!coarse)chatOpen(false)}};
$('cclose').onclick=()=>chatOpen(false,true);
$('clog').onclick=e=>{const b=e.target.closest('button');if(!b)return;const n=b.dataset.n;if(n===uname())return;chat.mute.has(n)?chat.mute.delete(n):chat.mute.add(n);chatNote(chat.mute.has(n)?`Silenciaste a ${n}. Toca su nombre para deshacerlo.`:`Vuelves a leer a ${n}.`);chatLog()};
$('bopen').onclick=()=>chatOpen(true,!coarse);$('bchat').onclick=()=>chatOpen(!chat.open,true);
/* globo sobre el luchador que habló */
function chatBub(f,y){const s=chat.say[f.human];if(!s||!net.role)return;if(performance.now()-s.at>5000){delete chat.say[f.human];return}const L=[...s.t],t=L.length>26?L.slice(0,25).join('')+'…':s.t;g.font='400 22px '+body;const w=g.measureText(t).width+18,x=clamp(f.x-w/2,6,W-w-6);
 g.fillStyle='#1a0d16';g.fillRect(x-3,y-60,w+6,34);g.fillStyle='#fff6e8';g.fillRect(x,y-57,w,28);g.fillRect(f.x-4,y-29,8,6);g.fillStyle='#1a0d16';g.textAlign='center';g.raw(t,x+w/2,y-36)}
