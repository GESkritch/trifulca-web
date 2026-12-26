/* Cajas, barriles y demás objetos: cuerpos rígidos con giro, apilables y empujables (Matter.js).
   Solo el anfitrión los simula; los invitados reciben posición y ángulo. x,y es el centro. */
const OB=[
 {n:'caja',w:42,h:42,hp:26,d:.001},{n:'barril',w:32,h:44,hp:22,d:.0012,boom:1},{n:'metal',w:46,h:46,hp:1e9,d:.0032},
 {n:'llanta',w:40,h:40,hp:70,d:.0008,r:20,res:.72},{n:'gas',w:22,h:46,hp:12,d:.0012,gas:1},{n:'mesa',w:84,h:34,hp:34,d:.0009}];
let eng=null,movB=[];
function mkWorld(){
 eng=null;movB=[];if(guest()||!window.Matter)return;const{Engine,Bodies,Composite,Events}=Matter;
 eng=Engine.create({positionIterations:8,velocityIterations:6,enableSleeping:true});eng.gravity.scale=.0019;
 const st=(x,y,w,h)=>Bodies.rectangle(x+w/2,y+h/2,w,h,{isStatic:true,friction:.7});
 if(M.lim)Composite.add(eng.world,[st(M.lim[0]-60,-600,60,1400),st(M.lim[1],-600,60,1400)]);
 terB=solids.map(s=>st(s.x,s.y,s.w,s.h));const L=[...terB,...M.st.map(p=>st(p.x,p.y,p.w,14)),st(-60,-800,60,2400),st(W,-800,60,2400)];movB=movers.map(m=>st(m.x,m.y,m.w,14));
 Composite.add(eng.world,[...L,...movB]);
 Events.on(eng,'collisionStart',e=>{for(const p of e.pairs){const a=p.bodyA,b=p.bodyB,v=Math.hypot(a.velocity.x-b.velocity.x,a.velocity.y-b.velocity.y);if(v<5)continue;
  if(v>6&&thudT<=0){sfx('thud');thudT=.12}for(const q of[a,b]){const o=q.plugin.o;if(o&&v>9&&!o.held)(o.hurt=(o.hurt||0)+(v-8)*2.4)}}})}
let thudT=0;
function mkCrate(x,bottom,k=0){const O=OB[k]||OB[0],o={u:nid(),k,x,y:bottom-O.h/2,w:O.w,h:O.h,r:O.r||0,a:0,vx:0,vy:0,va:0,hp:O.hp,srcT:0,hitT:0};
 if(eng){const p={density:O.d,friction:.55,frictionStatic:.9,restitution:O.res||.12,frictionAir:.004};o.b=O.r?Matter.Bodies.circle(o.x,o.y,O.r,p):Matter.Bodies.rectangle(o.x,o.y,O.w,O.h,p);o.b.plugin.o=o;Matter.Composite.add(eng.world,o.b)}return o}
function rmObj(o){const i=crates.indexOf(o);if(i>=0)crates.splice(i,1);if(o.held){o.held.hold=null;o.held=null}if(o.b&&eng){Matter.Composite.remove(eng.world,o.b);for(const c of crates)if(c.b)Matter.Sleeping.set(c.b,false)}o.gone=1}
function kick(o,vx,vy,va=0){const b=o.b;if(!b||o.held)return;Matter.Sleeping.set(b,false);const m=OB[o.k].d>.002?.45:1;
 Matter.Body.setVelocity(b,{x:clamp(b.velocity.x+vx*m/60,-15,15),y:clamp(b.velocity.y+vy*m/60,-15,15)});Matter.Body.setAngularVelocity(b,clamp(b.angularVelocity+va,-.3,.3));o.vx=b.velocity.x*60;o.vy=b.velocity.y*60}
/* ¿el punto cae dentro del objeto? r agranda */
function inObj(o,x,y,r=0){const dx=x-o.x,dy=y-o.y;if(o.r)return dx*dx+dy*dy<(o.r+r)**2;const c=Math.cos(o.a),s=Math.sin(o.a);return Math.abs(dx*c+dy*s)<o.w/2+r&&Math.abs(-dx*s+dy*c)<o.h/2+r}
/* choque caja recta contra objeto girado: normal hacia la caja y profundidad */
function sat(cx,cy,hw,hh,o){const dx=cx-o.x,dy=cy-o.y;
 if(o.r){const px=clamp(o.x,cx-hw,cx+hw),py=clamp(o.y,cy-hh,cy+hh),ax=px-o.x,ay=py-o.y,q=Math.hypot(ax,ay);if(q>=o.r)return null;if(q<.01)return{x:0,y:-1,d:o.r};return{x:ax/q,y:ay/q,d:o.r-q}}
 const c=Math.cos(o.a),s=Math.sin(o.a),W2=o.w/2,H2=o.h/2;let best=null;
 for(const[x,y]of[[1,0],[0,1],[c,s],[-s,c]]){const p=dx*x+dy*y,R=hw*Math.abs(x)+hh*Math.abs(y)+W2*Math.abs(c*x+s*y)+H2*Math.abs(-s*x+c*y),d=R-Math.abs(p);if(d<=0)return null;if(!best||d<best.d-.01){const g=p<0?-1:1;best={x:x*g,y:y*g,d}}}
 return best}
function topOf(o){return o.r?o.y-o.r:o.y-(Math.abs(Math.sin(o.a))*o.w+Math.abs(Math.cos(o.a))*o.h)/2}
/* personas y cosas pequeñas contra objetos */
function objCol(o,dt,oldY){
 for(const c of crates){if(c.held||c===o.hold)continue;const rr=(c.w+c.h)/2;if(Math.abs(c.x-o.x)>rr+o.w||Math.abs(c.y-o.y+o.h/2)>rr+o.h)continue;
  const n=sat(o.x,o.y-o.h/2,o.w/2,o.h/2,c);if(!n)continue;const tp=topOf(c),person=o.who!==undefined;
  if(o.vy>=-20&&(n.y<-.6||oldY<=tp+6||person&&o.y-tp<13&&o.ground)&&o.y-tp<26){o.y=n.y<-.6?o.y-n.d/-n.y:tp;o.imp=Math.max(o.imp||0,o.vy);if(person&&o.vy>300)kick(c,0,o.vy*.25);o.vy=0;o.ground=c;if(!c.b||!c.b.isSleeping)o.x+=clamp(c.vx,-300,300)*dt;if(c.r&&person)kick(c,0,0,o.vx*.00006);continue}
  if(n.y>.6){if(person&&Math.abs(c.vy)<200)kick(c,(c.x>=o.x?1:-1)*60,-20);continue}
  const sx=Math.sign(n.x)||(o.x<c.x?-1:1),into=-o.vx*sx,fast=person&&o.ko>0&&into>240;
  o.x+=sx*Math.min(n.d,9);if(into>0){const heavy=OB[c.k].d>.002,v=o.vx*(heavy?.32:.72);
   if(fast){kick(c,o.vx*.7,-120,sx*-.05);if(!guest())hitCrate(c,into*.05,o.thrown);o.vx*=-.3}
   else if(person){if(Math.sign(v-c.vx)===Math.sign(v)&&c.b){Matter.Sleeping.set(c.b,false);Matter.Body.setVelocity(c.b,{x:v/60,y:c.b.velocity.y});if(!c.r)Matter.Body.setAngularVelocity(c.b,c.b.angularVelocity*.35)}o.vx*=heavy?.4:.75;o.pushT=.12}
   else o.vx*=-.4}}}
function stepObjs(dt){
 thudT-=dt;if(!eng)return;terrBodies();const{Body,Engine,Sleeping}=Matter,liq=M.liquid&&M.liquid[2];
 movers.forEach((m,i)=>{Body.setPosition(movB[i],{x:m.x+m.w/2,y:m.y+7});Body.setVelocity(movB[i],{x:m.dx,y:m.dy});if(m.dx||m.dy)for(const c of crates)if(c.b.isSleeping&&Math.abs(c.x-m.x-m.w/2)<m.w&&Math.abs(c.y-m.y)<60)Sleeping.set(c.b,false)});
 for(const o of crates){const b=o.b;if(o.srcT>0)o.srcT-=dt;if(o.hitT>0)o.hitT-=dt;
  if(o.held){const f=o.held;Sleeping.set(b,false);Body.setPosition(b,{x:f.x+f.face*3,y:f.y-62-o.h/2});Body.setVelocity(b,{x:0,y:0});Body.setAngle(b,b.angle*.8);Body.setAngularVelocity(b,0)}
  if(o.fly>0){o.fly-=dt;Sleeping.set(b,false);const a=b.angle-Math.PI/2;Body.setVelocity(b,{x:b.velocity.x*.96+Math.cos(a)*.9,y:b.velocity.y*.96+Math.sin(a)*.9-.4});Body.setAngularVelocity(b,b.angularVelocity+rnd(-.012,.012));if(Math.random()<.7)part(o.x-Math.cos(a)*24,o.y-Math.sin(a)*24,3,['#fff3c4','#ffb020','#e8fbff'],140,{g:-60,life:.5});if(o.fly<=0)o.fuse=.01}
  if(liq&&o.y>liq-4){Sleeping.set(b,false);const k=clamp((o.y-liq+o.h/2)/o.h,0,1);Body.setVelocity(b,{x:b.velocity.x*.97,y:b.velocity.y*.9-(OB[o.k].d>.002?.35:.95)*k});Body.setAngularVelocity(b,b.angularVelocity*.94);if(!o.wet){o.wet=1;splash(o.x,12)}if(M.lava)o.hurt=(o.hurt||0)+30*dt}else o.wet=0}
 Engine.update(eng,1000/60);
 for(const o of[...crates]){const b=o.b;o.x=b.position.x;o.y=b.position.y;o.a=b.angle;o.vx=b.velocity.x*60;o.vy=b.velocity.y*60;o.va=b.angularVelocity*60;
  if(o.hurt){const h=o.hurt;o.hurt=0;hitCrate(o,h,o.srcT>0?o.src:null);if(o.gone)continue}
  const v=Math.hypot(o.vx,o.vy);
  if(v>330&&!o.held&&o.hitT<=0)for(const f of F)if(!f.dead&&!(f.inv>0)&&!(o.src===f&&o.srcT>0)&&sat(f.x,f.y-f.h/2,16,f.h/2+3,o)&&((f.x-o.x)*o.vx+(f.y-27-o.y)*o.vy>0)){
   const m=o.k===2?1.7:o.k===3?.7:1;if(hurt(f,Math.min(46,v*.036*m),o.srcT>0?o.src:null,o.vx*.5,-180,v*m>720,OB[o.k].n)){sfx('punch');shake=Math.max(shake,7)}o.hitT=.3;Body.setVelocity(b,{x:b.velocity.x*-.25,y:b.velocity.y*.4-1});hitCrate(o,14,o.src);break}
  if(o.gone)continue;if(o.fuse){o.fuse-=dt;if(o.fuse<=0){rmObj(o);explode(o.x,o.y,OB[o.k].gas?110:128,OB[o.k].gas?62:75,o.src);continue}}
  if(o.y>H+300||!isFinite(o.x))rmObj(o)}}
function hitCrate(c,d,src,delay){if(c.gone)return;const O=OB[c.k];if(O.hp>1e6){if(d>10)part(c.x,c.y,2,'#fff3c4',160);return}
 c.hp-=d;part(c.x,c.y,3,O.boom||O.gas?'#ff7a3c':c.k===3?'#4b4550':'#c98a4b',180);if(c.hp>0)return;
 if(src){c.src=src;c.srcT=3}
 if(O.gas&&!delay){if(!c.fly){c.fly=1.1;sfx('cohetes')}return}
 if(O.boom||O.gas){if(!c.fuse)c.fuse=delay||.02;return}
 rmObj(c);part(c.x,c.y,18,c.k===3?['#23202a','#4b4550']:['#c98a4b','#8a5427','#e6b06f'],340,{shape:1});sfx('crack');
 if(c.k===0&&rul()!=='punos'&&Math.random()<.7){const i=mkItem(...loot(),c.x,c.y);i.vy=-260;items.push(i)}}
function splash(x,n=22){const L=M.liquid;if(!L)return;part(x,L[2],n,[L[0],L[1]],380,{vy:-280});sfx(M.lava?'burn':'splash')}
/* coger, llevar y lanzar */
function grab(f){const c=crates.find(c=>!c.held&&c.k!==2&&c.k!==5&&!c.fly&&Math.abs(c.x-f.x-f.face*18)<c.w/2+22&&Math.abs(c.y-(f.y-20))<34);if(!c)return false;if(guest())return true;
 c.held=f;f.hold=c;if(c.b)c.b.collisionFilter.mask=0;sfx('take');return true}
function letGo(f,vx,vy){const c=f.hold;if(!c)return;f.hold=null;c.held=null;if(c.b)c.b.collisionFilter.mask=0xFFFFFFFF;c.src=f;c.srcT=2.2;c.vx=c.vy=0;kick(c,vx,vy,f.face*(vx?.09:0))}
