/* Choque de ataques, remates, clones, tiempo bala, agarre aéreo, contraataque, paredes, último esfuerzo y armas combinadas. */
Object.assign(ATK,{demoledora:{d:.5,a:.22,b:.62,dmg:24,reach:60,k:720,ko:1,lift:-300},contra:{d:.42,a:.05,b:.75,dmg:12,reach:50,k:260,ko:0,lift:-260,fly:1},agarre:{d:.45,fly:1},esfuerzo:{d:.6},
 paredon:{d:.5,a:.04,b:.9,dmg:16,reach:46,k:360,ko:0,lift:-200,fly:1},clon:{d:.3},viento:{d:.46}});
Object.assign(HOW,{contra:'contraataque',paredon:'patada de pared',demoledora:'patada cargada'});
/* cuánto pega de más: carga completa, arma en la mano durante un especial y premio del combo mixto */
const pwr=(f,a)=>(a.n&&(a.k==='cargado'||a.k==='demoledora')?1.35:1)*(f.mel&&SPN[a.k]?1.2:1)*(a.bo?1.25:1);
function useMel(f){if(guest()||!f.mel)return;if(--f.uses<=0){part(f.x+f.face*30,f.y-40,12,['#c98a4b','#8a5427','#d8d2cc'],300,{shape:1});sfx('crack');f.mel=null}}
/* cuatro ataques distintos en el mismo combo cargan el siguiente especial */
function mixHit(s,f,mv){if(f.cbN===1||!s.mix)s.mix=new Set;s.mix.add(mv);if(s.mix.size>=4&&!s.mix.z){s.mix.z=1;s.bst=4;s.form?s.fu=Math.min(100,s.fu+5):addFu(s,15);pop(s.x,s.y-112,'¡Combo mixto!','#c79bff');quiet(()=>sfx('perfecto'))}}

/* ---------- parry: cuadros de margen ----------
   Las personas tienen más margen que los bots, y quien juega a distancia un poco más por el retraso. */
const parW=f=>f.human===undefined||f.auto?[PARP,PARN]:net.role==='h'&&f.human>0?[7,14]:[4,10];
/* en Práctica, el muñeco pega con aviso para entrenar el parry */
const drill=()=>match&&match.mode==='practica'&&String(PRAC[(match.pr||0)%PRAC.length][2]).startsWith('*p')&&!demo();
function drillBot(f,dt){const I=f.inp,e=F[0],A=f.ai,dx=e.x-f.x;if(e.dead)return;if(Math.abs(dx)>44){I[dx<0?'l':'r']=1;return}f.face=dx<0?-1:1;const o=A.dr??1.4;A.dr=o-dt;if(o>.5&&A.dr<=.5)pop(f.x,f.y-84,'¡Ojo!','#ff8a7a');if(A.dr<=0){A.dr=1.7;f.comboT=0;I.hit=1}}

/* ---------- paredes ---------- */
function wallAt(f){const[a,z]=M.lim||[0,W];if(f.x<=a+16)return-1;if(f.x>=z-16)return 1;for(const s of[-1,1])if(inSolid(f.x+s*18,f.y-14)&&inSolid(f.x+s*18,f.y-44))return s;return 0}
/* ---------- agarre aéreo ---------- */
const airT=f=>F.find(t=>!t.dead&&foe(f,t)&&!t.ground&&!t.climb&&!t.swim&&t.ko<=0&&!t.cl&&!(t.inv>0)&&!armOf(t)&&Math.abs(t.x-f.x)<62&&Math.abs(t.y-f.y)<56);
function airGrab(f,go){const t=airT(f);if(!t)return false;go('agarre');f.face=t.x<f.x?-1:1;f.vy=-280;f.vx*=.3;hurt(t,16,f,f.face*240-t.vx,720,1,'agarre aéreo');own(f,()=>sfx('punch'));pop(t.x,t.y-70,'¡Agarre aéreo!','#ffe45c');shake=Math.max(shake,8);return true}
/* ---------- contraataque: se sale volando de un golpe y se devuelve ---------- */
function contra(f){if(guest()||rul()==='armas'||f.boss||f.cds.contra>0||(f.human===undefined||f.auto)&&Math.random()>.12)return false;f.ko=0;f.koA=0;f.firm=FIRM;f.cds.contra=SKCD.contra;f.inv=.22;f.thrown=null;f.stun=0;f.face=side(f);f.vx=f.face*300;f.vy=-240;f.atk={k:'contra',n:0,t:0,d:ATK.contra.d,hit:new Set};pop(f.x,f.y-80,'¡Contraataque!','#8ff0e0');sfx('swing');return true}
/* ---------- último esfuerzo: una vez por ronda ---------- */
const canEsf=f=>!f.dead&&!f.form&&!f.ulE&&!f.boss&&f.hp<f.max*.25&&(f.fu<100||!!formOn())&&rul()!=='armas';
function esfuerzo(f,go){f.ulE=1;go('esfuerzo');f.inv=Math.max(f.inv,.7);f.vx=0;f.burn=f.psn=0;own(f,()=>{sfx('mega');part(f.x,f.y-30,30,['#ff5a4a','#ffe45c','#fff'],480,{shape:2,g:0,life:.9})});shake=Math.max(shake,14);if(guest())return;f.hp=Math.min(f.max,f.hp+f.max*.2);pop(f.x,f.y-92,'¡Último esfuerzo!','#ff8a7a');around(f,150,(t,s)=>hurt(t,8,f,s*600,-380,1,'último esfuerzo'))}

/* ---------- clones: dos copias repiten lo que hiciste hace un momento ---------- */
const CLD=[17,34];
function clonStep(dt){for(const f of F){if(!(f.clT>0)||f.dead){if(f.tr)f.tr=null;continue}const T=f.tr||(f.tr=[]);T.push({x:f.x,y:f.y,vx:f.vx,vy:f.vy,face:f.face,ground:f.ground,climb:f.climb,crouch:f.crouch,rollT:f.rollT,anim:f.anim,aim:f.aim,blk:f.blk,atk:f.atk?{...f.atk}:null,ko:f.ko});if(T.length>40)T.shift();
 if(guest()||demo())continue;f.clH=f.clH||[0,0];CLD.forEach((d,i)=>{f.clH[i]-=dt;const s=T[T.length-1-d];if(!s||!s.atk||f.clH[i]>0||s.atk.k==='clon')return;const q=s.atk.t/s.atk.d;if(q<.2||q>.8)return;for(const t of F)if(!t.dead&&foe(f,t)&&Math.abs(t.x-s.x-s.face*28)<34&&Math.abs(t.y-s.y)<46&&!(t.inv>0)){if(hurt(t,5,f,s.face*90,0,0,'clon'))quiet(()=>sfx('punch'));f.clH[i]=.4;break}})}}
const clonAt=(f,d)=>{const s=f.tr&&f.tr[f.tr.length-1-d];return s&&!(s.ko>0)?Object.assign(Object.create(f),s,{rag:null,flash:0,ko:0}):null};

/* ---------- choque de ataques y remate ----------
   lance.k: 1 choque (los dos pulsan la secuencia) · 2 remate. Solo uno a la vez en toda la pelea. */
let lance=null;
const HVY=['cargado','demoledora','giro','hacha','martillo','cohetazo','cometa','embestida','tijera','sombrazo','remolino','sierra','volcan','rafaga','paredon'],LSQ=['hit','kick','jump'],LN=6,LT=2.4;
const seqAt=(s,i)=>LSQ[(s*7+i*i*3+i*(s%5+1)+(i>>1))%3];
const isBot=f=>f.human===undefined||f.auto;
/* solo se remata a quien le acabas de meter un combo de REMN golpes y quedó con REMH de vida o menos: machacar el botón no sirve */
const REMN=4,REMH=.25;
const remOk=(f,t)=>!t.dead&&foe(f,t)&&!t.boss&&!t.cl&&!f.cl&&t.remT>0&&t.remB===f&&t.hp<=t.max*REMH&&!(t.inv>0)&&Math.abs(t.x-f.x)<70&&Math.abs(t.y-f.y)<40;
const remT=f=>lance||rul()==='armas'||match.mode==='practica'||match.tut||demo()?null:F.find(t=>remOk(f,t));
function lanceSet(k,a,b){lance={k,a,b,t:0,na:0,nb:0,s:Math.random()*200|0,pa:{...a.inp},pb:{...b.inp}};for(const f of[a,b]){f.cl=1;f.vx=f.vy=0;f.ko=0;f.rag=null;f.stun=0;f.hc=0;f.blk=false;f.climb=null;f.bH=f.bK=0;f.charge=0}
 const m=(a.x+b.x)/2,s=a.x<=b.x?-1:1;for(const[f,q]of[[a,s],[b,-s]]){const x=clamp(m+q*24,(M.lim?M.lim[0]:0)+16,(M.lim?M.lim[1]:W)-16);if(!inSolid(x,f.y-8)&&!inSolid(x,f.y-46))f.x=x;f.face=-q}if(k===2){b.y=Math.min(b.y,a.y+2);lance.s=isBot(a)&&isBot(b)?FATQ:fatId(a)}
 pop(m,a.y-112,k===1?'¡CHOQUE!':'¡REMATE!',k===1?'#ffe45c':'#ff5a4a');sfx(k===1?'clang':'mega');shake=Math.max(shake,10);part(m,a.y-34,18,['#fff','#ffe45c'],420,{shape:2,g:0,life:.6})}
function remate(f){const t=remT(f);if(!t)return false;lanceSet(2,f,t);return true}
function lanceStep(dt){if(guest()||demo())return;
 if(!lance){if(phase!=='fight'||rul()==='armas'||match.mode==='practica'||match.tut)return;for(let i=0;i<F.length;i++)for(let j=0;j<i;j++){const a=F[i],c=F[j],ok=f=>!f.dead&&!f.cl&&!f.boss&&!(f.clC>0)&&f.atk&&HVY.includes(f.atk.k)&&!f.atk.hit.size&&f.atk.t<f.atk.d*.7;
   if(!foe(a,c)||isBot(a)&&isBot(c)||!ok(a)||!ok(c)||Math.abs(a.x-c.x)>92||Math.abs(a.y-c.y)>46||Math.sign(c.x-a.x)===-a.face||Math.sign(a.x-c.x)===-c.face)continue;lanceSet(1,a,c);return}return}
 const L=lance,{a,b:c}=L,free=()=>{for(const f of[a,c]){f.cl=0;f.atk=null;f.clC=8;f.pv={...f.inp}}lance=null};L.t+=dt;if(a.dead||c.dead||!F.includes(a)||!F.includes(c)||phase!=='fight'){free();return}
 if(L.k===2&&L.s!==FATQ){a.atk=null;c.stun=.25;fatStep(dt);if(L.t>=FAT[L.s].d){free();fatKill(L)}return}
 if(L.k===2){const col=elemC(a)||[ROSTER[a.who].a,ROSTER[a.who].b],n=L.t/.11|0;a.atk={k:L.t<.75?'rafaga':'gancho',n:0,t:L.t<.75?L.t:(L.t-.75)*1.4,d:L.t<.75?.8:.42,sh:1,hit:new Set};c.stun=.25;
  if(n!==L.n&&L.t<.75){L.n=n;sfx('punch');shake=Math.max(shake,5);part(c.x,c.y-rnd(20,46),7,[...col,'#fff'],320,{shape:2,g:0,life:.5});c.x+=n%2?2:-2}
  if(L.t>.95){free();c.inv=0;c.hitBy=a;c.hitT=4;a.dmg+=c.hp;addFu(a,15);c.vx=a.face*900;c.vy=-620;part(c.x,c.y-30,46,[...col,'#fff'],760,{shape:2,g:0,life:1.1});sfx('boom');shake=20;kill(c,'remate especial')}return}
 const press=(f,P,n)=>{if(isBot(f))return Math.random()<dt*[1.9,2.7,3.6][f.diff??cfg.diff]?1:0;const I=f.inp;let r=0;for(const k of LSQ)if(I[k]&&!P[k])r=r||(k===seqAt(L.s,n)?1:-1);return r};
 for(const[f,p,n]of[[a,'pa','na'],[c,'pb','nb']]){const q=press(f,L[p],L[n]);L[p]={...f.inp};if(q>0){L[n]++;sfx('beep')}else if(q<0)L[n]=Math.max(0,L[n]-1);f.atk={k:'onda',n:0,t:.2,d:.44,sh:1,hit:new Set}}
 if(Math.random()<.4)part((a.x+c.x)/2,a.y-34,3,['#fff','#ffe45c'],260,{shape:2,g:0,life:.4});shake=Math.max(shake,3);
 if(L.na>=LN||L.nb>=LN||L.t>LT){const w=L.na-L.nb,s=Math.sign(c.x-a.x)||1;free();if(!w){for(const[f,q]of[[a,-s],[c,s]]){f.vx=q*460;f.vy=-220;f.stun=.25}pop((a.x+c.x)/2,a.y-90,'¡Empate!','#fff')}else{const W1=w>0?a:c,l=w>0?c:a;l.inv=0;W1.atk={k:'cargado',n:0,t:.2,d:.46,hit:new Set([l])};hurt(l,22,W1,Math.sign(l.x-W1.x||1)*640,-420,1,'choque de ataques');pop(W1.x,W1.y-96,'¡Gana el choque!','#ffe45c');sfx('perfecto')}}}
function lanceWrite(w){const L=lance;w.u8(L?L.k:0);if(L){w.u16(L.a.u);w.u16(L.b.u);w.u8(L.t*50);w.u8(L.na|L.nb<<4);w.u8(L.s)}}
function lanceRead(r){const k=r.u8();for(const f of F)f.cl=0;if(!k){lance=null;return}const a=byU(F,r.u16()),c=byU(F,r.u16()),t=r.u8()/50,n=r.u8(),s=r.u8();if(!a||!c){lance=null;return}a.cl=c.cl=1;const o=lance&&lance.k===k&&lance.a.u===a.u&&lance.b.u===c.u&&lance.s===s?lance:null;lance={...o,k,a,b:c,t:o&&k===2&&Math.abs(o.t-t)<.2?o.t:t,na:n&15,nb:n>>4,s}}

/* ---------- tiempo bala: dos definitivas rivales a la vez ---------- */
function balaTry(f){if(bala>0||!ults.some(u=>u.f!==f&&foe(u.f,f)&&u.t<1.6))return;bala=.38;slow=1;pop(f.x,f.y-130,'¡TIEMPO BALA!','#8ff0e0');sfx('perfecto')}

/* ---------- dibujo ---------- */
const btnTxt=k=>padOn()?padLbl(k):document.body.classList.contains('touch')?tx({hit:'Golpe',kick:'Patada',jump:'Saltar',nade:'Agarrar'}[k]):keys[0][k][0]?tx(keyName(keys[0][k][0])):'?';
function hudLance(u){const me=meF(),S=f=>[(f.x-cam.x)*cam.z+vw/2,(f.y-cam.y)*cam.z+vh/2];
 if(slow&&phase==='fight'&&!demo()){g.fillStyle='rgba(20,60,110,.22)';g.fillRect(0,0,vw,vh);g.fillStyle='#0a0410';g.fillRect(0,0,vw,vh*.06);g.fillRect(0,vh*.94,vw,vh*.06)}
 const po=fatPost();if(po){g.fillStyle='#0a0208';const h=vh*.1*Math.min(1,po*2);g.fillRect(0,0,vw,h);g.fillRect(0,vh-h,vw,h)}
 if(!lance){if(me&&!me.dead){const t=remT(me);if(t){const[x,y]=S(t);g.textAlign='center';g.font=`400 ${26*u}px ${disp}`;if(time*5%2<1.4)st(tx('Remate')+': '+btnTxt('nade'),x,y-112*cam.z)}else if(rul()!=='armas'&&match.mode!=='practica'&&!match.tut){const q=F.find(t=>!t.dead&&foe(me,t)&&!t.boss&&t.hp<=t.max*REMH&&Math.abs(t.x-me.x)<150&&Math.abs(t.y-me.y)<80);if(q){const[x,y]=S(q),n=q.cbT>0&&q.cbS===me?Math.min(REMN,q.cbN):0;g.textAlign='center';g.font=`400 ${20*u}px ${disp}`;st('Combo '+n+' / '+REMN,x,y-112*cam.z)}}}return}
 const L=lance;if(fatSee()){const q=ramp(L.t,.25,.5);g.fillStyle='#0a0208';g.fillRect(0,0,vw,vh*.1);g.fillRect(0,vh*.9,vw,vh*.1);if(q){const s=Math.min(64,vw/11,vh*.11)*(1.7-q*.7);g.globalAlpha=q;g.textAlign='center';g.font=`400 ${s}px ${disp}`;g.lineWidth=9;g.strokeStyle='#0a0208';g.strokeText(fatTxt(),vw/2,vh*.2);g.fillStyle='#ff2f3f';g.fillText(fatTxt(),vw/2,vh*.2);g.globalAlpha=1}return}
 if(L.k===2){if(me&&(me===L.a||me===L.b)||alive().length<=2){g.fillStyle='#0a0410';g.fillRect(0,0,vw,vh*.09);g.fillRect(0,vh*.91,vw,vh*.09)}return}
 for(const[f,n]of[[L.a,L.na],[L.b,L.nb]]){if(isBot(f)&&f.human===undefined&&false)continue;const[x,y]=S(f),mine=!me||f===me,w=92*u,yy=y-104*cam.z-14*u,X=x+(f===L.a?1:-1)*(L.a.x<L.b.x?-1:1)*46*u;panel(X-w/2-3,yy,w+6,12*u);g.fillStyle=PC[f.human]||'#ff8a7a';g.fillRect(X-w/2,yy+3,w*Math.min(1,n/LN),12*u-6);
  if(mine&&f.human!==undefined){const p=f.human===1&&!net.role&&keys[1]?1:0,k=seqAt(L.s,n),t=p&&!document.body.classList.contains('touch')?tx(keyName(keys[1][k][0]||'?')):btnTxt(k);g.textAlign='center';g.font=`400 ${34*u}px ${disp}`;const tw=g.measureText(t).width+26*u;g.fillStyle='#b98a3a';g.fillRect(X-tw/2,yy-52*u,tw,44*u);g.fillStyle='#ffe45c';g.fillRect(X-tw/2,yy-55*u,tw,42*u);g.fillStyle='#1a0d16';g.raw(t,X,yy-23*u)}}}
