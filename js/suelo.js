/* Suelo destruible (opción de la partida). Cada bloque de suelo se parte en celdas de unos 20×20 que aguantan
   HPC de daño. El anfitrión decide qué se rompe; los invitados reciben el mapa de celdas y solo lo repintan.
   Al romper, las celdas que quedan se vuelven a unir en rectángulos (solids), así que el resto del juego no cambia. */
const HPC=60,THICK=120;
let dig=false,terr=[],terB=[],terD=0;
const floorH=(y,h)=>dig?Math.min(h,THICK,H-10-y):h;
function terrLoad(){terB=[];terD=0;terr=dig?solids.map(s=>{const nx=Math.max(1,Math.round(s.w/20)),ny=Math.max(1,Math.round(s.h/20));return{x:s.x,y:s.y,w:s.w,h:s.h,nx,ny,cw:s.w/nx,ch:s.h/ny,deep:s.deep,hp:new Uint8Array(nx*ny).fill(HPC)}}):[];
 if(M.nodes)for(const n of M.nodes){n.off=0;if(n.y0!==undefined)n.y=n.y0}}
function terrAt(x,y){for(const t of terr)if(x>t.x&&x<t.x+t.w&&y>t.y&&y<t.y+t.h&&t.hp[((y-t.y)/t.ch|0)*t.nx+((x-t.x)/t.cw|0)])return true;return false}
/* celdas vivas → rectángulos: tramos por fila, unidos hacia abajo si coinciden */
function terrBuild(){solids=[];for(const t of terr){let open=[];for(let j=0;j<t.ny;j++){const row=[];for(let i=0;i<t.nx;){if(!t.hp[j*t.nx+i]){i++;continue}let k=i;while(k<t.nx&&t.hp[j*t.nx+k])k++;
   const o=open.find(o=>o.a===i&&o.b===k);if(o){o.h+=t.ch;row.push(o)}else{const q={a:i,b:k,x:t.x+i*t.cw,y:t.y+j*t.ch,w:(k-i)*t.cw,h:t.ch,solid:1};solids.push(q);row.push(q)}i=k}open=row}}}
/* golpea el suelo en un círculo; d de daño por celda */
function digAt(x,y,r,d){if(!dig||pred||guest())return;const cut=[];
 for(const t of terr){if(x+r<t.x||x-r>t.x+t.w||y+r<t.y||y-r>t.y+t.h)continue;
  for(let j=Math.max(0,(y-r-t.y)/t.ch|0);j<t.ny&&t.y+j*t.ch<y+r;j++)for(let i=Math.max(0,(x-r-t.x)/t.cw|0);i<t.nx&&t.x+i*t.cw<x+r;i++){const k=j*t.nx+i;if(!t.hp[k]||Math.hypot(t.x+(i+.5)*t.cw-x,t.y+(j+.5)*t.ch-y)>r)continue;
   t.hp[k]=Math.max(0,t.hp[k]-d);if(!t.hp[k])cut.push([t,i,j]);else terrCrack(t,i,j)}}
 if(cut.length)terrCut(cut)}
const cellPx=(t,i,j)=>{const x=Math.round(LX+(t.x+i*t.cw)/2),y=Math.round(LY+(t.y+j*t.ch)/2);return[x,y,Math.round(LX+(t.x+(i+1)*t.cw)/2)-x,Math.round(LY+(t.y+(j+1)*t.ch)/2)-y]};
function terrCrack(t,i,j){const[x,y,w,h]=cellPx(t,i,j);worldX.fillStyle='rgba(20,8,18,.55)';let a=x+rnd(w)|0;for(let k=0;k<h;k++){worldX.fillRect(a,y+k,1,1);if(Math.random()<.6)a=clamp(a+(Math.random()<.5?-1:1),x,x+w-1)}}
function terrCut(cells){
 for(const[t,i,j]of cells){let[x,y,w,h]=cellPx(t,i,j);if(!j){y-=2;h+=2}if(!i&&t.x>-40){x--;w++}if(i===t.nx-1&&t.x+t.w<W+40)w++;if(j===t.ny-1)h++;worldX.clearRect(x,y,w,h)}
 // borde irregular en lo que queda
 for(const[t,i,j]of cells)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=i+dx,b=j+dy;if(a<0||b<0||a>=t.nx||b>=t.ny||!t.hp[b*t.nx+a])continue;const[x,y,w,h]=cellPx(t,a,b);
  for(let k=0;k<(dx?h:w);k++){const n=Math.random()*2.6|0,px=dx?(dx>0?x+n:x+w-1-n):x+k,py=dy?(dy>0?y+n:y+h-1-n):y+k;
   if(n)worldX.clearRect(dx<0?px+1:dx?x:px,dy<0?py+1:dy?y:py,dx?n:1,dy?n:1);worldX.fillStyle=theme.ink;worldX.fillRect(px,py,1,1);worldX.fillStyle=theme.dk;worldX.fillRect(px+dx,py+dy,1,1)}}
 const C=[theme.wall,theme.dk,theme.lt,theme.top];quiet(()=>{for(let k=0;k<Math.min(9,cells.length);k++){const[t,i,j]=pick(cells);part(t.x+(i+.5)*t.cw,t.y+(j+.5)*t.ch,4,C,300,{shape:1,vy:-140,life:1.3})}});
 own({},()=>quiet(()=>sfx('crack')));terrBuild();terD=1;
 if(M.nodes){for(const n of M.nodes)if(!n.one&&!n.off&&!terrAt(n.x,n.y+3)){n.y0??=n.y;let y=n.y;while(y<n.y+45&&!terrAt(n.x,y+3))y+=5;if(y<n.y+45)n.y=y;else n.off=1}const L=M.nodes.filter(n=>!n.off);if(L.length)nodes=L}
 for(const b of bombs)if(b.st)b.st=0}
/* cuerpos rígidos de Matter: se rehacen una vez por paso si algo cambió */
function terrBodies(){if(!terD||!eng)return;terD=0;const{Composite,Bodies,Sleeping}=Matter;for(const b of terB)Composite.remove(eng.world,b);
 terB=solids.map(s=>Bodies.rectangle(s.x+s.w/2,s.y+s.h/2,s.w,s.h,{isStatic:true,friction:.7}));Composite.add(eng.world,terB);for(const c of crates)if(c.b)Sleeping.set(c.b,false)}
/* quien pasa al otro lado del suelo se muere */
const fellThrough=f=>dig&&terr.some(t=>t.deep&&f.x>t.x&&f.x<t.x+t.w&&f.y>t.y+t.h+(M.lava?8:46));
/* los bots saltan los huecos o frenan en el borde */
const footing=(x,y)=>{for(let d=2;d<150;d+=9)if(terrAt(x,y+d))return true;return plats.some(p=>x>p.x&&x<p.x+p.w&&p.y>y-6&&p.y<y+150)};
function holeGuard(f){const I=f.inp,s=I.r?1:I.l?-1:0;if(!dig||!f.ground||f.climb||!s)return;if(f.wall){I.jump=!f.pv.jump;return}
 const x=f.x+s*26;if(footing(x,f.y)||!terr.some(t=>t.deep&&x>t.x&&x<t.x+t.w))return;
 for(let d=60;d<=210;d+=30)if(footing(f.x+s*d,f.y-40)){I.d=0;I.jump=!f.pv.jump;return}I.l=I.r=false}
/* red: un bit por celda */
function terrWrite(w){w.u8(dig?1:0);for(const t of terr)for(let i=0;i<t.hp.length;i+=8){let b=0;for(let k=0;k<8;k++)if(t.hp[i+k])b|=1<<k;w.u8(b)}}
function terrRead(q,on){if(!on||!dig)return;const cut=[];for(const t of terr)for(let i=0;i<t.hp.length;i+=8){const b=q.u8();for(let k=0;k<8&&i+k<t.hp.length;k++)if(t.hp[i+k]&&!(b>>k&1)){t.hp[i+k]=0;cut.push([t,(i+k)%t.nx,(i+k)/t.nx|0])}}if(cut.length)terrCut(cut)}

/* ---------- parry ----------
   Cuenta cuadros desde que pulsas cubrirse: parW (combate.js) dice hasta cuál es perfecto (devuelve proyectiles y aturde)
   y hasta cuál es parry (no gasta guardia). PARP y PARN son los de los bots.
   Machacar el botón no sirve: hay que soltarlo PARCD segundos para que vuelva a contar. */
const PARP=1,PARN=3,PARCD=.25;
function parry(f,from){if(uaIs(f,'hierro'))return 2;if(!f.blk||from&&from!==f.face)return 0;const[p,n]=parW(f);return f.parX>0||f.parOk&&f.blkF<=p?2:f.parN>0||f.parOk&&f.blkF<=n?1:0}
function parFx(f,k,src){const x=f.x+f.face*18,y=f.y-36;
 if(k===2){f.sta=100;f.parCd=0;addFu(f,10);if(!(f.parX>0)){pop(f.x,f.y-78,'¡PARRY PERFECTO!','#ffe45c');sfx('perfecto');shake=Math.max(shake,8);if(state==='play')hs=.12;part(x,y,20,['#fff','#ffe45c','#8ff0e0'],460,{shape:2,g:0,life:.7})}f.parX=.12;
  if(src&&src!==f&&src.atk&&Math.abs(src.x-f.x)<110){src.atk=null;src.stun=.9;src.vx=-src.face*150;src.vy=Math.min(src.vy,0);src.lag=.3;f.lag=0;f.stun=0}}
 else{if(!(f.parN>0)){pop(f.x,f.y-74,'¡Parry!','#8ff0e0');sfx('parry');part(x,y,10,['#fff','#8ff0e0'],300,{shape:2,g:0,life:.5})}f.parN=.12;
  if(src&&src.atk&&(src.atk.k==='patada'||src.atk.k==='taladro')){src.vx=-src.face*260;src.vy=-200;src.atk=null}}}

/* ---------- desmembramiento (opción general, solo visual) ----------
   Al morir se sueltan uniones del muñeco. Bits: 1 cabeza, 2 y 4 brazos, 8 y 16 piernas. */
const LIMB={1:[0],2:[3,4],4:[5,6],8:[7,8],16:[9,10]},STUMP={1:1,2:1,4:1,8:2,16:2},CUTS=[1,2,4,8,16],BLOOD=['#c81e2c','#8e1220','#e8404a'];
const limbOf=i=>i===0?1:i===3||i===4?2:i===5||i===6?4:i===7||i===8?8:i>8?16:0;
function dismember(f){if(fatEnd(f))return;const h=f.how||'';if(!cfg.gore||demo()||f.y>H+100||!h||['caída','vacío','fuego','veneno','lava'].includes(h))return;
 const n=['explosión','definitiva','prensa','meteoro','megaonda','pirañas'].includes(h)?3+(Math.random()*3|0):['machete','sable','motosierra','escopeta','recortada','rifle','magnum','ancla','bumerán','lanzadiscos'].includes(h)?2:1;
 const L=[...CUTS].sort(()=>Math.random()-.5);if(n===2&&Math.random()<.6)L.unshift(...L.splice(L.indexOf(1),1));const R=f.rag;R.cut=0;for(const b of L.slice(0,n)){R.cut|=b;const vx=f.vx*.004+rnd(-5,5),vy=-rnd(3,9);for(const i of LIMB[b]){R.p[i].ox-=vx;R.p[i].oy-=vy}const s=R.p[STUMP[b]];quiet(()=>part(s.x,s.y,9,BLOOD,320,{vx:vx*30,vy:-120,life:1.2}))}
 R.bleed=1.6;quiet(()=>sfx('corte'))}
function bleed(f,dt){const R=f.rag;if(!(R.bleed>0))return;R.bleed-=dt;for(const b of CUTS)if(R.cut&b&&Math.random()<R.bleed*.4){const s=R.p[STUMP[b]],l=R.p[LIMB[b][0]];quiet(()=>{part(s.x,s.y,1,BLOOD,90,{life:1.1});part(l.x,l.y,1,BLOOD,70,{life:1.1})});
  if(worldX&&Math.random()<.5)for(const p of[s,l])if(p.y<H){worldX.fillStyle=pick(BLOOD);for(let k=0;k<4;k++)worldX.fillRect(LX+p.x/2+rnd(-6,6)|0,LY+p.y/2+rnd(0,7)|0,Math.random()<.3?2:1,1)}}}
