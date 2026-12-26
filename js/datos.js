const $=i=>document.getElementById(i),cv=$('cv'),g=cv.getContext('2d');
const HP0=160,W=1600,H=900,G=1900,JV=760,RUN=290,INK='#2b0b16',TAU=Math.PI*2;
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const disp='"Jersey 15","Courier New",monospace',body=disp;

/* ---------- datos ---------- */
const ROSTER=[
 {n:'Chile Furioso',a:'#e2372b',b:'#fff1dc',c:'#2f9e44',d:'flama'},
 {n:'Doña Centella',a:'#1fa7c9',b:'#ffe45c',c:'#ffffff',d:'rayo'},
 {n:'Pulpo Bravo',a:'#8a4fd0',b:'#ffb3d1',c:'#35d0ba',d:'pulpo'},
 {n:'Cactus Negro',a:'#2e7d4f',b:'#15251d',c:'#ff7fb0',d:'pico'},
 {n:'Mango Letal',a:'#ff9d1c',b:'#7a2f12',c:'#6fcf4a',d:'hoja'},
 {n:'Gallo Bengala',a:'#f4f0e8',b:'#d9301f',c:'#ffb020',d:'cresta'},
 {n:'Reina Medusa',a:'#ff6f9f',b:'#3b1f63',c:'#b7f3ff',d:'pulpo'},
 {n:'Topo Turbo',a:'#7d6a5c',b:'#ffd1b0',c:'#e2372b',d:'casco'}];
const GUN={
 pistola:{n:'Pistola',ammo:12,rate:.2,dmg:15,spd:1500,sp:.015,len:20,k:40},
 subfusil:{n:'Subfusil',ammo:34,rate:.075,dmg:8,spd:1450,sp:.07,auto:1,len:24,k:30},
 escopeta:{n:'Escopeta',ammo:6,rate:.7,dmg:9,spd:1350,sp:.16,pel:7,life:.27,len:32,k:110},
 rifle:{n:'Rifle',ammo:5,rate:.9,dmg:55,spd:2600,sp:0,pierce:1,len:42,k:260},
 cohetes:{n:'Pirotecnia',ammo:4,rate:.8,dmg:0,spd:720,sp:.02,rocket:1,boom:[115,68,1],len:36,k:0},
 soplete:{n:'Soplete',ammo:70,rate:.045,dmg:3,spd:430,sp:.13,auto:1,flame:1,life:.42,len:28,k:8},
 magnum:{n:'Magnum',ammo:6,rate:.42,dmg:36,spd:1900,sp:.008,len:24,k:170},
 ametralladora:{n:'Ametralladora',ammo:80,rate:.06,dmg:8,spd:1500,sp:.09,auto:1,len:38,k:34,slow:.25},
 ballesta:{n:'Ballesta',ammo:7,rate:.65,dmg:42,spd:1250,sp:0,grav:420,len:26,k:120,skin:'flecha'},
 canicas:{n:'Canicas',ammo:16,rate:.16,dmg:17,spd:900,sp:.05,grav:700,bounce:5,life:2.4,len:24,k:70,skin:'canica'},
 colmena:{n:'Colmena',ammo:18,rate:.13,dmg:9,spd:420,sp:.3,auto:1,home:1,sync:1,life:3,len:20,k:20,skin:'abeja'},
 congelador:{n:'Congelador',ammo:60,rate:.05,dmg:1.6,spd:520,sp:.12,auto:1,flame:1,ice:1,life:.45,len:28,k:4},
 sandias:{n:'Lanzasandías',ammo:5,rate:.8,dmg:0,spd:820,sp:.02,grav:800,boom:[95,52,2],life:3,len:34,k:0,skin:'sandia'},
 aire:{n:'Cañón de aire',ammo:9,rate:.55,dmg:7,spd:900,sp:0,air:1,hr:34,life:.32,len:34,k:900},
 laser:{n:'Rayo láser',ammo:8,rate:.5,dmg:20,spd:2800,sp:0,pierce:1,len:32,k:120,tr:'#2ad4ff'},
 recortada:{n:'Recortada',ammo:4,rate:.4,dmg:8,spd:1300,sp:.26,pel:11,life:.2,len:24,k:190},
 discos:{n:'Lanzadiscos',ammo:10,rate:.32,dmg:21,spd:880,sp:.01,bounce:7,life:2.6,len:28,k:140,skin:'disco'},
 bumeran:{n:'Bumerán',ammo:6,rate:.8,dmg:26,spd:1050,sp:0,back:1,thru:1,sync:1,hr:6,life:2.2,len:22,k:220,skin:'bumeran'},
 gallinas:{n:'Lanzagallinas',ammo:4,rate:.9,dmg:0,spd:340,sp:.1,home:1,sync:1,boom:[88,46,0],life:3.5,len:34,k:0,skin:'gallina'},
 onda:{n:'Onda',hid:1,ammo:1,rate:1,dmg:15,spd:600,sp:0,onda:1,sync:1,hr:9,life:1.3,len:30,k:240},
 mega:{n:'Megaonda',hid:1,ammo:1,rate:1,dmg:40,spd:720,sp:0,onda:1,big:1,pierce:1,sync:1,hr:30,life:1.6,len:30,k:620},
 dardo:{n:'Dardo',hid:1,ammo:1,rate:1,dmg:20,spd:1100,sp:0,sync:1,len:20,k:160,skin:'flecha'},
 fiera:{n:'definitiva',hid:1,ammo:1,rate:1,dmg:14,spd:620,sp:0,home:1,thru:1,sync:1,hr:14,life:3.4,len:20,k:280,skin:'fiera'},
 titan:{n:'Puño titánico',hid:1,ammo:1,rate:1,dmg:0,spd:0,sp:0,sync:1,puno:1,life:3,len:20,k:0},
 hoyo:{n:'definitiva',hid:1,ammo:1,rate:1,dmg:0,spd:0,sp:0,sync:1,hoyo:1,life:2.8,len:20,k:0},
 cadena:{n:'Cadena',hid:1,ammo:1,rate:1,dmg:9,spd:1050,sp:0,sync:1,tira:1,hr:9,life:.42,len:30,k:0,skin:'garra'},
 vendaval:{n:'Vendaval',hid:1,ammo:1,rate:1,dmg:7,spd:430,sp:0,air:1,sync:1,hr:26,life:.8,len:30,k:600}};
const MEL={
 tubo:{n:'Tubo',dmg:18,reach:56,uses:14,t:.36,k:260},
 machete:{n:'Machete',dmg:28,reach:56,uses:10,t:.36,k:160},
 silla:{n:'Silla',dmg:30,reach:52,uses:7,t:.55,k:380},
 guitarra:{n:'Guitarra',dmg:48,reach:58,uses:3,t:.6,k:560,ko:1},
 bate:{n:'Bate',dmg:20,reach:58,uses:12,t:.42,k:680,ko:1},
 mazo:{n:'Mazo',dmg:50,reach:58,uses:6,t:.72,k:640,ko:1},
 sarten:{n:'Sartén',dmg:24,reach:46,uses:10,t:.4,k:300},
 motosierra:{n:'Motosierra',dmg:9,reach:54,uses:45,t:.11,k:40,saw:1},
 sable:{n:'Sable',dmg:32,reach:66,uses:9,t:.4,k:150},
 chacos:{n:'Chacos',dmg:11,reach:50,uses:26,t:.2,k:90},
 pez:{n:'Pez congelado',dmg:20,reach:54,uses:8,t:.42,k:300,ice:1},
 paraguas:{n:'Paraguas',dmg:17,reach:62,uses:12,t:.36,k:460},
 ancla:{n:'Ancla',dmg:58,reach:60,uses:4,t:.85,k:760,ko:1}};
const NADE={granada:{n:'Granadas',q:3},molotov:{n:'Cócteles',q:2},mina:{n:'Minas',q:2},chicle:{n:'Chicle bomba',q:2},racimo:{n:'Racimo',q:2},hielo:{n:'Bombas de hielo',q:2},pato:{n:'Pato bomba',q:2}};
const BM={granada:[120,72,1.9],molotov:[0,0,4],mina:[105,70,40],chicle:[110,70,1.5],racimo:[80,40,1.5],hielo:[130,18,1.6],pato:[115,62,3.6]};
/* comida: la torta cura, el chile da furia y el café acelera unos segundos */
const FOOD={torta:{n:'Torta'},chile:{n:'Chile'},cafe:{n:'Café'}};
const LOOT=[['gun','pistola',5],['gun','subfusil',4],['gun','escopeta',4],['gun','rifle',2],['gun','cohetes',2],['gun','soplete',2],['mel','tubo',3],['mel','machete',3],['mel','silla',3],['mel','guitarra',2],['nade','granada',4],['nade','molotov',3],['nade','mina',2],['nade','chicle',2],['nade','racimo',2],['gun','magnum',3],['gun','ametralladora',2],['gun','ballesta',3],['gun','canicas',3],['gun','colmena',2],['gun','congelador',2],['gun','sandias',2],['gun','aire',2],['mel','bate',3],['mel','mazo',2],['mel','sarten',2],['mel','motosierra',2],['gun','laser',2],['gun','recortada',3],['gun','discos',3],['gun','bumeran',3],['gun','gallinas',2],['mel','sable',3],['mel','chacos',3],['mel','pez',2],['mel','paraguas',3],['mel','ancla',2],['nade','hielo',2],['nade','pato',2],['hp','torta',15],['hp','chile',9],['hp','cafe',8]];
/* Mapas sin huecos mortales: al agua se nada, la lava rebota y los callejones tienen suelo. */
const MAPS=[
 {n:'Azoteas',kill:1100,solids:[[-40,620,520,400],[600,700,400,300],[1120,620,520,400],[480,800,120,220],[1000,800,120,220]],
  plats:[[140,490,220],[690,560,220],[1240,490,220],[420,380,200],[980,380,200],[700,270,200],[30,360,130],[1440,360,130]],ladders:[[800,560,700],[250,490,620],[1350,490,620]],movers:[]},
 {n:'Astillero',kill:1100,liquid:['#1f7f8c','#8fe6da',862],solids:[[-40,740,560,300],[1080,740,560,300],[620,780,360,50],[140,640,200,100],[1260,640,200,100]],
  plats:[[360,610,220],[1020,610,220],[620,500,360],[200,510,200],[1200,510,200],[520,380,160],[920,380,160],[700,260,200]],ladders:[[800,500,780]],movers:[{x:18,y:500,w:100,ax:0,ay:190,s:.7},{x:1482,y:500,w:100,ax:0,ay:190,s:.7,ph:3}]},
 {n:'Tren de carga',kill:1100,train:1,solids:[[-40,660,520,110],[560,660,480,110],[1120,660,520,110],[480,736,80,18],[1040,736,80,18]],
  plats:[[120,530,280],[640,530,320],[1200,530,280],[420,410,200],[980,410,200],[680,290,240]],ladders:[[260,530,660],[1340,530,660]],movers:[]},
 {n:'Fundición',kill:1100,lava:1,liquid:['#ff5a1f','#ffd34d',835],solids:[[-40,700,460,300],[1180,700,460,300],[540,640,520,60]],
  plats:[[120,570,240],[1240,570,240],[440,520,200],[960,520,200],[700,400,200],[160,440,200],[1240,440,200],[420,330,160],[1020,330,160]],ladders:[[800,400,640]],movers:[{x:740,y:790,w:120,ax:300,ay:0,s:.6}]},
 {n:'Arena',kill:1100,arena:1,solids:[[-40,780,1680,240],[500,690,600,90]],
  plats:[[60,650,260],[1280,650,260],[120,520,240],[1240,520,240],[640,430,320],[400,560,140],[1060,560,140],[330,390,170],[1100,390,170]],ladders:[[800,430,690]],movers:[]},
 /* arenas de 1 contra 1: lim son los bordes de la pista */
 {n:'Callejón',duel:1,rule:'punos',kill:1100,lim:[330,1270],sp:[620,980],solids:[[-40,740,1680,300]],plats:[],ladders:[],movers:[]},
 {n:'Playa',duel:1,rule:'punos',kill:1100,lim:[300,1300],sp:[620,980],solids:[[-40,740,1680,300]],plats:[],ladders:[],movers:[]},
 {n:'Bodega',duel:1,rule:'armas',kill:1100,lim:[290,1310],sp:[420,1180],solids:[[-40,740,1680,300]],plats:[[470,610,190],[940,610,190],[690,490,220]],ladders:[[800,490,740]],movers:[]},
 {n:'Cantina',duel:1,rule:'armas',kill:1100,lim:[290,1310],sp:[400,1200],solids:[[-40,740,1680,300],[690,680,220,60]],plats:[[380,600,190],[1030,600,190],[680,470,240]],ladders:[],movers:[]}];
const DIFF=[{re:.75,er:.24,hit:.65,dm:.65},{re:.42,er:.12,hit:.42,dm:.85},{re:.2,er:.05,hit:.27,dm:1}];

/* ---------- ajustes ---------- */
const ACT=[['l','Izquierda'],['r','Derecha'],['u','Arriba / subir'],['d','Agacharse'],['hit','Golpe'],['shoot','Disparar'],['nade','Lanzar / agarrar'],['roll','Rodar'],['block','Cubrirse'],['jump','Saltar'],['kick','Patada'],['drop','Soltar arma'],['trans','Transformarse']];
const DEFK=()=>[{l:['KeyA'],r:['KeyD'],u:['KeyW'],d:['KeyS'],jump:['Space'],hit:['KeyF'],kick:['KeyG'],shoot:['KeyH'],nade:['KeyY'],roll:['KeyR'],block:['KeyT'],drop:['KeyQ'],trans:['KeyE']},
 {l:['ArrowLeft'],r:['ArrowRight'],u:['ArrowUp'],d:['ArrowDown'],jump:['ShiftRight','Numpad0'],hit:['KeyK','Numpad1'],kick:['KeyL','Numpad2'],shoot:['Semicolon','Numpad3'],nade:['KeyP','Numpad6'],roll:['KeyO','Numpad5'],block:['KeyI','Numpad4'],drop:['KeyU','NumpadDecimal'],trans:['KeyJ','NumpadEnter']}];
/* lang: idioma · tut: 1 cuando ya jugó su primera pelea guiada */
/* en CrazyGames el progreso va a la cuenta del jugador; fuera, a este navegador */
const store={get D(){return window.CG_SDK&&window.CG_SDK.data},getItem(k){if(this.D)try{return this.D.getItem(k)}catch(e){}try{return localStorage.getItem(k)}catch(e){return null}},setItem(k,v){if(this.D)try{this.D.setItem(k,v);return}catch(e){}try{localStorage.setItem(k,v)}catch(e){}}};
let cfg={rule:'todo',mode:'duelo',players:2,bots:2,diff:1,map:-1,rounds:5,ch:[0,1,2,3],snd:true,mus:true,shk:true,gore:false,dig:0,user:'',lang:'en',tut:0,chat:true,chatOn:innerWidth>1000,best:0,cam:1,mod:0,modt:25,modx:[],fr:[]},keys=DEFK();
try{Object.assign(cfg,JSON.parse(store.getItem('trifulca')||'{}'));const k=JSON.parse(store.getItem('trifulca-k2')||'null');if(k&&k.length===2)keys=k.map((x,i)=>({...DEFK()[i],...x}))}catch(e){}
{const a=Array.isArray(cfg.ch)?cfg.ch:[],u=[];for(let i=0;i<4;i++){let c=(a[i]??i)&7;while(u.includes(c))c=(c+1)%8;u.push(c)}cfg.ch=u}
if(!Array.isArray(cfg.modx))cfg.modx=[];
const save=()=>{try{store.setItem('trifulca',JSON.stringify(cfg));store.setItem('trifulca-k2',JSON.stringify(keys))}catch(e){}};
const keyName=c=>({ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Semicolon:'Ñ',Space:'Espacio',Comma:',',Period:'.',Slash:'-',ShiftRight:'Mayús der.',ShiftLeft:'Mayús izq.',NumpadDecimal:'Num .',NumpadEnter:'Num Intro'}[c]||c.replace('Key','').replace('Digit','').replace('Numpad','Num '));

