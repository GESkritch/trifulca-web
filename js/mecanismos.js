/* Mapas interactivos: mecanismos que responden a los jugadores. Los que van por reloj (prensa, ventilador, láser)
   dependen solo de `time`, así que todos los equipos los ven igual; los que se activan guardan `st` (segundos que
   les quedan) y viajan por la red. x es siempre el centro.
   boton: se golpea o se le dispara · placa: se pisa · resorte · cinta · prensa · vent · portal · canon (agáchate) · puas · laser · trampa */
MAPS.push(
 {n:'Fábrica',kill:1100,solids:[[-40,740,1680,300],[640,660,320,80]],
  plats:[[70,610,200],[1330,610,200],[500,525,220],[880,525,220],[90,475,200],[1310,475,200],[680,390,240]],ladders:[],movers:[],
  gear:[{t:'cinta',x:320,y:740,w:560,v:150},{t:'cinta',x:1280,y:740,w:560,v:-150},{t:'prensa',x:400,y:740,y0:270,per:7,ph:0},{t:'prensa',x:1200,y:740,y0:270,per:7,ph:3.5},{t:'boton',x:800,y:660,a:'cinta',d:8,cd:12}]},
 {n:'Feria',kill:1100,solids:[[-40,740,1680,300]],
  plats:[[330,610,160],[1110,610,160],[140,480,220],[1240,480,220],[50,345,190],[1360,345,190]],ladders:[],
  movers:[0,1,2,3,4,5].map(k=>({x:755,y:420,w:90,ax:190,ay:190,s:.55,ph:k*Math.PI/3,cir:1})),
  gear:[{t:'rueda',x:800,y:427,r:190},{t:'resorte',x:270,y:740,w:80},{t:'resorte',x:1330,y:740,w:80},{t:'canon',x:80,y:740,dir:1},{t:'canon',x:1520,y:740,dir:-1},{t:'boton',x:800,y:740,a:'premio',d:.4,cd:14}]},
 {n:'Templo',kill:1100,solids:[[-40,720,640,300],[1000,720,640,300],[600,880,400,140]],
  plats:[[250,590,200],[1150,590,200],[480,460,220],[900,460,220],[690,330,220],[40,500,150],[1410,500,150],[30,365,170],[1400,365,170]],ladders:[],movers:[],
  gear:[{t:'trampa',x:800,y:720,w:400},{t:'puas',x:800,y:880,w:396},{t:'boton',x:350,y:590,a:'trampa',d:3,cd:9},{t:'boton',x:1250,y:590,a:'trampa',d:3,cd:9},
   {t:'portal',x:40,y:720,c:0},{t:'portal',x:1485,y:365,c:0},{t:'portal',x:1560,y:720,c:1},{t:'portal',x:115,y:365,c:1},{t:'placa',x:520,y:720,dir:1,cd:5},{t:'placa',x:1080,y:720,dir:-1,cd:5}]},
 {n:'Estación espacial',kill:1100,solids:[[-40,760,600,300],[1040,760,600,300],[560,860,480,60]],
  plats:[[120,630,220],[1260,630,220],[60,500,200],[1340,500,200],[370,500,170],[1060,500,170],[300,370,200],[1100,370,200],[690,400,220]],ladders:[],movers:[],
  gear:[{t:'vent',x:800,y:860,y0:250,w:420,per:9,on:6},{t:'boton',x:160,y:760,a:'gravedad',d:8,cd:16},{t:'boton',x:1440,y:760,a:'gravedad',d:8,cd:16},{t:'laser',x:300,y:715,w:520,per:10,ph:0},{t:'laser',x:1300,y:715,w:520,per:10,ph:5}]},
 {n:'Dojo',duel:1,kill:1100,lim:[290,1310],sp:[600,1000],solids:[[-40,740,1680,300]],plats:[[440,600,170],[990,600,170]],ladders:[],movers:[],
  gear:[{t:'resorte',x:345,y:740,w:70},{t:'resorte',x:1255,y:740,w:70},{t:'boton',x:800,y:740,a:'gong',d:1,cd:11}]});
let gear=[],trapB=[];
const CD0=g=>g.t==='boton'||g.t==='placa',PINK=['#35d0ba','#ff9d1c'];
function gearLoad(){gear=(M.gear||[]).map(g=>({...g,st:0,wait:0}));trapB=[]}
const traps=()=>gear.filter(g=>g.t==='trampa'&&!act('trampa')).map(g=>g.pl||(g.pl={x:g.x-g.w/2,y:g.y,w:g.w}));
const act=a=>gear.some(g=>g.a===a&&g.st>0),gravK=()=>act('gravedad')?.36:mdOn('luna')?.48:mdOn('pesado')?1.45:1;
/* ¿queda algo debajo? suelo sin romper, o una plataforma (esas no se rompen) */
const held=g=>!dig||terrAt(g.x,g.y+3)||M.st.some(p=>g.x>p.x&&g.x<p.x+p.w&&Math.abs(p.y-g.y)<4);
const beltV=g=>g.v*(act('cinta')?-1.9:1);
const windOn=g=>(time%g.per)<g.on;
/* prensa: 0 arriba … 1 abajo; w avisa que va a caer */
function press(g){const q=(time+g.ph)%g.per,a=g.per-2.3;return q<a?{k:0}:q<a+.9?{k:0,w:1}:q<a+1.02?{k:(q-a-.9)/.12,hit:1}:q<a+1.45?{k:1,hit:q<a+1.1}:{k:1-(q-a-1.45)/.85}}
const beam=g=>{const q=(time+g.ph)%g.per;return q>g.per-1?2:q>g.per-2.2?1:0};
function fireGear(g,f){if(guest()||g.wait>0||!held(g))return;g.st=g.d||.3;g.wait=g.cd;for(const o of gear)if(o!==g&&o.a&&o.a===g.a)o.wait=g.cd;sfx(g.a==='gong'||g.a==='premio'?'bell':'beep');part(g.x,g.y-20,10,['#ffe45c','#fff'],240,{shape:2,g:0,life:.6});
 if(g.t==='placa'){for(let i=0;i<3;i++)shots.push({u:nid(),x:g.dir>0?20:W-20,y:g.y-20-i*17,tx:0,ty:0,vx:g.dir*(1150-i*90),vy:0,f,w:GUN.dardo,gun:'dardo',t:0,life:1.6,hit:new Set,skip:[],a:0});sfx('ballesta');pop(g.x,g.y-50,'¡Dardos!','#ffe45c')}
 else if(g.a==='premio'){pop(g.x,g.y-110,'¡Premio!','#ffe45c');for(let i=0;i<3;i++){const l=i===1&&rul()!=='punos'?loot():['hp','torta'],it=mkItem(...l,g.x+(i-1)*260+rnd(-60,60),-30);it.para=1;items.push(it)}}
 else if(g.a==='gong'){pop(g.x,g.y-110,'¡Cuidado arriba!','#ff8a7a');if(crates.length<12)for(let i=0;i<3;i++){const c=mkCrate(rnd(M.lim[0]+60,M.lim[1]-60),-40-i*90,pick([0,0,3,1]));crates.push(c);c.src=f;c.srcT=2}}
 else pop(g.x,g.y-90,g.a==='trampa'?'¡Trampa abierta!':g.a==='gravedad'?'¡Gravedad baja!':'¡Cintas al revés!','#ffe45c')}
/* golpe o disparo contra un botón */
function gearBox(a,b,y0,y1,f){let n=0;for(const g of gear)if(g.t==='boton'&&!(g.wait>0)&&g.x+16>a&&g.x-16<b&&g.y>y0&&g.y-46<y1){fireGear(g,f);n=1}return n}
/* mecanismos sobre un luchador vivo; también lo usa la predicción del invitado */
function gearF(f,dt){if(!gear.length||f.dead||f.cl)return;if(f.pT>0)f.pT-=dt;if(f.lzT>0)f.lzT-=dt;
 for(const g of gear){const dx=Math.abs(f.x-g.x),on=f.ground&&Math.abs(f.y-g.y)<4;
  if(g.t==='cinta'){if(on&&dx<g.w/2&&held({x:f.x,y:g.y})){const x=f.x+beltV(g)*dt;if(!inSolid(x+Math.sign(beltV(g))*14,f.y-6))f.x=clamp(x,14,W-14)}}
  else if(g.t==='resorte'){if(on&&dx<g.w/2&&!f.inp.d&&held(g)){f.vy=-1080;f.ground=null;f.coy=0;f.jumped=0;f.climb=null;f.sq=.25;g.b=.25;own(f,()=>sfx('boing'))}}
  else if(g.t==='canon'){if(on&&dx<26&&f.inp.d&&!f.pv.d0&&f.stun<=0&&f.ko<=0){f.vx=g.dir*1500;f.vy=-900;f.ground=null;f.coy=0;f.jumped=0;f.crouch=false;f.y-=30;f.fly=.5;f.face=g.dir;g.b=.3;own(f,()=>{sfx('sandias');part(g.x+g.dir*30,g.y-50,14,['#fff3c4','#8d9aa6'],320,{g:-60,r:1.6})})}}
  else if(g.t==='vent'){if(windOn(g)&&dx<g.w/2&&f.y>g.y0&&f.y<=g.y+4){f.vy=Math.max(f.vy-(G*gravK()+900)*dt,-430);if(f.vy<-60)f.ground=null}}
  else if(g.t==='portal'){if(!(f.pT>0)&&dx<20&&Math.abs(f.y-g.y)<34&&f.ko<=0){const o=gear.find(o=>o!==g&&o.t==='portal'&&o.c===g.c);if(!held(g)||!held(o))continue;f.pT=1.1;own(f,()=>{sfx('onda');part(f.x,f.y-28,12,[PINK[g.c],'#fff'],200,{g:0,shape:2,life:.6})});f.x=o.x;f.y=o.y-(g.y-f.y>2?g.y-f.y:0)-1;f.climb=null;f.dash=0;own(f,()=>part(f.x,f.y-28,12,[PINK[g.c],'#fff'],200,{g:0,shape:2,life:.6}))}}
  else if(g.t==='puas'){if(f.y>g.y-6&&dx<g.w/2){f.y=g.y-6;f.vy=-930;f.ground=null;f.climb=null;f.atk=null;if(!guest()&&!(f.lavaT>0)){f.lavaT=.35;f.inv=0;hurt(f,28,f.hitT>0?f.hitBy:null,0,0,0,'púas');sfx('corte')}}}
  else if(guest())continue;
  else if(g.t==='prensa'){const p=press(g),b=lerp(g.y0,g.y,p.k);if(p.hit&&dx<62&&f.y<=g.y+4&&f.y>g.y0&&b>f.y-f.h)hurt(f,46,f.hitT>0?f.hitBy:null,(f.x<g.x?-1:1)*560,-260,1,'prensa')}
  else if(g.t==='laser'){if(beam(g)===2&&dx<g.w/2&&!(f.lzT>0)&&f.y>g.y&&f.y-f.h*f.scale<g.y){f.lzT=.9;hurt(f,20,f.hitT>0?f.hitBy:null,0,-300,1,'láser')}}
  else if(g.t==='placa'){if(on&&dx<22)fireGear(g,f)}
  else if(g.t==='boton'&&f.human===undefined&&!demo()&&dx<44&&Math.abs(f.y-g.y)<20&&Math.random()<dt*.5)fireGear(g,f)}}
/* una vez por paso */
function gearStep(dt){for(const g of gear){if(g.st>0)g.st-=dt;if(g.wait>0)g.wait-=dt;if(g.b>0)g.b-=dt;
  if(g.t==='prensa'){const p=press(g);if(p.k===1&&!g.dn){g.dn=1;quiet(()=>sfx('boom'));if(held(g)){shake=Math.max(shake,7);quiet(()=>part(g.x,g.y,10,['#c7ccd1','#ffe45c'],300,{shape:1,vy:-80}))}if(!guest())for(const c of[...crates])if(!c.held&&Math.abs(c.x-g.x)<70&&c.y>g.y0&&c.y<g.y+10)hitCrate(c,60,null)}if(p.k<1&&!p.hit)g.dn=0}
  if(g.t==='laser'){const q=beam(g);if(q===2&&g.q!==2)quiet(()=>sfx('laser'));g.q=q}
  if(g.t==='trampa'&&eng&&window.Matter&&!guest()){const o=act('trampa')?1:0;if(!g.bd){g.bd=Matter.Bodies.rectangle(g.x,g.y+7,g.w,14,{isStatic:true,friction:.7});Matter.Composite.add(eng.world,g.bd);g.o=0}if(o!==g.o){g.o=o;Matter.Body.setPosition(g.bd,{x:g.x,y:g.y+7+(o?5000:0)});for(const c of crates)if(c.b)Matter.Sleeping.set(c.b,false)}}}}
/* balas: activan botones y cruzan portales */
function gearShot(s){for(const g of gear){if(g.t==='boton'&&!guest()&&!(g.wait>0)&&Math.abs(s.x-g.x)<18&&s.y<g.y&&s.y>g.y-48)fireGear(g,s.f);
  if(g.t==='portal'&&!(s.pT>s.t)&&Math.abs(s.x-g.x)<14&&s.y<g.y&&s.y>g.y-66){const o=gear.find(o=>o!==g&&o.t==='portal'&&o.c===g.c);if(!held(g)||!held(o))continue;s.pT=s.t+.5;s.y+=o.y-g.y;s.x=o.x;break}}}
function drawGear(X,Y,R){for(const g of gear){const x=X(g.x),y=Y(g.y),I=theme.ink;if(g.t!=='cinta'&&g.t!=='rueda'&&g.t!=='vent'&&g.t!=='trampa'&&g.t!=='puas'&&g.t!=='laser'&&g.t!=='prensa'&&!held(g))continue;
  if(g.t==='cinta'){const w=g.w/2,v=beltV(g),o=((time*v/2%12)+12)%12;for(let a=0;a<w;a+=1){const px=x-w/2+a;if(dig&&!terrAt(g.x-g.w/2+a*2+1,g.y+3))continue;R((a-o+120)%12<5?'#ffc233':'#2b2430',px,y,1,4);R('#5d6a76',px,y+4,1,2)}if(act('cinta'))for(let k=-2;k<=2;k++)if(!dig||terrAt(g.x+k*80,g.y+3))R('#e2372b',x+k*40,y-2,4,2)}
  else if(g.t==='resorte'){const h=g.b>0?14:7,w=g.w/2;R(I,x-w/2-1,y-h-1,w+2,6);R('#e2372b',x-w/2,y-h,w,4);R('#ff8a7a',x-w/2,y-h,w,1);for(let k=-2;k<=2;k++)R('#c7ccd1',x+k*7,y-h+5,2,h-5)}
  else if(g.t==='canon'){const d=g.dir,r=g.b>0?3:0;for(let k=0;k<22;k++)R(k>17?'#ffe45c':'#33404a',x+d*(k-8-r)-7,y-14-k*.75,14,12);R('#5d6a76',x-10,y-9,20,9);disc(b,x-7,y-4,5,'#8a5427');disc(b,x+7,y-4,5,'#8a5427');if(time*2%2<1)R('#ffe45c',x-1,y-46,3,5),R('#ffe45c',x-3,y-42,7,2)}
  else if(g.t==='boton'){const rdy=!(g.wait>0),c=rdy?(time*4%2<1?'#ff5a4a':'#e2372b'):'#5b2531';if(g.a==='gong'){R(I,x-15,y-46,2,46);R(I,x+13,y-46,2,46);R(I,x-17,y-48,34,3);disc(b,x+(rdy?0:Math.sin(time*40)*1.5),y-28,12,I);disc(b,x+(rdy?0:Math.sin(time*40)*1.5),y-28,11,rdy?'#ffc233':'#8a6a2b');disc(b,x,y-28,5,rdy?'#ffe98a':'#6b5220')}
   else{R(I,x-8,y-23,16,23);R('#aab4bb',x-7,y-22,14,22);R('#6b727c',x+4,y-22,3,22);disc(b,x,y-14,6,I);disc(b,x,y-14,5,c);if(rdy)R('#ffd0c8',x-3,y-18,2,2);if(g.a==='premio'){R(I,x-3,y-80,7,57);R('#1fa7c9',x-2,y-79,5,56);disc(b,x,y-83,6,'#ffe45c');R('#fff',x-2,y-26-(g.st>0?50:0),5,3)}}}
  else if(g.t==='placa'){const d=g.wait>0;R(I,x-13,y-3+(d?2:0),26,3);R(d?'#8a5427':'#ffc233',x-12,y-2+(d?1:0),24,2)}
  else if(g.t==='portal'){const c=PINK[g.c];for(let r=0;r<3;r++)for(let a=0;a<TAU;a+=.16){const q=a+time*(r%2?3:-3);R(r===1?'#ffffff':c,x+Math.cos(q)*(11-r*2.4),y-17+Math.sin(q)*(17-r*3.4),2,2)}b.globalAlpha=.3;for(let k=-13;k<=13;k++){const w=Math.sqrt(1-(k/14)**2)*8;R(c,x-w,y-17+k,w*2,1)}b.globalAlpha=1}
  else if(g.t==='puas'){for(let a=-g.w/4;a<g.w/4-6;a+=8)for(let k=0;k<11;k++)R(k<3?'#ffffff':'#aab4bb',x+a+4-k*.36,y-11+k,1+k*.72,1)}
  else if(g.t==='trampa'){const w=g.w/2,o=act('trampa');if(!o){R(I,x-w/2,y-1,w,9);for(let a=0;a<w;a+=20){R('#b98a4a',x-w/2+a,y,19,6);R('#e0b878',x-w/2+a,y,19,1)}R(I,x-1,y,2,7)}else for(const s of[-1,1]){R(I,x+s*w/2-3,y,6,60);R('#b98a4a',x+s*w/2-2,y,4,58)}}
  else if(g.t==='rueda'){const r=g.r/2;for(let a=0;a<TAU;a+=.012)R('#ffb020',x+Math.cos(a)*r,y+Math.sin(a)*r,2,2);for(let k=0;k<6;k++){const a=time*.55+k*Math.PI/3;for(let q=8;q<r;q+=2)R('#8f4a6a',x+Math.sin(a)*q,y+Math.cos(a)*q,2,2)}disc(b,x,y,8,I);disc(b,x,y,6,'#ffe45c');for(const s of[-1,1])for(let q=0;q<157;q++)R('#5b2a5c',x+s*q*.36,y+q,3,1);for(let k=0;k<24;k++){const a=k/24*TAU;R((k+(time*5|0))%3?'#fff1dc':'#ff6f9f',x+Math.cos(a)*r-1,y+Math.sin(a)*r-1,3,3)}}
  else if(g.t==='vent'){const w=g.w/2,on=windOn(g);R(I,x-w/2,y-5,w,6);for(let k=0;k<5;k++){const c=x-w/2+w*(k+.5)/5,q=on?Math.cos(time*30+k)*16:12;R('#8d9aa6',c-Math.abs(q),y-4,Math.abs(q)*2,3);R('#ffc233',c-2,y-5,4,4)}if(on){b.globalAlpha=.45;for(let i=0;i<46;i++){const px=x-w/2+(i*37%w),hh=(g.y-g.y0)/2,py=y-((i*53+time*260)%hh);R('#d8f6ff',px,py,1,9)}b.globalAlpha=1}}
  else if(g.t==='laser'){const w=g.w/2,q=beam(g);for(const s of[-1,1]){R(I,x+s*w/2-4,y-6,8,26);R('#5d6a76',x+s*w/2-3,y-5,6,24);R(q?'#ff3b2f':'#3f9a48',x+s*w/2-2,y-2,4,4)}if(q===1&&time*16%2<1){b.globalAlpha=.6;R('#ff8a7a',x-w/2,y,w,1);b.globalAlpha=1}if(q===2){R('#ff3b2f',x-w/2,y-2,w,5);R('#ffffff',x-w/2,y,w,1)}}
  else if(g.t==='prensa'){const p=press(g),by=Y(lerp(g.y0,g.y,p.k)),j=p.w?Math.round(Math.sin(time*60)):0,top=Y(g.y0)-34;R(I,x-7+j,top-300,14,by-top+276);R('#8d9aa6',x-5+j,top-300,10,by-top+276);R('#c7ccd1',x-4+j,top-300,2,by-top+276);R(I,x-31+j,by-26,62,26);R('#5d6a76',x-30+j,by-25,60,24);R('#93a1ab',x-30+j,by-25,60,3);for(let a=0;a<60;a++)R(((a+(p.w?time*30|0:0))/6|0)%2?'#2b2430':'#ffc233',x-30+a+j,by-7,1,6);if(p.w)R('#ff3b2f',x-3,by-20,6,5)}}}
/* red: lo que queda de cada mecanismo que se activa */
function gearWrite(w){const L=gear.filter(CD0);w.u8(L.length);for(const g of L){w.u8(g.st>0?g.st*20:0);w.u8(g.wait>0?1:0)}}
function gearRead(q,c){const L=gear.filter(CD0);for(let i=0;i<c;i++){const s=q.u8()/20,r=q.u8(),g=L[i];if(!g)continue;if(Math.abs((g.st>0?g.st:0)-s)>.25)g.st=s;g.wait=r?1e3:0}}

/* ---------- fondos ---------- */
const GTH=[{sky:['#1c2430','#26313d','#34424c','#46535a','#5d6460'],far:'#2b3742',mid:'#1f2932',wall:'#6b727c',dk:'#535a64',lt:'#8d949d',top:'#b5bcc0',plank:'#d08a38',ink:'#10151c'},
 {sky:['#251447','#4b2070','#8a3385','#d5557a','#ff9d6a'],far:'#5a2a6b',mid:'#3a1a4f',wall:'#8a5a9a',dk:'#6b4279',lt:'#ab7aba',top:'#8df05c',plank:'#ff6f9f',ink:'#1c0c28'},
 {sky:['#14302b','#1f4a3a','#356b48','#6b9a58','#c7d98a'],far:'#2b5a46',mid:'#1d4034',wall:'#a3865a',dk:'#806843',lt:'#c4a878',top:'#6fae4a',plank:'#b98a4a',ink:'#12201a'},
 {sky:['#04050f','#080b1e','#0e1430','#161c44','#222a5c'],far:'#1a2246',mid:'#222b45',wall:'#7f8ba3',dk:'#657089',lt:'#a3aec4',top:'#dbe4f2',plank:'#5a86c9',ink:'#070914'},
 {sky:['#2a0f14','#47181c','#6d2624','#96382b','#c9573a'],far:'#5a1f20',mid:'#3a1517',wall:'#8a4f32',dk:'#6b3a24',lt:'#ab6b45',top:'#d9a55b',plank:'#a8322b',ink:'#1a0a0c'}];
function paintGearMap(i,f,m,R){const T=theme;
 if(i===9){for(let x=0;x<BW;x+=96){R(f,T.far,x+8,90,14,380);R(f,tn(T.far,1.25),x+10,90,3,380);R(f,'#7f9aa0',x+34,130,48,60);for(let k=0;k<3;k++)R(f,T.far,x+34,144+k*16,48,3);R(f,T.far,x+56,130,3,60)}for(let k=0;k<3;k++)R(f,T.far,0,100+k*64,BW,7);
  for(let x=20;x<BW;x+=240){R(m,T.mid,x,250,120,220);R(m,tn(T.mid,1.4),x,250,120,4);disc(m,x+60,310,34,tn(T.mid,1.6));disc(m,x+60,310,24,T.mid);for(let k=0;k<8;k++){const a=k*Math.PI/4;R(m,tn(T.mid,1.6),x+56+Math.cos(a)*36,306+Math.sin(a)*36,9,9)}disc(m,x+60,310,8,'#ffc233');R(m,'#c4602a',x+140,180,16,290);R(m,'#e8895a',x+143,180,3,290);R(m,'#c4602a',x+140,230,80,14);for(let y=200;y<440;y+=50)R(m,T.ink,x+137,y,22,5);R(m,'#3f9a48',x+14,270,8,8);R(m,'#e2372b',x+28,270,8,8)}}
 if(i===10){for(let k=0;k<90;k++)R(f,'#ffe9c4',hi(0,BW),hi(5,170),1,1);disc(f,760,90,26,'#fff3cf');for(let x=0;x<BW;x+=160){for(let y=0;y<110;y++){const w=8+y*.62;for(let a=0;a<w*2;a+=1)R(f,((a-w)/w*4+20|0)%2?'#8f3a7a':'#c9587f',x+80-w+a,250+y,1,1)}R(f,'#ffe45c',x+79,232,2,18);R(f,'#35d0ba',x+81,232,12,7);R(f,T.far,x+14,360,132,110)}
  for(let x=0;x<BW;x+=192){R(m,T.mid,x+20,330,120,140);for(let a=0;a<120;a+=15)R(m,(a/15)%2?'#fff1dc':'#e2372b',x+20+a,318,15,20);R(m,'#1c0c28',x+32,346,96,34);for(let k=0;k<5;k++)disc(m,x+42+k*19,358,6,['#ff6f9f','#35d0ba','#ffe45c','#8df05c','#c79bff'][k]);R(m,T.ink,x+166,250,3,220);disc(m,x+167,246,6,'#ffe45c')}for(let x=0;x<BW;x++){const t=x%96/96,y=268+Math.round(46*t*(1-t));R(m,T.ink,x,y,1,1);if(x%12<3)R(m,['#ffe45c','#ff6f9f','#8ff0e0'][(x/12|0)%3],x,y+1,3,3)}}
 if(i===11){disc(f,300,110,30,'#f4ffd0');for(let x=0;x<BW;x+=320)for(let k=0;k<7;k++){const w=230-k*30;R(f,tn(T.far,1+k*.05),x+160-w/2,340-k*30,w,31);R(f,tn(T.far,1.35),x+160-w/2,340-k*30,w,3)}for(let x=0;x<BW;x+=320){R(f,T.ink,x+148,136,24,26);R(f,T.far,0,371,BW,100)}
  for(let x=0;x<BW;x+=160){R(m,T.mid,x+20,110,26,360);R(m,tn(T.mid,1.3),x+23,110,4,360);for(let y=130;y<440;y+=34)R(m,T.ink,x+20,y,26,2);R(m,T.mid,x+12,100,42,14);for(let k=0;k<9;k++){const y=100+k*9+hi(0,6);R(m,'#3f7a45',x+60+Math.sin(k)*4,y,5,8);R(m,'#5a9a50',x+61+Math.sin(k)*4,y,2,4)}disc(m,x+110,420,34,'#2b5a3a');disc(m,x+90,432,26,'#356b42');R(m,'#7a6a48',x+74,250,40,50);R(m,T.ink,x+82,262,8,8);R(m,T.ink,x+98,262,8,8);R(m,T.ink,x+84,284,20,5)}}
 if(i===12){for(let k=0;k<260;k++)R(f,pick2(['#fff','#8fb8ff','#ffe9c4']),hi(0,BW),hi(0,BH),1,1);disc(f,650,200,90,'#2f6fb0');disc(f,640,190,80,'#3f8ac9');for(let k=0;k<26;k++)R(f,'#6fbf7a',hi(585,690),hi(140,250),hi(8,26),hi(3,9));disc(f,180,110,24,'#c9c4d9');disc(f,174,104,6,'#a39cb8');
  for(let x=0;x<BW;x+=192){R(m,T.mid,x,0,26,BH);R(m,tn(T.mid,1.4),x+2,0,3,BH);R(m,T.mid,x,60,192,18);R(m,T.mid,x,330,192,200);R(m,tn(T.mid,1.35),x,330,192,3);for(let k=0;k<5;k++)R(m,['#35d0ba','#ff6f5c','#ffe45c'][k%3],x+40+k*26,350,14,8);R(m,'#0e2a3a',x+44,370,100,40);for(let k=0;k<12;k++)R(m,'#35d0ba',x+48+k*8,400-hi(4,26),5,2);R(m,T.ink,x+8,120,10,30);R(m,'#ff6f5c',x+10,124,6,4)}}
 if(i===13){disc(f,480,170,62,'#ffcf8a');disc(f,480,170,54,'#ffe2ae');for(let x=0;x<BW;x+=6){const h=60+40*Math.sin(x*.011)+26*Math.sin(x*.029);R(f,T.far,x,330-h,6,h+140)}
  for(let x=0;x<BW;x+=160){R(m,T.mid,x,110,12,360);R(m,tn(T.mid,1.4),x+2,110,2,360);R(m,'#f4e6cf',x+22,170,58,220);R(m,'#f4e6cf',x+88,170,58,220);for(let k=0;k<5;k++){R(m,T.mid,x+20,170+k*52,130,4)}for(const a of[20,40,60,80,86,106,126,146])R(m,T.mid,x+a,170,3,212);R(m,'#a8322b',x+60,120,40,34);R(m,'#ffc233',x+60,118,40,3);R(m,'#ffc233',x+60,153,40,3);R(m,'#ffe9b0',x+74,130,12,14)}R(m,T.mid,0,100,BW,14);R(m,tn(T.mid,1.4),0,100,BW,2)}}
