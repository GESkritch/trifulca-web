/* ---------- bucle ---------- */
let last=0,acc=0;
function advance(ts){let dt=clamp((ts-last)/1000||0,0,.1);last=ts;/* en pantallas de 60 Hz, un paso justo por cuadro: sin esto a veces tocan cero o dos y se ve a saltos */if(Math.abs(dt-1/60)<.0008)dt=1/60;pads=readPads();
 if(hs>0&&!net.role)hs-=dt;else if((!paused||guest())&&!(guest()&&net.pause)&&phase!=='done'){acc+=dt*(slow?.25:1);let n=0;while(acc>=1/60&&n++<6){acc-=1/60;(guest()?guestStep:step)(1/60)}if(acc>.05)acc=0}
 netTick();music();return dt}
function frame(ts){requestAnimationFrame(frame);const dt=advance(ts);padNav(ts);render(dt);feel();cgTick()}
/* vibración al recibir golpes y estado de los botones del móvil */
const hpWas=new Map;let padSt='';
function feel(){if(state!=='play')return;for(const f of F)if(f.human!==undefined&&(!net.role||f.human===net.slot)){const w=hpWas.get(f)??f.hp;hpWas.set(f,f.hp);if(w-f.hp>3)try{const p=pads[net.role?0:f.human];if(p&&p.vibrationActuator)p.vibrationActuator.playEffect('dual-rumble',{duration:120,strongMagnitude:.6,weakMagnitude:.5}).catch(()=>{});else if(f.human===(net.role?net.slot:0)&&document.body.classList.contains('touch')&&navigator.vibrate)navigator.vibrate(35)}catch(e){}}
 if(hpWas.size>40)hpWas.clear();const f=F.find(f=>f.human===(net.role?net.slot:0));if(!f)return;const a=[!f.gun,!(f.gun||f.mel),!f.form&&f.fu<99,formOn()?1:0,f.form?1:0,canEsf(f)?1:0,f.nq?1:0,rul(),f.gun,f.mel,f.nade,f.ammo,f.nq,Math.round((f.fu||0)/5)].join();if(a!==padSt){padSt=a;const q=k=>$('tpad').querySelector(`[data-a=${k}]`);q('shoot').classList.toggle('off',!f.gun);q('drop').classList.toggle('off',!(f.gun||f.mel));q('trans').classList.toggle('off',!f.form&&(f.fu<99||!!formOn())&&!canEsf(f));q('trans').classList.toggle('rdy',!!f.form||f.fu>=99&&!formOn()||canEsf(f));q('trans').textContent=f.form?'Poder':canEsf(f)?'Esfuerzo':'Furia';q('nade').textContent=f.nq?'Lanzar':'Agarrar';
  /* cada modo enseña solo sus botones: sin armas no hay disparar ni soltar; con solo armas no hay furia */
  const R=rul(),pic=(k,id,n)=>{const e=q(k);e.style.backgroundImage=id?`url(${picOf(id)})`:'';e.classList.toggle('pic',!!id);if(n)e.dataset.q=n;else delete e.dataset.q};document.body.classList.toggle('r-punos',R==='punos');document.body.classList.toggle('r-armas',R==='armas');
  pic('shoot',f.gun,f.gun&&f.ammo);pic('hit',f.mel);pic('nade',f.nq?f.nade:null,f.nq);q('trans').style.setProperty('--f',Math.round(f.fu||0)+'%')}}
const PIC=new Map,picOf=id=>{let u=PIC.get(id);if(!u){u=icon(id).toDataURL();PIC.set(id,u)}return u};
/* con la pestaña oculta el navegador frena el bucle: un worker mantiene viva la partida en línea */
try{const k=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),16)'],{type:'text/javascript'})));k.onmessage=()=>{if(document.hidden&&net.role)advance(performance.now())}}catch(e){setInterval(()=>{if(document.hidden&&net.role)advance(performance.now())},250)}

/* ---------- menú ---------- */
const MODE=[['duelo','Duelo','Todos contra todos'],['equipo','Equipo','Contra los bots'],['versus','1 vs 1','El ganador se queda'],['superv','Oleadas','Supervivencia contra bots'],['jefe','Modo jefe','Todos contra un gigante'],['rey','Rey de la arena','Domina la zona'],['practica','Práctica','Aprende los golpes']];
/* opciones con flechas: players va con los luchadores, map en su grupo y el resto en «Rivales y reglas» */
const OPT=[['players','Jugadores',()=>[2,3,4].map(n=>[n,n])],
 ['map','Mapa',()=>[[-1,'Sorpresa'],...mapList().map(i=>[i,MAPS[i].n])]],
 ['bots','Bots',()=>['superv','versus','practica'].includes(cfg.mode)?null:[0,1,2,3,4,5,6].filter(n=>n||cfg.mode==='jefe'||['duelo','rey'].includes(cfg.mode)&&(online||cfg.players>1)).map(n=>[n,n||'Ninguno',n?n+(n>1?' bots':' bot'):'Sin bots'])],
 ['diff','Dificultad',()=>[[0,'Fácil'],[1,'Normal'],[2,'Bestia']]],
 ['rule','Armas',()=>[['todo','Todo vale'],['punos','Solo puños'],['armas','Solo armas']]],
 ['rounds','Para ganar',()=>['superv','jefe','rey'].includes(cfg.mode)?null:[[3,'3 rondas'],[5,'5 rondas'],[7,'7 rondas']]],
 ['modt','Cambian',()=>[[15,'Cada 15 segundos'],[25,'Cada 25 segundos'],[40,'Cada 40 segundos']]]];
let online=false,more=false,modSel='';
const optRow=k=>{const[,l,f]=OPT.find(o=>o[0]===k),v=f();if(!v)return'';const j=Math.max(0,v.findIndex(([a])=>a===cfg[k]));return`<div class="step"><span>${l}</span><button data-k="${k}" data-s="-1" aria-label="${l}: anterior">◀</button><b aria-live="polite">${v[j][1]}</b><button data-k="${k}" data-s="1" aria-label="${l}: siguiente">▶</button></div>`};
const optTxt=k=>{const v=OPT.find(o=>o[0]===k)[2]();if(!v)return'';const o=v.find(([a])=>a===cfg[k])||v[0];return o[2]||o[1]};
const skyCss=i=>i<0?'linear-gradient(90deg,#d9301f,#e0a92a,#2f8f5a,#2f6fb0,#6a3fb0)':`linear-gradient(${TH[i].sky.map((c,j,a)=>`${c} ${j*70/a.length}% ${(j+1)*70/a.length}%`).join()},${TH[i].top} 70% 76%,${TH[i].wall} 76%)`;
function drawMenu(){
 const prac=cfg.mode==='practica'&&!online&&!net.role;if((net.role||online)&&cfg.mode==='practica')cfg.mode='duelo';if(prac){cfg.players=1;cfg.rule='todo'}if(cfg.map>=0&&!mapList().includes(cfg.map))cfg.map=-1;
 if(cfg.bots===0&&(cfg.mode==='equipo'||cfg.players===1&&!net.role&&cfg.mode!=='jefe'))cfg.bots=1;
 const on=!!net.role,g_=net.role==='g',host_=net.role==='h',u=!!cleanName(cfg.user);if(on)online=true;const lobby=online&&!on,np=online?1:cfg.players;document.body.classList.toggle('online',on);document.body.classList.toggle('spec',g_&&net.spec);netNames();
 $('blearn').hidden=!cfg.tut;$('bnow').firstChild.textContent=cfg.tut?'¡Jugar ya!':'Jugar ya: tutorial';$('bnow').lastChild.textContent=cfg.tut?'Entra directo a pelear':'Aprende los botones y pelea';
 $('ptit').textContent=online?'En línea':prac?'Práctica':np>1?'Juntos aquí':'Pelea a tu gusto';$('back').hidden=on;
 $('net').hidden=!online;$('noff').hidden=on||!u;$('non').hidden=!on;$('gwho').hidden=lobby||g_&&net.spec;$('opts').hidden=lobby||g_||prac;$('start').hidden=lobby;
 $('nhost').hidden=!!cfg.prv;$('nlab').textContent=g_?'Estás en la sala':'Código de tu sala';$('ncode').textContent=net.code.toUpperCase();$('npubw').hidden=!host_;$('npub').setAttribute('aria-checked',net.pub);$('npub').textContent=net.pub?'Sí':'No';$('nspec').hidden=!g_;$('nspec').textContent=net.spec?'Quiero jugar':'Solo mirar';
 if(on){const Lb=host_?[cfg.ch[0],...GS.map(s=>{const p=[...net.peers.values()].find(p=>p.slot===s);return p?p.ch:-1})]:net.lob,me=host_?0:net.slot;
  $('lob').innerHTML=Lb.map((c,i)=>`<li class="${c<0?'free':''}" style="--c:${PC[i]}">${c<0?'Libre':`<span${net.names[i]?' translate="no"':''}>${nameOf(i,c)}</span>`+(i===me?' <span>(tú)</span>':'')}</li>`).join('')+(net.eyes?`<li class="eyes">${net.eyes} mirando</li>`:'')}
 $('start').disabled=g_||on&&!net.ok;$('start').textContent=g_?'Espera al anfitrión':on&&!net.ok?'Espera a que entre alguien':prac?'Empezar práctica':'¡A pelear!';
 const pick_=!$('opts').hidden;$('opts').innerHTML=!pick_?'':`<section class="grp g-mode"><h3>Modo de juego</h3><div class="two" role="group" aria-label="Modo">${MODE.filter(x=>x[0]!=='practica').map(([a,t,d])=>`<button class="tile" data-k="mode" data-v="${a}" aria-pressed="${cfg.mode===a}"><b>${t}</b><small>${d}</small></button>`).join('')}</div></section>
 <section class="grp g-map"><h3>Mapa</h3><div class="mapr"><i style="background:${skyCss(cfg.map)}"></i>${optRow('map')}</div><div class="sw"><div><b id="digl">Suelo que se rompe</b><p>Si lo atraviesas, mueres.</p></div><button role="switch" data-tg="dig" aria-checked="${!!cfg.dig}" aria-labelledby="digl">${cfg.dig?'Sí':'No'}</button></div></section>
 <section class="grp g-mod"><h3>Modificadores</h3><div class="sw"><div><b id="modl">Sorpresas durante la pelea</b><p>Cada cierto tiempo toca una al azar.</p></div><button role="switch" data-tg="mod" aria-checked="${!!cfg.mod}" aria-labelledby="modl">${cfg.mod?'Sí':'No'}</button></div>${cfg.mod?optRow('modt')+`<p class="moddesc" aria-live="polite">${modSel?`<b>${MODF[modSel].n}</b>: <span>${MODF[modSel].d}</span>`:'Toca un modificador para ver qué hace.'}</p><div class="row"><button data-mx="*1">Todos</button><button data-mx="*0">Ninguno</button></div><div class="chips" role="group" aria-label="Modificadores">${MDK.map(k=>`<button data-mx="${k}" aria-pressed="${!cfg.modx.includes(k)}" title="${MODF[k].d}">${MODF[k].n}</button>`).join('')}</div>`:''}</section>
 <section class="grp g-adj"><button class="fold" data-more aria-expanded="${more}"><b>Rivales y reglas</b><small>${['bots','diff','rule','rounds'].map(optTxt).filter(Boolean).join(' · ')}</small><i>${more?'▲':'▼'}</i></button>${more?['bots','diff','rule','rounds'].map(optRow).join(''):''}</section>`;
 $('whot').textContent=np>1?'Luchadores':'Tu luchador';$('plr').innerHTML=!online&&!prac&&np>1?optRow('players'):'';
 $('who').className=np<2?'solo':'';$('who').innerHTML=Array.from({length:np},(_,i)=>`<div class="card"><canvas id="pt${i}" width="96" height="56"></canvas><b>${np<2?'':'J'+(i+1)} ${ROSTER[cfg.ch[i]].n}</b>${i>1?'<small>Con mando</small>':''}<div><button data-c="${i}" data-s="-1" aria-label="Luchador anterior J${i+1}">◀</button><button data-c="${i}" data-s="1" aria-label="Luchador siguiente J${i+1}">▶</button></div></div>`).join('');
 for(let i=0;i<np;i++)portrait($('pt'+i).getContext('2d'),cfg.ch[i],i);userBox();chatDraw();drawFr()}
function drawKeys(){$('keys').innerHTML='<tr><th>Acción</th><th>Jugador 1</th><th>Jugador 2</th></tr>'+ACT.map(([a,l])=>`<tr><td>${l}</td>${[0,1].map(p=>`<td><button data-p="${p}" data-a="${a}" class="${remap&&remap.p===p&&remap.a===a?'wait':''}">${remap&&remap.p===p&&remap.a===a?'Pulsa…':keys[p][a].map(c=>keyName(c).replace(/[<&]/g,'')).join(' / ')||'Sin tecla'}</button></td>`).join('')}</tr>`).join('')}
$('opts').onclick=$('plr').onclick=e=>{const b=e.target.closest('button');if(!b)return;const{k,v,s,tg}=b.dataset,was=cfg.map,box=e.currentTarget;let n;
 if(b.dataset.mx&&b.dataset.mx[0]==='*'){cfg.modx=b.dataset.mx==='*1'?[]:[...MDK];n=`[data-mx="${b.dataset.mx}"]`}
 else if(b.dataset.mx){const m=b.dataset.mx;modSel=m;cfg.modx=cfg.modx.includes(m)?cfg.modx.filter(x=>x!==m):[...cfg.modx,m];n=`[data-mx="${m}"]`}
 else if(b.dataset.more!==undefined){more=!more;n='[data-more]'}
 else if(tg){cfg[tg]=cfg[tg]?0:1;n=`[data-tg="${tg}"]`}
 else if(s){const L=OPT.find(o=>o[0]===k)[2](),j=Math.max(0,L.findIndex(([a])=>a===cfg[k]));cfg[k]=L[(j+ +s+L.length)%L.length][0];n=`[data-k="${k}"][data-s="${s}"]`}
 else{cfg[k]=v;n=`[data-v="${v}"]`}save();drawMenu();if(cfg.map!==was&&state==='menu')startDemo();const q=box.querySelector(n);q&&q.focus({preventScroll:true})};
$('who').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.c,s=+b.dataset.s;do cfg.ch[i]=(cfg.ch[i]+s+8)%8;while(!net.role&&cfg.ch.some((c,j)=>j!==i&&j<cfg.players&&c===cfg.ch[i]));save();drawMenu();$('who').querySelector(`[data-c="${i}"][data-s="${s}"]`).focus()};
$('keys').onclick=e=>{const b=e.target.closest('button');if(!b)return;remap={p:+b.dataset.p,a:b.dataset.a};drawKeys()};
const ctab=t=>{for(const b of $('ctabs').children){const o=b.dataset.t===t;b.setAttribute('aria-pressed',o);$(b.dataset.t).hidden=!o}};ctab('keysT');$('ctabs').onclick=e=>{const b=e.target.closest('button');if(b)ctab(b.dataset.t)};
$('cmove').onclick=$('pmove').onclick=()=>padEdit(true);
const openCtl=()=>{remap=null;drawKeys();padDraw(true);$('ctl').classList.add('on')};
$('bctl').onclick=$('pctl').onclick=openCtl;$('ctlok').onclick=()=>{remap=null;cal=null;$('ctl').classList.remove('on')};$('ctlreset').onclick=()=>{keys=DEFK();remap=null;save();drawKeys()};
/* configuración general: vale para todas las partidas de este equipo */
const SET=[['snd','Sonido','Todos los efectos y la música.'],['mus','Música','Solo la música de fondo.'],['shk','Temblor de pantalla','La cámara vibra con los golpes y explosiones.'],['gore','Desmembramiento','Al morir por disparos o golpes, el cuerpo pierde partes. Solo cambia lo que ves en este equipo.'],['chat','Chat','Hablar con la gente de tu sala.'],['prv','Modo privado','No apareces en la lista ni ves las salas públicas o a tus amigos conectados. Entras solo con código.']].filter(s=>s[0]!=='gore'||window.top===window.self||/\.itch\.zone$/.test(location.hostname));/* los portales de juegos piden contenido para mayores de 12 */if(window.top!==window.self&&!/\.itch\.zone$/.test(location.hostname))cfg.gore=false;
const CAMS=['Cerca','Media','Lejos'];
function drawSet(){$('sets').innerHTML=SET.map(([k,n,t])=>`<div class="sw"><div><b id="sn${k}">${n}</b><p>${t}</p></div><button role="switch" aria-checked="${!!cfg[k]}" aria-labelledby="sn${k}" data-k="${k}">${cfg[k]?'Sí':'No'}</button></div>`).join('')+`<div class="sw"><div><b id="sncam">Cámara en celular</b><p>Cuánto se ve alrededor en pantallas chicas.</p></div><button aria-labelledby="sncam" data-k="cam">${CAMS[cfg.cam]||CAMS[1]}</button></div>`}
$('sets').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;if(k==='prv')prvSet(!cfg.prv);else if(k==='cam')cfg.cam=(cfg.cam+1)%3;else cfg[k]=!cfg[k];volume();save();drawSet();chatDraw();$('sets').querySelector(`[data-k=${k}]`).focus()};
const openSet=()=>{drawSet();$('set').classList.add('on');$('setok').focus({preventScroll:true})};$('bset').onclick=$('pset').onclick=openSet;$('setok').onclick=()=>$('set').classList.remove('on');$('smove').onclick=()=>{$('set').classList.remove('on');padEdit(true)};
/* inicio ↔ preparar partida */
const userBox=()=>{$('ubox').hidden=!!net.role||$('home').hidden&&!(online&&!cleanName(cfg.user))};
const view=v=>{$('top').hidden=$('now').hidden=v==='prep';$('home').hidden=v!=='home';$('prep').hidden=v!=='prep';drawMenu();if(v==='prep'&&cfg.map>=0&&state==='menu')startDemo();$('menu').scrollTop=0;(v==='home'?$('bplay'):$('back')).focus({preventScroll:true})};
const enter=(on,n,m)=>{online=on;if(n)cfg.players=n;if(m)cfg.mode=m;else if(cfg.mode==='practica')cfg.mode='duelo';save();view('prep')};
$('bplay').onclick=()=>enter(false,1);$('blocal').onclick=()=>enter(false,Math.max(2,cfg.players));$('bnet').onclick=()=>enter(true);$('bprac').onclick=()=>enter(false,1,'practica');$('back').onclick=()=>view('home');
$('ncopy').onclick=async()=>{try{await navigator.clipboard.writeText(net.code.toUpperCase());nmsg('Código copiado.')}catch(e){nmsg('Mantén pulsado el código para copiarlo.')}};
const begin=()=>{audio();if(ac)ac.resume();if(net.role&&(net.role==='g'||!net.ok))return;fullPhone();startMatch()};
/* en el teléfono, pelear a pantalla completa y en horizontal; no dentro de otra página, que tiene su propio botón */
const framed=!!CG||window.top!==window.self;let fsNo=framed||!document.fullscreenEnabled;
const fullOn=()=>document.documentElement.requestFullscreen().then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>{fsNo=true});
function fullPhone(){if(!fsNo&&document.body.classList.contains('touch')&&!document.fullscreenElement)fullOn()}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)fsNo=true});
/* iOS deja el sonido en pausa hasta un toque */
for(const n of['touchend','click'])addEventListener(n,()=>{if(ac&&ac.state==='suspended')ac.resume()},{passive:true});
$('bnow').onclick=()=>{online=false;cfg.players=1;if(cfg.mode==='practica')cfg.mode='duelo';if(!cfg.tut)tutBegin();else if(!cfg.bots)cfg.bots=1;begin()};
$('blearn').onclick=()=>{online=false;tutBegin();begin()};
$('start').onclick=begin;
/* el anfitrión vuelve a la sala con todos, sin cerrarla, para cambiar opciones */
$('tosala').onclick=()=>{if(net.role!=='h')return;vot=null;toMenu();online=true;view('prep');nmsg('Cambien lo que quieran y pulsa ¡A pelear!')};$('again').onclick=()=>vot||net.role==='g'?votar(1):begin();$('quit').onclick=()=>net.role==='g'?offline('Has salido de la sala.'):toMenu();$('tomenu').onclick=()=>vot||net.role==='g'?votar(0):toMenu();
const newCode=()=>{const L='abcdefghjkmnpqrstuvwxyz',a=new Uint32Array(5);crypto.getRandomValues(a);return[...a].map(x=>L[x%L.length]).join('')};
const host=pub=>{if(needUser())return;audio();goOnline('h',newCode(),{pub})};$('nhost').onclick=()=>host(true);$('npriv').onclick=()=>host(false);
$('npub').onclick=()=>{if(cfg.prv&&!net.pub){nmsg('Estás en modo privado: la sala no se puede publicar.');return}net.pub=!net.pub;nmsg(net.pub?'Tu sala ya aparece en la lista pública.':'Tu sala ya no aparece en la lista. Solo se entra con el código.');drawMenu();salonTick()};
$('nspec').onclick=()=>{const c=net.code,v=!net.spec;offline('');goOnline('g',c,{spec:v})};
$('nview').onclick=()=>codeIn(true);const codeIn=v=>{const c=$('nin').value.trim().toLowerCase();if(/^[a-z]{5}$/.test(c))enterRoom(c,v);else nmsg('El código tiene 5 letras.')};
$('njoin').onsubmit=e=>{e.preventDefault();codeIn(false)};
$('nbye').onclick=()=>{votMv++;offline('')};$('resume').onclick=()=>setPause(false);$('bpause').onclick=()=>setPause(true);
$('bfull').onclick=$('pfull').onclick=e=>{e.currentTarget.blur();const d=document;d.fullscreenElement?d.exitFullscreen().catch(()=>{}):fullOn()};
if(framed||!document.fullscreenEnabled)$('bfull').style.display=$('pfull').style.display='none';
startDemo();drawMenu();txStart();size();padApply();const ro=new ResizeObserver(size);ro.observe($('stage'));
if(document.fonts)document.fonts.load('20px "Jersey 15"').catch(()=>{});
window.trifulca={step,mkCrate,kick,hurt,grab,letGo,near,net,snapshot,ROSTER,GUN,MEL,NADE,mkItem,explode,get s(){return{state,shots,bombs,fires,parts,evs,phase,F,wave,round,items,crates,nodes,time,cfg}},finishRound(t){for(const f of F)if(f.team!==t)kill(f,'')}};
chatPlay(false);drawSalon();salonStart();cgStart();frStart();
requestAnimationFrame(frame);
