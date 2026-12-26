/* Movimientos con secuencia de direcciones, furia, reglas de combate y código secreto.
   En las listas, → es siempre "hacia el rival". Patada = disparar sin arma de fuego en la mano. */
const RU=['todo','punos','armas'],rul=()=>match&&match.tut?'todo':M&&M.rule||match&&match.rule||'todo';
/* [nombre, cómo, ataque que lo cumple en Práctica, variante] · → hacia el rival */
const MOVES=[
 ['Básicos'],['Golpes seguidos','golpe, golpe, golpe','puño',2],['Remate','golpe, golpe, patada','patadon',1],['Hachazo','golpe, patada, patada','hacha'],['Codazo','golpe, patada, golpe','codazo'],['Patada giratoria','patada, patada, patada','giro'],['Martillo','patada, patada, golpe','martillo'],
 ['Con dirección'],['Gancho','↑ + golpe','gancho'],['Patada luna','↑ + patada','luna'],['Barrida','↓ + patada','barrida'],['Embestida','→ → + golpe','embestida'],['Tijera','→ → + patada','tijera'],['Golpe cargado','mantén golpe y suelta','cargado'],['Patada cargada','mantén patada y suelta','demoledora'],
 ['En el aire'],['Golpe aéreo','golpe','aereo'],['Patada voladora','patada (una por salto)','patada'],['Cabezazo','↑ + golpe','cabezazo'],['Bicicleta','↑ + patada','bicicleta'],['Plancha','↓ + golpe','plancha'],['Taladro','↓ + patada','taladro'],['Agarre aéreo','cubrirse junto a un rival que está en el aire'],['Contraataque','golpe o patada mientras vuelas por un golpe'],['Salto de pared','saltar pegado a una pared'],['Patada de pared','patada en el aire, pegado a una pared','paredon'],
 ['Especiales'],['Onda','↓ → + golpe','onda'],['Cometa','↓ → + patada','cometa'],['Remolino','↓ ← + golpe','remolino'],['Sierra','↓ ← + patada','sierra'],['Cohetazo','→ ↓ ↘ + golpe','cohetazo'],['Volcán','→ ↓ ↘ + patada','volcan'],['Terremoto','↓ ↓ + golpe','terremoto'],['Meteoro','↓ ↓ + patada','meteoro'],['Ráfaga','→ ← → + golpe','rafaga'],['Paso sombra','→ ← → + patada','sombrazo'],['Suplex','← ↓ → + golpe, muy cerca','suplex'],['Cadena','← ↓ ↙ + golpe','cadena'],['Muro','← ↓ ↙ + patada','muro'],['Respiro','← ← + golpe','respiro'],['Voltereta','← ← + patada','voltereta'],['Vendaval','↓ ↑ + golpe','viento'],['Clones','↓ ↑ + patada','clon'],
 ['Defensa'],['Parry','toca cubrirse justo antes del golpe','*parry'],['Parry perfecto','cubrirse en el último instante','*pperf'],
 ['Al límite'],['Último esfuerzo','transformarse con menos del 25 % de vida'],['Remate especial','combo de 4 golpes a un rival con poca vida y luego lanzar; ↑, ↓, ← o → elige la ejecución'],
 ['Con media furia'],['Megaonda','↓ → ↓ → + golpe','mega'],['Tormenta','↓ → ↓ → + patada','tormenta'],['Puño titánico','↓ ← ↓ ← + golpe','titan'],['Coraza','↓ ← ↓ ← + patada','domo'],['Con furia llena'],['Transformarse','botón de transformarse','*form']];
const PRAC=MOVES.filter(m=>m[2]);
const SPN={onda:'¡Onda!',mega:'¡Megaonda!',cohetazo:'¡Cohetazo!',remolino:'¡Remolino!',cometa:'¡Cometa!',suplex:'¡Suplex!',terremoto:'¡Terremoto!',tormenta:'¡Tormenta!',sierra:'¡Sierra!',volcan:'¡Volcán!',meteoro:'¡Meteoro!',rafaga:'¡Ráfaga!',sombrazo:'¡Paso sombra!',cadena:'¡Cadena!',muro:'¡Muro!',respiro:'¡Respiro!',voltereta:'¡Voltereta!',viento:'¡Vendaval!',clon:'¡Clones!'};
/* segundos de recarga de las habilidades más fuertes; el resto solo tiene la pausa corta de siempre */
const SKCD={sombrazo:7,cadena:6,muro:8,respiro:12,voltereta:4,viento:5,clon:14,contra:6},SKN={sombrazo:'Paso sombra',cadena:'Cadena',muro:'Muro',respiro:'Respiro',voltereta:'Voltereta',viento:'Vendaval',clon:'Clones',contra:'Contraataque'};
const CANCEL={'puño':1,patadon:1,gancho:1,barrida:1,codazo:1,aereo:1,luna:1};
/* guarda las últimas direcciones y cuándo se soltaron */
function moTrack(f,I,dt){f.mt=(f.mt||0)+dt;const k=(I.d?'d':I.u?'u':'')+(I.l&&!I.r?'l':I.r&&!I.l?'r':'')||'n',m=f.mo||(f.mo=[]),L=m[m.length-1];if(L&&L[0]===k)L[1]=f.mt;else{m.push([k,f.mt]);if(m.length>16)m.shift()}}
function rival(f){let b=null,d=640;for(const t of F)if(!t.dead&&foe(f,t)){const q=Math.abs(t.x-f.x)+Math.abs(t.y-f.y)*.7;if(q<d){d=q;b=t}}return b}
const side=f=>{const r=rival(f);return r&&Math.abs(r.x-f.x)>4?Math.sign(r.x-f.x):f.face};
const grabT=f=>F.find(t=>!t.dead&&foe(f,t)&&t.ko<=0&&!t.cl&&!armOf(t)&&!(t.inv>0)&&Math.abs(t.x-f.x)<62&&Math.abs(t.y-f.y)<40);
function motion(f,K){
 const s=side(f),R=s>0?'r':'l',B=s>0?'l':'r',m=f.mo||[],now=f.mt,mp={n:5,d:2,u:8,['d'+R]:3,['d'+B]:1,[R]:6,[B]:4};
 const seq=(q,win)=>{let j=q.length-1;for(let i=m.length-1;i>=0&&j>=0;i--){const age=now-m[i][1];if(age>win||j===q.length-1&&age>.15)return false;if(mp[m[i][0]]===q[j])j--}return j<0};
 let last=0;for(let i=m.length-1;i>=0&&now-m[i][1]<.15;i--)if(m[i][0]!=='n'){last=mp[m[i][0]]||0;break}
 const FU=f.fu>=FUC&&!f.form;if(last===6){if(FU&&seq([2,6,2,6],1))return K?'tormenta':'mega';if(seq([4,2,6],.6)&&grabT(f))return K?'cometa':'suplex';if(seq([6,4,6],.5))return K?'sombrazo':'rafaga';if(seq([2,6],.36))return K?'cometa':'onda'}
 if(last===3&&seq([6,2,3],.5))return K?'volcan':'cohetazo';
 if(last===4&&FU&&seq([2,4,2,4],1))return K?'domo':'titan';
 if(last===4&&seq([2,4],.36))return K?'sierra':'remolino';
 if(last===1&&seq([4,2,1],.5))return K?'muro':'cadena';
 if(last===4&&seq([4,5,4],.36)&&(K||f.hp<f.max*.9||match.mode==='practica'))return K?'voltereta':'respiro';
 if(last===2&&seq([2,5,2],.36))return K?'meteoro':'terremoto';
 if(last===8&&seq([2,8],.26)&&!(f.cds[K?'clon':'viento']>0))return K?'clon':'viento';
 return null}
function special(f,k,go){
 if(!f.ground&&!['remolino','cometa','onda','sombrazo','sierra'].includes(k)||f.spL===k&&f.spLT>0)return false;
 if(f.cds[k]>0){if(f.human!==undefined&&!guest())pop(f.x,f.y-80,SKN[k]+': '+Math.ceil(f.cds[k])+' s','#c79bff');return false}f.spL=k;f.spLT=1.5;
 if(FUR[k]&&(f.fu<FUC||f.form))return false;
 f.face=side(f);f.mo=[];f.spCd=k==='onda'?.75:.5;f.hc=0;f.dash=0;f.crouch=0;f.climb=null;
 if(k==='suplex'){const t=grabT(f);if(!t)return false;go(k);t.blk=false;hurt(t,24,f,-f.face*380-t.vx,-620,1,'suplex');own(f,()=>sfx('punch'));shake=Math.max(shake,10)}
 else{if(k==='sombrazo')tele(f);go(k)}
 if(SKCD[k])f.cds[k]=SKCD[k];if(f.bst>0&&f.atk&&ATK[k].dmg){f.atk.bo=1;f.bst=0}if(k==='clon'){f.clT=5;f.tr=null;part(f.x,f.y-28,20,['#c79bff','#fff'],240,{g:0,shape:2,life:.7})}
 if(k==='voltereta'){elemBurst(f,f.x,f.y,95);f.vx=-f.face*520;f.vy=-470;f.ground=null;f.coy=0;f.jumped=0;f.inv=Math.max(f.inv,.3)}
 if(k==='volcan'||k==='meteoro'){f.vy=k==='volcan'?-700:-980;f.ground=null;f.coy=0;f.jumped=0}
 if(FUR[k]){f.fu-=FUC;f.inv=.35;own(f,()=>sfx('mega'));part(f.x,f.y-30,20,['#ffe45c','#fff','#ff6f9f'],380,{shape:2,g:0,life:.7})}
 else own(f,()=>sfx('especial'));
 if(k==='cohetazo'){f.vy=-820;f.ground=null;f.coy=0;f.jumped=0;f.inv=.16}if(k==='cometa'){f.vy=-260;f.ground=null;f.coy=0;f.jumped=0}
 pop(f.x,f.y-80,SPN[k],FUR[k]?'#ff9d1c':f.form?FORM[f.form].c[f.form==='sombra'||f.form==='hielo'?0:1]:'#8ff0e0');return true}
/* aparece detrás del rival si está a tiro */
function tele(f){const t=rival(f),s=side(f);let x=f.x+s*150,y=f.y;if(t&&Math.abs(t.x-f.x)<430&&Math.abs(t.y-f.y)<170){x=t.x+s*40;y=t.y}if(M.lim)x=clamp(x,M.lim[0]+16,M.lim[1]-16);x=clamp(x,16,W-16);part(f.x,f.y-28,12,['#3b1f63','#c79bff'],160,{g:-100,life:.7});if(![-15,15].some(d=>inSolid(x+d,y-5)||inSolid(x+d,y-50))){f.x=x;f.y=y-1;f.vy=0;f.face=t&&y===t.y?-s:s}part(f.x,f.y-28,12,['#3b1f63','#c79bff'],160,{g:-100,life:.7});f.inv=Math.max(f.inv,.14)}
function specialStep(f,a){
 if(a.k==='poder'&&a.t>.2&&!a.sh){a.sh=1;power(f)}
 if(a.k==='meteoro'&&a.t>.36){a.k='plancha';a.d=1.6;a.t=.12;a.big=1;f.vx=side(f)*120}
 if(a.k==='titan'&&a.t>.16&&!a.sh){a.sh=1;if(!guest())titanGo(f)}
 if(a.k==='domo'&&a.t>.12&&!a.sh){a.sh=1;domGo(f)}
 if((a.k==='onda'||a.k==='mega')&&a.t>.14&&!a.sh){a.sh=1;if(!guest()){let w=elemW(f,a.k);if(a.k==='onda'&&f.mel){w={...w,thru:1,dmg:w.dmg*1.2,ice:MEL[f.mel].ice};useMel(f)}for(let i=0;i<(f.form==='jaguar'&&a.k==='onda'?2:1);i++){const y=f.y-34+i*12;shots.push({u:nid(),x:f.x+f.face*(30-i*44),y,tx:0,ty:y,vx:f.face*w.spd,vy:0,f,w,el:f.form,gun:a.k,t:0,life:w.life,hit:new Set,skip:[],a:0})}sfx('onda')}}
 if(a.k==='cadena'&&a.t>.12&&!a.sh){a.sh=1;if(!guest()){const w=GUN.cadena,y=f.y-34;shots.push({u:nid(),x:f.x+f.face*30,y,tx:0,ty:y,vx:f.face*w.spd,vy:0,f,w,el:f.form==='trueno'||f.form==='fenix'?'':f.form,gun:'cadena',t:0,life:w.life,hit:new Set,skip:[],a:0});sfx('clang')}}
 if(a.k==='viento'&&a.t>.16&&!a.sh){a.sh=1;if(!guest()){const w=GUN.vendaval,y=f.y-30;shots.push({u:nid(),x:f.x+f.face*34,y,tx:0,ty:y,vx:f.face*w.spd,vy:0,f,w,gun:'vendaval',t:0,life:w.life,hit:new Set,skip:[],a:0});sfx('aire')}}
 /* con un arma de fuego en la mano, la voltereta dispara */
 if(a.k==='voltereta'&&a.t>.14&&!a.sh){a.sh=1;if(f.gun&&!(f.cd>0)){f.aim=-.22;fire(f)}}
 if(a.k==='muro'&&a.t>.18&&!a.sh){a.sh=1;const x=f.x+f.face*54;own(f,()=>sfx('thud'));shake=Math.max(shake,6);const ok=crates.length<18&&!inSolid(x-22,f.y-20)&&!inSolid(x+22,f.y-20)&&!inSolid(x-22,f.y-70)&&!inSolid(x+22,f.y-70)&&!(M.lim&&(x<M.lim[0]+24||x>M.lim[1]-24));if(!ok)f.cds.muro=Math.min(f.cds.muro||0,1);else if(!guest())for(let i=0;i<(f.form==='coloso'&&!inSolid(x,f.y-115)?3:2);i++){const c=mkCrate(x,f.y-1-i*43,0);c.hp=f.form==='hierro'?80:40;crates.push(c)}part(x,f.y,10,['#c98a4b','#fff6e8'],240,{vy:-140,shape:1})}
 if(a.k==='respiro'){f.vx*=.6;if(f.stun>0||!f.ground)f.atk=null;else{if(!guest())f.hp=Math.min(f.max,f.hp+38*clamp(a.t-(a.pt||0),0,.05));a.pt=a.t;if(Math.random()<.4)part(f.x+rnd(-18,18),f.y-rnd(4,30),1,'#8df0a0',40,{g:-240,life:.9})}}
 if(a.k==='terremoto'&&a.t>.22&&!a.sh){a.sh=1;own(f,()=>sfx('boom'));shake=Math.max(shake,14);for(let i=-4;i<=4;i++)if(i)part(f.x+i*42,f.y,5,['#fff6e8','#c98a4b'],240,{vy:-160,shape:1,life:.7});
  for(const t of F)if(!t.dead&&foe(f,t)&&t.ground&&Math.abs(t.x-f.x)<190&&Math.abs(t.y-f.y)<34)hurt(t,15,f,Math.sign(t.x-f.x||1)*160,-470,1,'terremoto');for(const c of crates)if(Math.abs(c.x-f.x)<190&&Math.abs(c.y-f.y)<60)kick(c,Math.sign(c.x-f.x)*120,-380,rnd(-.08,.08));for(let i=-2;i<=2;i++)digAt(f.x+i*42,f.y+8,18,30);elemBurst(f,f.x,f.y,150)}}
/* las ondas de dos rivales se anulan */
function clash(){for(const s of[...shots])if(s.w.onda)for(const o of shots)if(o!==s&&o.w.onda&&foe(s.f,o.f)&&Math.abs(o.x-s.x)<34&&Math.abs(o.y-s.y)<30){for(const q of[s,o])if(!q.w.big){const i=shots.indexOf(q);if(i>=0)shots.splice(i,1)}part((s.x+o.x)/2,s.y,14,['#fff','#8ff0e0'],360,{shape:2,g:0,life:.6});sfx('clang');return}}
/* código secreto: doble de vida hasta que acabe la ronda */
const COD='987654321';let codB=['',''],codTap=[],codUntil=0;
function secretKey(e){if(state!=='play'||paused||!/^[0-9]$/.test(e.key))return;const w=!net.role&&cfg.players>1&&e.code.startsWith('Numpad')?1:0;codB[w]=(codB[w]+e.key).slice(-9);if(codB[w]===COD){codB[w]='';secret(w)}}
function secret(w){if(guest()){codUntil=performance.now()+1500;return}doubleHp(F.find(f=>f.human===w))}
function doubleHp(f){if(!f||f.dead||f.x2||phase==='over'||phase==='done')return;f.x2=1;f.max*=2;f.hp*=2;quiet(()=>sfx('heal'))}
const undoHp=f=>{if(f.x2){f.x2=0;f.max/=2;f.hp=Math.min(f.hp,f.max)}};
$('cv').addEventListener('pointerdown',e=>{if(state!=='play'||e.pointerType!=='touch'||e.clientY>90)return;const n=performance.now();codTap=codTap.filter(t=>n-t<4000);codTap.push(n);if(codTap.length>=9){codTap=[];secret(0)}});
