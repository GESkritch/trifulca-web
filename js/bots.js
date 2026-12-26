/* ---------- bots ---------- */
function think(f,dt){
 const D=DIFF[f.diff??cfg.diff],A=f.ai,I={};f.inp=I;f.botAim=null;if(f.dummy&&phase==='fight'&&drill()){drillBot(f,dt);return}if(phase!=='fight'||f.dummy||tutWait())return;
 if(f.swim){let b=null,d=1e9;for(const n of nodes){const q=Math.abs(n.x-f.x)+Math.max(0,M.liquid[2]-n.y-135)*9;if(n.y<M.liquid[2]&&q<d){d=q;b=n}}if(b){I[b.x<f.x?'l':'r']=1;if(Math.abs(b.x-f.x)<150)I.u=!f.pv.u}return}
 let e=null,ed=1e9;for(const t of F)if(!t.dead&&foe(f,t)){const d=Math.hypot(t.x-f.x,(t.y-f.y)*1.6)+(t===A.last?-80:0);if(d<ed){ed=d;e=t}}
 A.last=e;let goal=e,want=null,wd=1e9;
 for(const it of items){const need=it.k==='hp'?(it.id==='torta'?(f.hp<f.max*.55?-300:null):it.id==='chile'?(f.form||f.fu>70?null:60):f.caf>0?null:90):it.k==='gun'?(f.gun?null:-120):it.k==='mel'?(f.mel?null:60):(f.nq?null:80);if(need===null||it.y>M.kill-60)continue;const d=Math.hypot(it.x-f.x,(it.y-f.y)*1.6)+need;if(d<wd){wd=d;want=it}}
 if(want&&(wd<ed||!e))goal=want;
 if(e&&e.clT>0&&((time*1.4+f.who)|0)%3===0)e=clonAt(e,CLD[0])||e;
 if(zonaOn()){if(!inZ(f)){if(!(e&&ed<64))goal={x:zona.x,y:zona.y-1}}else if(goal&&!inZ(goal))goal=null}
 const dx=e?e.x-f.x:0,dy=e?(e.y-27)-(f.y+hand(f)):0,dist=Math.hypot(dx,dy),see=e&&!(uaIs(e,'sombra')&&dist>90)&&!(mdOn('oscuro')&&dist>190)&&los(f.x,f.y-37,e.x,e.y-27);
 A.see=see?A.see+dt:0;A.hit-=dt;A.nadeT-=dt;
 // seguro contra atascos: casi 3 s sin avanzar, pegar ni recibir, y cambia de sitio
 if(!e||Math.hypot(f.x-A.qx,f.y-A.qy)>90||f.hp!==A.qh||f.dmg!==A.qd||!(A.qt<3.2)){A.qx=f.x;A.qy=f.y;A.qh=f.hp;A.qd=f.dmg;A.qt=0;A.qs=pick(['l','r'])}else if((A.qt+=dt)>2.7){I[A.qs]=1;I.jump=!f.pv.jump;A.n=null;return}
 // esquivar explosivos
 const bomb=bombs.find(b=>b.k!=='mina'&&Math.hypot(b.x-f.x,b.y-f.y)<130&&b.fuse-b.t<1.2);
 if(bomb&&D.re<.7&&f.ground){I[bomb.x<f.x?'r':'l']=1;if(f.rollCd<=0)I.roll=!f.pv.roll;return}
 if(e&&rul()!=='armas'&&(f.form?!(f.skCd>0)&&ed<170&&Math.random()<dt*2:f.fu>=100&&!formOn()&&formW<=0&&ed<520&&Math.random()<dt*.45))f.botTr=pick(FK);
 if(e&&f.form&&(ultReady(f,0)||ultReady(f,1))&&Math.random()<dt*1.5){f.botU=ultReady(f,1)?1:0;f.botTr=f.form}
 if(e&&!f.dummy&&canEsf(f)&&ed<190&&Math.random()<dt*1.2)f.botTr='esf';
 if(e&&f.nq<20&&f.ground&&Math.random()<dt*.4&&remOk(f,e)&&!lance&&!guest()&&remate(f))return;
 if(e&&!f.ground&&!f.climb&&!e.ground&&Math.abs(dx)<56&&Math.abs(e.y-f.y)<50&&Math.random()<dt*2.2)I.block=1;
 A.sp=(A.sp??2)-dt;if(e&&A.sp<=0&&f.ground&&rul()!=='armas'&&!f.gun&&Math.abs(e.y-f.y)<50){const q=Math.abs(dx),pr=rul()==='punos'?1:.4;A.sp=rnd(1.2,2.6)/(1.25-D.re)/pr;if(Math.random()<.8&&see)f.botSp=f.fu>=FUC&&!f.form&&q<420&&Math.random()<(f.fu<100?.14:formOn()?.6:.25)?(q<90?pick(['tormenta','domo']):q<260?pick(['mega','titan']):'titan'):q<60?pick(['cohetazo','suplex','remolino','terremoto','volcan','rafaga','sierra','voltereta']):q<170?pick(['remolino','cometa','terremoto','meteoro','sierra']):q<520?pick(f.hp<f.max*.45&&q>240?['respiro','onda','muro']:['onda','onda','cometa','sombrazo','cadena','viento','clon']):null}
 if(e&&Math.abs(dx)<50&&Math.abs(e.y-f.y)<46&&e.ko<=0){ // cuerpo a cuerpo
  I[dx<0?'l':'r']=Math.abs(dx)>32||Math.sign(dx)!==f.face;
  if(f.climb){f.face=dx<0?-1:1;I.l=I.r=0;if(A.hit<=0){A.hit=D.hit*rnd(.7,1.4);A.n=null;if(Math.random()<.7)I[Math.random()<.6?'hit':'kick']=1;else{I.jump=1;I[pick(['l','r'])]=1}}return} // en la escalera: soltarse pegando o saltar a un lado
  if(A.blk>0){A.blk-=dt;I.l=I.r=0;I.block=1;return}
  if(e.atk&&!A.sawAtk&&f.ground&&Math.random()<.55-D.re*.6){A.blk=rnd(.25,.5);A.sawAtk=1;f.face=dx<0?-1:1;return}A.sawAtk=!!e.atk;
  if(A.hold2>0){A.hold2-=dt;I.hit=A.hold2>0;I.l=I.r=0;return}
  if(A.hit<=0){A.hit=D.hit*rnd(.7,1.4);const r=Math.random();if(r<.12&&f.ground)A.thr=.12;else if(r<.2&&f.ground){I.u=1;I.hit=!f.pv.hit}else if(r<.25&&f.ground&&e.blk)A.hold2=.62;else if(r<.22&&f.rollCd<=0)I.roll=1;else if(r<.3)I.u=1;else if(r<.46&&!f.gun)I.kick=!f.pv.kick;else I.hit=!f.pv.hit}
  if(A.thr>0){A.thr-=dt;I.d=1;I.l=I.r=0;if(A.thr<.06)I.hit=1}
  return}
 const w=f.gun&&GUN[f.gun],range=w?(w.flame?170:w.air?230:w.pel?330:w.home?520:w.grav?600:850):0;
 let shooting=false;
 if(w&&see&&dist<range&&A.see>D.re&&!(w.boom&&dist<150)){
  if(!f.climb&&!(f.atk)){f.face=dx<0?-1:1;if(!A.er||Math.random()<dt*3)A.er=rnd(-1,1)*D.er;f.botAim=clamp(Math.atan2(-dy+(w.grav?.5*w.grav*(dist/w.spd)**2:0),Math.abs(dx))+A.er,-1.35,1.45);
   if(w.auto)I.shoot=1;else if(f.cd<=0){A.hold=(A.hold||0)+dt;I.shoot=A.hold<.12+D.re*.4;if(!I.shoot)A.hold=0;f.aim=f.botAim}shooting=true}}
 if(f.nq>0&&A.nadeT<0&&see&&dist>170&&dist<520){f.face=dx<0?-1:1;I.nade=1;if(f.charge>clamp((dist-120)/420,.15,.95)){I.nade=0;A.nadeT=rnd(5,11)}}
 if(shooting&&dist<(w.flame?110:w.air?160:w.pel?200:420)&&f.ground&&goal===e){const near0=near(f.x,f.y);if(Math.sin(time*1.7+f.who*2)>.2&&near0.e.some(q=>q.t==='w'&&Math.sign(q.b.x-f.x)===-f.face)&&dist<220)I[f.face>0?'l':'r']=0;return}
 // moverse por la ruta
 if(!goal)return;A.t-=dt;
 if((f.ground||f.climb)&&(A.t<=0||!A.n)){A.t=.3;if(!f.climb){A.from=near(f.x,f.y);A.n=nextEdge(A.from,near(goal.x,goal.y))}}
 const go=x=>{if(x<f.x-7)I.l=1;else if(x>f.x+7)I.r=1};
 const n=A.n;
 if(!n){go(goal.x);if(e&&goal===e&&f.ground&&Math.abs(dx)<60&&e.y<f.y-50&&Math.random()<.06)I.u=1}
 else if(n.t==='w')go(n.b.x+Math.sign(n.b.x-f.x)*12);
 else if(n.t==='lad'){if(f.climb||Math.abs(f.x-n.x)<9){I[n.b.y<f.y-2?'u':'d']=1;if(Math.abs(n.b.y-f.y)<4)A.n=null}else go(n.x)}
 else if(n.t==='drop'){if(f.ground&&f.ground.h===undefined&&Math.abs(f.y-A.from.y)<30){I.d=1;I.u=!f.pv.u}else if(!f.ground)go(n.b.x);else A.n=null}
 else if(f.ground){if(Math.abs(f.y-n.b.y)<6&&Math.abs(f.x-n.b.x)<30)A.n=null;else if(Math.abs(f.x-A.from.x)>16&&A.from.y>=f.y-4&&Math.abs(A.from.y-f.y)<6)go(A.from.x);else{I.u=!f.pv.u;go(n.b.x)}}
 else{go(n.b.x)}
 if(!f.ground&&!f.climb&&Math.abs(dx)<95&&Math.abs(e?e.y-f.y:99)<45&&Math.random()<.12&&Math.sign(dx)===f.face&&(!n||n.t==='w'))I.hit=1;
 if(f.pushT>0&&f.ground&&Math.random()<.12){if(Math.random()<.6)I.u=!f.pv.u;else I.hit=!f.pv.hit}
 A.stuck+=dt;if(Math.abs(f.x-A.lx)+Math.abs(f.y-(A.ly||0))>25){A.lx=f.x;A.ly=f.y;A.stuck=0}if(A.stuck>1.4){A.stuck=.6;I.u=1;I[pick(['l','r'])]=1;A.n=null}
}

