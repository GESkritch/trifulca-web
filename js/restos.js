/* ---------- desmembramiento (opción general, solo visual) ----------
   Cada equipo lo simula por su cuenta: no viaja por la red ni cambia la pelea.
   Bits: 1 cabeza, 2 y 4 brazos, 8 y 16 piernas, 32 cintura (el cuerpo queda en dos). */
LIMB[32]=[1];STUMP[32]=2;
const PIE=[...CUTS,32],upper=i=>i<2||i>2&&i<7,sueltas=(R,a,b)=>R.cut&(limbOf(a)^limbOf(b))||R.cut&32&&upper(a)!==upper(b);
const ESTALLA=['explosión','definitiva','prensa','meteoro','megaonda','pirañas','choque de ataques','cohetazo'],FILO=['machete','sable','motosierra','lanzadiscos','bumerán','sierra','zarpazo','corte'],BALA=['escopeta','recortada','rifle','magnum','ancla','ballesta'],QUEMA=['fuego','lava','llamarada','volcán','rayo'];
const goreOn=()=>cfg.gore&&!demo();

/* ---------- trozos que rebotan y manchan ----------
   0 hueso, 1 carne, 2 costilla, 3 ojo, 4 tripa, 5 diente */
let gibs=[];
function gib(x,y,k,vx=0,vy=0,s=260){if(gibs.length>=90)gibs.shift();const a=rnd(-2.7,-.4),v=rnd(.4,1)*s;gibs.push({x,y,k,vx:vx+Math.cos(a)*v,vy:vy+Math.sin(a)*v,a:rnd(TAU),va:rnd(-14,14),t:0,life:rnd(9,14),b:0})}
const gibsAt=(x,y,L,vx=0,vy=0,s)=>{for(const k of L)gib(x+rnd(-6,6),y+rnd(-6,6),k,vx,vy,s)};
function stain(x,y,n=4,w=6){if(!worldX||y>H)return;for(let k=0;k<n;k++){worldX.fillStyle=pick(BLOOD);worldX.fillRect(LX+x/2+rnd(-w,w)|0,LY+y/2+rnd(-1,6)|0,Math.random()<.35?2:1,1)}}
function gibStep(dt){
 for(const g of gibs){g.t+=dt;if(g.r)continue;g.vy+=G*.7*dt;const px=g.x,py=g.y;g.x+=g.vx*dt;g.y+=g.vy*dt;g.a+=g.va*dt;let hit=0;
  if(inSolid(g.x,g.y)){if(!inSolid(g.x,py))hit=1;else g.vx*=-.5;g.x=hit?g.x:px;g.y=py}
  else if(g.vy>0)for(const q of plats)if(g.x>q.x&&g.x<q.x+q.w&&py<=q.y&&g.y>=q.y){g.y=q.y-1;hit=1;break}
  if(hit){if(g.b++<3&&g.k!==5)stain(g.x,g.y+3,g.k===1||g.k===4?7:3,4);if(Math.abs(g.vy)<90||g.k===4)g.r=1;g.vy*=-(g.k===3?.55:.34);g.vx*=.6;g.va*=.5}
  if(g.k===1&&!g.r&&Math.random()<.18)quiet(()=>part(g.x,g.y,1,BLOOD,20,{life:.7}))}
 gibs=gibs.filter(g=>g.t<g.life&&g.y<H+80)}
function gibDraw(X,Y,R){for(const g of gibs){if(g.life-g.t<1.5&&g.t*12%2<1)continue;const x=X(g.x),y=Y(g.y)-2,c=Math.cos(g.a),s=Math.sin(g.a),k=g.k;
 if(k===0){for(let i=-3;i<=3;i++)R('#fff1dc',x+c*i|0,y+s*i|0,2,1);for(const i of[-4,4])R('#ffffff',(x+c*i|0)-1,(y+s*i|0)-1,3,3)}
 else if(k===1){R('#5e0c18',x-2,y-1,5,4);R('#c81e2c',x-2,y-1,4,3);R('#ff8a8a',x-1,y-1,1,1)}
 else if(k===2)for(let i=0;i<6;i++){const q=g.a+i*.42;R('#fff1dc',x+Math.cos(q)*5|0,y+Math.sin(q)*5|0,2,1)}
 else if(k===3){R('#ffffff',x-2,y-2,4,4);R('#c81e2c',x-2,y+1,1,1);R('#1a0d16',(x+c|0)-1,(y+s|0)-1,2,2)}
 else if(k===4)for(let i=0;i<9;i++)R(i%3?'#e0707f':'#a83248',x-9+i*2,y+Math.sin(i*1.1+g.a+(g.r?0:g.t*9))*2.2|0,2,2);
 else R('#ffffff',x,y,1,2)}}

/* ---------- cortar ---------- */
function cutLimb(f,b,vx,vy,s=9){const R=f.rag;if(R.cut&b)return;R.cut|=b;R.still=0;const st=R.p[STUMP[b]];for(const i of b===32?[0,1,3,4,5,6]:LIMB[b]){R.p[i].ox-=vx;R.p[i].oy-=vy}
 quiet(()=>part(st.x,st.y,s,BLOOD,340,{vx:vx*30,vy:-130,life:1.3}));if(b===32)gibsAt(st.x,st.y,[4,4,1,2],vx*14,-60,170);else if(Math.random()<.5)gib(st.x,st.y,Math.random()<.5?0:1,vx*16)}
/* la cabeza revienta en vez de caer */
function headPop(f,vx){const R=f.rag,p=R.p[0];if(R.cut&1)return;R.cut|=1;R.hb=1;quiet(()=>{part(p.x,p.y,30,BLOOD,460,{vx:vx*20,vy:-160,life:1.4});part(p.x,p.y,8,[ROSTER[f.who].a,ROSTER[f.who].b],300,{shape:1,life:1.6});sfx('stick')});gibsAt(p.x,p.y,[3,3,0,1,1,5,5,5],vx*18,-80,300)}
/* todo a la vez, para explosiones y definitivas */
function estallar(f,k=1){const R=f.rag,h=R.p[2],c=[...CUTS].sort(()=>Math.random()-.5);for(const b of[32,...c.slice(0,3+(Math.random()*3|0))])cutLimb(f,b,f.vx*.004+rnd(-9,9),-rnd(4,12)*k,7);gibsAt(h.x,h.y,[1,1,1,1,0,0,2,2,4,1],f.vx*.4,-120,460);quiet(()=>part(h.x,h.y,40,BLOOD,560,{vy:-160,life:1.6,r:1.3}))}
function dismember(f){const h=f.how||'';if(fatEnd(f)){if(goreOn()&&f.rag.cut){const s=f.rag.p[2];gibsAt(s.x,s.y,[0,1,1,2],0,-90,320);f.rag.bleed=3.2}return}
 if(!goreOn()||f.y>H+100||!h||['caída','vacío','veneno'].includes(h))return;
 const R=f.rag,q=Math.random(),vx=()=>f.vx*.004+rnd(-5,5),vy=()=>-rnd(3,9),L=[...CUTS].sort(()=>Math.random()-.5);R.cut=0;R.bleed=3.2;
 if(QUEMA.includes(h)){R.char=1;R.bleed=0;R.hum=4;if(q<.6)cutLimb(f,L[0],vx(),vy(),3);return}
 if(ESTALLA.includes(h))estallar(f);
 else if(FILO.includes(h)){if(q<.45)cutLimb(f,32,f.vx*.006+rnd(-3,3),-rnd(5,9),22);else if(q<.8)cutLimb(f,1,vx(),-rnd(8,13),18);if(q>.3)cutLimb(f,L.find(b=>b!==1),vx(),vy());if(q>.8)cutLimb(f,L.filter(b=>b!==1)[1],vx(),vy())}
 else if(BALA.includes(h)){if(q<.45)headPop(f,f.vx*.01);else if(q<.7)cutLimb(f,32,f.vx*.008,-rnd(4,8),22);cutLimb(f,L[0],vx(),vy());if(q>.7)cutLimb(f,L[1],vx(),vy())}
 else{if(q<.14)headPop(f,f.vx*.008);else cutLimb(f,L[0],vx(),vy());const p=R.p[0];gibsAt(p.x,p.y,[5,5,5],f.vx*.3,-60,240)}
 quiet(()=>sfx('corte'))}
/* golpear un cuerpo caído también lo rompe */
function despiece(f,d,vx){const R=f.rag;if(!goreOn()||!f.dead||!R||R.gone||R.char||time-(R.dt||-9)<.12||Math.random()>d/60)return;R.dt=time;const L=PIE.filter(b=>!(R.cut&b));if(!L.length){gib(R.p[2].x,R.p[2].y,1,vx*6);return}R.cut=R.cut||0;const b=pick(L);b===1&&d>25?headPop(f,vx):cutLimb(f,b,vx+rnd(-2,2),-rnd(3,8));R.bleed=Math.max(R.bleed||0,1.6)}

/* ---------- sangre ---------- */
function bleed(f,dt){const R=f.rag;if(R.hum>0){R.hum-=dt;if(Math.random()<.3){const p=pick(R.p);quiet(()=>part(p.x,p.y,1,['#4b4550','#2a2430','#ff8a1f'],30,{g:-160,life:1.4,r:.8}))}}
 if(!(R.bleed>0)||!R.cut)return;R.bleed-=dt;const beat=Math.sin(R.bleed*13)>.1,k=Math.min(1,R.bleed/2);
 for(const b of PIE)if(R.cut&b){const s=R.p[STUMP[b]],i=b>=8&&b<32?1:2,o=R.p[i],l=R.p[LIMB[b][0]],D=Math.hypot(s.x-o.x,s.y-o.y)||1;
  /* chorro a pulsos en la dirección del corte */
  if(beat&&Math.random()<k*.8)quiet(()=>part(s.x,s.y,1,BLOOD,50,{vx:(s.x-o.x)/D*190*k,vy:(s.y-o.y)/D*190*k-60,life:1.2}));
  if(!(b===1&&R.hb)&&Math.random()<k*.35)quiet(()=>part(l.x,l.y,1,BLOOD,70,{life:1.1}));
  if(Math.random()<.5)for(const p of[s,l])stain(p.x,p.y,4)}
 /* charco bajo el cuerpo */
 if(R.still>4){R.pool=Math.min(30,(R.pool||4)+dt*14);const h=R.p[2];stain(h.x,h.y+7,5,R.pool)}}
/* salpicadura en cada golpe, igual para anfitrión e invitado: mira cuánta vida bajó */
function hitBlood(){if(state!=='play')return;for(const f of F){const w=f.gh??f.hp;f.gh=f.hp;const d=w-f.hp;if(d<4||!goreOn())continue;const y=f.y-rnd(28,46)*f.scale;quiet(()=>part(f.x,y,Math.min(16,2+d/2.5|0),BLOOD,150+d*8,{vx:clamp(f.vx*.35,-260,260),vy:-70,life:.9}));stain(f.x,f.y+2,Math.min(12,d/3|0),12);if(d>15&&!f.dead&&Math.random()<.6)gib(f.x,f.y-48*f.scale,Math.random()<.75?5:1,clamp(f.vx*.3,-200,200))}}
