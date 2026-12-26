/* ---------- luchadores ---------- */
function mkF(o){return Object.assign({u:nid(),x:0,y:0,vx:0,vy:0,w:28,h:54,face:1,hp:HP0,max:HP0,gun:null,ammo:0,mel:null,uses:0,nade:'granada',nq:1,inp:{},pv:{},cd:0,atk:null,combo:0,comboT:0,stun:0,ko:0,inv:0,rollT:0,rollCd:0,aim:0,aiming:0,want:0,charge:0,burn:0,dropT:0,coy:0,buf:0,climb:null,dead:false,deadT:0,rot:0,anim:0,flash:0,kills:0,dmg:0,wins:0,hitBy:null,hitT:0,scale:1,pow:1,rag:null,getup:0,frz:0,slam:0,sq:0,auto:false,mo:null,mt:0,fu:0,sta:100,hc:0,hcOk:0,hold:null,blk:false,dash:0,tapT:0,spCd:0,bH:0,bK:0,cbT:0,cbN:0,cbS:null,botSp:null,wait:0,swim:false,wet:0,swimT:0,form:'',lag:0,kCd:0,airK:0,airU:0,aj:0,chn:'',stl:[],esc:0,escCd:0,tec:0,psn:0,psnBy:null,skCd:0,psvT:0,spL:'',spLT:0,bD:0,botTr:null,blkF:9,parOk:false,parCd:0,parX:0,parN:0,how:'',sty:0,styS:null,uu:0,ua:0,cc:0,firm:0,pT:0,lzT:0,fly:0,botU:-1,caf:0,dom:0,cds:{},ai:{t:0,see:0,hit:0,stuck:0,lx:0,nadeT:rnd(3,7)}},o)}
function resetF(f,n){const keep={x:n.x,y:n.y-2};Object.assign(f,{...mkF({}),...pickKeep(f),...keep,face:n.x<W/2?1:-1})}
const pickKeep=f=>({who:f.who,human:f.human,team:f.team,kills:f.kills,dmg:f.dmg,wins:f.wins,name:f.name,max:f.max,hp:f.max,scale:f.boss?1.35:1,pow:f.pow,boss:f.boss,diff:f.diff,auto:f.auto,fu:f.form?0:f.fu,dummy:f.dummy});
function spread(n){const out=[pick(nodes)];while(out.length<n){let b,d=-1;for(let k=0;k<40;k++){const c=pick(nodes),q=Math.min(...out.map(o=>Math.hypot(o.x-c.x,(o.y-c.y)*1.5)));if(q>d){d=q;b=c}}out.push(b)}return out}
const alive=()=>F.filter(f=>!f.dead),foe=(a,b)=>a&&b&&a!==b&&a.team!==b.team;
function part(x,y,n,col,sp,o={}){if(pred)return;if(n>=3)ev('p',R0(x),R0(y),n,Array.isArray(col)?col.slice(0,3):col,sp,R0(o.vx||0),R0(o.vy||0),o.g??900,o.life||1,o.shape||0,o.r||1);for(let i=0;i<n&&parts.length<600;i++){const a=rnd(TAU),s=rnd(.3,1)*sp;parts.push({x,y,vx:Math.cos(a)*s+(o.vx||0),vy:Math.sin(a)*s+(o.vy||0),t:0,life:rnd(.3,.8)*(o.life||1),col:Array.isArray(col)?pick(col):col,r:rnd(2,5)*(o.r||1),g:o.g??900,shape:o.shape||0,a:rnd(TAU)})}}
const pop=(x,y,s,col='#fff')=>{if(pred)return;ev('t',R0(x),R0(y),s,col);floats.push({x,y,s,col,t:0})};
/* Para que nadie quede atrapado: tras un derribo hay FIRM segundos en los que ningún golpe vuelve a derribar,
   y quien suma CCMAX segundos sin control (derribado, aturdido o congelado) se suelta solo, venga de quien venga. */
const FIRM=2.4,CCMAX=1.5;
function ccStep(f,dt){if(guest())return;if(f.firm>0){f.frz=0;f.stun=Math.min(f.stun,.25)}if(f.ko>0||f.stun>.02||f.frz>0){f.cc+=dt*(f.ko>0||f.stun>.02?1:.5);if(f.cc>CCMAX&&!f.cl){f.cc=0;f.ko=f.stun=f.frz=0;f.thrown=null;f.cbT=f.cbN=f.remT=0;f.firm=FIRM;f.inv=Math.max(f.inv,.6);f.vx*=.3;pop(f.x,f.y-84,'¡Firme!','#a4e05a');part(f.x,f.y-30,14,['#fff','#a4e05a'],300,{shape:2,g:0,life:.6})}}else f.cc=Math.max(0,f.cc-dt*.8)}
const NOMEL=['motosierra','fuego','veneno','rayo','llamarada','pisotón','imán','escarcha','nube tóxica','definitiva','explosión','choque','golpe contra la pared','clon','zona'],REP={patada:1,barrida:1,cometa:1,tijera:1,embestida:1};
function hurt(f,d,src,kx=0,ky=0,ko=0,how=''){
 if(guest()||f.dead||f.inv>0||f.cl||phase==='intro')return false;
 if(src&&src!==f&&src.team===f.team)return false;
 const d0=d,kx0=kx,ky0=ky,ko0=ko;d*=.8*fm(f).def*(match.sud?1.6:1)*(mdOn('cristal')?1.8:1)*(mdOn('piedra')?.5:1)*(src&&src!==f&&mdOn('berserk')?1+.8*(1-src.hp/src.max):1);{const a=src&&src!==f&&src.atk?src.atk.k:'';if(mdOn('punos')&&/^(puño|codazo|gancho|cargado|hacha|martillo|cabezazo)/.test(how==='puño'?how:a)||mdOn('patadas')&&/^(patad|barrida|cometa|tijera|bicicleta|luna|aereo)/.test(a))d*=2}if(src&&src!==f)d*=fm(src).dmg*(uaIs(src,'coloso')?1.3:uaIs(src,'sombra')?1.4:1);if(f.dom>0&&!['lava','zona','pirañas'].includes(how))d*=.5;if(uaIs(f,'hierro')&&src!==f){parFx(f,2,src);return false}if(src)d*=src.human===undefined?DIFF[src.diff??cfg.diff].dm*src.pow:1;
 if(f.blk&&!['fuego','lava','pirañas','señal'].includes(how)){const from=src&&src!==f&&how!=='explosión'?Math.sign(src.x-f.x):-Math.sign(kx);
  const pr=parry(f,from);if(pr){parFx(f,pr,src);return false}
  if(!from||from===f.face){const heavy=src&&src.atk&&(src.atk.k==='cargado'||src.atk.k==='demoledora');
   f.sta-=d*1.6+(heavy?100:0);if(src&&src.atk&&(src.atk.k==='patada'||src.atk.k==='taladro')){src.vx=-src.face*300;src.vy=-230;src.atk=null;src.stun=.34}if(f.sta>0){d*=.18;kx*=.35;ky=0;ko=0;sfx('clang');part(f.x+f.face*16,f.y-36,4,'#fff3c4',220)}else{f.sta=0;f.stun=1;f.blk=false;pop(f.x,f.y-72,'¡Guardia rota!','#ff8a7a')}}}
 const bk=hitKeep(f,d0,src,kx0,ky0,ko0,how);
 const mel=src&&src!==f&&(src.atk&&!NOMEL.includes(how)||how==='onda'||how==='cadena'),mv=mel?(src.atk?src.atk.k:how):'';let stale=1;
 if(mel){f.cbN=f.cbT>0&&f.cbS===src?f.cbN+1:1;f.cbS=src;f.cbT=1.1;d*=Math.max(.45,1.1-.1*f.cbN);if(f.cbN>1&&rul()!=='armas')pop(f.x-src.face*30,f.y-92,f.cbN+' golpes','#ffe45c');
  // repetir el mismo ataque lo debilita; variar lo recupera
  if(mv!=='puño'&&mv!=='arma'){const c=src.stl.filter(x=>x===mv).length,a=src.atk;stale=Math.max(.35,1-.17*c);d*=stale;if(c>1&&REP[mv])ko=0;if(!a||!a.sl){if(a)a.sl=1;src.stl.push(mv);if(src.stl.length>6)src.stl.shift();if(c===3)pop(src.x,src.y-96,'¡Repetido!','#ff8a7a')}}else if(src.atk&&!src.atk.sl){src.atk.sl=1;src.stl.push(mv);if(src.stl.length>6)src.stl.shift()}}
 if(mdOn('firmes'))ko=0;if(mel)mixHit(src,f,mv);if(mel&&mdOn('llamas'))f.burn=Math.max(f.burn,1.2);if(mel&&mdOn('helados')&&!(f.firm>0))f.frz=Math.max(f.frz,.6);if(mel&&mdOn('espinas')&&!src.dead)src.hp=Math.max(1,src.hp-d*.3);if(mdOn('goma')){kx*=1.7;ky*=1.25}if(src&&src!==f&&mdOn('vampiro')&&!src.dead)src.hp=Math.min(src.max,src.hp+d*.3);
 f.hp-=d;f.flash=.1;if(f.hp>0&&!f.ulA&&f.human!==undefined&&!f.auto&&canEsf(f)){f.ulA=1;pop(f.x,f.y-104,'¡Último esfuerzo listo!','#ff8a7a')}addFu(f,d*.45);if(match.mode==='practica')f.hp=Math.max(1,f.hp);if(src&&src!==f){if(!FURH.includes(how))addFu(src,d*.8);src.dmg+=Math.min(d,f.hp+d);f.hitBy=src;f.hitT=4;if(mel){formHit(src,f,d,ko);if(src.form)star(src,mv)}if(src.form==='coloso'&&mel)kx*=1.35}
 if(f.firm>0){ko=0;kx*=.6;ky*=.5}else if(f.ko>0&&ko){ko=0;ky*=.5}/* ya derribado: el golpe duele, pero no reinicia la caída */
 const arm=armOf(f);if(arm){kx*=.35;if(arm===2||d<17){ko=0;ky=0}}
 f.vx+=kx;if(ky){f.vy=ky}if(kx||ky)f.climb=null;
 if(ko&&!(f.boss&&Math.random()<.6)){f.ko=.75;f.rollT=0;f.atk=null;f.thrown=src}else if(d>4&&!arm&&!(f.firm>0)){f.stun=Math.max(f.stun,.12)}
 if(mel&&f.cbN>=REMN&&f.hp>0&&f.hp<=f.max*REMH){f.remB=src;f.remT=1.6}
 if(mel&&f.cbN>=9){f.inv=.8;f.cbN=0}
 papaHit(src,f,how);if(f.hp<=0)kill(f,how);hitSave(f,bk);return true}
function kill(f,how){if(f.dead||calRev(f))return;const by=f.hitT>0?f.hitBy:null;if(f.hold)letGo(f,0,0);f.blk=false;f.dead=true;f.how=how;f.hp=0;f.deadT=0;f.climb=null;f.vy=Math.min(f.vy,-300);f.spin=rnd(6,12)*(f.vx<0?-1:1);
 if(by&&by!==f)by.kills++;feed.unshift({a:by&&by!==f?by.name:null,b:f.name,how,t:0});ev('f',by&&by!==f?by.name:'',f.name,how);feed.length=Math.min(4,feed.length);sfx('die');
 const c=ROSTER[f.who];part(f.x,f.y-30,26,[c.a,c.b,c.c,'#fff'],420,{shape:1,vy:-150});
 if(f.gun&&f.ammo>0)toss(f,'gun');if(f.mel)toss(f,'mel');
 if(mdOn('explosivo')&&f.y<M.kill-40&&new Set(alive().map(t=>t.team)).size>1)bombs.push({u:nid(),k:'granada',mini:0,x:f.x,y:f.y-20,vx:0,vy:-180,w:10,h:10,t:0,fuse:.9,src:null,a:0})}
function toss(f,k){const it=k==='gun'?mkItem('gun',f.gun,f.x,f.y-30,f.ammo):mkItem('mel',f.mel,f.x,f.y-30,f.uses);it.vx=rnd(-160,160);it.vy=-320;it.lock=.6;items.push(it);f[k]=null}
function boomFx(x,y,r,k){
 const C=[['#fff3c4','#ffb020','#ff5a1f','#8e2a22'],['#ffe45c','#ff6f9f','#35d0ba','#fff'],['#ff4d5e','#ffd0d5','#3f9a48','#23202a'],['#e8fbff','#a9e8ff','#4a8fb5','#fff']][k]||['#fff'];
 shake=Math.min(22,shake+14*r/115);scorch(x,y,r);part(x,y,34,C,560,{g:300,r:1.8});if(k===1)part(x,y,36,C,640,{g:200,life:1.6});part(x,y,12,'#5b4650',180,{g:-120,r:3.5,life:1.6});parts.push({x,y,vx:0,vy:0,t:0,life:.22,ring:r,col:'#fff'});
 for(const f of F)if(f.rag){if(f.dead&&Math.hypot(f.rag.p[2].x-x,f.rag.p[2].y-y)<r)for(let i=0;i<3;i++){f.rag.dt=-9;despiece(f,70,rnd(-9,9))}for(const p of f.rag.p){const dx=p.x-x,dy=p.y-y,q=Math.hypot(dx,dy)||1;if(q<r*1.4){const z=(1-q/(r*1.4))*17;p.ox-=dx/q*z;p.oy-=dy/q*z-z*.5}}}}
function explode(x,y,r,d,src,k=0){
 ev('x',R0(x),R0(y),r,k);quiet(()=>{sfx('boom');boomFx(x,y,r,k)});const hole=()=>digAt(x,y,r*.55,HPC);
 for(const f of alive()){const dx=f.x-x,dy=f.y-27-y,q=Math.hypot(dx,dy);if(q<r+20&&los(x,y-4,f.x,f.y-27)){const k=1-Math.min(.75,q/(r+20)*.75),m=q||1;const h0=f.hitBy;if(hurt(f,d*k,src,dx/m*600*k,-280-320*k,1,'explosión')&&src===f)f.hitBy=h0}}
 for(const c of[...crates]){const dx=c.x-x,dy=c.y-y,q=Math.hypot(dx,dy)||1;if(q<r+30){const k=1-q/(r+30);kick(c,dx/q*760*k,-240-420*k,rnd(-.16,.16));hitCrate(c,10+55*k,src,.1)}}
 for(const o of[...items,...bombs]){const dx=o.x-x,q=Math.hypot(dx,o.y-y)||1;if(q<r&&!o.on){o.vx+=dx/q*420*(1-q/r);o.vy=-260;o.ground=null}}hole()}
function los(x1,y1,x2,y2){const n=Math.ceil(Math.hypot(x2-x1,y2-y1)/18);for(let i=1;i<n;i++)if(inSolid(lerp(x1,x2,i/n),lerp(y1,y2,i/n)))return false;return true}
const hand=f=>f.crouch?-24:-37;
function fire(f){
 const w=GUN[f.gun],gun=f.gun,a=f.aim,g0=guest();f.cd=w.rate;if(!g0)f.ammo--;f.recoil=1;
 const ca=Math.cos(a)*f.face,sa=-Math.sin(a),x=f.x+ca*w.len,y=f.y+hand(f)*f.scale+sa*w.len;
 own(f,()=>{sfx(gun);
  if(!g0||!w.sync)for(let i=0;i<(w.pel||1);i++){const b=Math.atan2(sa,ca)+rnd(-w.sp,w.sp),v=w.spd*(w.pel?rnd(.85,1.1):1);
   shots.push({u:g0?-1:nid(),x,y,tx:x,ty:y,vx:Math.cos(b)*v,vy:Math.sin(b)*v,f,w,gun,t:0,life:(w.life||1.3)*(w.flame?rnd(.7,1.1):1),hit:new Set,skip:crates.filter(c=>c===f.hold||inObj(c,f.x+ca*12,f.y+hand(f),4)),a:b})}
  if(w.air)part(x,y,7,'#e8fbff',200,{vx:ca*420,vy:sa*420,g:0,life:.4,r:1.6});
  else if(!w.flame&&!w.home){part(x,y,5,['#fff3c4','#ffb020'],160,{vx:ca*260,vy:sa*260,g:0,life:.35});if(!w.boom&&!w.skin)parts.push({x:f.x+ca*8,y,vx:-f.face*rnd(60,140),vy:-220,t:0,life:.9,col:'#ffcf5c',r:2.5,g:900,shape:1,a:0});shake=Math.max(shake,w.pel||w.pierce||w.dmg>30?6:2)}});
 f.vx-=ca*(w.pel?170:w.pierce?130:w.air?240:w.dmg>30?90:0);if(w.air&&!f.ground&&sa>.4)f.vy-=sa*420;
 if(g0)return;
 if(f.ammo<=0){pop(f.x,f.y-70,'¡Sin balas!');f.gun=null;part(f.x,f.y-34,3,'#4b4550',180,{shape:1});sfx('empty')}}
let hs=0;const HOW={patadon:'patadón',rafaga:'ráfaga',volcan:'volcán',aereo:'golpe aéreo',luna:'patada luna'};
function meleeHit(f,d,reach,k,ko,how,lift=ko?-300:-120){
 if(!f.atk)return 0;if(guest())return hitPred(f,reach);let any=0;const HS=f.atk.hit;const x0=f.x-f.face*6,x1=f.x+f.face*reach*f.scale,a=Math.min(x0,x1),b=Math.max(x0,x1),y0=f.y-66*f.scale,y1=f.y+(f.atk.k==='aereo'?34:6);
 for(const t of F)if(!t.dead&&foe(f,t)&&!HS.has(t)&&t.x+14*t.scale>a&&t.x-14*t.scale<b&&t.y>y0&&t.y-t.h*t.scale<y1){HS.add(t);if(hurt(t,d,f,f.face*k,ko?Math.min(lift,-200):lift,ko,how)){any=1;if(state==='play')hs=ko?.07:.03;if(!t.blk&&!ko&&!armOf(t)&&(!f.atk||f.atk.k!=='arma')&&rul()!=='armas')t.stun=Math.max(t.stun,.36-.05*Math.min(4,f.stl.filter(x=>f.atk&&x===f.atk.k&&x!=='puño').length));if(f.mel&&MEL[f.mel].ice&&f.atk&&f.atk.k==='arma')t.frz=1.8;part(t.x-f.face*8,t.y-34,ko?12:6,['#fff','#ffe45c'],320,{shape:2,g:0,life:.5});if(ko){shake=Math.max(shake,7)}}}
 for(const c of[...crates])if(!c.held&&!HS.has(c)&&c.x+c.w/2>a&&c.x-c.w/2<b&&c.y+c.h/2>y0&&c.y-c.h/2<y1&&(c.x-f.x)*f.face>-8){HS.add(c);c.src=f;c.srcT=1.6;kick(c,f.face*(180+k*.75),ko?Math.min(-170,lift*.8):-90,f.face*.05);hitCrate(c,d,f);any=1}
 for(const m of bombs)if(m.x>a-10&&m.x<b+10&&m.y>y0-10&&m.y<y1+10&&!HS.has(m)){HS.add(m);m.vx=f.face*620;m.vy=-260;m.src=f;m.st=m.on=m.arm=0;any=1}
 if(gear.length&&gearBox(a,b,y0,y1,f))any=1;
 if(any)sfx(how==='motosierra'?'crack':f.mel&&how!=='patada'&&how!=='puños'?'clang':'punch');return any}
/* agua: se nada y se salta para salir; lava: rebote con daño */
function liquid(f,dt){const L=M.liquid;f.swim=false;if(!L)return;
 if(M.lava){if(f.y>L[2]+4){f.y=L[2]+4;f.vy=-1000;f.climb=null;if(f.atk)f.atk=null;if(!(f.lavaT>0)){f.lavaT=.35;splash(f.x,18);if(!guest()){f.inv=0;hurt(f,26,f.hitT>0?f.hitBy:null,0,0,0,'lava');f.burn=Math.max(f.burn,1.2)}}}return}
 if(f.y>L[2]+16){f.swim=true;f.climb=null;f.burn=0;if(!f.wet){f.wet=1;splash(f.x);f.vy*=.35}
  f.swimT=(f.swimT||0)+dt;if(f.swimT>4){f.swimT=3.4;pop(f.x,f.y-70,'¡Pirañas!','#ff8a7a');hurt(f,9,null,0,0,0,'pirañas')}
  const k=clamp((f.y-L[2]-16)/24,0,1);f.vy=f.vy*(1-5*dt)-(G+900)*k*dt;f.vx*=1-1.5*dt}
 else if(f.y<L[2]-2){f.wet=0;f.swimT=0}}
/* golpes: duración, tramo activo, daño, alcance, empuje, derriba, elevación */
const ATK={gancho:{d:.42,a:.1,b:.6,dmg:14,reach:40,k:90,ko:0,lift:-520},barrida:{d:.4,a:.2,b:.65,dmg:9,reach:52,k:140,ko:1,lift:-230},embestida:{d:.36,a:.03,b:.95,dmg:16,reach:38,k:400,ko:0,lift:-160},cargado:{d:.46,a:.25,b:.7,dmg:28,reach:56,k:680,ko:1,lift:-320},plancha:{d:1.4},
 patadon:{d:.34,a:.28,b:.66,dmg:11,reach:54,k:150,ko:0,lift:-60},onda:{d:.44},mega:{d:.6},suplex:{d:.45},terremoto:{d:.5},poder:{d:.55},meteoro:{d:2},
 codazo:{d:.3,a:.25,b:.65,dmg:12,reach:44,k:190,ko:0,lift:-80},hacha:{d:.46,a:.35,b:.72,dmg:18,reach:54,k:150,ko:0,lift:-330},giro:{d:.48,a:.25,b:.72,dmg:19,reach:60,k:660,ko:1,lift:-300},martillo:{d:.48,a:.35,b:.72,dmg:18,reach:48,k:110,ko:1,lift:-720},
 aereo:{d:.32,a:.12,b:.75,dmg:9,reach:44,k:150,ko:0,lift:-150},cabezazo:{d:.36,a:.08,b:.7,dmg:9,reach:36,k:50,ko:0,lift:-430},luna:{d:.52,a:.08,b:.62,dmg:13,reach:46,k:130,ko:0,lift:-480,fly:1},tijera:{d:.44,a:.05,b:.85,dmg:12,reach:50,k:240,ko:0,lift:-200,fly:1},
 cohetazo:{d:.52,a:.02,b:.7,dmg:20,reach:40,k:150,ko:1,lift:-720,fly:1},cometa:{d:.46,a:.05,b:.95,dmg:18,reach:42,k:480,ko:1,lift:-280,fly:1},sombrazo:{d:.4,a:.3,b:.75,dmg:17,reach:50,k:320,ko:0,lift:-220},
 remolino:{ko:0,d:.64,dmg:7,reach:50,k:420,lift:-380,multi:.15,v:330},tormenta:{d:.95,dmg:9,reach:58,k:620,lift:-560,multi:.11,v:250},rafaga:{ko:0,d:.8,dmg:5,reach:52,k:520,lift:-300,multi:.09,v:80},volcan:{d:.62,dmg:11,reach:48,k:160,lift:-600,multi:.12,v:110},
 sierra:{ko:0,d:.62,dmg:6,reach:46,k:380,lift:-330,multi:.13,v:430},bicicleta:{ko:0,d:.5,dmg:7,reach:44,k:200,lift:-420,multi:.12,v:140},taladro:{ko:0,d:.8,dmg:5,reach:34,k:220,lift:-320,multi:.1,v:170},zarpazo:{d:.55,dmg:7,reach:56,k:520,lift:-380,multi:.1,v:600}};
ATK.embestida.fly=1;Object.assign(ATK,{cadena:{d:.46},muro:{d:.42},respiro:{d:1.1},voltereta:{d:.5,a:.04,b:.5,dmg:12,reach:46,k:220,ko:0,lift:-260,fly:1}});
/* cadenas de golpes: P golpe, K patada. [ataque, variante, 1 si es remate] */
const CHAIN={P:['puño',0],PP:['puño',1],PPP:['puño',2,1],PPK:['patadon',1,1],PK:['patadon',0],PKK:['hacha',0,1],PKP:['codazo',0,1],K:['patadon',0],KK:['patadon',2],KKK:['giro',0,1],KKP:['martillo',0,1],KP:['codazo',0],KPP:['martillo',0,1],KPK:['giro',0,1]};
function stepF(f,dt){
 for(const k of['cd','stun','inv','rollT','rollCd','dropT','coy','buf','comboT','want','flash','hitT','frz','slam','dash','tapT','lavaT','pushT','armT','cbT','spCd','bH','bK','lag','kCd','escCd','tec','skCd','spLT','parCd','parX','parN','fly','caf','bB','bst','clT','clC','wjT','firm','remT','dom'])if(f[k]>0)f[k]-=dt;
 f.recoil=(f.recoil||0)*.8;
 if(f.dead){f.deadT+=dt;return}
 if(f.cl){f.vx=f.vy=0;f.pv={...f.inp};return}
 f.sq=(f.sq||0)*.82;for(const k in f.cds)if((f.cds[k]-=dt)<=0)delete f.cds[k];if(f.caf>0&&Math.abs(f.vx)>200&&Math.random()<.35)part(f.x,f.y-rnd(8,46),1,'#ffe45c',30,{vx:-f.vx*.2,g:0,life:.6});
 const I=mdOn('espejo')&&!isBot(f)?{...f.inp,l:f.inp.r,r:f.inp.l}:f.inp,P=f.pv,ed=k=>I[k]&&!P[k],rel=k=>!I[k]&&P[k];moTrack(f,I,dt);tfTrack(f,I,dt);
 if(f.form==='fenix')f.burn=0;if(f.burn>0){f.burn-=dt;f.burnA=(f.burnA||0)+dt;if(f.burnA>.2){f.burnA=0;hurt(f,2.2,f.burnBy,0,0,0,'fuego');part(f.x,f.y-30,3,['#ff5a1f','#ffd34d'],80,{g:-400})}}
 if(f.dead)return;liquid(f,dt);if(f.dead)return;ccStep(f,dt);
 if(f.ko>0){ // derribado: el cuerpo rebota y el muñeco de trapo lo sigue
  if(f.hold)letGo(f,0,0);f.blk=false;f.hc=0;f.lag=0;
  if(!f.ground){f.vx+=((I.r?1:0)-(I.l?1:0))*620*dt;f.vy+=((I.d?1:0)-(I.u?1:0))*330*dt;if(ed('block')||ed('jump'))f.tec=.2;f.koA=(f.koA||0)+dt;if(f.koA>.18&&f.y<M.kill-90&&(ed('hit')||ed('kick'))&&contra(f)){f.pv={...I};return}}
  f.vy+=G*dt*(f.swim?.3:1);f.h=26;const v=Math.abs(f.vx);move(f,dt);
  if(f.wall){const w=Math.abs(f.wall);f.vx=-f.wall*.45;if(w>430&&!(f.slam>0)){f.slam=.5;sfx('thud');shake=Math.max(shake,6);hurt(f,8,f.thrown,0,0,0,'golpe contra la pared');if(f.dead)return}}
  if(f.thrown&&v>300)for(const t of F)if(!t.dead&&t!==f&&t.ko<=0&&foe(f.thrown,t)&&Math.abs(t.x-f.x)<32&&Math.abs(t.y-f.y)<50){hurt(t,10,f.thrown,f.vx*.4,-140,0,'choque');f.vx*=.5}
  if(f.swim)f.ko-=dt;
  if(f.ground&&f.tec>0&&!guest()){f.ko=0;f.tec=0;f.inv=.4;f.firm=FIRM;f.vx=((I.r?1:0)-(I.l?1:0))*420;f.thrown=null;pop(f.x,f.y-70,'¡Caída técnica!','#8ff0e0');sfx('swing');f.pv={...I};return}
  if(f.ground){if(f.imp>420){if(f.imp>640)digAt(f.x,f.y+8,20,20);sfx('thud');part(f.x,f.y,6,'#fff6e8',130,{g:0,life:.5});f.vy=-f.imp*.34;f.vx*=.8;f.ground=null}else{f.vx*=.9;f.ko-=dt}}
  if(f.ko<=0){f.inv=.6;f.firm=FIRM;f.thrown=null}
  f.x=clamp(f.x,14,W-14);f.aiming=0;f.charge=0;f.atk=null;f.pv={...I};return}
 f.koA=0;
 // SDI: tocar direcciones mientras te golpean te mueve un poco; si insistes, te sales del combo
 if(!(f.cbT>0))f.esc=0;if(f.stun>0&&f.cbT>0&&!guest())for(const[k,x,y]of[['l',-1,0],['r',1,0],['u',0,-1],['d',0,1]])if(ed(k)){const nx=f.x+x*15;if(x&&!inSolid(nx+x*15,f.y-6)&&!inSolid(nx+x*15,f.y-48))f.x=nx;if(y<0){f.vy=Math.min(f.vy,-150);f.ground=null}else if(y>0&&!f.ground)f.vy+=160;f.stun=Math.max(.02,f.stun-.03);f.esc++;
  if(f.esc>=4&&f.cbN>=3&&!(f.escCd>0)){const s=f.cbS&&f.cbS.x>f.x?-1:1;f.escCd=5;f.firm=1.5;f.cc=0;f.esc=0;f.stun=0;f.inv=.5;f.cbT=0;f.cbN=0;f.remT=0;f.vx=s*430;f.vy=-330;f.ground=null;pop(f.x,f.y-84,'¡Escape!','#8ff0e0');sfx('aire');part(f.x,f.y-30,16,['#fff','#8ff0e0'],320,{shape:2,g:0,life:.6});break}}
 const act=f.stun<=0&&phase!=='intro',g0=!!f.ground;if(g0||f.swim){f.airK=f.airU=0;f.aj=(fm(f).aj||0)+(mdOn('saltos')?2:0)}if(mdOn('vuelo')&&!g0)f.aj=Math.max(f.aj,1);f.airT=g0?0:(f.airT||0)+dt;
 if(g0||f.swim)f.coy=.09;if(ed('jump'))f.buf=.12;
 const dir=act?(I.r?1:0)-(I.l?1:0):0;
 if(act&&(ed('nade')||ed('hit')&&I.kick||ed('kick')&&I.hit)&&!f.hold&&!guest()&&remate(f)){f.pv={...I};return}
 // doble toque: carrera
 for(const[k,s]of[['l',-1],['r',1]])if(act&&ed(k)){if(f.tapT>0&&f.tapD===s&&g0&&f.rollT<=0){f.dash=.42;f.face=s;own(f,()=>sfx('swing'))}f.tapT=.24;f.tapD=s}
 // cubrirse
 f.sta=Math.min(100,(f.sta??100)+(f.blk?4:26)*dt);const wasB=f.blk;f.blk=!!(act&&I.block&&g0&&!mdOn('sindefensa')&&!f.atk&&!f.hold&&!f.holdF&&f.rollT<=0&&f.sta>6);f.blkT=f.blk?(wasB?f.blkT+dt:0):0;if(ed('block')){f.parOk=!(f.parCd>0);f.parCd=PARCD}f.blkF=f.blk?(wasB?f.blkF+1:1):99;if(ed('block'))f.bB=.15;if(f.blk&&!wasB&&!(f.bB>0))f.parOk=false;
 // apuntar y disparar
 const free=!f.hold&&!f.holdF&&!f.blk;
 if(f.gun&&act&&free&&I.shoot&&f.rollT<=0){f.aiming+=dt;if(f.botAim!=null)f.aim=f.botAim;else f.aim=clamp(f.aim+((I.u?1:0)-(I.d?1:0))*2.7*dt,-1.35,1.45)}
 else{if(rel('shoot')&&f.gun&&act&&!GUN[f.gun].auto)f.want=.18;f.aiming=0}
 if(f.gun&&act&&free&&f.cd<=0&&f.rollT<=0){const w=GUN[f.gun];if(w.auto?I.shoot:f.want>0){f.want=0;fire(f)}}
 if(!f.aiming&&f.want<=0&&f.cd<=0)f.aim*=.8;
 const aiming=f.aiming>0,U=I.u&&!aiming,D=I.d&&!aiming;
 if(dir&&f.rollT<=0&&!(f.atk&&f.atk.k))f.face=dir;
 // lanzables
 if(act&&free&&f.nq>0&&I.nade)f.charge=Math.min(1,f.charge+dt*1.3+(f.charge?0:.12));
 else if(f.charge>0){if(act&&f.nq>0){const p=300+f.charge*620;if(!guest()){bombs.push({u:nid(),k:f.nade,x:f.x+f.face*10,y:f.y-44,vx:f.face*p*.8+f.vx*.3,vy:-p*.62,w:10,h:10,t:0,fuse:BM[f.nade][2],src:f,a:0});f.nq--}own(f,()=>sfx('swing'));f.armT=.2}f.charge=0}
 // rodar
 if(ed('roll')&&act&&f.rollCd<=0&&g0&&!f.hold){f.rollT=.38;f.rollCd=.85;f.inv=.36;f.burn=0;f.atk=null;if(dir)f.face=dir;own(f,()=>sfx('swing'))}
 // plataformas y escaleras
 const lad=M.ladders.find(l=>Math.abs(l[0]-f.x)<20&&f.y>l[1]-1&&f.y<=l[2]+2);
 if(act&&D&&f.buf>0&&g0&&f.ground.h===undefined&&!f.ground.solid){f.dropT=.22;f.buf=0;f.coy=0;f.climb=null;f.y+=1}
 else if(!f.climb&&act&&lad&&f.rollT<=0&&!f.atk&&!f.hold&&!I.hit&&!I.kick&&((U&&f.y>lad[1]+3)||(D&&f.y<lad[2]-3&&f.y<lad[1]+4))){f.climb=lad;f.vy=0}
 if(f.climb){const l=f.climb;f.buf=0;f.x=lerp(f.x,l[0],dir?0:.3);f.vx=dir*130;f.vy=((D?1:0)-(U?1:0))*210;f.airK=f.airU=0;if(act&&(ed('hit')||ed('kick'))){f.climb=null;f.vy=-90;f.coy=0}
  else{if(ed('jump')&&act){f.climb=null;f.vy=-JV*.7;f.vx=dir*RUN;f.jumped=1;f.pv={...I};return}f.x+=f.vx*dt;f.y+=f.vy*dt;f.anim+=Math.abs(f.vy)*dt*.05;f.ground=null;
  if(f.y<=l[1]){f.y=l[1];f.climb=null;f.vy=0;f.coy=.09}else if(f.y>=l[2]){f.y=l[2];f.climb=null;f.vy=0}else if(Math.abs(f.x-l[0])>20||!act)f.climb=null;
  f.crouch=0;f.h=54;f.pv={...I};if(f.climb)return}}
 // salto
 if(act&&f.buf>0&&f.coy>0&&!aiming&&!D&&!f.blk&&f.rollT<=0){f.vy=-JV*fm(f).j*(mdOn('resortes')?1.32:1);f.buf=0;f.coy=0;f.ground=null;f.jumped=1;f.airT=0;f.sq=.2;own(f,()=>sfx('jump'));part(f.x,f.y,4,'#fff6e8',90,{g:0,life:.5})}
 else if(act&&f.buf>0&&!g0&&f.coy<=0&&!isBot(f)&&!aiming&&!f.climb&&!f.swim&&!(f.wjT>0)&&wallAt(f)){const s=wallAt(f);f.wjT=.3;f.buf=0;f.vy=-JV*.92;f.vx=-s*430;f.face=-s;f.fly=.2;f.jumped=1;f.airK=f.airU=0;f.sq=.2;f.atk=null;own(f,()=>sfx('jump'));part(f.x+s*14,f.y-20,8,'#fff6e8',150,{g:0,life:.5})}
 else if(act&&f.buf>0&&f.aj>0&&!g0&&!aiming&&!f.climb){f.aj--;f.buf=0;f.vy=-JV*.92;f.jumped=1;f.airK=f.airU=0;f.sq=.2;own(f,()=>sfx('jump'));part(f.x,f.y,8,fm(f).c||'#fff6e8',150,{g:0,life:.5})}
 if(mdOn('canguro')&&act&&g0&&f.ground&&!f.climb&&!f.blk&&!f.atk&&!f.crouch&&f.rollT<=0){f.vy=-500;f.ground=null;f.coy=0}
 if(f.human!==undefined&&f.jumped&&!I.jump&&f.vy<-280&&!f.atk){f.vy*=.55;f.jumped=0}if(f.vy>=0)f.jumped=0;
 f.crouch=g0&&D&&act&&!f.blk;if(f.crouch&&ed('d'))swap(f);
 // golpes
 const rl=rul(),can=act&&!(f.lag>0)&&f.rollT<=0,air=!g0&&f.coy<=0&&!f.swim;
 if(ed('hit')){f.bH=.17;f.bD=I.u?1:0}if(ed('kick')){f.bK=.17;f.bD=I.u?1:0}
 const H=f.bH>0,K=f.bK>0&&!H,up=f.bD&&!f.swim,go=(k,n=0)=>{f.bH=f.bK=0;f.bD=0;f.atk={k,n,t:0,d:k==='arma'?MEL[f.mel].t:k==='patada'?.5:k==='llave'?.4:k==='puño'?(n===2?.36:.22):ATK[k].d,hit:new Set};own(f,()=>sfx(k==='arma'&&MEL[f.mel].saw?'saw':'swing'))};
 const thr=()=>{const t=F.find(t=>!t.dead&&foe(f,t)&&t.ko<=0&&t.inv<=0&&!armOf(t)&&!t.cl&&Math.abs(t.x-f.x)<46&&Math.abs(t.y-f.y)<34);if(!t)return 0;go('llave');f.face=t.x<f.x?-1:1;t.blk=false;hurt(t,12,f,f.face*600-t.vx,-470,1,'llave');own(f,()=>sfx('punch'));pop(t.x,t.y-70,'¡Llave!','#ffe45c');shake=Math.max(shake,8);return 1};
 const chain=c=>{let q=(f.comboT>0&&rl!=='armas'?f.chn:'')+c,m=CHAIN[q];if(!m){q=c;m=CHAIN[c]}f.chn=m[2]?'':q;f.comboT=m[2]?0:.62;go(m[0],m[1]);f.vx+=f.face*(c==='P'?110:90)};
 const link=f.atk&&(f.atk.k==='puño'&&f.atk.n<2||f.atk.k==='patadon'&&f.atk.n!==1||f.atk.k==='codazo'&&f.chn)&&f.atk.t>f.atk.d*.55;
 // soltar lo que llevas: primero el arma de fuego, luego la otra
 if(ed('drop')&&act){if(f.hold)letGo(f,f.face*60,0);else if(!guest()&&(f.gun||f.mel)){toss(f,f.gun?'gun':'mel');const it=items[items.length-1];it.vx=f.face*250;it.no=f;own(f,()=>sfx('swing'))}}
 // transformarse, o usar el poder si ya lo estás
 if((ed('trans')||f.botTr)&&act&&!f.hold&&rl!=='armas'){if(f.form){const ui=f.botU>=0?f.botU:I.u?0:I.d?1:-1;if(ui>=0&&ultReady(f,ui)){ult(f,ui);f.skCd=1}else if(!(f.skCd>0)&&!f.atk&&can){f.skCd=2.4;if(f.form==='jaguar')go('zarpazo');else if(f.form==='sombra'){f.skCd=4;tele(f);go('sombrazo')}else go('poder')}}
  else if(f.fu>=100&&!(formOn()&&canEsf(f))){if(formOn()){if(!guest()&&!isBot(f))pop(f.x,f.y-80,'Ya hay alguien transformado','#c79bff')}else if(!f.botTr)tfOpen(f);else if(!guest())morph(f,FORM[f.botTr]?f.botTr:pickForm(f))}else if(canEsf(f)&&!f.atk&&can)esfuerzo(f,go);else if(!guest()&&f.human!==undefined)pop(f.x,f.y-80,'Falta furia','#c79bff')}f.botTr=null;f.botU=-1;if(f.tf)tfGo(f,I,act,dt);
 let done=0;if(can&&free&&!aiming&&rl!=='armas'&&!(f.spCd>0)&&f.stun<=0&&(H||K||f.botSp)&&(!f.atk||CANCEL[f.atk.k]&&f.atk.t>f.atk.d*.2)){const k=f.botSp||motion(f,K);if(k)done=special(f,k,go)}f.botSp=null;
 if(!done&&ed('block')&&can&&air&&free&&!f.atk&&rl!=='armas')done=airGrab(f,go);
 if(done);else if((f.hold||f.holdF)&&act&&(ed('hit')||ed('shoot')||ed('kick'))){f.bH=f.bK=0;if(f.hold){if(I.u)letGo(f,f.face*160,-820);else if(D)letGo(f,f.face*60,0);else letGo(f,f.face*760+f.vx*.3,-190)}own(f,()=>sfx('swing'));f.armT=.2;f.atk=null}
 else if(!f.nq&&ed('nade')&&can&&free&&!f.atk&&g0){if(rl==='armas'||!thr())grab(f)}
 else if((H||I.hit&&f.mel==='motosierra'&&g0&&!f.crouch)&&can&&free&&(!f.atk||link)&&!aiming){
  if(f.crouch){if(!thr()){if(grab(f))f.bH=0;else go('barrida')}}
  else if(up&&air){if(!f.airU){f.airU=1;go('cabezazo');f.vy=Math.min(f.vy,-230)}}
  else if(up){go('gancho');f.vy=-460;f.ground=null;f.jumped=0}
  else if(air){if(D){go('plancha');f.vy=-160;f.vx*=.3}else go('aereo')}
  else if(f.dash>0){go('embestida');f.vx=f.face*620}
  else if(f.mel){if(!f.atk)go('arma')}
  else chain('P')}
 else if(K&&can&&free&&!aiming&&(!f.atk||link)){
  if(f.crouch)go('barrida');
  else if(up&&air){if(!f.airU){f.airU=1;go('bicicleta');f.vy=Math.min(f.vy,-260)}}
  else if(up){go('luna');f.vy=-430;f.ground=null;f.jumped=0}
  else if(air&&!D&&!(f.kCd>0)&&!isBot(f)&&wallAt(f)){const s=wallAt(f);go('paredon');f.kCd=.75;f.airK=1;f.face=-s;f.vx=-s*640;f.vy=-170}
  else if(air){if(D)go('taladro');else if(!f.airK&&!(f.kCd>0)&&f.airT>.1){f.airK=1;f.kCd=.75;go('patada');f.vx=f.face*440;f.vy=Math.max(f.vy,60)}}
  else if(f.dash>0){go('tijera');f.vx=f.face*600}
  else chain('K')}
 // golpe cargado: mantener y soltar
 if(act&&g0&&(I.hit||I.kick)&&!f.crouch&&!aiming&&free&&f.mel!=='motosierra'&&!(f.atk&&!['puño','arma','patadon'].includes(f.atk.k))){if(!(f.hc>0))f.hcK=I.hit?0:1;f.hc=(f.hc||0)+dt;if(f.hc>1.15&&f.hcOk===1){f.hcOk=2;own(f,()=>sfx('take'));part(f.x,f.y-34,16,['#ffe45c','#ff9d1c'],240,{g:0,life:.6})}if(f.hc>.5&&!f.hcOk){f.hcOk=1;own(f,()=>sfx('beep'));part(f.x,f.y-34,8,'#ffe45c',160,{g:0,life:.5})}}
 else{if(f.hc>.5&&rel(f.hcK?'kick':'hit')&&act&&g0&&!f.atk){go(f.hcK?'demoledora':'cargado',f.hc>1.15?1:0);f.vx+=f.face*260}f.hc=0;f.hcOk=0}
 if(f.atk){const a=f.atk,S=ATK[a.k],end=l=>{f.atk=null;f.lag=l};a.t+=dt*(fm(f).as||1)*(mdOn('veloz')?1.2:1)*(mdOn('rapidos')?1.45:1)*(mdOn('lento')?.72:1);const q=a.t/a.d;
  if(a.k==='patada'){meleeHit(f,15,36,320,0,'patada',-150);if(f.atk&&(g0||f.swim)&&a.t>.08)end(a.hit.size?.12:.3)}
  else if(a.k==='plancha'){if(a.t>.12&&!g0)f.vy=Math.max(f.vy,980);if(f.swim)f.atk=null;else if(g0&&a.t>.1){const z=a.big?1.45:1;own(f,()=>sfx('thud'));shake=Math.max(shake,11*z);part(f.x,f.y,16,'#fff6e8',300,{vy:-90,life:.7});for(const t of F)if(!t.dead&&foe(f,t)&&Math.abs(t.x-f.x)<92*z*f.scale&&Math.abs(t.y-f.y)<46)hurt(t,20*z,f,Math.sign(t.x-f.x||1)*300,-430*z,1,a.big?'meteoro':'plancha');for(const c of crates)if(Math.abs(c.x-f.x)<110&&Math.abs(c.y-f.y)<60)kick(c,Math.sign(c.x-f.x)*160,-330,rnd(-.08,.08));f.sq=-.28;if(a.big)elemBurst(f,f.x,f.y,130);digAt(f.x,f.y+8,30*z*f.scale,a.big?HPC:30);end(.3)}}
  else if(a.k==='puño'){if(q>.25&&q<.7)meleeHit(f,a.n===2?13:8,a.n===2?48:42,a.n===2?300:70,0,'puños')}
  else if(S){specialStep(f,a);if((a.k==='martillo'||a.k==='hacha')&&q>.55&&!a.dg&&g0){a.dg=1;digAt(f.x+f.face*34,f.y+8,20,20)}if(a.k==='cohetazo')f.vx=f.face*150;if(a.k==='cometa')f.vx=f.face*620;if(a.k==='tijera')f.vx=f.face*600*(1-q*.6);
   if(S.multi){f.vx=f.face*S.v;if(a.k==='taladro')f.vy=Math.max(f.vy,430);else if(f.vy>0)f.vy*=.6;const i=a.t/S.multi|0,z=q>.76;if(i!==a.mi){a.mi=i;a.hit.clear()}meleeHit(f,S.dmg*pwr(f,a),S.reach,z?S.k*(S.ko===0?.6:1):90,z&&S.ko!==0,HOW[a.k]||a.k,z?S.lift:-50);if(f.atk&&a.k==='taladro'&&(g0&&a.t>.06||f.swim)){digAt(f.x,f.y+9,26,HPC);end(.2)}}
   else if(a.k==='patadon'&&a.n===1){if(q>S.a&&q<S.b)meleeHit(f,15,58,640,1,'remate',-340)}
   else if(a.k==='embestida')f.vx=f.face*600*(1-q*.5);if(f.atk&&S.dmg&&!S.multi&&!(a.k==='patadon'&&a.n===1)&&q>S.a&&q<S.b)meleeHit(f,S.dmg*pwr(f,a),S.reach,S.k,S.ko,HOW[a.k]||a.k,S.lift);
   if(f.mel&&SPN[a.k]&&a.hit.size&&!a.used){a.used=1;if(MEL[f.mel].ice)for(const t of a.hit)if(t.who!==undefined)t.frz=Math.max(t.frz,1.4);useMel(f)}
   if(f.atk&&(a.k==='aereo'||a.k==='cabezazo')&&g0&&a.t>.06)end(.1)}
  else if(a.k==='arma'&&f.mel&&q>.3&&q<.7){const w=MEL[f.mel],n=a.hit.size;if(q>.5&&!a.dg&&g0&&(f.mel==='mazo'||f.mel==='ancla')){a.dg=1;digAt(f.x+f.face*44,f.y+8,24,40)}meleeHit(f,w.dmg,w.reach,w.k,w.ko,w.n.toLowerCase(),w.saw?0:undefined);if(a.hit.size>n&&!a.used){a.used=1;useMel(f)}}
  if(f.atk&&a.t>=a.d){f.atk=null;if((a.k==='barrida'||a.k==='tijera'||a.k==='cometa'||a.k==='embestida')&&!a.hit.size)f.lag=.2}}
 // movimiento
 const fly=f.atk&&(f.atk.k==='patada'||ATK[f.atk.k]&&(ATK[f.atk.k].multi||ATK[f.atk.k].fly));
 if(f.rollT>0)f.vx=f.face*440;else{let v=RUN*dir*(f.boss?.85:1)*fm(f).spd*(f.caf>0?1.3:1)*(mdOn('veloz')?1.3:1)*(mdOn('lento')?.62:1);if(f.lag>0&&g0)v*=.25;if(f.dash>0&&dir===f.face)v*=1.6;if(aiming)v*=(GUN[f.gun]||{}).slow||.45;if(f.frz>0)v*=.4;if(f.swim)v*=.62;if(f.blk)v*=.2;if(f.hold||f.holdF)v*=.72;if(f.hc>.2)v*=.5;
  if(f.crouch||(f.atk&&!fly&&g0))v*=f.mel==='motosierra'&&!f.crouch?.6:.15;if(!fly&&!(f.fly>0)){const ac=g0?mdOn('hielo')?(dir?2.6:.9):14:(dir?8:2.5);f.vx+=(v-f.vx)*Math.min(1,ac*dt)}}
 if(mdOn('iman')&&!f.blk&&!f.crouch&&Math.abs(f.x-W/2)>60){const x=f.x+Math.sign(W/2-f.x)*(g0?70:130)*dt,s=Math.sign(W/2-f.x);if(!inSolid(x+s*14,f.y-6)&&!inSolid(x+s*14,f.y-46))f.x=x}
 if(mdOn('viento')&&!f.blk&&!f.crouch){const s=windDir(),x=f.x+s*(g0?80:150)*dt;if(!inSolid(x+s*14,f.y-6)&&!inSolid(x+s*14,f.y-46))f.x=x}
 f.vy=Math.min(1050,f.vy+G*gravK()*dt);f.h=f.crouch||f.rollT>0?32:54;f.w=28;
 move(f,dt);if(f.ground&&!g0){f.sq=-Math.min(.26,(f.imp||0)/3600);if(f.imp>500)part(f.x,f.y,5,'#fff6e8',110,{g:0,life:.5})}
 if(f.ground)f.anim+=Math.abs(f.vx)*dt*.042;
 f.x=clamp(f.x,14,W-14);
 for(const it of[...items])if(!(it.lock>0)&&!(it.no===f&&it.t<5)&&Math.abs(it.x-f.x)<30&&it.y>f.y-58&&it.y<f.y+16)take(f,it,false);
 f.pv={...I}}
function take(f,it,force){if(guest()||f.boss&&match.mode==='jefe'&&it.k!=='gun')return false;
 const{k,id}=it;let ok=false;
 if(k==='hp'&&id!=='torta'){if(id==='chile'?f.form||f.fu>=100:f.caf>4)return false;if(id==='chile')f.fu=Math.min(100,f.fu+45);else f.caf=8;sfx('heal');pop(f.x,f.y-70,id==='chile'?'¡Más furia!':'¡A toda velocidad!',id==='chile'?'#ff9d1c':'#ffe45c');items.splice(items.indexOf(it),1);return true}
 if(k==='hp'){if(f.hp<f.max){f.hp=Math.min(f.max,f.hp+60);sfx('heal');pop(f.x,f.y-70,'+60','#8df0a0');ok=true;items.splice(items.indexOf(it),1);return true}return false}
 if(k==='nade'){if(!f.nq||f.nade===id||force){f.nq=(f.nade===id?f.nq:0)+it.q;f.nade=id;ok=true}}
 else if(k==='gun'){if(!f.gun||f.gun===id||force){if(f.gun===id)f.ammo=Math.min(f.ammo+it.q,GUN[id].ammo*2);else{if(f.gun)toss(f,'gun');f.gun=id;f.ammo=it.q}ok=true}}
 else if(!f.mel||f.mel===id||force){if(f.mel===id)f.uses=Math.min(f.uses+it.q,MEL[id].uses*2);else{if(f.mel)toss(f,'mel');f.mel=id;f.uses=it.q}ok=true}
 if(ok){items.splice(items.indexOf(it),1);sfx('take');if(f.human!==undefined)pop(f.x,f.y-70,(k==='gun'?GUN:k==='mel'?MEL:NADE)[id].n)}return ok}
/* ---------- muñeco de trapo (Verlet) ----------
   0 cabeza 1 hombros 2 cadera · 3-4 y 5-6 brazos · 7-8 y 9-10 piernas. Es visual: cada equipo lo simula por su cuenta. */
const RP=[[2,-52],[1,-39],[0,-22],[8,-33],[12,-27],[-7,-33],[-10,-26],[5,-12],[6,-3],[-4,-12],[-6,-3]],RR=[11,6,7,3,4,3,4,4,4,4,4];
const RS=[[0,1,13],[1,2,18],[1,3,9],[3,4,8],[1,5,9],[5,6,8],[2,7,11],[7,8,10],[2,9,11],[9,10,10],[0,2,26,1],[2,8,9,1],[2,10,9,1],[7,9,5,1]];
function mkRag(f){const k=f.scale,dt=1/60,sp=rnd(.5,1.1);return{p:RP.map(([x,y])=>{const X=f.x+x*f.face*k,Y=f.y+y*k,up=-y/52,vx=f.vx*(.55+up*sp)+rnd(-60,60),vy=f.vy*(.8+.3*(1-up))+rnd(-50,50);return{x:X,y:Y,ox:X-vx*dt,oy:Y-vy*dt}}),t:0,still:0}}
function ragHit(p,py,r){
 const floor=y=>{const vx=p.x-p.ox,vy=p.y-p.oy;p.y=y-r;p.oy=vy>2.5?p.y+vy*.28:p.y;p.ox=p.x-vx*.72};
 for(const s of solids)if(p.x+r>s.x&&p.x-r<s.x+s.w&&p.y+r>s.y&&p.y-r<s.y+s.h){
  if(py+r<=s.y+5)floor(s.y);else if(py-r>=s.y+s.h-3){p.y=s.y+s.h+r;p.oy=p.y}
  else{const L=p.x-s.x,Q=s.x+s.w-p.x;if(Math.min(L,Q)<34){const vx=p.x-p.ox;p.x=L<Q?s.x-r:s.x+s.w+r;p.ox=p.x+vx*.3}else floor(s.y)}}
 if(p.y>p.oy-1)for(const s of plats)if(p.x>s.x-2&&p.x<s.x+s.w+2&&py+r<=s.y+3&&p.y+r>=s.y)floor(s.y);
 for(const c of crates)if(!c.held&&inObj(c,p.x,p.y,r)){const t=topOf(c);if(py<=t+4)floor(t);else{const vx=p.x-p.ox,sx=p.x<c.x?-1:1;p.x=lerp(p.x,c.x+sx*(c.w/2+r),.5);p.ox=p.x+vx*.2;if(Math.abs(vx)>5)kick(c,vx*14,0)}}}
function stepRag(f,dt,pin){const R=f.rag,k=f.scale,P=R.p;if(R.still>40&&!pin&&Math.random()<.97)return;let mv=0;
 const liq=M.liquid?M.liquid[2]:1e9;
 for(const p of P){let vx=clamp((p.x-p.ox)*.995,-24,24),vy=clamp((p.y-p.oy)*.995,-24,24),gr=G*dt*dt;if(p.y>liq){vx*=.88;vy*=.84;gr*=.16;R.wet=(R.wet||0)+dt/11}
  mv+=Math.abs(vx)+Math.abs(vy);p.py=p.y;p.ox=p.x;p.oy=p.y;p.x+=vx;p.y+=vy+gr}
 if(R.wet>0&&!R.sp){R.sp=1;quiet(()=>splash(P[2].x,20))}if(R.wet>2.2&&!pin)R.gone=1;
 for(let it=0;it<6;it++){for(const[a,b,l,min]of RS){if(R.cut&&sueltas(R,a,b))continue;const A=P[a],B=P[b],dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||.01,L=l*k;if(min&&d>=L)continue;const q=(d-L)/d*.5,x=dx*q,y=dy*q;A.x+=x;A.y+=y;B.x-=x;B.y-=y}
  if(it%2)P.forEach((p,i)=>ragHit(p,p.py,RR[i]*k))}
 if(pin){const h=P[2],dx=pin.x-h.x,dy=pin.y-9*k-h.y,z=Math.hypot(dx,dy)>90?1:.3;for(const p of P){p.x+=dx*z;p.ox+=dx*z;p.y+=dy*z;p.oy+=dy*z;p.py=p.y}}
 R.still=mv<5&&!(R.wet>0)?R.still+1:0}
function ragUpd(f,dt){if(f.getup>0)f.getup-=dt;
 if(f.dead||f.ko>0){if(!f.rag)f.rag=mkRag(f);else if(f.dead&&!f.rag.dead)for(const p of f.rag.p){p.ox-=f.vx*dt*.7;p.oy-=f.vy*dt*.7}
  if(f.dead){if(!f.rag.dead)dismember(f);f.rag.dead=1;bleed(f,dt)}if(!f.rag.gone&&f.rag.p[2].y<H+350)stepRag(f,dt,f.dead?null:f);if(f.dead){f.x=f.rag.p[2].x;f.y=f.rag.p[2].y+9}}
 else if(f.rag){f.rag=null;f.getup=.22}}
/* dos rivales de pie no ocupan el mismo sitio: se apartan poco a poco. only: mueve solo al primero (predicción del invitado) */
const solidF=f=>!f.dead&&!(f.ko>0)&&!(f.rollT>0)&&!f.climb&&!f.swim&&!(f.atk&&(f.atk.k==='patada'||f.atk.k==='plancha'||ATK[f.atk.k]&&(ATK[f.atk.k].multi||ATK[f.atk.k].fly)));
function bump(a,b,only){if(a===b||a.team===b.team||!solidF(a)||!solidF(b)||Math.abs(a.y-b.y)>38*Math.min(a.scale,b.scale))return;const w=15*(a.scale+b.scale),d=a.x-b.x,q=w-Math.abs(d);if(q<=0)return;const s=d?Math.sign(d):a.u<b.u?-1:1,m=Math.min(5,q*.3);
 const go=(f,k)=>{const x=clamp(f.x+k,(M.lim?M.lim[0]:0)+14,(M.lim?M.lim[1]:W)-14);if(!inSolid(x+Math.sign(k)*13,f.y-6)&&!inSolid(x+Math.sign(k)*13,f.y-46))f.x=x};go(a,s*m);if(!only)go(b,-s*m)}
function swap(f){const it=items.find(i=>Math.abs(i.x-f.x)<34&&Math.abs(i.y-f.y)<40&&!(i.lock>0));if(it)take(f,it,true)}

