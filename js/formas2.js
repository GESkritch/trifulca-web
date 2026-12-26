/* Cosmos, Mariachi y Marea: datos, poderes, definitivas y lo que se ve de ellas. Mismo formato que formas.js y definitivas.js.
   FPW poder · FHIT al conectar un golpe · FUPD cada paso (solo anfitrión) · FSHOT al conectar la Onda */
Object.assign(FORM,{
 cosmos:{n:'Cosmos',how:'↑ ←',t:14,dmg:1.12,def:.85,spd:1.1,j:1.15,aj:2,look:['#2a2470','#ff9fe0','#4a2a9a','#8f7fd8'],c:['#8f7bff','#ff9fe0'],sky:['#04031a',.68],txt:'Tus golpes dejan flotando al rival. Poder: levanta a todos y los estrella contra el suelo.'},
 mariachi:{n:'Mariachi',how:'↑ y enseguida ↓',t:14,dmg:1.15,def:.82,spd:1.15,j:1.05,aj:1,look:['#1d1d29','#ffd34d','#d9301f','#c98258'],c:['#ffd34d','#ff5a4a'],sky:['#2a0a1c',.45],txt:'Cada tercer golpe suelta una onda musical que te cura un poco. Poder: un grito que aturde de frente.'},
 marea:{n:'Marea',how:'↓ y enseguida ↑',t:14,dmg:1.12,def:.82,spd:1.1,j:1.05,aj:1,look:['#1fa3c9','#e8fbff','#0f5f8f','#5fd0d8'],c:['#3fc9e8','#e8fbff'],sky:['#03202e',.5],txt:'Si no te pegan durante 2 segundos, recuperas vida. El fuego no te daña. Poder: una ola que arrastra.'}});
FK.push('cosmos','mariachi','marea');
Object.assign(ELEM,{
 cosmos:{on:'La Onda es más lenta, atraviesa y deja flotando.',onda:{spd:470,thru:1,k:60}},
 mariachi:{on:'La Onda es más rápida y aturde a quien esté cerca de donde pega.',onda:{spd:700}},
 marea:{on:'La Onda es más grande y empuja lejos. Terremoto, Meteoro y Voltereta empujan alrededor.',onda:{hr:15,k:480}}});
Object.assign(ULT,{
 cosmos:[['Órbita','tus rivales giran a tu alrededor y salen disparados'],['Colapso','todos suben flotando y caen con todo el peso del cielo']],
 mariachi:[['Serenata','cada compás golpea a tus rivales y te cura'],['Gran final','una salva de fuegos artificiales sobre cada rival']],
 marea:[['Tsunami','una ola gigante cruza el mapa'],['Kraken','cuatro tentazos a cada rival']]});
NOMEL.push('gravedad','grito','ritmo','ola');
Object.assign(SFX,{nota(){const f=pick([392,440,523,587,659]);tone(f,f,.2,.22,'triangle');tone(f*1.5,f*1.5,.1,.18,'triangle')},grito(){tone(420,980,.3,.45,'sawtooth');tone(630,1400,.16,.4,'square');noise(.3,.3,1800,2,'bandpass')},guitarra(){for(const[i,f]of[196,247,294,392].entries())tone(f,f*.995,.16,.4,'sawtooth',ac&&ac.currentTime+i*.018)},ola(){noise(1,.8,700,1,'bandpass');noise(.6,1,320);tone(160,60,.3,.6,'sine')}});
const olaFx=(f,x,n=16)=>part(x,f.y-20,n,['#3fc9e8','#e8fbff','#1f7fb0'],260,{vx:f.face*320,vy:-160,life:1.1});
const FPW={
 cosmos(f,ring){ring(240,['#8f7bff','#ff9fe0','#fff']);sfx('onda');f.gvL=[];f.gvT=.55;around(f,240,(t,s)=>{if(hurt(t,6,f,s*30,-620,0,'gravedad')){f.gvL.push(t);t.ground=null;t.stun=Math.max(t.stun,.6)}})},
 mariachi(f){sfx('grito');shake=Math.max(shake,12);for(let i=0;i<5;i++)part(f.x+f.face*(40+i*46),f.y-34,7,['#ffd34d','#ff5a4a','#fff'],150+i*20,{vx:f.face*160,shape:2,g:0,life:.8});for(const t of foes(f)){const d=(t.x-f.x)*f.face;if(d>-24&&d<280&&Math.abs(t.y-f.y)<96&&!(t.inv>0)&&hurt(t,14,f,f.face*380,-190,0,'grito'))t.stun=Math.max(t.stun,.7)}},
 marea(f){sfx('ola');shake=Math.max(shake,12);for(let i=0;i<6;i++)olaFx(f,f.x+f.face*(20+i*52),12);for(let i=fires.length-1;i>=0;i--)if((fires[i].x-f.x)*f.face>-60&&Math.abs(fires[i].x-f.x)<330&&Math.abs(fires[i].y-f.y)<110)fires.splice(i,1);
  for(const t of foes(f)){const d=(t.x-f.x)*f.face;if(d>-24&&d<310&&Math.abs(t.y-f.y)<90&&!(t.inv>0))hurt(t,15,f,f.face*640,-260,1,'ola')}for(const c of crates){const d=(c.x-f.x)*f.face;if(d>0&&d<310&&Math.abs(c.y-f.y)<90)kick(c,f.face*420,-160,f.face*.05)}}};
const FHIT={
 cosmos(f,t){if(!armOf(t))t.flt=.8},
 mariachi(f,t){f.rit=(f.rit||0)+1;if(f.rit%3)return;sfx('guitarra');f.hp=Math.min(f.max,f.hp+4);pop(t.x,t.y-104,'¡Olé!','#ffd34d');part(t.x,t.y-30,18,['#ffd34d','#ff5a4a','#fff'],420,{shape:2,g:0,life:.6});around(f,150,(q,s)=>{if(q!==t)hurt(q,6,f,s*260,-120,0,'ritmo')})},
 marea(f,t){if(!armOf(t))t.vx+=f.face*110;part(t.x,t.y-28,5,['#3fc9e8','#e8fbff'],200,{life:.7})}};
const FSHOT={cosmos(f){f.flt=1.1},mariachi(f,o){f.stun=Math.max(f.stun,.3);sfx('nota');for(const t of F)if(t!==f&&!t.dead&&foe(o,t)&&!(t.inv>0)&&Math.hypot(t.x-f.x,t.y-f.y)<130)t.stun=Math.max(t.stun,.35)},marea(f){f.burn=0;f.frz=Math.max(f.frz,.5)}};
const FUPD={
 cosmos(f,dt){if(!(f.gvT>0)||(f.gvT-=dt)>0)return;sfx('boom');shake=Math.max(shake,14);for(const t of f.gvL||[])if(!t.dead&&F.includes(t)){t.flt=0;hurt(t,13,f,0,900,1,'gravedad');part(t.x,t.y,14,['#8f7bff','#fff'],360,{shape:2,g:0,life:.6})}f.gvL=null},
 marea(f,dt){f.burn=0;if(f.hp<(f.mhp??f.hp)-.4)f.mT=2;f.mT=(f.mT??2)-dt;if(f.mT<=0&&phase==='fight')f.hp=Math.min(f.max,f.hp+5*dt);f.mhp=f.hp}};
/* definitivas */
const alza=(t,vy,s)=>{t.ground=null;t.climb=null;t.vy=vy;t.stun=Math.max(t.stun,s);t.blk=false;t.atk=null};
Object.assign(UF,{
 cosmos:[(u,f,T)=>{if(!u.L){u.L=foes(f).filter(t=>Math.hypot(t.x-f.x,t.y-f.y)<420);sfx('onda')}f.inv=Math.max(f.inv,.2);const n=u.L.length;
   if(u.t<1.5){const tk=T(.28);u.L.forEach((t,i)=>{if(t.dead||t.cl)return;const a=u.t*6+i*TAU/n,tx=clamp(f.x+Math.cos(a)*120,24,W-24),ty=f.y-60+Math.sin(a)*46;t.vx=clamp((tx-t.x)*11,-900,900);t.vy=clamp((ty-t.y)*11,-700,700);t.ground=null;t.climb=null;t.stun=Math.max(t.stun,.15);if(tk)hurt(t,6,f,0,0,0,DU)});return}
   sfx('boom');shake=18;for(const t of u.L)if(!t.dead){t.inv=0;hurt(t,16,f,Math.sign(t.x-f.x||1)*720,-420,1,DU)}return 1},
  (u,f)=>{const L=foes(f);if(!u.n){u.n=1;sfx('morph');u.L=L;for(const t of L){alza(t,-620,1);t.flt=1.2;part(t.x,t.y,18,['#8f7bff','#ff9fe0'],200,{g:-300,shape:2,life:1.2})}return}
   if(u.t<1.05)return;if(u.n===1){u.n=2;sfx('horn');for(const t of u.L)if(!t.dead){t.flt=0;t.vy=1050;t.stun=Math.max(t.stun,.5)}return}
   if(u.t<1.35)return;sfx('boom');sfx('boom');shake=26;for(const t of u.L)if(!t.dead){t.inv=0;hurt(t,54,f,rnd(-60,60),-420,1,DU);digAt(t.x,t.y+8,46,HPC);part(t.x,t.y,40,['#8f7bff','#ff9fe0','#fff'],620,{shape:2,g:0,life:1})}return 1}],
 mariachi:[(u,f,T)=>{if(T(.42)){u.n++;sfx('guitarra');sfx('nota');f.hp=Math.min(f.max,f.hp+f.max*.02);part(f.x,f.y-34,26,['#ffd34d','#ff5a4a','#fff'],720,{shape:2,g:0,life:.8});around(f,430,(t,s)=>{if(hurt(t,7,f,s*120,-150,u.n===7?1:0,DU))part(t.x,t.y-30,8,['#ffd34d','#fff'],260,{shape:2,g:0,life:.5})})}return u.n>6},
  (u,f,T)=>{if(T(.3)){u.n++;const fin=u.n===6;for(const t of foes(f)){part(t.x+rnd(-20,20),t.y-rnd(20,90),fin?46:18,pick([['#ffd34d','#fff'],['#ff5a4a','#ffd34d'],['#35d0ba','#fff']]),fin?760:420,{shape:2,g:180,life:fin?1.5:1});if(fin)t.inv=0;hurt(t,fin?22:7,f,fin?rnd(-260,260):0,fin?-560:-120,fin?1:0,DU)}sfx('boom');sfx(fin?'grito':'nota');shake=Math.max(shake,fin?24:9)}return u.n>5}],
 marea:[(u,f)=>{if(!u.h){u.h=new Set;u.d=f.face;sfx('ola');sfx('horn')}const x=tsuX(u.t,u.d);if(Math.random()<.7)part(x,rnd(200,H-160),8,['#3fc9e8','#e8fbff','#1f7fb0'],300,{vx:u.d*260,vy:-120,life:1});shake=Math.max(shake,6);
   for(const t of foes(f))if(!u.h.has(t)&&(x-t.x)*u.d>-20){u.h.add(t);t.inv=0;hurt(t,34,f,u.d*760,-480,1,DU);sfx('splash')}for(const c of crates)if(!u.h.has(c)&&(x-c.x)*u.d>-20){u.h.add(c);kick(c,u.d*620,-340,u.d*.08)}for(let i=fires.length-1;i>=0;i--)if((x-fires[i].x)*u.d>0)fires.splice(i,1);return u.t>1.7},
  (u,f,T)=>{if(u.t<.45)return;if(T(.45)){u.n++;const s=u.n%2?1:-1,fin=u.n===4;for(const t of foes(f)){t.inv=0;hurt(t,fin?20:12,f,fin?s*560:s*160,fin?-600:-260,fin?1:0,DU);part(t.x,t.y-20,14,['#c65b8a','#3fc9e8','#fff'],380,{life:.9})}sfx('stick');sfx('punch');shake=Math.max(shake,fin?20:10)}return u.n>3}]});
/* frente de la ola: cruza el mapa en 1.6 s */
const tsuX=(t,d)=>d>0?-120+t/1.6*(W+240):W+120-t/1.6*(W+240);
/* lo que se ve mientras dura una definitiva. Cada equipo lleva su reloj desde que aparece la franja */
function drawUa(D,bw,bh){for(const f of F){if(f.dead||!f.ua||!UAD[f.form])continue;const d=UAD[f.form][f.ua-1];if(d)d(time-(f.uaT??time),f,D,bw,bh);b.globalAlpha=1}}
const tent=(D,x,y,h,s,t,c,w=7)=>{for(let k=0;k<h;k++){const q=k/h,r=w*(1-q*.7),X1=x+Math.sin(q*3.2+t*5)*9*s*q;D.R('#1a0d16',X1-r/2-1,y-k,r+2,1);D.R(c,X1-r/2,y-k,r,1);if(k%6===2)D.R('#ffd1e4',X1-r/2+(s>0?0:r-2),y-k,2,2)}};
const nota8=(D,x,y,c)=>{D.R('#1a0d16',x-4,y-1,7,6);D.R(c,x-3,y,5,4);D.R('#1a0d16',x+1,y-11,3,12);D.R(c,x+2,y-10,1,11);D.R(c,x+2,y-10,5,3)};
const planeta=(x,y,r,c,c2,a=1)=>{disc(b,x,y,r+1,'#1a0d16');disc(b,x,y,r,c);disc(b,x-r*.3,y-r*.3,r*.45,c2)};
const UAD={
 cosmos:[(t,f,D)=>{const x=D.X(f.x),y=D.Y(f.y-60);for(let a=0;a<40;a++){const q=a/40*TAU+t;b.globalAlpha=.5;D.R('#ff9fe0',x+Math.cos(q)*60,y+Math.sin(q)*23,2,1)}b.globalAlpha=1;for(let i=0;i<3;i++){const q=t*3+i*TAU/3;planeta(x+Math.cos(q)*60,y+Math.sin(q)*23,5+i,['#ff9d5a','#8f7bff','#35d0ba'][i],'#fff1dc')}},
  (t,f,D,bw,bh)=>{b.globalAlpha=.4*Math.min(1,t*2);D.R('#04031a',0,0,bw,bh);b.globalAlpha=1;const q=Math.min(1,t/1.05),r=26+q*30;planeta(bw/2,-r*.2+q*10,r,'#6a4fd0','#ff9fe0');for(let i=0;i<40;i++){const s=t>1.05?1:-.5;D.R(i%2?'#ff9fe0':'#ffffff',(i*67)%bw,(((i*41+time*300*s)%bh)+bh)%bh,1,t>1.05?14:4)}}],
 mariachi:[(t,f,D)=>{const x=D.X(f.x),y=D.Y(f.y-30);b.globalAlpha=.55;const r=(t%.42)/.42*200;for(let a=0;a<60;a++){const q=a/60*TAU;D.R(a%2?'#ffd34d':'#ff5a4a',x+Math.cos(q)*r,y+Math.sin(q)*r*.6,2,2)}b.globalAlpha=1;for(let i=0;i<7;i++){const q=(t*.6+i/7)%1;nota8(D,x+Math.sin(q*7+i*2)*40+(i-3)*16,y-q*80,['#ffd34d','#ff5a4a','#ffffff'][i%3])}},
  (t,f,D,bw)=>{for(let i=0;i<3;i++){const x=bw*(.2+i*.3)+Math.sin(t*3+i*2)*20;b.globalAlpha=.16;for(let k=0;k<120;k+=2)D.R(['#ffd34d','#ff5a4a','#8ff0e0'][i],x-k*.22,k,k*.44,2)}b.globalAlpha=1}],
 marea:[(t,f,D,bw,bh)=>{const d=f.uaF||1,x=D.X(tsuX(t,d));if(t>1.75)return;for(let y=0;y<bh;y+=2){const c=Math.sin(y*.05+t*9)*5+(1-y/bh)**2*26*d;for(const[w,k,a]of[[80,'#1f7fb0',.55],[46,'#3fc9e8',.7],[14,'#e8fbff',.95]]){b.globalAlpha=a;D.R(k,d>0?x+c-w:x+c,y,w,2)}}b.globalAlpha=1},
  (t,f,D)=>{for(const q of F)if(!q.dead&&foe(f,q)){const x=D.X(q.x),y=D.Y(q.y)+4,k=t<.45?ramp(t,.1,.45)*.6:.6+.4*Math.abs(Math.sin((t-.45)*7));tent(D,x-26,y,56*k,1,t,'#c65b8a');tent(D,x+26,y,62*k,-1,t+1,'#a83f72')}}]};
/* textos */
for(const[a,c]of Object.entries({'Cosmos':'Cosmos','Mariachi':'Mariachi','Marea':'Tide','↑ y enseguida ↓':'↑ then quickly ↓','↓ y enseguida ↑':'↓ then quickly ↑',
 'Tus golpes dejan flotando al rival. Poder: levanta a todos y los estrella contra el suelo.':'Your hits leave rivals floating. Power: lifts everyone and slams them into the ground.',
 'Cada tercer golpe suelta una onda musical que te cura un poco. Poder: un grito que aturde de frente.':'Every third hit releases a sound wave that heals you a little. Power: a shout that stuns in front of you.',
 'Si no te pegan durante 2 segundos, recuperas vida. El fuego no te daña. Poder: una ola que arrastra.':'If nobody hits you for 2 seconds, you recover health. Fire cannot hurt you. Power: a wave that sweeps rivals away.',
 'La Onda es más lenta, atraviesa y deja flotando.':'The Wave is slower, pierces and leaves rivals floating.','La Onda es más rápida y aturde a quien esté cerca de donde pega.':'The Wave is faster and stuns anyone near the impact.',
 'La Onda es más grande y empuja lejos. Terremoto, Meteoro y Voltereta empujan alrededor.':'The Wave is bigger and pushes far. Earthquake, Meteor and Backflip push everyone around you.',
 'Órbita':'Orbit','tus rivales giran a tu alrededor y salen disparados':'your rivals circle around you and are flung away','Colapso':'Collapse','todos suben flotando y caen con todo el peso del cielo':'everyone floats up and crashes down with the weight of the sky',
 'Serenata':'Serenade','cada compás golpea a tus rivales y te cura':'every beat hits your rivals and heals you','Gran final':'Grand finale','una salva de fuegos artificiales sobre cada rival':'a salvo of fireworks on every rival',
 'Tsunami':'Tsunami','una ola gigante cruza el mapa':'a giant wave crosses the map','Kraken':'Kraken','cuatro tentazos a cada rival':'four tentacle strikes on every rival',
 '¡Olé!':'Olé!','Gravedad':'gravity','Grito':'shout','Ritmo':'rhythm','Ola':'wave'}))EN.set(a,c);
