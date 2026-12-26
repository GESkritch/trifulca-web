/* Definitivas: dos por transformación, una vez cada una por transformación.
   Condición: ganar estrellas. Cada ataque cuerpo a cuerpo DISTINTO que conectas transformado da una.
   1.ª (↑ + transformarse): U1 estrellas. 2.ª (↓ + transformarse): U2 estrellas, o U1 con menos del 40 % de vida; al acabar, vuelves a la normalidad.
   Solo las ejecuta el anfitrión; los demás ven rayos, chispas y balas por la red normal. */
const U1=4,U2=7;
const ULT={
 trueno:[['Tormenta eléctrica','llueven rayos sobre tus rivales'],['Juicio del cielo','un rayo gigante cae sobre cada rival']],
 fenix:[['Lluvia de meteoros','caen bolas de fuego'],['Renacer','explotas en llamas y recuperas vida']],
 coloso:[['Terremoto total','tres sacudidas derriban a quien pise el suelo'],['Titán','creces todavía más durante 7 segundos']],
 jaguar:[['Mil zarpazos','saltas de rival en rival cortando'],['Manada','seis fieras persiguen a tus rivales']],
 sombra:[['Agujero negro','atrae a tus rivales y revienta'],['Eclipse','te vuelves invisible y pegas más fuerte 6 segundos']],
 hierro:[['Lluvia de yunques','caen bloques de metal sobre tus rivales'],['Fortaleza','6 segundos devolviendo golpes y balas']],
 hielo:[['Ventisca','congela y empuja a tu alrededor'],['Cero absoluto','congela a todos y luego los rompe']],
 veneno:[['Nube mortal','envenena a todos los que estén cerca'],['Plaga','un enjambre venenoso persigue a tus rivales']]};
let ults=[],ultB=null;
const ultReady=(f,i)=>!!f.form&&!(f.uu>>i&1)&&!f.ua&&(i?f.sty>=U2||f.sty>=U1&&f.hp<f.max*.4:f.sty>=U1);
const uaIs=(f,k)=>f.ua===2&&f.form===k;
const foes=f=>F.filter(t=>!t.dead&&foe(f,t));
/* estrella por cada ataque distinto */
function star(f,k){if(!f.styS||f.styS[k])return;f.styS[k]=1;f.sty=Math.min(U2,f.sty+1);f.fu=Math.min(100,f.fu+6);if(f.sty===U1||f.sty===U2){pop(f.x,f.y-104,f.sty===U1?'¡Definitiva lista! ↑':'¡Segunda definitiva! ↓','#ffe45c');sfx('take')}}
function ultFx(f,i){if(!f||!f.form)return;f.uaT=time;f.uaF=f.face;f.uaX=f.x;f.uaY=f.y;ultB={at:performance.now(),who:f.who,form:f.form,n:ULT[f.form][i][0],c:FORM[f.form].c};shake=Math.max(shake,14);sfx('morph');sfx('mega')}
function ult(f,i){if(guest()||!ultReady(f,i))return;f.uu|=1<<i;f.ua=i+1;f.fu=Math.max(f.fu,40);f.inv=Math.max(f.inv,.9);f.stun=0;f.lag=0;f.atk={k:'poder',n:0,t:0,d:.55,sh:1,hit:new Set};f.crouch=0;f.vx=0;
 balaTry(f);quiet(()=>ultFx(f,i));part(f.x,f.y-30,40,[...FORM[f.form].c,'#fff'],520,{shape:2,g:0,life:1});if(state==='play')hs=.22;ults.push({f,k:f.form,i,t:0,a:0,n:0})}
const DU='definitiva';
/* cada función recibe la definitiva y el paso; devuelve true al terminar */
const UF={
 trueno:[(u,f,T)=>{if(T(.2)){const L=foes(f);if(L.length){const t=pick(L),x=t.x+rnd(-95,95);bolt(x,t.y,'trueno');for(const q of L)if(Math.abs(q.x-x)<42&&Math.abs(q.y-t.y)<80)hurt(q,11,f,0,-280,0,DU)}}return u.t>3},
  (u,f)=>{if(!u.n&&u.t>.3){u.n=1;for(const t of foes(f))part(t.x,t.y-60,16,['#8fd8ff','#fff'],120,{g:-300,shape:2,life:1})}if(u.t<1)return;for(const t of foes(f)){for(const d of[-34,0,34])bolt(t.x+d,t.y,'trueno');hurt(t,56,f,0,-560,1,DU);digAt(t.x,t.y+8,46,HPC)}return 1}],
 fenix:[(u,f,T)=>{f.inv=Math.max(f.inv,.2);if(T(.16)){const L=foes(f),t=L.length?pick(L):f;bombs.push({u:nid(),k:'molotov',x:clamp(t.x+rnd(-150,150),20,W-20),y:-30,vx:rnd(-90,90),vy:620,w:12,h:12,t:0,fuse:4,src:f,a:0,lava:1,pow:20})}return u.t>2.6},
  (u,f)=>{if(u.t<.35)return;sfx('boom');sfx('burn');part(f.x,f.y-30,60,['#ff5a1f','#ffd34d','#fff'],900,{g:0,r:2,life:1.2});shake=20;f.hp=Math.min(f.max,f.hp+f.max*.4);pop(f.x,f.y-90,'¡Renace!','#ffd34d');around(f,290,(t,s)=>{if(hurt(t,44,f,s*620,-520,1,DU)){t.burn=2.4;t.burnBy=f}});return 1}],
 coloso:[(u,f,T)=>{if(T(.5)){u.n++;sfx('boom');shake=22;for(let i=0;i<9;i++)part(rnd(60,W-60),f.y,5,['#fff6e8','#c98a4b'],320,{vy:-220,shape:1});for(const t of foes(f))if(t.ground)hurt(t,20,f,rnd(-120,120),-560,1,DU);for(const c of crates)kick(c,rnd(-90,90),-480,rnd(-.1,.1));for(let i=-4;i<=4;i++)digAt(f.x+i*70,f.y+8,20,HPC)}return u.n>2},
  (u,f,T)=>{if(T(.45)&&f.ground&&Math.abs(f.vx)>60){sfx('thud');shake=Math.max(shake,8);around(f,130,(t,s)=>{if(t.ground)hurt(t,8,f,s*200,-320,1,DU)})}return u.t>7}],
 jaguar:[(u,f,T)=>{f.inv=Math.max(f.inv,.2);if(T(.14)){const L=foes(f).filter(t=>t.y<M.kill-60);if(L.length){const t=L[u.n%L.length],s=u.n%2?1:-1,x=clamp(t.x+s*42,M.lim?M.lim[0]+16:16,M.lim?M.lim[1]-16:W-16);part(f.x,f.y-28,8,['#ffb020','#6fcf4a'],180,{g:0,life:.5});if(![-15,15].some(d=>inSolid(x+d,t.y-5)||inSolid(x+d,t.y-50))){f.x=x;f.y=t.y-1}f.vx=f.vy=0;f.face=-s;t.inv=0;hurt(t,9,f,-s*(u.n>8?520:30),u.n>8?-420:-90,u.n>8?1:0,DU);t.stun=Math.max(t.stun,.25);part(t.x,t.y-30,8,['#fff','#ffb020'],420,{shape:2,g:0,life:.5});sfx('swing');sfx('punch')}u.n++}return u.n>9},
  (u,f,T)=>{if(T(.22)){const s=u.n%2?1:-1;shots.push({u:nid(),x:f.x+s*20,y:f.y-26,tx:0,ty:0,vx:s*560,vy:-60,f,w:GUN.fiera,gun:'fiera',t:0,life:3.4,hit:new Set,skip:[],a:0});sfx('onda');u.n++}return u.n>5}],
 sombra:[(u,f,T)=>{if(!u.s){let x=f.x+f.face*190;const y=f.y-80;if(inSolid(x,y)||x<30||x>W-30)x=f.x;u.s={u:nid(),x,y,tx:x,ty:y,vx:0,vy:0,f,w:GUN.hoyo,gun:'hoyo',t:0,life:2.8,hit:new Set(F),skip:[...crates],a:0};shots.push(u.s)}
   const{x,y}=u.s,tk=T(.25);for(const t of foes(f)){const dx=x-t.x,dy=y-(t.y-27),q=Math.hypot(dx,dy)||1;if(q>470)continue;t.vx+=dx/q*52;t.vy+=dy/q*46-22;t.ground=null;t.climb=null;if(tk)hurt(t,q<120?7:3,f,0,0,0,DU)}for(const c of crates)if(Math.hypot(c.x-x,c.y-y)<330)kick(c,Math.sign(x-c.x)*26,-24);
   if(u.t<2.6)return;explode(x,y,170,34,f,1);return 1},(u)=>u.t>6],
 hierro:[(u,f,T)=>{u.c=u.c||[];if(u.n<6&&T(.28)){const L=foes(f);if(L.length&&eng){const t=pick(L),c=mkCrate(clamp(t.x+t.vx*.25+rnd(-24,24),30,W-30),-30,2);crates.push(c);c.src=f;c.srcT=3;kick(c,0,1900);u.c.push(c)}u.n++}if(u.t<4.6)return;for(const c of u.c)if(!c.gone){part(c.x,c.y,8,['#93a1ab','#5d6a76'],240,{shape:1});rmObj(c)}return 1},(u)=>u.t>6],
 hielo:[(u,f,T)=>{if(T(.28)){part(f.x,f.y-30,26,['#a9e8ff','#fff'],900,{g:-40,life:.8});sfx('congelador');around(f,480,(t,s)=>{if(hurt(t,5,f,s*130,-40,0,DU))t.frz=1.2})}return u.t>3},
  (u,f)=>{if(!u.n){u.n=1;sfx('crack');for(const t of foes(f)){t.frz=2.4;t.stun=2.2;t.vx=0;t.atk=null;t.blk=false;part(t.x,t.y-28,16,['#a9e8ff','#fff'],160,{g:0,shape:2})}}if(u.t<1.9)return;sfx('crack');sfx('boom');shake=18;for(const t of foes(f)){t.inv=0;hurt(t,42,f,Math.sign(t.x-f.x||1)*260,-480,1,DU);part(t.x,t.y-28,30,['#a9e8ff','#fff','#4a8fb5'],460,{shape:1})}return 1}],
 veneno:[(u,f,T)=>{if(T(.3)){u.n++;part(f.x,f.y-30,30,['#8df05c','#c79bff'],800,{g:-60,r:2.4,life:1.3});sfx('aire');around(f,520,(t,s)=>{hurt(t,8,f,0,0,0,DU);t.psn=9;t.psnBy=f})}return u.n>2},
  (u,f,T)=>{if(T(.11)){const a=rnd(TAU);shots.push({u:nid(),x:f.x,y:f.y-50,tx:0,ty:0,vx:Math.cos(a)*420,vy:-Math.abs(Math.sin(a))*300,f,w:GUN.colmena,gun:'colmena',t:0,life:4,hit:new Set,skip:[],a,psn:1});sfx('colmena');u.n++}return u.n>9}]};
function ultStep(dt){for(const u of[...ults]){const f=u.f;let end=f.dead||!F.includes(f)||f.form!==u.k;if(!end){u.t+=dt;u.a+=dt;f.fu=Math.max(f.fu,4);end=UF[u.k][u.i](u,f,s=>u.a>=s&&(u.a-=s,true),dt)}
  if(end){ults.splice(ults.indexOf(u),1);if(u.c)for(const c of u.c)if(!c.gone)rmObj(c);if(f.form===u.k){f.ua=0;if(u.i&&!f.dead)f.fu=0}}}}
/* franja con el nombre al lanzarla */
function drawUlt(u){if(!ultB)return;const q=(performance.now()-ultB.at)/1300;if(q>1){ultB=null;return}const y=vh*.3,h=64*u,x=q<.15?(q/.15-1)*vw:q>.85?(q-.85)/.15*vw:0;g.save();g.translate(x,y);g.fillStyle='#1a0d16';g.fillRect(-vw,-h/2-5,vw*3,h+10);g.fillStyle=ultB.c[0];g.fillRect(-vw,-h/2,vw*3,h);g.fillStyle='rgba(26,13,22,.72)';g.fillRect(-vw,-h/2+5,vw*3,h-10);
 g.drawImage(bust(ultB.who,false,ultB.form),vw*.5-230*u,-58*u,104*u,104*u);g.textAlign='left';g.font=`400 ${46*u}px ${disp}`;st(ultB.n,vw*.5-110*u,14*u);g.restore();g.textAlign='center'}
/* estrellas bajo la vida */
function drawStars(f,x,y,u){if(!f.form)return;for(let i=0;i<U2;i++){const on=i<f.sty,a=x+i*13*u+(i>=U1?5*u:0),s=on?3*u:2*u;g.fillStyle=on?(i<U1?'#ffe45c':'#ff9d1c'):'#5b2531';g.fillRect(a-s,y-s/3,s*2,s*.8);g.fillRect(a-s/3,y-s,s*.8,s*2)}const a=ultReady(f,0),b=ultReady(f,1);if(a||b){g.fillStyle=time*6%2<1?'#fff':'#ffe45c';g.fillText((a?'↑':'')+(b?' ↓':''),x+100*u,y+6*u)}}
