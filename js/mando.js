/* ---------- mandos: Xbox, PlayStation, Switch y genéricos ----------
   Con mapeo «standard» el navegador ya ordena los botones igual en todos. Los demás traen su propio orden: aquí van los conocidos,
   y cualquiera se puede configurar botón por botón en Controles. Lo configurado se guarda por modelo (cfg.pm). */
const PSTD={jump:0,nade:1,hit:2,kick:3,roll:4,trans:5,block:6,shoot:7,drop:8,pausa:9,u:12,d:13,l:14,r:15};
/* para cada botón estándar, qué número tiene en ese mando. x: △○✕□ de los USB comunes · s: □✕○△ de Sony y Logitech · 3: PS3 sin traducir */
const PRAW={x:[2,1,3,0,4,5,6,7,8,9,10,11],s:[1,2,0,3,4,5,6,7,8,9,10,11],3:[14,13,15,12,10,11,8,9,0,3,1,2,4,6,7,5]};
const PLBL={xb:['A','B','X','Y','LB','RB','LT','RT','Select','Start','L3','R3','↑','↓','←','→'],ps:['✕','○','□','△','L1','R1','L2','R2','Select','Start','L3','R3','↑','↓','←','→'],nin:['B','A','Y','X','L','R','ZL','ZR','−','+','L3','R3','↑','↓','←','→']};
const PNOM={xb:'Xbox',ps:'PlayStation',nin:'Switch'};
const padVid=p=>(/vendor: ([0-9a-f]{4})/i.exec(p.id)||/^([0-9a-f]{4})-/i.exec(p.id)||[0,''])[1].toLowerCase(),padPid=p=>(/product: ([0-9a-f]{4})/i.exec(p.id)||/^[0-9a-f]{4}-([0-9a-f]{4})/i.exec(p.id)||[0,''])[1].toLowerCase();
const padKind=p=>padVid(p)==='054c'||/sony|playstation|dualshock|dualsense|\bps ?[345]\b/i.test(p.id)?'ps':padVid(p)==='057e'||/nintendo|joy-?con/i.test(p.id)?'nin':'xb';
const padStd=p=>p.mapping==='standard',padLay2=p=>padVid(p)==='054c'?padPid(p)==='0268'?PRAW[3]:PRAW.s:padVid(p)==='046d'?PRAW.s:PRAW.x;
const padRawN=(p,i)=>padStd(p)?i:padLay2(p)[i];
/* un botón (número) o un eje usado como botón («e4+») */
const padOne=(p,m)=>{if(typeof m==='number'){const q=p.buttons[m];return!!q&&(q.pressed||q.value>.3)}if(typeof m==='string'){const v=p.axes[+m.slice(1,-1)]||0;return m.endsWith('+')?v>.5:v<-.5}return false};
/* la cruceta de muchos mandos sin mapeo llega como un eje con ocho posiciones; 0 exacto es que todavía no la tocan */
const padHat=p=>{if(padStd(p)||p.axes.length<10)return-1;const v=p.axes[9];return v&&v>=-1.01&&v<=1.01?Math.round((v+1)*3.5):-1};
function padRead(p){const M1=(cfg.pm||{})[p.id]||{},o={},x=p.axes[0]||0,y=p.axes[1]||0,h=padHat(p);for(const k in PSTD)o[k]=padOne(p,M1[k]??padRawN(p,PSTD[k]));
 if(x<-.4||h>4&&h<8)o.l=true;if(x>.4||h>0&&h<4)o.r=true;if(y>.5||h>2&&h<6)o.d=true;if(y<-.55||h===0||h===1||h===7)o.u=true;return o}
/* el último mando que se tocó es el que manda cuando juega una sola persona */
const padSeen=new Map;let padLive=null,padAt=-1e9;
const padList=()=>{let L=[];try{L=[...navigator.getGamepads()].filter(p=>p&&p.connected&&p.buttons.length>5)}catch(e){}return L};
function readPads(){const L=padList(),n=net.role?1:cfg.players;for(const p of L){const s=JSON.stringify(padRead(p));if(s.includes('true')){padSeen.set(p.index,performance.now());padLive=p;padAt=performance.now();if(!document.body.classList.contains('pad'))padMode(true)}}
 if(n===1)return[[...L].sort((a,c)=>(padSeen.get(c.index)||0)-(padSeen.get(a.index)||0))[0]];return n===2?L.length>1?L:[null,L[0]]:[L[2],L[3],L[0],L[1]]}
const padOn=()=>document.body.classList.contains('pad'),padMode=on=>{document.body.classList.toggle('pad',on);if(on)touchReset()};
for(const n of['touchstart','keydown','mousedown'])addEventListener(n,()=>{if(padOn())padMode(false)},{passive:true,capture:true});
/* nombre del botón que hace esa acción en el mando que se está usando */
function padLbl(a,p=padLive){const T=PLBL[p?padKind(p):'xb'],m=p&&((cfg.pm||{})[p.id]||{})[a];raro=p&&!padStd(p)&&padKind(p)==='xb',n=m===undefined||m===null?raro?padLay2(p)[PSTD[a]]:null:m;if(n==null)return T[PSTD[a]]||'?';if(typeof n==='string')return tx('Eje '+n.slice(1));return!raro&&T[padStd(p)?n:padLay2(p).indexOf(n)]||tx('Botón '+(n+1))}

/* ---------- mover el menú con el mando ---------- */
let navP={},navT=0,navE=0,cal=null;
const navTop=()=>{const L=[...document.querySelectorAll('.over.on')].filter(e=>e.offsetParent||getComputedStyle(e).position==='fixed');const S=L.filter(e=>!$('stage').contains(e));return S[S.length-1]||L[L.length-1]||(state==='play'?null:$('menu'))};
const navAll=R=>[...R.querySelectorAll('button,a[href],input,summary')].filter(e=>!e.disabled&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
function navGo(R,d){const L=navAll(R),c=L.includes(document.activeElement)?document.activeElement:null;if(!L.length)return;if(!c){(L.find(e=>e.classList.contains('go'))||L[0]).focus();return}
 if(c.type==='range'&&(d==='l'||d==='r')){c.value=+c.value+(d==='r'?1:-1)*(+c.step||1)*2;c.dispatchEvent(new Event('input',{bubbles:true}));return}
 const r=c.getBoundingClientRect(),X=r.left+r.width/2,Y=r.top+r.height/2,h=d==='l'||d==='r',s=d==='l'||d==='u'?-1:1;let b1=null,bq=1e9;
 for(const e of L){if(e===c)continue;const q=e.getBoundingClientRect(),fw=h?s>0?q.left-r.right:r.left-q.right:s>0?q.top-r.bottom:r.top-q.bottom,sd=h?Math.max(0,q.top-r.bottom,r.top-q.bottom):Math.max(0,q.left-r.right,r.left-q.right),ct=h?Math.abs(q.top+q.height/2-Y):Math.abs(q.left+q.width/2-X);if(fw<-6)continue;const z=Math.max(0,fw)+sd*(h?6:2.5)+ct*.25;if(z<bq){bq=z;b1=e}}
 if(b1&&(!h||bq<900)){b1.focus({preventScroll:true});b1.scrollIntoView({block:'nearest'})}else if(!h)(R.querySelector('.box')||R).scrollBy(0,s*120)}
function padNav(ts){const L=padList();if(cal){calStep(L);return}const o={};for(const p of L){const q=padRead(p);for(const k in q)if(q[k])o[k]=1}const ed=k=>o[k]&&!navP[k],R=navTop();
 if(editing||remap){navP=o;return}
 /* al acabar la partida todavía se está machacando: el resultado espera un momento y Lanzar no te saca al menú */
 if(R===$('end')){if(!navE)navE=ts;if(ts-navE<1300||ed('nade')){navP=o;return}}else navE=0;
 if(!R){if(ed('pausa')&&state==='play'&&!paused)$('bpause').click();navP=o;return}
 if(ed('pausa')&&state==='play'&&paused&&R===$('pause')){$('resume').click();navP=o;return}
 for(const d of['u','d','l','r'])if(o[d]&&(!navP[d]||ts>navT)){navT=ts+(navP[d]?110:330);navGo(R,d);break}
 if(ed('jump')){const e=document.activeElement;if(navAll(R).includes(e))e.click();else navGo(R,'d')}
 else if(ed('nade'))appBack();
 else if((ed('roll')||ed('trans'))&&R===$('ctl')){const B=[...$('ctabs').children],i=B.findIndex(b=>b.getAttribute('aria-pressed')==='true');B[(i+(o.trans?1:B.length-1))%B.length].click()}
 navP=o}

/* ---------- ficha del mando en Controles y asistente para configurarlo ---------- */
const PACT=[['jump','Saltar'],['hit','Golpe'],['kick','Patada'],['shoot','Disparar'],['nade','Lanzar / agarrar'],['roll','Rodar'],['block','Cubrirse'],['trans','Transformarse'],['drop','Soltar arma'],['pausa','Pausa']];
let padSig='';
function padDraw(force){const L=padList(),s=L.map(p=>p.index+p.id).join()+(padLive?padLive.index:'')+(cal?cal.i:'')+JSON.stringify(cfg.pm||{});if(!force&&s===padSig)return;padSig=s;const p=L.includes(padLive)?padLive:L[0];if(p&&!padLive)padLive=p;
 $('padst').textContent=L.length?L.length>1?`Mandos conectados: ${L.length}`:`Mando conectado: ${PNOM[padKind(p)]}`:'Conecta un mando por USB o Bluetooth y pulsa cualquier botón.';
 $('padl').innerHTML=PACT.map(([a,n],i)=>`<li class="${cal&&cal.i===i?'wait':''}"><kbd translate="no">${padLbl(a,p||null)}</kbd><span>${n}</span></li>`).join('');$('padcfg').hidden=!L.length;$('padcfg').textContent=cal?'Cancelar':'Configurar botones';$('padrst').hidden=!(p&&(cfg.pm||{})[p.id]);
 $('padmsg').textContent=cal?`Pulsa en el mando el botón para: ${PACT[cal.i][1]}`:''}
function calStart(){const p=padList().find(q=>padLive&&q.index===padLive.index)||padList()[0];if(!p)return;cal={ix:p.index,id:p.id,i:0,m:{},rest:[...p.axes],hold:1};padDraw(true)}
function calStep(L){const p=L.find(q=>q.index===cal.ix);if(!p){cal=null;padDraw(true);return}let g1=null;p.buttons.forEach((q,i)=>{if(g1===null&&(q.pressed||q.value>.5))g1=i});if(g1===null)p.axes.forEach((v,i)=>{if(g1===null&&i>1&&i!==9&&Math.abs(v-(cal.rest[i]||0))>.7&&Math.abs(v)>.5)g1='e'+i+(v>0?'+':'-')});
 if(g1===null){cal.hold=0;return}if(cal.hold)return;cal.hold=1;if(Object.values(cal.m).includes(g1))return;cal.m[PACT[cal.i][0]]=g1;sfx('take');if(++cal.i>=PACT.length){(cfg.pm||(cfg.pm={}))[cal.id]=cal.m;save();cal=null;navP={jump:1,nade:1,hit:1,kick:1,pausa:1,roll:1,trans:1,shoot:1,block:1,drop:1}}padDraw(true)}
$('padcfg').onclick=()=>{if(cal){cal=null;padDraw(true)}else calStart()};$('padrst').onclick=()=>{if(cfg.pm&&padLive)delete cfg.pm[padLive.id];save();padDraw(true)};
let padToT=0;const padSay=s=>{$('padto').textContent=s;$('padto').hidden=false;clearTimeout(padToT);padToT=setTimeout(()=>$('padto').hidden=true,2600)};
addEventListener('gamepadconnected',e=>{padDraw(true);if(e.gamepad.buttons.length>5)padSay(`Mando conectado: ${PNOM[padKind(e.gamepad)]}`)});addEventListener('gamepaddisconnected',e=>{if(padLive&&padLive.index===e.gamepad.index)padLive=null;if(!padList().length)padMode(false);padDraw(true);padSay('Mando desconectado')});
for(const[a,c]of Object.entries({'Mando':'Controller','Conecta un mando por USB o Bluetooth y pulsa cualquier botón.':'Connect a controller by USB or Bluetooth and press any button.','Configurar botones':'Set up buttons','Cancelar':'Cancel','Botones de fábrica':'Default buttons','Mando desconectado':'Controller disconnected','Xbox':'Xbox','PlayStation':'PlayStation','Switch':'Switch',
 'Palanca o cruceta para moverte. En los menús: cruceta para moverte, el botón de saltar elige y el de lanzar vuelve. Los jugadores 3 y 4 en el mismo equipo juegan con mando.':'Use the stick or D-pad to move. In menus: D-pad to move around, the jump button selects and the throw button goes back. Players 3 and 4 on the same device use controllers.',
 'Si algún botón hace otra cosa, configúralo: sirve para cualquier mando.':'If a button does something else, set it up: it works with any controller.','Pausa':EN.get('Pausa')||'Pause'}))EN.set(a,c);
TXP.unshift([/^Mandos conectados: (\d+)$/,'Controllers connected: $1'],[/^Mando conectado: (.+)$/,'Controller connected: $1'],[/^Pulsa en el mando el botón para: (.+)$/,(m,a)=>'Press the controller button for: '+tx(a)],[/^Botón (\d+)$/,'Button $1'],[/^Eje (.+)$/,'Axis $1']);
