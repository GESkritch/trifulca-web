/* ---------- logros y racha de victorias ----------
   Se guardan solo en este equipo (cfg.log). Cuentan las peleas terminadas de quien juega aquí, a solas o en línea:
   con varios en la misma pantalla no, porque no hay un solo dueño. */
const LOG=[
 ['debut','Debut soñado','Gana tu primera pelea',s=>s.g>=1],
 ['racha3','En racha','Gana 3 peleas seguidas',s=>s.max>=3],
 ['racha10','Imparable','Gana 10 peleas seguidas',s=>s.max>=10],
 ['veterano','Veterano','Termina 25 peleas',s=>s.p>=25],
 ['demoledor','Demoledor','Suma 100 derribos',s=>s.k>=100],
 ['paliza','Paliza','Gana sin ceder ni una ronda',s=>s.paliza],
 ['jefe','Cazagigantes','Gana en Modo jefe',s=>s.jefe],
 ['rey','Corona puesta','Gana en Rey de la arena',s=>s.rey],
 ['ola','Aguante','Llega a la oleada 10',s=>s.ola>=10],
 ['bestia','Domador','Gana en dificultad Bestia',s=>s.bestia],
 ['linea','Buena compañía','Gana una pelea en línea',s=>s.linea],
 ['caos','Amo del caos','Gana con modificadores',s=>s.caos]];
/* p peleas, g ganadas, r racha actual, max mejor racha, k derribos, ola oleada más alta; el resto, 0 o 1 */
const LOGN=['p','g','r','max','k','ola','paliza','jefe','rey','bestia','linea','caos'];
const logClean=o=>Object.fromEntries(LOGN.map(k=>{const v=o&&o[k];return[k,Number.isFinite(v)&&v>0?Math.min(1e6,Math.floor(v)):0]}));
const logHas=s=>LOG.filter(a=>a[3](s)).map(a=>a[0]);
/* lo llama finish(): anota la pelea y enseña en la tabla final la racha y los logros nuevos */
function logEnd(){const me=meF();if(!me||match.tut||match.mode==='practica')return;
 const s=logClean(cfg.log),antes=logHas(s),w=F.find(f=>f.wins>=match.rounds);s.p++;s.k+=me.kills;
 if(match.mode==='superv')s.ola=Math.max(s.ola,wave);
 else{const gana=!!w&&w.team===me.team;
  if(gana){s.g++;s.r++;s.max=Math.max(s.max,s.r);
   if(['duelo','versus','equipo'].includes(match.mode)&&F.every(f=>f.team===me.team||!f.wins))s.paliza=1;
   if(match.mode==='jefe')s.jefe=1;if(match.mode==='rey')s.rey=1;if(net.role)s.linea=1;
   /* el invitado no recibe la dificultad ni los modificadores del anfitrión */
   if(net.role!=='g'){if(cfg.diff===2&&F.some(f=>f.human===undefined&&f.team!==me.team))s.bestia=1;if(match.mods&&match.mods.length)s.caos=1}}
  else s.r=0}
 cfg.log=s;save();logCount();
 const nuevos=LOG.filter(a=>a[3](s)&&!antes.includes(a[0]));
 $('etable').insertAdjacentHTML('beforeend',(s.r>1?`<p class="racha"><span>Racha de victorias</span>: <b>${s.r}</b></p>`:'')+nuevos.map(a=>`<p class="nuevo"><b>¡Logro nuevo!</b> <span>${a[1]}</span></p>`).join(''))}
function logCount(){$('lognum').textContent=logHas(logClean(cfg.log)).length+'/'+LOG.length}
function logDraw(){const s=logClean(cfg.log),si=logHas(s);
 $('logsum').innerHTML=[['Peleas',s.p],['Victorias',s.g],['Mejor racha',s.max],['Derribos',s.k]].map(([n,v])=>`<div><b>${v}</b><span>${n}</span></div>`).join('');
 $('loglist').innerHTML=LOG.map(([id,n,d])=>`<li class="${si.includes(id)?'si':''}"><b>${n}</b><span>${d}</span></li>`).join('')}
$('blog').onclick=()=>{logDraw();$('logros').classList.add('on');$('logok').focus({preventScroll:true})};
$('logok').onclick=()=>$('logros').classList.remove('on');
addEventListener('keydown',e=>{if(e.code==='Escape'&&$('logros').classList.contains('on'))$('logok').click()});
logCount();
for(const[a,c]of Object.entries({'Logros':'Achievements','Peleas':'Fights','Victorias':'Wins','Mejor racha':'Best streak','Racha de victorias':'Win streak','¡Logro nuevo!':'New achievement!',
 'Se guardan en este equipo. En línea, «Domador» y «Amo del caos» solo cuentan si creaste la sala.':'Saved on this device. Online, “Beast tamer” and “Master of chaos” only count if you created the room.',
 'Debut soñado':'Dream debut','Gana tu primera pelea':'Win your first fight','En racha':'On a roll','Gana 3 peleas seguidas':'Win 3 fights in a row','Imparable':'Unstoppable','Gana 10 peleas seguidas':'Win 10 fights in a row',
 'Veterano':'Veteran','Termina 25 peleas':'Finish 25 fights','Demoledor':'Wrecker','Suma 100 derribos':'Reach 100 knockouts','Paliza':'Clean sweep','Gana sin ceder ni una ronda':'Win without dropping a round',
 'Cazagigantes':'Giant slayer','Gana en Modo jefe':'Win Boss mode','Corona puesta':'Crowned','Gana en Rey de la arena':'Win King of the arena','Aguante':'Endurance','Llega a la oleada 10':'Reach wave 10',
 'Domador':'Beast tamer','Gana en dificultad Bestia':'Win on Beast difficulty','Buena compañía':'Good company','Gana una pelea en línea':'Win an online fight','Amo del caos':'Master of chaos','Gana con modificadores':'Win with modifiers on',
 'Toca un modificador para ver qué hace.':'Tap a modifier to see what it does.'}))EN.set(a,c);
