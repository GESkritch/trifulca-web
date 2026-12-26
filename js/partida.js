/* ---------- partidas ---------- */
function startMatch(){
 matchN++;const hs=net.role?[0,...[...net.peers.values()].map(p=>p.slot).filter(s=>s<MP).sort()]:Array.from({length:cfg.players},(_,i)=>i),np=hs.length,ch=[];
 for(const h of hs){let c=net.role&&h?[...net.peers.values()].find(p=>p.slot===h).ch:cfg.ch[h];while(ch.includes(c))c=(c+1)%8;ch.push(c)}
 netNames();match={mode:cfg.mode,rule:cfg.rule,rounds:cfg.mode==='jefe'?1:cfg.mode==='rey'?REYN:cfg.rounds,mods:modList(),modt:cfg.modt,kp:{},np,dig:!!cfg.dig&&cfg.mode!=='practica',tut:tutI>=0?1:0};round=0;wave=0;F=[];
 hs.forEach((h,i)=>F.push(mkF({who:ch[i],human:h,team:ffa(cfg.mode)?h:0,name:nameOf(h,ch[i])})));
 if(cfg.mode!=='superv'){let nb=cfg.bots;if(cfg.mode==='versus')nb=np===1?1:0;else if(cfg.mode==='practica')nb=1;else if(cfg.mode!=='jefe'&&(cfg.mode==='equipo'||np===1))nb=Math.max(1,nb);nb=Math.min(nb,FMAX-np-(cfg.mode==='jefe'?3:0));const free=ROSTER.map((_,i)=>i).filter(i=>!ch.slice(0,np).includes(i)).sort(()=>Math.random()-.5);if(!free.length)free.push(...ROSTER.map((_,i)=>i));for(let i=0;i<nb;i++)F.push(mkF({who:free[i%free.length],team:ffa(cfg.mode)?10+i:cfg.mode==='jefe'?0:1,name:cfg.mode==='practica'?'Muñeco':ROSTER[free[i%free.length]].n,dummy:cfg.mode==='practica'}));if(cfg.mode==='jefe'){const w=free[nb%free.length];F.push(mkF({who:w,team:1,name:'Jefe '+ROSTER[w].n,boss:true,max:jefeHp(np,nb),pow:[.6,.75,.95][cfg.diff],nq:0}))}}
 match.q=[...F];
 enterPlay();
 newRound()}
function enterPlay(){
 state='play';paused=false;mute=false;document.body.classList.add('play');document.body.classList.toggle('many',F.filter(f=>f.human!==undefined).length>6||match.np>6);for(const o of['pause','end'])$(o).classList.remove('on');document.activeElement&&document.activeElement.blur();down.clear();(tapped.clear(),touchTap.clear());size();chatPlay(true)}
function mapList(){const v=cfg.mode==='versus';return MAPS.map((m,i)=>i).filter(i=>cfg.mode==='practica'?MAPS[i].rule==='punos':v?MAPS[i].duel&&(cfg.rule==='todo'||!MAPS[i].rule||MAPS[i].rule===cfg.rule):!MAPS[i].duel)}
function newRound(){round++;match.sud=0;const ml=mapList();loadMap(cfg.map<0?ml[(match.mi=(match.mi??(Math.random()*ml.length|0))+1)%ml.length]:cfg.map);
 const sp=spread(F.length);F.forEach(undoHp);F.forEach((f,i)=>resetF(f,sp[i]));
 if(match.mode==='versus'){let Q=match.q;if(round>1&&Q.length>2){const w=Q[0].team===match.win?0:1;Q=match.q=[Q[w],...Q.slice(2),Q[1-w]]}
  Q.forEach((f,i)=>{if(i<2){f.x=M.sp[i];f.y=738;f.face=i?-1:1}else{f.dead=true;f.wait=1;f.hp=0;f.x=800;f.y=5000}})}
 if(match.mode==='practica'){F[0].x=700;F[1].x=880;F[0].face=1;F[1].face=-1;for(const f of F)f.y=738}
 if(rul()==='punos')for(const f of F)f.nq=0;for(const f of F)if(f.boss)f.nq=0;
 if(rul()==='armas'){const g=pick(['pistola','subfusil','escopeta','magnum','ballesta','canicas','recortada','discos','bumeran','laser']);for(const f of F){f.gun=g;f.ammo=GUN[g].ammo}}
phase='intro';phaseT=0;
 if(match.mode==='superv'){wave=1;spawnWave();banner=['Oleada 1','¡A resistir!']}else if(match.mode==='practica')banner=['Práctica','Prueba los movimientos de la lista'];else if(match.mode==='jefe')banner=['Modo jefe',F.find(f=>f.boss).name];else if(match.mode==='rey'){zonaPut(105,150);banner=['Rey de la arena','Domina la zona '+REYN+' segundos']}else banner=['Ronda '+round,M.n+(rul()==='punos'?' · solo puños':rul()==='armas'?' · solo armas':'')+(dig?' · el suelo se rompe':'')];camSnap()}
function spawnWave(){F=F.filter(f=>f.human!==undefined);const boss=wave%5===0,n=Math.min(8,1+Math.ceil(wave*.8)+match.np-1),d=clamp((wave>3?1:0)+(wave>8?1:0)+cfg.diff-1,0,2);
 for(let i=0;i<n;i++){const no=F.filter(f=>f.human!==undefined).map(f=>f.who),L=ROSTER.map((_,i)=>i),fr=L.filter(i=>!no.includes(i)),who=pick(fr.length?fr:L),p=pick(nodes),big=boss&&i===0;const f=mkF({who,team:1,name:big?'Jefe '+ROSTER[who].n:ROSTER[who].n,x:p.x,y:p.y-(wave>1?rnd(350,700):2),max:big?380+wave*16:65+wave*7,diff:d,scale:big?1.35:1,boss:big,pow:big?1.4:1});f.hp=f.max;f.nq=wave>2&&rul()!=='punos'?1:0;if(rul()!=='punos'&&(rul()==='armas'||big||Math.random()<.08*wave)){f.gun=pick(['pistola','subfusil','escopeta','magnum','canicas','ballesta']);f.ammo=GUN[f.gun].ammo}F.push(f)}}
function flow(){
 if(phase==='intro'){if(phaseT>1.5){phase='fight';phaseT=0;banner=['¡A pelear!'];sfx('bell')}return}
 if(phase==='fight'){/* ronda larga: a los 90 s todos los golpes pegan más */
  if(!match.sud&&phaseT>90&&!demo()&&!match.tut&&!['superv','practica','jefe','rey'].includes(match.mode)){match.sud=1;banner=['¡Muerte súbita!','Todos los golpes pegan más'];sfx('bell')}
  if(phaseT>.8&&banner&&!(match.sud&&phaseT<92))banner=null;if(match.mode==='practica')return;const al=alive();
  if(match.mode==='superv'){
   if(!al.some(f=>f.human!==undefined)){phase='over';phaseT=0;slow=1;banner=null;return}
   if(!al.some(f=>f.team===1)){wave++;phase='rest';phaseT=0;banner=['Oleada '+wave,wave%5===0?'¡Viene un jefe!':'Curación y refuerzos'];sfx('bell');for(const f of F)if(f.human!==undefined){undoHp(f);if(f.dead){const h=f.human;resetF(f,pick(nodes));f.human=h;f.hp=100;f.inv=2}else f.hp=Math.min(f.max,f.hp+55)}}
  }else if(match.mode==='rey'){if(reyEnd()){phase='over';phaseT=0;slow=1;banner=null}}
  else if(new Set(al.map(f=>f.team)).size<=1){phase='over';phaseT=0;slow=1;banner=null;match.win=al.length?al[0].team:null}
  return}
 if(phase==='rest'&&phaseT>2.2){spawnWave();phase='fight';phaseT=0;return}
 if(phase==='over'){if(phaseT>.35)slow=0;
  if(phaseT>.8&&!banner){const al=F.filter(f=>f.team===match.win);
   if(match.mode==='superv')banner=['Fin de la función','Oleada alcanzada: '+wave];
   else if(match.mode==='rey')banner=[al[0].name,'es el rey de la arena'];
   else if(match.mode==='jefe'){for(const f of al)f.wins=1;banner=al.length&&match.win===0?['¡Cayó el jefe!','¡Ganan los jugadores!']:['El jefe gana','Inténtalo otra vez'];if(!al.length)for(const f of F)if(f.boss)f.wins=1}
   else if(!al.length)banner=['Doble K. O.','Nadie se lleva la ronda'];
   else{for(const f of F)if(f.team===al[0].team)f.wins++;banner=[match.mode==='equipo'?(al[0].team===0?'¡Ganan los jugadores!':'Ganan los bots'):al[0].name,'gana la ronda '+round]}sfx('bell')}
  if(phaseT>3.2){banner=null;if(demo()){startDemo();return}
   if(match.mode==='superv'||F.some(f=>f.wins>=match.rounds))finish();else newRound()}}}
/* quien ganó. En línea, al invitado no le llega la meta corregida de Rey de la arena: vale quien más lleve */
const ganador=()=>match.mode!=='rey'&&F.find(f=>f.wins>=match.rounds)||F.reduce((a,f)=>f.wins>a.wins?f:a,F[0]);
function finish(){phase='done';tutEnd();$('end').classList.add('on');const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
 if(match.mode==='superv'){const rec=wave>cfg.best;if(rec){cfg.best=wave;save();cgHappy()}$('etitle').textContent=rec?'¡Nuevo récord! Oleada '+wave:'Fin de la función: oleada '+wave}
 else{const w=ganador();{const me=meF();if(w&&me&&me.team===w.team)cgHappy()}$('etitle').textContent=match.mode==='jefe'?(w.team===0?'¡Victoria de los jugadores!':'El jefe gana'):match.mode==='equipo'?(w.team===0?'¡Victoria de los jugadores!':'Los bots se llevan el cinturón'):w.name+' se lleva el cinturón'}
 const L=(match.mode==='superv'?F.filter(f=>f.human!==undefined):[...F]).sort((a,b)=>b.wins-a.wins||b.kills-a.kills);
 $('etable').innerHTML='<table><tr><th>Luchador</th>'+(match.mode==='superv'?'':match.mode==='rey'?'<th>Segundos</th>':'<th>Rondas</th>')+'<th>Derribos</th><th>Daño</th></tr>'+L.map(f=>`<tr><td${net.role&&f.human!==undefined?' translate="no"':''}>${esc(f.name)}</td>${match.mode==='superv'?'':`<td>${f.wins}</td>`}<td>${f.kills}</td><td>${Math.round(f.dmg)}</td></tr>`).join('')+'</table>'+(match.mode==='superv'?`<p>Mejor oleada: ${cfg.best}</p>`:'');logEnd();votStart()}
function startDemo(){bolts=[];match={mode:'duelo'};round=1;/* al preparar una partida, el fondo enseña el mapa elegido */const mi=!$('prep').hidden&&cfg.map>=0?cfg.map:pick(MAPS.map((m,i)=>i).filter(i=>!MAPS[i].duel));F=(MAPS[mi].duel?[0,1]:[0,1,2,3,4]).map(i=>mkF({who:(i*3+(Math.random()*8|0))%8,team:i,name:'',diff:1}));loadMap(mi);const sp=spread(F.length);F.forEach((f,i)=>{resetF(f,sp[i])});phase='fight';phaseT=1;banner=null;camSnap()}
function toMenu(){tutEnd();if(editing)padEdit(false);state='menu';net.pause=false;paused=false;mute=true;document.body.classList.remove('play');for(const o of['pause','end'])$(o).classList.remove('on');size();startDemo();chatPlay(false)}
function setPause(p){if(phase==='done')return;paused=p;$('pause').classList.toggle('on',p);down.clear();(tapped.clear(),touchTap.clear());touchReset();if(p){kickDraw();$('resume').focus()}else document.activeElement.blur()}

