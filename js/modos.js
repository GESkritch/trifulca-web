/* Modificadores de la partida, Rey de la arena y Modo jefe.
   El anfitrión decide cuál modificador toca; por la red viajan `mdf` (cuál y cuánto le queda) y `zona`. */
const MODF={
 luna:{n:'Gravedad baja',d:'Saltos enormes'},fuego:{n:'Lluvia de fuego',d:'Mira hacia arriba'},zona:{n:'Zona segura',d:'Fuera de la zona pierdes vida'},veloz:{n:'Turbo',d:'Todos corren y pegan más rápido'},
 vampiro:{n:'Vampiros',d:'Pegar te cura'},armas:{n:'Lluvia de armas',d:'Caen armas sin parar'},goma:{n:'Golpes de goma',d:'Los golpes lanzan más lejos'},oscuro:{n:'Apagón',d:'Solo ves lo cercano; los eliminados ven más'},
 hielo:{n:'Piso de hielo',d:'Todos resbalan'},viento:{n:'Ventarrón',d:'El viento te empuja'},furia:{n:'Furia loca',d:'La furia se llena sola'},gigantes:{n:'Gigantes',d:'Todos crecen'},
 /* los nuevos van siempre al final: por la red viaja el número de orden */
 papa:{n:'Papa caliente',d:'Pégale a un rival para pasarle la bomba'},cambio:{n:'Cambiazo',d:'Todos cambian de sitio cada 5 segundos'},patos:{n:'Lluvia de patos',d:'Caen patos que explotan'},mini:{n:'Miniatura',d:'Todos se encogen'},
 saltos:{n:'Triple salto',d:'Dos saltos más en el aire'},cristal:{n:'De cristal',d:'Los golpes duelen casi el doble'},explosivo:{n:'Última sorpresa',d:'Quien queda fuera, explota'},balas:{n:'Balas infinitas',d:'Todos con arma y balas sin fin'},
 /* 1.11.0 */
 pesado:{n:'Gravedad pesada',d:'Cuesta despegarse del suelo'},
 resortes:{n:'Resortes',d:'Se salta mucho más alto'},
 canguro:{n:'Canguros',d:'Nadie puede dejar de saltar'},
 espejo:{n:'Mundo al revés',d:'Izquierda es derecha'},
 lento:{n:'Melaza',d:'Todo va más despacio'},
 iman:{n:'Imán gigante',d:'Todos son arrastrados al centro'},
 vuelo:{n:'A volar',d:'Saltos sin fin en el aire'},
 sindefensa:{n:'Sin defensa',d:'Nadie puede cubrirse'},
 punos:{n:'Puños de acero',d:'Los golpes de puño pegan el doble'},
 patadas:{n:'Patadas de burro',d:'Las patadas pegan el doble'},
 piedra:{n:'Piel de piedra',d:'Los golpes duelen la mitad'},
 berserk:{n:'Sangre caliente',d:'Con menos vida pegas más fuerte'},
 espinas:{n:'Espinas',d:'Pegar cuerpo a cuerpo te hace daño'},
 firmes:{n:'Pies de plomo',d:'Ningún golpe te derriba'},
 llamas:{n:'Golpes en llamas',d:'Cada golpe cuerpo a cuerpo quema'},
 helados:{n:'Golpes helados',d:'Cada golpe cuerpo a cuerpo congela'},
 bombas:{n:'Lluvia de granadas',d:'Caen granadas del cielo'},
 rayos:{n:'Tormenta de rayos',d:'Muévete cuando veas la señal'},
 comida:{n:'Banquete',d:'Cae comida para todos'},
 cajas:{n:'Mudanza',d:'Caen cajas, barriles y llantas'},
 regen:{n:'Curanderos',d:'La vida se recupera sola'},
 sangria:{n:'Veneno en el aire',d:'La vida baja sola, pero no mata'},
 terremoto:{n:'Terremoto',d:'El suelo tiembla y te lanza'},
 melee:{n:'Todos armados',d:'Un arma cuerpo a cuerpo para cada quien'},
 bolsillos:{n:'Bolsillos llenos',d:'Granadas sin parar'},
 fantasma:{n:'Fantasmas',d:'Solo se ve a quien ataca o recibe'},
 rapidos:{n:'Relámpago',d:'Los golpes salen mucho más rápido'}};
const MDK=Object.keys(MODF),ffa=m=>m==='duelo'||m==='versus'||m==='rey';
let mdf={k:'',t:0,d:1,w:6},zona=null,bala=0;
const mdOn=k=>mdf.k===k&&mdf.t>0&&!demo();
const windDir=()=>(time/5|0)%2?1:-1;
const inZ=o=>!!zona&&Math.abs(o.x-zona.x)<zona.r&&o.y<=zona.y+40&&o.y>zona.y-zona.h;
const zonaOn=()=>!!zona&&(match.mode==='rey'||mdOn('zona'));
function modClear(){mdf={k:'',t:0,d:1,w:6};zona=null;lance=null;bala=0}
const modList=()=>cfg.mod&&cfg.mode!=='practica'&&tutI<0?MDK.filter(k=>!cfg.modx.includes(k)&&!((k==='zona'||k==='papa')&&cfg.mode==='rey')):[];
/* un sitio pisable, lejos del anterior */
function zonaPut(r,h){const L=nodes.filter(n=>!n.off&&(!M.liquid||n.y<M.liquid[2]-20)&&n.x>120&&n.x<W-120&&(!zona||Math.abs(n.x-zona.x)+Math.abs(n.y-zona.y)>260)&&!gear.some(g=>(g.t==='puas'||g.t==='prensa')&&Math.abs(g.x-n.x)<r&&Math.abs(g.y-n.y)<60)),n=pick(L.length?L:nodes);zona={x:n.x,y:n.y,r,h,o:-1,t:18,l:REYT}}
function modStep(dt){if(demo()||guest())return;if(bala>0&&(bala-=dt)<=0&&phase!=='over')slow=0;if(phase!=='fight')return;
 if(match.mode==='rey')reyStep(dt);else if(match.mode==='jefe')jefeStep(dt);
 const L=(match.mods||[]).filter(k=>!(['armas','balas','melee','bombas','bolsillos'].includes(k)&&rul()==='punos')&&!((k==='furia'||k==='punos')&&rul()==='armas'));if(!L.length)return;
 if(mdf.t<=0){if((mdf.w-=dt)>0)return;const o=L.filter(k=>k!==mdf.k),k=pick(o.length?o:L),d=match.modt*.75;mdf={k,t:d,d,w:0,a:0};if(k==='zona')zonaPut(M.duel?170:230,230);else if(k==='papa')papaPut();else if(k==='balas')armaTodos();else if(k==='melee')meleeTodos();sfx('bell');return}
 mdf.t-=dt;const k=mdf.k,tick=s=>(mdf.a+=dt)>=s&&(mdf.a-=s,true);
 if(k==='papa'&&zona&&zona.t>0)mdf.t=Math.max(mdf.t,zona.t);/* no termina con una bomba a medias */
 if(mdf.t<=0){mdf.t=0;mdf.w=match.modt*.25;if(k==='zona'||k==='papa')zona=null;return}
 if(k==='fuego'){if(tick(.65)){const[a,b]=M.lim||[30,W-30];bombs.push({u:nid(),k:'molotov',mini:1,lava:1,x:rnd(a+20,b-20),y:-30,vx:rnd(-50,50),vy:260,w:10,h:10,t:0,fuse:4,src:null,a:0})}}
 else if(k==='armas'){if(tick(1.5)&&items.length<lootN()+6){const n=pick(nodes),i=mkItem(...loot(),n.x,-30);i.para=1;items.push(i)}}
 else if(k==='papa')papaStep(dt);
 else if(k==='bombas'){if(tick(1.2)&&bombs.length<14){const[a,b]=M.lim||[30,W-30];bombs.push({u:nid(),k:'granada',mini:1,x:rnd(a+20,b-20),y:-30,vx:rnd(-60,60),vy:140,w:8,h:8,t:0,fuse:2.2,src:null,a:0})}}
 else if(k==='rayos')rayoStep(dt);
 else if(k==='comida'){if(tick(1)&&items.length<lootN()+8){const n=pick(nodes),i=mkItem('hp',pick(rul()==='armas'?['torta','cafe']:['torta','chile','cafe']),n.x,-30);i.para=1;items.push(i)}}
 else if(k==='cajas'){if(tick(1.3)&&crates.length<14){const n=pick(nodes);crates.push(mkCrate(n.x,-10,pick([0,0,1,3,5])))}}
 else if(k==='regen'){for(const f of F)if(!f.dead&&!f.boss)f.hp=Math.min(f.max,f.hp+3*dt)}
 else if(k==='sangria'){for(const f of F)if(!f.dead&&!f.boss&&f.hp>1)f.hp=Math.max(1,f.hp-1.6*dt)}
 else if(k==='terremoto'){const v=mdf.a;if(tick(3.5)){shake=18;sfx('boom');for(const f of F)if(!f.dead&&f.ground&&!f.climb&&!f.hold&&!f.holdF){f.vy=-520;f.ground=null;part(f.x,f.y,8,'#d8d2cc',220,{vy:-120})}}else if(v<2.8&&mdf.a>=2.8)sfx('beep')}
 else if(k==='melee'){if(tick(3))meleeTodos()}
 else if(k==='bolsillos'){if(tick(1.8))for(const f of F)if(!f.dead&&!f.boss&&f.nq<3)f.nq++}
 else if(k==='cambio'){const v=mdf.a;if(lance)return;if(tick(5))cambiazo();else if(v<4&&mdf.a>=4)sfx('beep')}
 else if(k==='patos'){if(tick(1.1)&&bombs.length<16){const[a,b]=M.lim||[30,W-30];bombs.push({u:nid(),k:'pato',mini:1,dir:pick([-1,1]),x:rnd(a+20,b-20),y:-30,vx:0,vy:120,w:10,h:10,t:0,fuse:6,src:null,a:0})}}
 else if(k==='balas'){if(tick(2.5)&&items.length<lootN()+8)armaTodos();for(const f of F)if(!f.dead&&f.gun)f.ammo=Math.max(f.ammo,GUN[f.gun].ammo)}
 else if(k==='furia'){for(const f of F)if(!f.dead&&!f.form)f.fu=Math.min(100,f.fu+12*dt)}
 else if(k==='zona'&&mdf.d-mdf.t>4&&tick(.5))for(const f of F)if(!f.dead&&!inZ(f))hurt(f,2.6,f.hitT>0?f.hitBy:null,0,0,0,'zona')}

const ARMB=['pistola','subfusil','escopeta','magnum','ballesta','canicas','recortada','discos'];
const armaTodos=()=>{for(const f of F)if(!f.dead&&!f.gun&&!f.mel){f.gun=pick(ARMB);f.ammo=GUN[f.gun].ammo}};
const MELB=['tubo','machete','silla','guitarra','bate','mazo','sarten','sable','chacos','pez','paraguas'];
const meleeTodos=()=>{for(const f of F)if(!f.dead&&!f.gun&&!f.mel){f.mel=pick(MELB);f.uses=MEL[f.mel].uses}};
/* Tormenta: primero marca el sitio y 0,8 s después cae el rayo */
function rayoStep(dt){const p=mdf.p;if(p){if((p.t-=dt)>0){return}mdf.p=null;bolt(p.x,p.y,'trueno');for(const f of alive())if(Math.abs(f.x-p.x)<46&&Math.abs(f.y-p.y)<90)hurt(f,14,null,0,-320,1,'rayo');return}
 if((mdf.a+=dt)<1.3)return;mdf.a=0;const f=pick(alive());if(!f)return;mdf.p={x:f.x,y:f.y,t:.8};pop(f.x,f.y-90,'¡Rayo!','#ffe45c');part(f.x,f.y-4,14,['#ffe45c','#fff'],200,{g:-200,life:.8});sfx('beep')}
/* Papa caliente: `zona` guarda quién lleva la bomba (o = su lugar en F) y cuántos segundos quedan (l) */
const papaF=()=>mdOn('papa')&&zona?F[zona.o]||null:null;
function papaTo(f){zona.o=F.indexOf(f);zona.x=f.x;zona.y=f.y;zona.cd=.5;pop(f.x,f.y-100,'¡Bomba!','#ff5a4a');sfx('stick')}
function papaPut(t=7){const L=alive().slice(0,16);if(!L.length)return;const f=pick(L);zona={x:f.x,y:f.y,r:2,h:2,o:0,t,l:Math.ceil(t),cd:0};papaTo(f)}
function papaStep(dt){const f=papaF();if(!f||f.dead){papaPut(Math.max(3,zona.t));return}if(lance)return;zona.x=f.x;zona.y=f.y;zona.cd-=dt;zona.t-=dt;const l=Math.max(0,Math.ceil(zona.t));if(l!==zona.l){zona.l=l;if(l&&l<5)sfx('beep')}
 if(zona.t<=0){f.inv=0;f.blk=false;explode(f.x,f.y-30,95,58,null);if(mdf.t>4)papaPut();else mdf.t=.001}}
/* quien la lleva la pasa al pegar; no con quemaduras o veneno, ni a quien queda fuera con ese golpe */
const papaHit=(src,f,how)=>{if(src&&src!==f&&src===papaF()&&f.hp>0&&!f.dead&&!['fuego','veneno','nube tóxica'].includes(how)&&!(zona.cd>0))papaTo(f)};
/* Cambiazo: cada uno pasa al sitio del siguiente */
function cambiazo(){const L=alive().filter(f=>!f.boss&&!f.hold&&!f.holdF&&!f.cl&&f.y<M.kill-90),P=L.map(f=>[f.x,f.y]);if(L.length<2)return;L.forEach((f,i)=>{const[x,y]=P[(i+1)%P.length];part(f.x,f.y-28,10,['#3b1f63','#c79bff'],160,{g:-100,life:.6});f.x=x;f.y=y-1;f.vx=f.vy=0;f.climb=null;f.ground=null;f.inv=Math.max(f.inv,.5);pop(x,y-92,'¡Cambio!','#c79bff')});sfx('morph')}

/* ---------- Rey de la arena ----------
   Suma segundos quien esté en la zona sin rivales dentro. Los segundos viajan como victorias (wins). */
const REYN=25,REYT=120;
function reyStep(dt){if(!zona||(zona.t-=dt)<=0)zonaPut(105,150);zona.l=Math.ceil(clamp(REYT-phaseT,0,REYT));const T=[...new Set(alive().filter(inZ).map(f=>f.team))];zona.o=T.length===1?T[0]:T.length?-2:-1;
 if(zona.o>=0){const K=match.kp,o=zona.o,a=K[o]|0;K[o]=(K[o]||0)+dt;if((K[o]|0)!==a){for(const f of F)if(f.team===o)f.wins=K[o]|0;quiet(()=>sfx('take'))}}
 for(const f of F)if(f.dead&&f.deadT>3&&!f.wait){const L=nodes.filter(n=>!n.off&&Math.abs(n.x-zona.x)>250);resetF(f,pick(L.length?L:nodes));f.inv=1.5;if(rul()==='punos')f.nq=0}}
function reyEnd(){const t=F.reduce((a,f)=>f.wins>a.wins?f:a,F[0]);if(t.wins<match.rounds&&phaseT<REYT)return false;match.win=t.team;match.rounds=Math.max(1,t.wins);return true}

/* ---------- Modo jefe ----------
   Un gigante con mucha vida. Avisa cada ataque especial con un cartel antes de lanzarlo. */
const JATK={salto:'¡Aplastón!',carga:'¡Estampida!',abanico:'¡Abanico!',lluvia:'¡Llueven bombas!',ayuda:'¡Refuerzos!'};
const jefeHp=(np,al)=>Math.round((380+300*(np-1)+130*al)*[.75,1,1.25][cfg.diff]);
const armOf=f=>fm(f).arm||(f.dom>0?2:0)||(f.boss&&match&&match.mode==='jefe'?1:0);
function jefeStep(dt){const b=F.find(f=>f.boss);if(!b)return;if(b.dead){for(const f of F)if(f.team===1&&!f.dead&&f!==b){f.inv=0;kill(f,'')}return}
 const low=b.hp<b.max*.5;if(low&&!b.rab){b.rab=1;pop(b.x,b.y-130,'¡El jefe se enfurece!','#ff5a4a');sfx('morph');shake=16;b.jT=Math.min(b.jT??0,1)}
 if(low&&Math.random()<.3)quiet(()=>part(b.x+rnd(-30,30),b.y-rnd(100),1,'#ff5a4a',60,{g:-300,life:.8}));
 const e=rival(b)||pick(foes(b));if(!e||b.ko>0||b.cl)return;b.jT=(b.jT??4)-dt;
 if(b.jk){b.jt+=dt;if(b.jt<.75){if(b.jt<.6)b.stun=0;return}const k=b.jk,s=Math.sign(e.x-b.x)||1;b.jk='';b.face=s;b.stun=0;
  if(k==='salto'){b.atk={k:'meteoro',n:0,t:0,d:2,hit:new Set};b.vy=-1000;b.ground=null;b.vx=clamp((e.x-b.x)*1.1,-520,520)}
  else if(k==='carga'){b.atk={k:'cometa',n:0,t:0,d:low?1.1:.85,hit:new Set};sfx('swing')}
  else if(k==='abanico'){b.atk={k:'onda',n:0,t:0,d:.44,sh:1,hit:new Set};for(let i=-2;i<=2;i++){const w=GUN.onda;shots.push({u:nid(),x:b.x+s*50,y:b.y-60,tx:0,ty:0,vx:s*w.spd*.85,vy:i*95+30,f:b,w,gun:'onda',t:0,life:w.life,hit:new Set,skip:[],a:0})}sfx('onda')}
  else if(k==='lluvia'){const L=foes(b);for(let i=0;i<(low?9:6);i++){const t=pick(L);bombs.push({u:nid(),k:'granada',mini:1,x:clamp(t.x+rnd(-190,190),30,W-30),y:-40-i*70,vx:0,vy:120,w:8,h:8,t:0,fuse:1.5+i*.13,src:b,a:0})}}
  else if(k==='ayuda'){const no=F.map(f=>f.who),fr=ROSTER.map((_,i)=>i).filter(i=>!no.includes(i));for(let i=0;i<2&&F.length<FMAX;i++){const w=fr[i]??i,p=pick(nodes),m=mkF({who:w,team:1,name:ROSTER[w].n,x:p.x,y:p.y-300,max:55,diff:Math.max(0,cfg.diff-1)});m.hp=m.max;m.nq=0;F.push(m)}sfx('bell')}
  return}
 if(b.jT>0||b.stun>0||!b.ground&&!b.climb)return;b.jT=low?rnd(3.6,5):rnd(5.4,7.4);const d=Math.abs(e.x-b.x),up=e.y<b.y-90,K=up?['salto','lluvia','salto']:d>330?['abanico','carga','lluvia','salto']:['salto','carga','abanico'];
 if(low&&F.filter(f=>f.team===1&&!f.dead).length<2&&F.length<FMAX)K.push('ayuda','ayuda');b.jk=pick(K);b.jt=0;b.vx=0;b.climb=null;b.atk={k:'poder',n:0,t:0,d:.8,sh:1,hit:new Set};pop(b.x,b.y-125,JATK[b.jk],'#ff8a7a');sfx('beep')}

/* ---------- dibujo ---------- */
function drawZona(X,Y,R){if(!zonaOn()||demo())return;const z=zona,me=meF(),x=X(z.x-z.r),w=Math.round(z.r),y=Y(z.y),h=Math.round(z.h/2),rey=match.mode==='rey',o=z.o,c=!rey?'#8ff0e0':o===-2?'#ff5a4a':o<0?'#ffe45c':me&&o===me.team?'#3df0b4':(F.find(f=>f.team===o)||{human:0}).human!==undefined?PC[F.find(f=>f.team===o).human]:'#ff8a7a';
 for(let k=0;k<8;k++){b.globalAlpha=.05+k*.022;R(c,x,y-h+k*h/8|0,w,Math.ceil(h/8))}b.globalAlpha=.9;const q=time*14|0;for(let i=0;i<h;i+=6){if((i+q)%12<6){R(c,x,y-i,2,4);R(c,x+w-2,y-i,2,4)}}R(c,x,y,w,2);b.globalAlpha=1}
let darkC=null,darkX;
/* Apagón: quien sigue en pie solo ve lo cercano; eliminados y espectadores ven todo el mapa en penumbra */
const DARKR=150,darkEyes=me=>me?me.dead?[]:[me]:net.role?[]:F.filter(f=>f.human!==undefined&&!f.dead);
function drawDark(X,Y,bw,bh){if(!mdOn('oscuro'))return;if(!darkC||darkC.width<bw||darkC.height<bh)[darkC,darkX]=mk(bw+40,bh+40);const d=darkX,E=darkEyes(meF()),gh=!E.length,k=Math.min(1,mdf.t*2,(mdf.d-mdf.t)*2);d.globalCompositeOperation='source-over';d.clearRect(0,0,darkC.width,darkC.height);d.fillStyle=`rgba(4,2,12,${(gh?.42:.985)*k})`;d.fillRect(0,0,bw,bh);d.globalCompositeOperation='destination-out';
 const L=(x,y,r)=>{for(const[q,a]of[[1,.35],[.82,.5],[.64,1]]){d.globalAlpha=a;d.beginPath();d.arc(X(x),Y(y),r*q,0,TAU);d.fill()}};for(const f of gh?alive():E)L(f.x,f.y-28,DARKR/2*Math.max(1,f.scale*.8));if(zonaOn())L(zona.x,zona.y-50,Math.min(150,zona.r));for(const f of fires.slice(0,20))L(f.x,f.y-10,16);for(const s of shots.slice(0,20))L(s.x,s.y,9);d.globalAlpha=1;b.drawImage(darkC,0,0,bw,bh,0,0,bw,bh)}
/* ¿la oscuridad tapa ese punto a quien mira? (nombres, carteles y flechas) */
const darkAt=(x,y)=>{if(!mdOn('oscuro'))return false;const E=darkEyes(meF());return E.length>0&&!E.some(e=>Math.hypot(x-e.x,y-e.y)<DARKR*Math.max(1,e.scale*.8))};
const darkHide=(me,f)=>f!==me&&darkAt(f.x,f.y);
/* la bomba de la Papa caliente, sobre la cabeza de quien la lleva */
function drawPapa(){const f=papaF();if(!f||f.dead)return;const y=Math.max(f.y-66*f.scale-(f.human!==undefined?96:46),cam.y-(vh/2-120)/cam.z),r=zona.l<4&&time*8%2<1;g.save();g.translate(f.x,y);g.scale(1.25,1.25);g.imageSmoothingEnabled=false;g.drawImage(icon('granada'),-62,-46,84,84);g.font='400 34px '+body;g.lineWidth=7;g.strokeStyle='#1a0d16';g.fillStyle=r?'#fff':'#ff5a4a';g.strokeText(zona.l,14,10);g.fillText(zona.l,14,10);g.restore()}
function hudMod(u,top){if(demo())return;let y=top;
 if(match.mode==='jefe'){const f=F.find(f=>f.boss);if(f){/* apaisado y con un solo marcador, la barra cabe a su lado */const one=vw>vh&&F.filter(f=>f.human!==undefined).length<2,x0=saL+12+300*u+20,w=one?Math.min(560*u,vw-x0-24):Math.min(vw*.6,560*u),x=one?Math.max(vw/2-w/2,x0):vw/2-w/2;y=one?14*u:Math.max(top+(vw<900?14:0),14*u);panel(x-6,y,w+12,40*u);g.textAlign='center';g.font=`400 ${20*u}px ${body}`;g.fillStyle='#fff';g.fillText(f.name,vw/2,y+18*u);g.fillStyle='#5b2531';g.fillRect(x,y+23*u,w,11*u);g.fillStyle=f.flash>0?'#fff':f.hp<f.max*.5?'#ff5a4a':'#ff9d1c';g.fillRect(x,y+23*u,w*clamp(f.hp/f.max,0,1),11*u);y+=40*u}}
 if(match.mode==='rey'){g.textAlign='center';g.font=`400 ${20*u}px ${body}`;st('Primero en '+match.rounds+' segundos · '+(zona?zona.l:0)+' s',vw/2,y+(vw<900||F.length>9?56:62)*u);y+=54*u}
 if(mdf.k&&mdf.t>0){const S=MODF[mdf.k],nw=mdf.d-mdf.t<2.6,s=(nw&&!small()?32:23)*u,yy=Math.max(y+44*u,vh*.17);g.textAlign='center';g.font=`400 ${s}px ${disp}`;const w=Math.max(g.measureText(S.n).width,nw?g.measureText(S.d).width*.62:0)+26*u;panel(vw/2-w/2,yy-s,w,s*(nw?2.1:1.42),'rgba(59,31,99,.86)');g.fillStyle='#ffe45c';g.fillText(S.n,vw/2,yy);if(nw){g.fillStyle='#fff';g.font=`400 ${s*.62}px ${body}`;g.fillText(S.d,vw/2,yy+s*.68)}g.fillStyle='#c79bff';g.fillRect(vw/2-w/2+4,yy+s*(nw?.92:.26),(w-8)*mdf.t/mdf.d,3)}
 /* flecha hacia la zona si no se ve */
 if(zonaOn()){const x=(zona.x-cam.x)*cam.z+vw/2,yz=(zona.y-60-cam.y)*cam.z+vh/2;if(x<0||x>vw||yz<0||yz>vh){const T=document.body.classList.contains('touch'),X=T?clamp(x,vw*.3,vw*.66):clamp(x,34,vw-34),Y=clamp(yz,vh*.25,vh*.6),a=Math.atan2(yz-Y,x-X);g.fillStyle='#ffe45c';g.beginPath();for(const[q,r]of[[0,24],[2.4,18],[-2.4,18]])g.lineTo(X+Math.cos(a+q)*r,Y+Math.sin(a+q)*r);g.fill();g.font=`400 ${18*u}px ${body}`;g.textAlign='center';st('Zona',X,Y+38)}}}
/* red: modificador, zona y lance */
function modWrite(w){w.u8(MDK.indexOf(mdf.k)+1);w.u8(mdf.t*6);w.u8(mdf.d*6);w.u8(zona?zona.r/2:0);if(zona){w.i16(zona.x);w.i16(zona.y);w.u8(zona.h/2);w.u8(zona.o+3);w.u8(zona.l)}}
function modRead(r){const k=MDK[r.u8()-1]||'',t=r.u8()/6,d=r.u8()/6||1,z=r.u8()*2;if(k!==mdf.k||Math.abs(t-mdf.t)>.4)mdf={k,t,d,w:0};mdf.d=d;if(z){const x=r.i16(),y=r.i16(),h=r.u8()*2,o=r.u8()-3,l=r.u8();zona={x,y,r:z,h,o,l}}else zona=null}
