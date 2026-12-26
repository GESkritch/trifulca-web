/* Tutorial de los botones: diez pasos de un botón cada uno contra un rival que espera, y al final una ronda de verdad.
   Sale la primera vez que se juega y se puede repetir desde el inicio. Durante los pasos nadie pierde vida.
   Cada paso: título, botones, cuándo está hecho, explicación y, si hace falta, lo que se prepara al empezar. */
const TUT=[
 ['Muévete',['l','r'],f=>Math.abs(f.vx)>120&&!!f.ground,'Camina hacia los lados'],
 ['Salta',['jump'],f=>!f.ground&&f.vy<-200,'Llega a las plataformas y esquiva'],
 ['Golpea',['hit'],f=>f.atk&&!tutKick(f),'Acércate a tu rival y pégale'],
 ['Patea',['kick'],f=>f.atk&&tutKick(f),'Llega más lejos que el golpe'],
 ['Cúbrete',['block'],f=>f.blk,'Mantén pulsado para recibir menos daño'],
 ['Rueda',['roll'],f=>f.rollT>0,'Esquiva golpes y disparos'],
 ['Dispara',['shoot'],(f,p)=>p.gun&&f.ammo<p.ammo||p.gun&&!f.gun,'Pasa sobre el arma para recogerla',f=>{f.gun=f.mel=null;tutItem(f)}],
 ['Suelta el arma',['drop'],f=>!f.gun&&!f.mel,'Así vuelves a pelear con los puños',f=>{if(!f.gun){f.gun='pistola';f.ammo=GUN.pistola.ammo}}],
 ['Lanza la granada',['nade'],(f,p)=>f.nq<p.nq,'¡Y aléjate antes de que explote!',f=>{f.nade='granada';f.nq=1}],
 ['Transfórmate',['trans'],f=>!!f.form,'Pelea para llenar la barra de furia',f=>{f.fu=100}]];
const tutKick=f=>['patadon','patada','luna','tijera','barrida'].includes(f.atk.k);
/* el arma cae entre tú y tu rival; si se pierde, sale otra */
const tutItem=f=>{const e=F[1],s=e&&e.x<f.x?-1:1,i=mkItem('gun','pistola',clamp(f.x+s*90,M.lim[0]+40,M.lim[1]-40),f.y-60);i.no=e;items.push(i)};
let tutI=-1,tutOk=0,tutNew=true,tutPrev={},tutOld=null;
const tutWait=()=>tutI>=0&&tutI<TUT.length&&!!match&&!!match.tut;
function tutBegin(){tutOld=tutOld||{mode:cfg.mode,map:cfg.map,diff:cfg.diff,rounds:cfg.rounds,rule:cfg.rule,dig:cfg.dig,players:cfg.players};Object.assign(cfg,{mode:'versus',map:MAPS.findIndex(m=>m.n==='Callejón'),diff:0,rounds:1,rule:'todo',dig:0,players:1});tutI=0;tutOk=0;tutNew=true}
function tutEnd(){if(!tutOld)return;Object.assign(cfg,tutOld,{tut:1});tutOld=null;tutI=-1;document.body.classList.remove('tut');save();drawMenu()}
/* termina los pasos, con o sin haberlos hecho, y empieza la ronda de verdad */
function tutFight(){tutI=TUT.length;tutOk=0;document.body.classList.remove('tut');items=[];for(const f of F){f.hp=f.max;f.sta=100}if(F[0]&&!F[0].nq){F[0].nade='granada';F[0].nq=1}sfx('bell')}
function tutStep(dt){if(tutI<0||demo()||phase!=='fight'||!match.tut)return;if(tutI>=TUT.length){tutOk+=dt;return}
 const f=F[0],q=TUT[tutI];if(!f)return;document.body.classList.add('tut');drop=9;for(const t of F){t.hp=t.max;t.burn=0;if(t!==f)t.gun=t.mel=null}for(const i of items)if(i.no===F[1])i.t=0;/* esa arma es solo para ti */
 if(tutNew){tutNew=false;if(tutI===0){items=[];f.gun=f.mel=null;for(const c of[...crates])rmObj(c)}if(q[4])q[4](f);tutPrev={gun:f.gun,ammo:f.ammo,nq:f.nq}}
 if(tutOk>0){tutOk-=dt;if(tutOk<=0){tutOk=0;tutNew=true;if(++tutI>=TUT.length)tutFight()}return}
 if(q[2](f,tutPrev)){tutOk=1;sfx('take');return}
 if(q[1][0]==='shoot'&&!f.gun&&!items.length)tutItem(f);if(q[1][0]==='trans')f.fu=100;tutPrev={gun:f.gun,ammo:f.ammo,nq:f.nq}}
/* cartel con la acción, su tecla dibujada y para qué sirve; con pantalla táctil brilla el botón que toca */
function drawTut(){const T=document.body.classList.contains('touch')&&!padOn();for(const e of $('tpad').querySelectorAll('.tip'))e.classList.remove('tip');if(tutI<0||!match.tut||phase!=='fight')return;const last=tutI>=TUT.length;if(last&&tutOk>4)return;
 const q=last?['¡Ahora pelea de verdad!',[],0,'Gana esta ronda']:TUT[tutI],ok=!last&&tutOk>0,k=Math.max(.66,Math.min(1.15,vh/620,vw/470)),tap=T&&!last,y=T&&vw>vh&&vh<560?vh*.57:Math.max(vh*.17,vw<900?118*clamp(vw/1200,.62,1.15)+8:0,T&&vh>vw?156:0);
 if(tap&&!ok){const e=tutI?$('tpad').querySelector(`[data-a=${q[1][0]}]`):$('stick');e.classList.add('tip')}
 const caps=last?[]:T?[]:padOn()?q[1].map(a=>padLbl(a)):q[1].map(a=>keys[0][a][0]?tx(keyName(keys[0][a][0])):'?'),title=ok?'¡Bien!':tap?tutI?`Toca ${tx($('tpad').querySelector(`[data-a=${q[1][0]}]`).textContent)}`:'Usa la palanca':q[0],desc=q[3];
 g.textAlign='center';g.font=`400 ${26*k}px ${disp}`;const dw=g.measureText(desc).width;g.font=`400 ${34*k}px ${disp}`;const cw=caps.map(c=>Math.max(46*k,g.measureText(c).width+26*k)),cs=cw.reduce((a,b)=>a+b+8*k,-8*k);g.font=`400 ${42*k}px ${disp}`;const tw=g.measureText(title).width,row=caps.length?tw+cs+18*k:tw,w=Math.min(vw-16,Math.max(row,dw,220*k)+44*k),h=(last?92:112)*k,x=vw/2;
 panel(x-w/2,y,w,h,ok?'rgba(12,110,100,.95)':'rgba(26,13,22,.92)');
 g.fillStyle='#fff';g.textAlign='left';let cx=x-row/2;g.fillText(title,cx,y+46*k);cx+=tw+18*k;g.textAlign='center';g.font=`400 ${34*k}px ${disp}`;
 caps.forEach((c,i)=>{const b=cw[i];g.fillStyle='#b98a3a';g.fillRect(cx,y+13*k,b,42*k);g.fillStyle='#ffe45c';g.fillRect(cx,y+10*k,b,38*k);g.fillStyle='#1a0d16';g.fillText(c,cx+b/2,y+40*k);cx+=b+8*k});
 g.fillStyle='#ffe3d3';g.font=`400 ${26*k}px ${disp}`;g.fillText(desc,x,y+80*k);
 if(!last){/* una casilla por paso */const s=12*k,p=5*k,W0=TUT.length*(s+p)-p;TUT.forEach((_,i)=>{g.fillStyle=i<tutI||ok&&i===tutI?'#0fb5a5':i===tutI?'#ffe45c':'rgba(255,227,211,.3)';g.fillRect(x-W0/2+i*(s+p),y+94*k,s,7*k)})}}
$('btut').onclick=()=>{$('btut').blur();if(tutWait())tutFight()};
