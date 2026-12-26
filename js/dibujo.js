/* Cámara, cuadro y marcador. El mundo se pinta en un lienzo pequeño y se amplía sin difuminar. */
let vw=0,vh=0,dpr=1,bufC,b,upC,upX;
function size(){const r=$('stage').getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);vw=Math.max(1,r.width);vh=Math.max(1,r.height);cv.width=vw*dpr;cv.height=vh*dpr;safeIn();camSnap()}
/* el luchador de quien mira esta pantalla; null si comparten pantalla o si solo mira */
const meF=()=>demo()?null:net.role?net.spec?null:F.find(f=>f.human===net.slot):match.np===1?F.find(f=>f.human===0):null;
/* en pantallas chicas la cámara sigue a tu luchador de cerca y se inclina hacia el rival más próximo */
const small=()=>Math.min(vw,vh)<560;
/* distancia de la cámara en pantallas chicas: 0 cerca, 1 media, 2 toda la arena */
const camK=()=>[1,.68,.55][cfg.cam]??.68;
/* Fantasmas: solo se ve a quien ataca o acaba de recibir */
const ghost=f=>mdOn('fantasma')&&!f.atk&&!(f.flash>0)&&!(net.role?f.human===net.slot:f.human!==undefined);
function camMe(f){const zb=clamp(Math.min(vw,vh)*.155/58,.8,1.6)*camK();let e=null,d=1e9;for(const t of F)if(!t.dead&&foe(f,t)&&!uaIs(t,'sombra')){const q=Math.abs(t.x-f.x)+Math.abs(t.y-f.y)*1.5;if(q<d){d=q;e=t}}
 const dx=e?e.x-f.x:0,dy=e?e.y-f.y:0,z=Math.max(vw/W,vh/H,zb*.86/Math.max(1,f.scale*.8),e?Math.min(zb*1.2,vw/(Math.abs(dx)+330),vh/(Math.abs(dy)+215)):zb),hw=vw/z/2,hh=vh/z/2,lim=(v,h,m)=>h*2>=m?m/2:clamp(v,h,m-h);
 return{x:lim(f.x+clamp(dx/2,-hw*.5,hw*.5),hw,W),y:lim(f.y-28+clamp(dy/2,-hh*.4,hh*.4)+hh*.12,hh,H),z}}
function camTarget(){const fc=fatCam();if(fc)return fc;if(lance&&lance.k===2&&!demo()&&(meF()===lance.a||meF()===lance.b||alive().length<=2)){const L=lance,z=Math.min(2.1,Math.max(vw/620,vh/400)),q=(v,h,m)=>h*2>=m?m/2:clamp(v,h,m-h);return{x:q((L.a.x+L.b.x)/2,vw/z/2,W),y:q(L.a.y-50,vh/z/2,H),z}}const me=small()&&cfg.cam!==2&&meF();if(me&&!me.dead)return camMe(me);let a=alive();const h=a.filter(f=>f.human!==undefined);if(match&&match.mode==='superv'&&h.length)a=h.concat(a.filter(f=>h.some(p=>Math.abs(p.x-f.x)<700)));if(!a.length)a=F;
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const f of a){const y=clamp(f.y,60,H);x0=Math.min(x0,f.x);x1=Math.max(x1,f.x);y0=Math.min(y0,y-50);y1=Math.max(y1,y)}
 const fit=Math.min(vw/W,vh/H),z=clamp(Math.min(vw/(x1-x0+420),vh/(y1-y0+330)),fit,Math.max(fit,Math.min(fit*(M.duel?1.6:1.9),1.6))),hw=vw/z/2,hh=vh/z/2;
 const lim=(v,h,m)=>h*2>=m?m/2:clamp(v,h,m-h);return{x:lim((x0+x1)/2,hw,W),y:M.duel?lim(Math.min((y0+y1)/2+hh*.2,740-hh*.52),hh,H):lim((y0+y1)/2-10,hh,H),z}}
function camSnap(){if(F.length&&vw)cam=camTarget()}
function render(dt){
 const T=camTarget(),kk=1-Math.exp(-dt*(small()&&!demo()?6:3.2));cam.x=lerp(cam.x,T.x,kk);cam.y=lerp(cam.y,T.y,kk);cam.z=lerp(cam.z,T.z,kk);
 const z=cam.z,sk=cfg.shk===false?0:shake*.6,X0=cam.x-vw/z/2+rnd(-sk,sk),Y0=cam.y-vh/z/2+rnd(-sk,sk),ox=Math.floor(X0/2),oy=Math.floor(Y0/2),bw=Math.ceil(vw/z/2)+2,bh=Math.ceil(vh/z/2)+2;
 if(!bufC||bufC.width<bw||bufC.height<bh)[bufC,b]=mk(Math.max(bw+40,bufC?bufC.width:0),Math.max(bh+40,bufC?bufC.height:0));
 drawWorld(ox,oy,bw,bh);
 const sc=z*2*dpr,dx=(ox-X0/2)*sc,dy=(oy-Y0/2)*sc;g.setTransform(1,0,0,1,0,0);
 if(sc>=4){g.imageSmoothingEnabled=false;g.drawImage(bufC,0,0,bw,bh,dx,dy,bw*sc,bh*sc)}
 else{const n=Math.ceil(sc);if(!upC||upC.width<bw*n||upC.height<bh*n)[upC,upX]=mk(bw*n+80,bh*n+80);upX.imageSmoothingEnabled=false;upX.drawImage(bufC,0,0,bw,bh,0,0,bw*n,bh*n);g.imageSmoothingEnabled=true;g.drawImage(upC,0,0,bw*n,bh*n,dx,dy,bw*sc,bh*sc)}
 g.setTransform(dpr*z,0,0,dpr*z,-X0*z*dpr,-Y0*z*dpr);labels();
 g.setTransform(dpr,0,0,dpr,0,0);g.imageSmoothingEnabled=false;if(!demo())hud()}
/* rayo quebrado entre dos puntos */
function zap(x1,y1,x2,y2,s,c,w){b.fillStyle=c;const n=Math.max(3,Math.abs(y2-y1)/9|0);let px=x1,py=y1;for(let i=1;i<=n;i++){const q=i/n,x=lerp(x1,x2,q)+(i<n?Math.sin(s*12.9+i*78.2)*9:0),y=lerp(y1,y2,q),m=Math.max(1,Math.abs(y-py),Math.abs(x-px));for(let j=0;j<=m;j++)b.fillRect(px+(x-px)*j/m|0,py+(y-py)*j/m|0,w,w);px=x;py=y}}
function drawWorld(ox,oy,bw,bh){
 const X=x=>Math.round(x/2)-ox,Y=y=>Math.round(y/2)-oy,R=(c,x,y,w,h)=>{b.fillStyle=c;b.fillRect(x,y,w,h)},I=MAPS.indexOf(M),T=theme;b.globalAlpha=1;
 const S=(c,x,y)=>b.drawImage(c,Math.round(X(x)-c.width/2),Math.round(Y(y)-c.height/2));
 {const top=Math.round(bh-BH-(oy+bh-450)*.05);R(T.sky[0],0,0,bw,bh);for(let x=0;x<bw;x+=64)b.drawImage(skyC,x,Math.min(0,top));if(BH+Math.min(0,top)<bh)R(T.sky[T.sky.length-1],0,BH+Math.min(0,top),bw,bh)}
 const layer=(c,f,bob=0)=>{const w=c.width,sh=M.train?time*(30+f*210):ox*f;let x=-(((sh%w)+w)%w)|0;const y=M.duel?-oy-30:Math.round(-oy*f*.6+bob-4);for(;x<bw;x+=w)b.drawImage(c,x,y);if(y+BH<bh)R(f<.3?T.far:T.mid,0,y+BH,bw,bh)};
 layer(farC,.2);layer(midC,.5,I===4?Math.round(Math.abs(Math.sin(time*(phase==='over'?9:3)))*3):0);
 if(M.train){const y=Y(812);R('#5b3a34',0,y,bw,bh);R('#d9c7b5',0,y,bw,3);const o=time*450%30|0;for(let x=-30-((ox%30)+30)%30;x<bw+30;x+=30){R('#3a221f',x-o,y+5,17,6);R('#7a5148',x-o,y+5,17,1)}}
 if(dig&&!M.liquid)for(let k=0;k<7;k++){b.globalAlpha=.22;R('#0a0410',0,Y(770+k*20),bw,bh);b.globalAlpha=1}
 b.drawImage(worldC,-LX-ox,-LY-oy);
 drawGear(X,Y,R);
 for(const m of movers){if(m.ay&&!m.cir){R(T.ink,X(m.x+m.w/2)-1,0,2,Y(m.y))}plankArt(b,X(m.x),Y(m.y),m.w/2)}
 drawZona(X,Y,R);
 // noche de las transformaciones: oscurece el fondo y deja vivos a los luchadores
 {const n=sky();if(n>.01){b.globalAlpha=n;R(nightC,0,0,bw,bh);if(FONDO[nightF])FONDO[nightF](R,bw,bh,Math.min(1,n/FORM[nightF].sky[1]),ox);b.globalAlpha=1;const S=F.find(f=>f.form&&!f.dead),c=S?FORM[S.form].c:['#8fd8ff','#fff'];
  if(S&&S.form==='trueno'){const k=time*1.7|0,q=time*1.7-k,h=(k*7919%97)/97;if(q<.16&&k%3!==1){b.globalAlpha=.16;R('#bfe6ff',0,0,bw,bh);b.globalAlpha=.75;zap(h*bw|0,0,h*bw+20-h*40|0,bh*.7|0,k,'#8fd8ff',1);b.globalAlpha=1}
   b.fillStyle='rgba(150,190,255,.3)';for(let i=0;i<70;i++){const px=(((i*97+(time*260|0)-ox)%bw)+bw)%bw,py=(i*53+(time*620|0))%bh;b.fillRect(px,py,1,6)}}
  else if(S)for(let i=0;i<34;i++){const px=(((i*61-ox+Math.sin(time*2+i)*6)%bw)+bw)%bw|0,py=bh-((i*37+time*(24+i%5*9))%bh)|0;R(c[i&1],px,py,1+(i%3===0),1+(i%3===0))}}}
 // sombras
 b.fillStyle='rgba(20,8,18,.3)';for(const f of F)if(f.ground&&!f.rag)b.fillRect(X(f.x)-8,Y(f.y),16,1);
 gibDraw(X,Y,R);
 for(const c of crates){S(spr('o'+c.k+'_'+ang(c.a),60,q=>{q.rot(ang(c.a)/32*TAU);OBART[c.k](q)}),c.x,c.y);if(c.fuse||c.fly)if(time*14%2<1)S(spr('w'+c.k+'_'+ang(c.a),60,q=>{q.white=1;q.rot(ang(c.a)/32*TAU);OBART[c.k](q)}),c.x,c.y)}
 for(const i of items){if(i.t>27&&Math.sin(time*20)>0)continue;const y=i.y-14+(i.ground?Math.sin(time*4+i.x)*2:0),long=i.k==='gun'||i.k==='mel';
  if(i.para){const c=spr('para',40,q=>{q.p('#ff6f9f',-26,8,-20,-8,0,-16,20,-8,26,8);q.p('#ffe45c',-8,8,-7,-14,7,-14,8,8);q.r('#ffffff',-25,8,2,3);q.r('#ffffff',23,8,2,3)});S(c,i.x,y-42);for(const s of[-1,1])for(let k=0;k<14;k++)R('#fff1dc',X(i.x+s*(24-k*1.6)),Y(y-34+k*2),1,1)}
  b.globalAlpha=.3;disc(b,X(i.x),Y(y),11,'#ffffff');b.globalAlpha=1;S(spr('i'+i.id+ang(i.a||0),64,q=>{q.rot(ang(i.a||0)/32*TAU);if(i.k==='mel')q.sc(.85);if(long)q.tr(-13,0);WEP[i.id](q)}),i.x,y)}
 /* blanco: tú · verde: tu equipo · rojo: rivales */
 const me=meF(),hue=f=>me?f===me?'#ffffff':f.team===me.team?'#3df0b4':'#ff3b4e':f.human!==undefined?PC[f.human]:null;
 const FD={X,Y,R},fig=f0=>{const fq=fatFig(f0),f=fq?fq.f:f0;if(fq&&fq.hide)return;const hx=f.rag?f.rag.p[2].x:f.x,hy=f.rag?f.rag.p[2].y:f.y;if(f.rag&&f.rag.gone||hy>H+200)return;/* fuera de cámara no se pinta */if(!(f.rag&&f.rag.cut)&&(X(hx)<-ZM||X(hx)>bw+ZM||Y(hy)<-ZM||Y(hy)>bh+ZN))return;const cy=f.rag?ZM:ZM+34;Z.begin(ZM,cy);if(fq){if(fq.rot){Z.tr(0,-26);Z.rot(fq.rot);Z.tr(0,26)}Z.sc(fq.sx??1,fq.sy??1)}if(fq&&fq.skel){Z.sc(f.face*f.scale,f.scale);zSkel(Z)}else zF(Z,f,time);if(fq&&fq.tint&&!fq.skel)ztint(...fq.tint);Z.end();if(!f.dead&&!demo()&&!fq){const c=hue(f);if(c)Z.halo(c)}
  if(uaIs(f,'sombra')&&!f.dead)b.globalAlpha=f.human===(net.role?net.slot:f.human)?.4:.08;else if(!f.dead&&ghost(f))b.globalAlpha=.07;
  if(f.inv>0&&f.rollT<=0&&!f.rag&&Math.sin(time*50)>0)b.globalAlpha=.5;Z.blit(b,X(hx),Y(hy),ZM,cy);b.globalAlpha=1;if(f.rag&&f.rag.cut)for(const c of PIE)if(f.rag.cut&c&&!(c===1&&f.rag.hb)){const p=f.rag.p[LIMB[c][0]];if(p.y>H+100)continue;Z.begin(ZM,ZM);zRag(Z,f,time,c);Z.end();Z.blit(b,X(p.x),Y(p.y))}};
 fatDim(FD,bw,bh);for(const f of F)if(f.dead)fig(f);if(!fatSee())fatBack(FD,bw,bh);
 const FO=me?[...F].sort((a,b)=>(a===me)-(b===me)):[...F];/* la ejecución va al frente, con el resto a oscuras */if(fatV())FO.sort((a,b)=>(a===lance.a||a===lance.b)-(b===lance.a||b===lance.b)||(a===lance.a)-(b===lance.a));let fb=fatSee();for(const f of FO)if(!f.dead){if(fb&&(f===lance.a||f===lance.b)){fb=false;fatBack(FD,bw,bh)}
  if(f.aiming>0&&f.gun&&f.human!==undefined&&!demo()){const dx=Math.cos(f.aim)*f.face,dy=-Math.sin(f.aim);for(let d=46;d<250;d+=14)R('#fff1dc',X(f.x+dx*d),Y(f.y+hand(f)+dy*d),2,2)}
  if(f.clT>0&&!f.rag)for(const d of CLD){const c=clonAt(f,d);if(c)fig(c)}
  fig(f);const k=f.scale;
  if(f.blk&&!f.rag)for(let a=-1;a<=1;a+=.16)R(f.parX>0?'#ffe45c':(f.blkF??99)<=parW(f)[1]&&f.parOk||f.parN>0?'#8ff0e0':'#fff1dc',X(f.x+f.face*Math.cos(a)*27),Y(f.y-28+Math.sin(a)*30),2,2);
  if(f.dom>0&&!f.rag)drawDom(X,Y,R,f);
  if(uaIs(f,'hierro'))for(let a=0;a<8;a++){const q=time*4+a*TAU/8;R(a%2?'#8ff0e0':'#c7ccd1',X(f.x+Math.cos(q)*36)-2,Y(f.y-28+Math.sin(q)*36)-2,5,5)}
  if(f.hc>.2&&!f.rag){const r=22-(time*60%14);for(let a=0;a<6;a++)R(f.hc>.5?'#ffe45c':'#ffffff',X(f.x-f.face*12+Math.cos(a)*r),Y(f.y-36+Math.sin(a)*r),2,2)}
  if(f.stun>.2&&!f.rag)for(let a=0;a<3;a++){const q=time*6+a*2.1;R('#ffe45c',X(f.x+Math.cos(q)*18),Y(f.y-74*k+Math.sin(q)*5),2,2)}
  if(f.atk&&f.atk.k==='arma'&&f.mel!=='motosierra'&&!f.rag){const q=f.atk.t/f.atk.d;if(q>.25&&q<.7){const an=lerp(-2.2,.7,clamp((q-.15)/.45,0,1));for(let a=0;a<9;a++)R(a<5?'#ffffff':'#ffe9b8',X(f.x+f.face*Math.cos(an-a*.13)*50*k),Y(f.y-36*k+Math.sin(an-a*.13)*50*k),2,2)}}}
 drawUa(FD,bw,bh);fatFront(FD);
 for(const q of bolts){const x=X(q.x),y=Y(q.y),s=q.s+(q.t*22|0);b.globalAlpha=1-q.t/.34;if(q.t<.07){b.globalAlpha=.3;R('#ffffff',0,0,bw,bh);b.globalAlpha=1}zap(x+14,-4,x,y,s,q.c[0],5);zap(x+14,-4,x,y,s,'#ffffff',2);if(y>60)zap(x+6,y*.55|0,x+34,y*.85|0,s+3,q.c[1],1);b.globalAlpha=1}
 const line=(x1,y1,x2,y2,c,w)=>{b.fillStyle=c;const n=Math.max(1,Math.abs(x2-x1),Math.abs(y2-y1));for(let i=0;i<=n;i++)b.fillRect(Math.round(x1+(x2-x1)*i/n),Math.round(y1+(y2-y1)*i/n),w,w)};
 for(const s of shots){const w=s.w,a=Math.atan2(s.vy,s.vx),x=X(s.x),y=Y(s.y);
  if(w.tira){const x0=X(s.f.x+s.f.face*16),y0=Y(s.f.y-36),n=Math.max(1,Math.hypot(x-x0,y-y0)/4|0);for(let i=0;i<n;i++)R(i%2?'#5d6a76':(elemC(s.f)||['#c7ccd1'])[0],x0+(x-x0)*i/n-1,y0+(y-y0)*i/n-1,3,i%2?2:3)}
  if(w.puno)drawTitan(X,Y,R,s);
  else if(w.hoyo){const k=20+Math.sin(time*18)*2+Math.min(1,s.t*3)*8;disc(b,x,y,k+5,'#3b1f63');disc(b,x,y,k+2,'#c79bff');disc(b,x,y,k,'#05020a');for(let a=0;a<26;a++){const q=a*2.4+time*7,z=k+34-((time*60+a*9)%34);R(a%2?'#c79bff':'#ffffff',x+Math.cos(q)*z,y+Math.sin(q)*z*.8,2,2)}}
  else if(w.onda){const ec=elemC(s.f),R1=ec?{a:ec[0],b:ec[1]}:ROSTER[s.f.who],k=(w.big?15:s.f.form==='coloso'?11:s.f.form==='jaguar'?5:6)+Math.sin(time*40)*1.2,o=Math.sign(s.vx);for(let i=3;i>0;i--){b.globalAlpha=.5-i*.1;disc(b,x-o*i*k*.75,y+Math.sin(time*30+i)*2,k*(1-i*.2),R1.a)}b.globalAlpha=1;disc(b,x,y,k+1,'#1a0d16');disc(b,x,y,k,R1.a);disc(b,x+o,y,k*.66,R1.b);disc(b,x+o*2,y,k*.33,'#ffffff')}
  else if(w.flame){const q=s.t/s.life;b.globalAlpha=1-q*.6;disc(b,x,y,2+q*7,w.ice?(q<.4?'#ffffff':'#a9e8ff'):q<.35?'#fff3a0':q<.7?'#ff9d1c':'#e2472b');b.globalAlpha=1}
  else if(s.gun==='vendaval'){for(let k=0;k<15;k++){const q=k/15,r=4+q*15;for(let a=0;a<3;a++){const z=time*15+a*2.1+k*.55;R(a?'#d8f6ff':'#8ff0e0',x+Math.cos(z)*r,y+16-q*44+Math.sin(z)*2,3,2)}}}
  else if(w.air){const q=s.t/s.life;b.globalAlpha=1-q;for(const d of[0,-16,-30])for(let k=-.9;k<=.9;k+=.12)R('#f2fdff',X(s.x+Math.cos(a)*(d-20)+Math.cos(a+k)*(18+q*26)),Y(s.y+Math.sin(a)*(d-20)+Math.sin(a+k)*(18+q*26)),2,2);b.globalAlpha=1}
  else if(w.rocket||w.skin){const n=w.rocket?'cohete':w.skin==='canica'?'canica'+Math.abs(s.u+(s.t0??=rnd(9)|0))%3:w.skin==='abeja'||w.skin==='gallina'?w.skin+(time*16&1):w.skin,q=ang(w.skin==='disco'?0:w.skin==='bumeran'?s.t*18:w.skin==='sandia'?s.t*9:a);S(spr('s'+n+q,34,z=>{z.rot(q/32*TAU);SHOT[n](z)}),s.x,s.y)}
  else{const z=Math.min(w.pierce?.035:.018,s.t),x2=X(s.x-s.vx*z),y2=Y(s.y-s.vy*z);line(x2,y2,x,y,w.tr||'#ffb020',w.pierce||w.dmg>30?2:1);line((x+x2)/2|0,(y+y2)/2|0,x,y,'#fffbe0',w.pierce||w.dmg>30?2:1)}}
 for(const q of bombs){if(q.lava){disc(b,X(q.x),Y(q.y-6),6,'#ff5a1f');disc(b,X(q.x),Y(q.y-6),3,'#ffe45c');continue}const a=q.k==='mina'||q.k==='pato'?0:ang(q.a);const fl=q.k==='pato'&&q.vx<0;S(spr('n'+q.k+a+(q.mini?1:0)+(fl?'i':''),30,z=>{z.rot(a/32*TAU);if(q.mini)z.sc(.7);if(fl)z.sc(-1,1);WEP[q.k](z)}),q.x,q.y-6);if((q.k==='granada'||q.k==='mina'&&q.arm>.6)&&Math.sin(q.t*q.t*22)>0)disc(b,X(q.x),Y(q.y-22),2,'#ff3b2f')}
 for(const f of fires){const n=(time*12+f.x)%4|0,k=Math.min(1,(f.life-f.t)*2);if(k<.3)continue;const c=spr('f'+n,32,z=>{const s=[0,4,-3,2][n];z.p('#e2472b',-10,14,-11,2,-5+s,-8,-2,-2,s,-22,4,-4,8+s,-10,11,2,10,14);z.p('#ff9d1c',-7,14,-7,4,s*.5,-10,7,4,7,14);z.p('#ffe98a',-3,14,-3,6,0,-1,4,6,4,14)});b.drawImage(c,X(f.x)-16,Y(f.y)-23)}
 b.globalCompositeOperation='lighter';for(const f of fires.slice(0,24)){b.globalAlpha=.05;disc(b,X(f.x),Y(f.y-14),24,'#ff7a1c');disc(b,X(f.x),Y(f.y-14),14,'#ffb020')}
 for(const p of parts)if(p.ring){b.globalAlpha=.45*(1-p.t/p.life);disc(b,X(p.x),Y(p.y),p.ring*.55,'#ffb060')}b.globalCompositeOperation='source-over';b.globalAlpha=1;
 for(const p of parts){const q=1-p.t/p.life;if(!p.ring&&(X(p.x)<-9||X(p.x)>bw+9||Y(p.y)<-9||Y(p.y)>bh+9))continue;if(p.ring){const r=p.ring*(1-q*.6),w=1+3*q|0;b.fillStyle=p.col;for(let a=0;a<TAU;a+=2.4/r*1.6)b.fillRect(X(p.x+Math.cos(a)*r),Y(p.y+Math.sin(a)*r),w,w);continue}
  const r=p.r*q;if(p.shape===2){const n=Math.max(1,Math.round(r*1.2));R(p.col,X(p.x)-n,Y(p.y),n*2+1,1);R(p.col,X(p.x),Y(p.y)-n,1,n*2+1)}else if(r>5)disc(b,X(p.x),Y(p.y),r/2,p.col);else{const n=Math.max(1,Math.round(r));R(p.col,X(p.x),Y(p.y),n,p.shape===1&&(p.t*20|0)%2?Math.max(1,n-1):n)}}
 if(I===5){b.fillStyle='rgba(170,210,255,.35)';for(let i=0;i<90;i++){const px=(i*97+(time*140|0)+ox*-1)%bw,py=(i*53+(time*420|0))%bh;b.fillRect((px+bw)%bw,py,1,5)}}
 if(M.liquid){const[c1,c2,ly]=M.liquid;for(let i=0;i<bw;i+=2){const wx=(i+ox)*2;if(!dig&&solids.some(s=>wx>=(s.x<=-40?-9e3:s.x)-1&&wx<(s.x+s.w>=W+40?9e3:s.x+s.w)&&s.y+s.h>H))continue;const y=Math.round((ly+Math.sin(wx*.025+time*2.2)*4)/2)-oy;b.globalAlpha=M.lava?.95:.62;R(c1,i,y+2,2,bh);b.globalAlpha=1;R(c2,i,y,2,M.lava?3:2);const n=(wx*7+(time*(M.lava?1.5:3)|0)*37)%97;if(n<16)R(c2,i,y+6+n,2,1)}
  if(M.lava){b.globalCompositeOperation='lighter';for(let k=0;k<5;k++){b.globalAlpha=.05;R('#ff5a1f',0,Y(ly)-(k+1)*10,bw,(k+1)*10)}b.globalCompositeOperation='source-over';b.globalAlpha=1}}
 if(mdOn('viento')){const s=windDir();b.globalAlpha=.5;for(let i=0;i<34;i++){const px=(((i*83+s*time*(320+i%5*40)-ox)%bw)+bw)%bw|0;R('#e8fbff',px,(i*59)%bh,14+i%4*5,1)}b.globalAlpha=1}
 drawDark(X,Y,bw,bh);
 if(sign){const x=X(sign.x);R(T.ink,x-2,0,4,Y(190));R(T.ink,x-22,Y(186),44,39);R('#ffe45c',x-20,Y(190),40,35);for(let k=0;k<3;k++)R(T.ink,x-16+k*13,Y(196),6,28)}}
/* barras y nombres, nítidos sobre el mundo ampliado */
function labels(){if(demo())return;const me=meF(),lk=clamp(.82/cam.z,.8,1.6);g.textAlign='center';g.lineJoin='round';
 for(const f of F)if(!f.dead&&!(f.cl&&fatV())&&!darkHide(me,f)&&!ghost(f)&&!(uaIs(f,'sombra')&&net.role&&f.human!==net.slot)){const y=Math.round(f.y-(f.h>40?88:66)*f.scale),w=44*f.scale,hum=f.human!==undefined;g.save();g.translate(f.x,y+4);g.scale(lk,lk);g.translate(-f.x,-y-4);g.fillStyle='#1a0d16';g.fillRect(f.x-w/2-2,y,w+4,8);g.fillStyle=hum?PC[f.human]:'#ffe3d3';g.fillRect(f.x-w/2,y+2,w*clamp(f.hp/f.max,0,1),4);
  if((f.sta??100)<99){g.fillStyle='#1a0d16';g.fillRect(f.x-w/2-2,y+8,w+4,5);g.fillStyle='#8ff0e0';g.fillRect(f.x-w/2,y+8,w*f.sta/100,3)}
  if(hum){g.font='400 24px '+body;g.lineWidth=5;g.strokeStyle='#1a0d16';const nm=net.role&&net.names[f.human]||(f===me?'TÚ':'J'+(f.human+1));g.strokeText(nm,f.x,y-5);g.fillStyle=f===me?'#fff':PC[f.human];g.fillText(nm,f.x,y-5);if(f.tf&&(!net.role||f===me)){const S=FORM[pickForm(f)],t='‹ '+tx(S.n)+' ›';g.font='400 34px '+body;g.lineWidth=7;g.strokeText(t,f.x,y-54);g.fillStyle=S.c[1];g.fillText(t,f.x,y-54)}
   if(f===me){const q=y-30+Math.round(Math.sin(time*6)*3);for(const[c,o]of[['#1a0d16',4],['#ffffff',0]]){g.fillStyle=c;g.beginPath();g.moveTo(f.x-11-o,q-13-o*.6);g.lineTo(f.x+11+o,q-13-o*.6);g.lineTo(f.x,q+o*1.2);g.fill()}}chatBub(f,y)}if(f.charge>0){g.fillStyle='#ffe45c';g.fillRect(f.x-w/2,y+13,w*f.charge,4)}g.restore()}
 drawPapa();for(const p of floats){if(darkAt(p.x,p.y+60))continue;g.globalAlpha=Math.min(1,(.9-p.t)*3);g.font='400 25px '+body;g.lineWidth=5;g.strokeStyle='#1a0d16';g.strokeText(p.s,p.x,p.y-p.t*40);g.fillStyle=p.col;g.fillText(p.s,p.x,p.y-p.t*40)}g.globalAlpha=1}
const icon=id=>spr('h'+id,40,z=>{z.sc(.8);z.tr(id in GUN||id in MEL?-13:0,0);WEP[id](z)});
function panel(x,y,w,h,col='rgba(26,13,22,.86)'){x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);g.fillStyle=col;g.fillRect(x+3,y,w-6,h);g.fillRect(x,y+3,w,h-6)}
/* márgenes seguros del teléfono (muesca, bordes redondos) */
let saL=0,saR=0;const safeIn=()=>{const s=getComputedStyle(document.documentElement);saL=parseFloat(s.getPropertyValue('--sal'))||0;saR=parseFloat(s.getPropertyValue('--sar'))||0};
/* de 5 a 8 jugadores: fichas bajas en filas, con el arma y la furia a la vista */
function miniHud(f,x,y,w,u){const R=ROSTER[f.who],id=f.gun||f.mel;g.globalAlpha=f.dead?.55:1;panel(x,y,w,48*u);g.fillStyle=R.c;g.fillRect(x+4*u,y+4*u,40*u,40*u);g.drawImage(bust(f.who,f.dead,f.form),x+2*u,y+2*u,44*u,44*u);
 g.textAlign='left';g.fillStyle=PC[f.human]||'#fff';g.font=`400 ${22*u}px ${body}`;g.fillText(f.name,x+52*u,y+20*u,(id?160:238)*u);if(id){g.drawImage(icon(id),x+214*u,y-4*u,38*u,38*u);g.fillStyle='#fff';g.fillText(f.gun?f.ammo:f.uses,x+256*u,y+20*u)}
 g.fillStyle='#5b2531';g.fillRect(x+52*u,y+26*u,238*u,11*u);g.fillStyle=f.hp<30&&Math.sin(time*12)>0?'#fff':PC[f.human]||'#ffe3d3';g.fillRect(x+52*u,y+26*u,238*u*clamp(f.hp/f.max,0,1),11*u);
 if(rul()!=='armas'){const k=(f.fu||0)/100;g.fillStyle='#3b1f63';g.fillRect(x+52*u,y+39*u,238*u,5*u);g.fillStyle=f.form?FORM[f.form].c[time*8&1]:k>=1?(time*8&1?'#ffe45c':'#ff9d1c'):k>=.5?'#ff9fd6':'#c79bff';g.fillRect(x+52*u,y+39*u,238*u*k,5*u);if(!f.form){g.fillStyle='#fff';g.fillRect(x+170*u,y+39*u,2*u,5*u)}}g.globalAlpha=1}
function hud(){if(fatSee()){hudLance(1);return}
 const U=clamp(vw/1200,.62,1.15),hu=F.filter(f=>f.human!==undefined||match.mode==='versus').sort((a,b)=>(a.human??9)-(b.human??9)),many=hu.length>2,big=hu.length>4,col=big?(vw<600?2:4):hu.length,pu=many?Math.min(big?Math.min(U,.85):U,(vw-24-saL-saR-(col-1)*8)/col/300):U;
 let u=pu;hu.forEach((f,i)=>{const w=300*u,x=Math.round(saL+(hu.length<2?12:12+i%col*(vw-24-saL-saR-w)/(col-1))),y=12+(i/col|0)*(50*u+4),R=ROSTER[f.who];if(big){miniHud(f,x,y,w,u);return}
  panel(x,y,w,74*u);g.fillStyle=R.c;g.fillRect(x+6*u,y+6*u,62*u,62*u);g.drawImage(bust(f.who,f.dead,f.form),x+3*u,y+3*u,68*u,68*u);
  g.textAlign='left';g.fillStyle='#fff';g.font=`400 ${22*u}px ${body}`;g.fillText(f.name,x+76*u,y+21*u,(f.form||f.fu>=100?146:216)*u);
  g.fillStyle='#5b2531';g.fillRect(x+76*u,y+28*u,214*u,12*u);g.fillStyle=f.hp<30&&Math.sin(time*12)>0?'#fff':PC[f.human]||'#ffe3d3';g.fillRect(x+76*u,y+28*u,214*u*clamp(f.hp/f.max,0,1),12*u);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x+76*u,y+28*u,214*u*clamp(f.hp/f.max,0,1),3*u);
  if(rul()!=='armas'){const k=(f.fu||0)/100;g.fillStyle='#3b1f63';g.fillRect(x+76*u,y+41*u,214*u,5*u);g.fillStyle=f.form?FORM[f.form].c[time*8&1]:k>=1?(time*8&1?'#ffe45c':'#ff9d1c'):k>=.5?'#ff9fd6':'#c79bff';g.fillRect(x+76*u,y+41*u,214*u*k,5*u);if(!f.form){g.fillStyle='#fff';g.fillRect(x+182*u,y+41*u,2*u,5*u)}if((k>=1||f.form)&&!f.dead){g.textAlign='right';g.fillStyle='#ffe45c';g.font=`400 ${19*u}px ${body}`;g.fillText(f.form?FORM[f.form].n:formOn()?'En espera':'¡Furia!',x+290*u,y+21*u);g.textAlign='left'}}
  if(f.form&&!f.dead)drawStars(f,x+190*u,y+54*u,u);
  if(f.dead&&f.y>4000){g.fillStyle='#ffe3d3';g.font=`400 ${19*u}px ${body}`;g.fillText('En espera',x+76*u,y+65*u)}
  let ix=x+76*u;g.font=`400 ${20*u}px ${body}`;for(const[id,q]of[[f.gun,f.ammo],[f.mel,f.uses],[f.nq?f.nade:null,f.nq]])if(id){g.drawImage(icon(id),ix-6*u,y+30*u,56*u,56*u);g.fillStyle='#fff';g.fillText(q,ix+(id===f.nade?34:44)*u,y+64*u);ix+=(id===f.nade?56:74)*u}});
 u=U;const top=big?Math.ceil(hu.length/col)*(50*pu+4)+16:many||vw<900?pu*74+20:0;g.textAlign='center';
 if(match.mode==='superv'){g.font=`400 ${24*u}px ${disp}`;st('Oleada '+wave,vw/2,top+34*u);g.font=`400 ${21*u}px ${body}`;st('Quedan '+alive().filter(f=>f.team===1).length,vw/2,top+56*u)}
 else if(match.mode==='jefe'){}
 else{const L=match.mode==='equipo'?[F.find(f=>f.team===0),F.find(f=>f.team===1)].filter(Boolean):F,s=Math.min(46*u,(top?vw-40:vw-640*u)/L.length);L.forEach((f,i)=>{const x=vw/2+(i-(L.length-1)/2)*s,y=top+(top?20:30)*u,k=17*u;g.globalAlpha=f.dead&&match.mode!=='equipo'?.4:1;panel(x-k,y-k,k*2,k*2,'#1a0d16');panel(x-k+3,y-k+3,k*2-6,k*2-6,ROSTER[f.who].a);g.font=`400 ${18*u}px ${disp}`;st(f.wins,x,y+6*u)});g.globalAlpha=1}
 g.textAlign='right';g.font=`400 ${20*u}px ${body}`;feed.forEach((p,i)=>{g.globalAlpha=Math.min(1,5-p.t);st((p.a?tx(p.a)+' '+tx('derriba a')+' '+tx(p.b):tx(p.b)+' '+tx('cae'))+(p.how?' ('+tx(p.how)+')':''),vw-16,Math.max(130*u,top+60*u)+i*24*u)});g.globalAlpha=1;
 g.textAlign='center';if(sign&&sign.x>W){g.font=`400 ${28*u}px ${disp}`;st('¡Señal! Cuidado arriba',vw/2,vh*.2)}
 edges(u,Math.max(130*u,top+60*u));drawCds(u,Math.max(130*u,top+60*u)+(net.role?32*u:0));if(match.mode==='practica')practice(u);drawTut();drawUlt(u);hudMod(u,top);hudLance(u);
 if(net.role){const q=net.role==='g'&&net.slot>=MP?'Estás mirando':net.role==='g'&&!F.some(f=>f.human===net.slot)?'Entras en la próxima partida':net.eyes?net.eyes+' mirando':'';if(q){g.textAlign='left';g.font=`400 ${19*u}px ${body}`;st(q,14,Math.max(130*u,top+60*u)+22*u);g.textAlign='center'}}
 if(act('gravedad')){g.font=`400 ${24*u}px ${disp}`;st('Gravedad baja',vw/2,vh*.16)}
 if(net.role==='g'&&net.ping){g.textAlign='left';g.font=`400 ${19*u}px ${body}`;st('Ping '+R0(net.ping)+' ms',14,Math.max(130*u,top+60*u));g.textAlign='center'}
 if(net.role){const q=performance.now()-net.lastRx>1500?net.role==='g'?'Sin señal del anfitrión…':'Sin señal de tus amigos…':guest()&&net.pause?'El anfitrión ha pausado la partida':'';if(q){g.font=`400 ${24*u}px ${disp}`;st(q,vw/2,vh*.3)}}
 if(banner){const s=Math.min(68,vw/12),k=Math.min(1,phaseT*6),y=vh*.42,h=s*(banner[1]?2:1.45);g.save();g.translate(vw/2,y);g.scale(1,k);g.fillStyle='#1a0d16';g.fillRect(-vw,-s-6,vw*2,h+12);g.fillStyle='#d9301f';g.fillRect(-vw,-s,vw*2,h);g.fillStyle='#ffe45c';for(let x=-vw/2;x<vw/2;x+=24){g.fillRect(x,-s,12,4);g.fillRect(x+12,-s+h-4,12,4)}
  g.font=`400 ${s}px ${disp}`;const w=g.measureText(banner[0]).width;if(w>vw*.92)g.font=`400 ${s*vw*.92/w}px ${disp}`;g.fillStyle='#fff';g.fillText(banner[0],0,s*.08);if(banner[1]){g.font=`400 ${s*.5}px ${body}`;g.fillStyle='#ffe3d3';g.fillText(banner[1],0,s*.68)}g.restore()}}
/* Práctica guiada: marca cada movimiento cuando te sale; "soltar arma" sin armas lo salta */
function practice(u){const f=F[0],T=touch&&document.body.classList.contains('touch');let i=match.pr||0;const m=PRAC[i%PRAC.length],a=f.atk;
 if(match.okT>0){match.okT-=.016;if(match.okT<=0){match.pr=i+1;match.done=0}}else if(m[2]==='*form'?f.form:m[2]==='*parry'?f.parN>0||f.parX>0:m[2]==='*pperf'?f.parX>0:a&&(a.k===m[2]||a.big&&m[2]==='meteoro')&&(m[3]===undefined||a.n===m[3])){match.okT=.9;sfx('take')}
 if(f.inp.drop&&!match.sk&&!f.gun&&!f.mel){match.pr=i+1;match.okT=0}match.sk=!!f.inp.drop;
 const k=Math.max(.72,Math.min(u,vh/760)),h=24*k,w=330*k,x=T?14:vw-w-12,y=Math.max(92*u,100*k),n=T?4:7;panel(x,y,w,h*(n+2.5));g.textAlign='left';g.font=`400 ${20*k}px ${body}`;g.fillStyle='#c79bff';g.fillText(`Práctica: ${i%PRAC.length+1} de ${PRAC.length}`,x+10*k,y+h);
 for(let j=0;j<n;j++){const q=PRAC[(i+j)%PRAC.length],yy=y+h*(j+2.1),ok=j===0&&match.okT>0;if(j===0){g.fillStyle=ok?'#0fb5a5':'#8e1622';g.fillRect(x+4,yy-h*.78,w-8,h)}g.globalAlpha=j?.75:1;g.fillStyle='#ffe45c';g.fillText((ok?'¡Bien! ':'')+q[0],x+10*k,yy);g.fillStyle='#fff';g.textAlign='right';g.fillText(q[1],x+w-10*k,yy);g.textAlign='left'}g.globalAlpha=.8;g.fillStyle='#ffe3d3';g.fillText('Saltar este: soltar arma',x+10*k,y+h*(n+2.1));g.globalAlpha=1;
 const A={d:'↓',u:'↑',l:'←',r:'→',dl:'↙',dr:'↘',ul:'↖',ur:'↗'};if(f.mo){g.font=`400 ${34*k}px ${body}`;g.textAlign='center';st(f.mo.filter(m=>A[m[0]]&&f.mt-m[1]<1.5).map(m=>A[m[0]]).join(' '),vw/2,vh*.24)}}
/* habilidades que se están recargando, bajo el marcador del jugador de esta pantalla */
function drawCds(u,y){const me=meF();if(!me||me.dead)return;const L=Object.keys(me.cds);if(!L.length)return;const h=22*u,w=138*u;g.textAlign='left';g.font=`400 ${18*u}px ${body}`;
 L.forEach((k,i)=>{const yy=y+i*(h+3);panel(14,yy,w,h,'rgba(26,13,22,.78)');g.fillStyle='#8a4fd0';g.fillRect(16,yy+h-5,(w-4)*(1-me.cds[k]/SKCD[k]),3);g.fillStyle='#fff';g.fillText(SKN[k],20,yy+15*u,w-44*u);g.textAlign='right';g.fillStyle='#ffe45c';g.fillText(Math.ceil(me.cds[k])+' s',8+w,yy+15*u);g.textAlign='left'});g.textAlign='center'}
/* flechas en el borde hacia los rivales que no caben en pantalla */
function edges(u,top){const me=small()&&meF();if(!me||me.dead)return;const s=Math.max(30,44*u),lj=f=>Math.hypot(f.x-me.x,f.y-me.y)+(f.team===me.team?900:0),L=F.filter(f=>!f.dead&&f!==me&&!uaIs(f,'sombra')&&!ghost(f)&&!darkHide(me,f)).sort((a,b)=>lj(a)-lj(b)).slice(0,5);/* solo los más cercanos: con 8 taparían la pantalla */for(const f of L){const x=(f.x-cam.x)*cam.z+vw/2,y=(f.y-30-cam.y)*cam.z+vh/2;if(x>-6&&x<vw+6&&y>-6&&y<vh+6)continue;
  /* sin quedar debajo de la palanca ni de los botones */const T=document.body.classList.contains('touch'),dn=y>vh&&x>0&&x<vw,X=T&&dn?clamp(x,vw*.27,vw*.66):clamp(x,s*.8,vw-s*.8),Y=T&&!dn?clamp(y,top,Math.max(top,vh*.42)):clamp(y,top,vh-s*.8),a=Math.atan2(y-Y,x-X),c=f.team===me.team?'#3df0b4':'#ff3b4e';g.fillStyle=c;g.beginPath();g.moveTo(X+Math.cos(a)*s*.78,Y+Math.sin(a)*s*.78);g.lineTo(X+Math.cos(a+.6)*s*.5,Y+Math.sin(a+.6)*s*.5);g.lineTo(X+Math.cos(a-.6)*s*.5,Y+Math.sin(a-.6)*s*.5);g.fill();
  panel(X-s/2,Y-s/2,s,s,c);g.fillStyle=ROSTER[f.who].c;g.fillRect(X-s/2+3,Y-s/2+3,s-6,s-6);g.drawImage(bust(f.who,false,f.form),X-s/2+1,Y-s/2+1,s-2,s-2)}}
function st(s,x,y){g.lineWidth=4;g.strokeStyle='#1a0d16';g.lineJoin='round';g.strokeText(s,x,y);g.fillStyle='#fff';g.fillText(s,x,y)}
