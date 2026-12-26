/* ---------- rebobinado en línea ----------
   Quien no es anfitrión ve la pelea con un pequeño retraso y sus botones llegan tarde. El anfitrión lo compensa:
   1. sus golpes y balas se miden contra los rivales donde esa persona los veía;
   2. si se cubrió o rodó antes de ver llegar un golpe, el golpe se deshace;
   3. en su pantalla el golpe se nota al momento, sin esperar la respuesta.
   No es un rollback completo: haría falta que los dos equipos calcularan exactamente igual, y aquí hay azar y física. */
const LAGM=.18;
/* segundos de retraso de la persona que maneja a f, vistos desde el anfitrión */
const lagOf=f=>{if(net.role!=='h'||!f||!(f.human>0)||f.auto)return 0;for(const p of net.peers.values())if(p.slot===f.human)return clamp(p.rem.lag||0,0,LAGM);return 0};
function pastLog(){if(net.role!=='h')return;for(const f of F){const P=f.ph||(f.ph=[]);P.push([time,f.x,f.y]);if(P.length>16)P.shift()}}
/* dónde estaba f hace L segundos; si en medio hubo un teletransporte, vale el sitio actual */
function pastAt(f,L){const P=f.ph;if(!(L>.02)||!P||!P.length)return f;const t=time-L;let i=P.length-1;while(i>0&&P[i][0]>t)i--;const a=P[i],b=P[i+1]||[time,f.x,f.y],q=clamp((t-a[0])/(b[0]-a[0]||1),0,1),x=lerp(a[1],b[1],q),y=lerp(a[2],b[2],q);return Math.hypot(x-f.x,y-f.y)>150?f:{x,y}}
function rewound(f,fn){const L=lagOf(f);if(L<=.02)return fn();const M=[];
 for(const t of F)if(!t.dead&&!t.cl&&foe(f,t)){const p=pastAt(t,L),dx=p.x-t.x,dy=p.y-t.y;if(dx||dy){t.x+=dx;t.y+=dy;M.push([t,dx,dy])}}
 try{fn()}finally{for(const[t,dx,dy]of M)if(!t.cl){t.x-=dx;t.y-=dy}}}

/* ---------- deshacer un golpe ---------- */
const BKK=['hp','fu','vx','vy','x','y','ko','koA','stun','firm','cc','cbN','cbT','cbS','remT','remB','atk','climb','ground','thrown','frz','burn','psn','sta','inv','rollT'];
function hitKeep(f,d,src,kx,ky,ko,how){if(!src||src===f||f.blk||f.cl||['fuego','lava','pirañas','señal','veneno'].includes(how)||!(lagOf(f)>.03))return null;const o={};for(const k of BKK)o[k]=f[k];return{t:time,a:[d,src,kx,ky,ko,how],o,src,fu:src.fu,dmg:src.dmg}}
function hitSave(f,h){if(!h||f.dead)return;h.fu=h.src.fu-h.fu;h.dmg=h.src.dmg-h.dmg;(f.bk||(f.bk=[])).push(h);if(f.bk.length>6)f.bk.shift()}
function hitUndo(f){const I=f.inp,b=I.block&&!f.rbB,r=I.roll&&!f.rbR;f.rbB=I.block;f.rbR=I.roll;if(!f.bk||!f.bk.length)return;
 /* el instante que esa persona estaba viendo cuando pulsó */
 const seen=time-lagOf(f),H=f.bk.filter(h=>h.t>seen);f.bk=H;if(!b&&!r||!H.length||f.dead||f.cl||phase!=='fight')return;
 const h=H[0],o=h.o;if(b&&(!o.ground||o.sta<=6||o.atk)||r&&(!o.ground||f.rollCd>0))return;
 f.bk=[];Object.assign(f,o);f.x=o.x;f.y=o.y;f.rag=null;f.flash=0;
 for(const q of H)if(!q.src.dead){if(!q.src.form)q.src.fu=Math.max(0,q.src.fu-q.fu);q.src.dmg=Math.max(0,q.src.dmg-q.dmg)}
 if(b){f.blk=true;f.blkF=Math.max(1,Math.round((h.t-seen)*60));f.parOk=!(f.parCd>0);for(const q of H)if(!f.dead&&f.blk)hurt(f,...q.a)}else f.inv=Math.max(f.inv||0,.2)}

/* ---------- el invitado nota su golpe al momento ---------- */
let hitPT=-1e9;
function hitPred(f,reach){if(!pred||f.human!==net.slot)return 0;const HS=f.atk.hit,x0=f.x-f.face*6,x1=f.x+f.face*reach*f.scale,a=Math.min(x0,x1),z=Math.max(x0,x1),y0=f.y-66*f.scale,y1=f.y+(f.atk.k==='aereo'?34:6);
 for(const t of F)if(!t.dead&&foe(f,t)&&!HS.has(t)&&!(t.inv>0)&&!t.cl&&t.x+14*t.scale>a&&t.x-14*t.scale<z&&t.y>y0&&t.y-t.h*t.scale<y1){HS.add(t);const B=t.blk&&t.face===-f.face;own(f,()=>{if(!B)t.flash=Math.max(t.flash,.08);part(t.x-f.face*8,t.y-34,B?4:6,B?'#fff3c4':['#fff','#ffe45c'],B?220:320,{shape:2,g:0,life:.5});sfx(B?'clang':'punch')});hitPT=performance.now()}return 0}
/* el sonido que confirma ese mismo golpe ya sonó */
const hitEcho=n=>{if((n==='punch'||n==='clang')&&performance.now()-hitPT<320){hitPT=-1e9;return true}return false};
