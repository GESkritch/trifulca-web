/* Ejecuciones: una por luchador (0..7) y otra por transformación (8..15, en el orden de FK; las formas añadidas después van desde la 64).
   Todo sale del reloj del lance (lance.t), así que anfitrión e invitados dibujan y oyen la misma escena sin mandar nada más.
   n nombre · d segundos hasta el golpe final · cut partes que se sueltan (solo con Desmembramiento) · gone el cuerpo desaparece
   a(t,L) y c(t,L) pose de quien ejecuta y de quien la sufre: x,y se suman a su sitio; sx,sy,rot, tint, hide, skel
   ev [segundo, función(L, x, y)] · back/front(t,L,D) dibujo detrás y delante de los dos */
Object.assign(SFX,{hueso(){noise(.8,.07,1700,2,'bandpass');noise(.6,.16,420);tone(190,45,.5,.13,'sine')},tajo(){noise(.5,.16,4200,2,'bandpass');tone(1500,300,.12,.12,'sawtooth')}});
const FATQ=255,ramp=(t,a,b)=>clamp((t-a)/(b-a),0,1),pose=(k,q=.5,n=0)=>({k,n,t:clamp(q,0,1)*.5,d:.5,sh:1,hit:new Set}),wob=(t,k=2)=>Math.sin(t*70)*k;
/* chispas y salpicaduras: con Desmembramiento apagado salen del color de quien ejecuta */
const fatCol=L=>elemC(L.a)||[ROSTER[L.a.who].a,ROSTER[L.a.who].b],spl=(L,x,y,n=14,o={})=>{part(x,y,n,cfg.gore?BLOOD:[...fatCol(L),'#fff'],380,{vy:-120,life:1.1,...o})},hitF=(L,x,y,n=14,s='hueso')=>{sfx(s);shake=Math.max(shake,11);L.fl=.07;spl(L,x,y-30,n)};
const each=(a,b,st,fn)=>{const o=[];for(let t=a;t<b-.001;t+=st)o.push([t,fn]);return o};
const boltAt=(x,y)=>{sfx('trueno');bolts.push({x,y,t:0,c:['#8fd8ff','#ffe45c'],s:Math.random()*99});shake=Math.max(shake,10);part(x,y,12,['#8fd8ff','#fff'],380,{shape:2,g:0,life:.6})};
const FAT=[
 {n:'Salsa picante',d:2.3,gone:1,
  a:t=>t<.35?{atk:pose('respiro')}:t<1.75?{atk:pose('onda',.8),x:wob(t,1)}:t<2.1?{hc:1}:{atk:pose('cargado',(t-2.1)*3)},c:t=>({x:t>.4&&t<1.8?wob(t):0,tint:['#1a1210',ramp(t,.5,1.7)*.88]}),
  ev:[...each(.4,1.7,.2,(L,x,y)=>{sfx('burn');part(x,y-30,8,['#ff5a1f','#ffd34d'],220,{g:-300,life:.9})}),[2.25,(L,x,y)=>{sfx('boom');shake=20;part(x,y-30,50,['#1a1210','#ff5a1f','#5b4650'],620,{life:1.5})}]],
  front(t,L,D){if(t<.38||t>1.75)return;const s=L.a.face,x0=D.X(L.a.x+s*12),y0=D.Y(L.a.y-50),x1=D.X(L.c.x+s*14),y1=D.Y(L.c.y-30);for(let i=0;i<26;i++){const q=(i/26+t*3)%1;b.globalAlpha=.9-q*.4;disc(b,x0+(x1-x0)*q+wob(t+i,2),y0+(y1-y0)*q+Math.sin(i*7+t*30)*q*9,2+q*7,q<.3?'#fff3a0':q<.7?'#ff9d1c':'#e2472b')}b.globalAlpha=1}},
 {n:'Alto voltaje',d:2.1,cut:[1],vy:-520,vx:120,
  a:t=>({atk:pose('terremoto',.3)}),c:t=>({y:-26*ramp(t,.4,.7),x:t>.45?wob(t):0,skel:t>.45&&t<1.9&&(t*14|0)%2===0,air:1}),
  ev:[[.45,(L,x,y)=>boltAt(x,y-26)],[.95,(L,x,y)=>{boltAt(x,y-26);hitF(L,x,y-20,8)}],[1.4,(L,x,y)=>boltAt(x,y-26)],[1.85,(L,x,y)=>boltAt(x,y-26)],[2.05,(L,x,y)=>{sfx('boom');shake=20;spl(L,x,y-80,40,{vy:-420,life:1.5})}]],
  front(t,L,D){if(t<.45)return;const s=time*40|0,x=D.X(L.c.x),y=D.Y(L.c.y-56);zap(D.X(L.a.x+L.a.face*8),D.Y(L.a.y-66),x,y,s,'#8fd8ff',2);zap(D.X(L.a.x+L.a.face*8),D.Y(L.a.y-66),x,y,s,'#fff',1)}},
 {n:'Ocho brazos',d:2.4,cut:[1,2,4,8,16],vy:-300,
  a:t=>({atk:t<.4?pose('terremoto',.3):pose('tormenta',(t*.8)%1)}),c:t=>{const p=ramp(t,1.5,2.35);return{y:-50*ramp(t,.45,.9),sx:1+p*.45+(p?wob(t,.05):0),rot:Math.sin(t*9)*.12,air:1}},
  ev:[[.4,(L,x,y)=>{sfx('stick');part(x,y,14,'#5b4650',240,{vy:-120})}],[.8,(L,x,y)=>sfx('stick')],...each(1.5,2.2,.2,(L,x,y)=>hitF(L,x+rnd(-20,20),y-50,9)),[2.35,(L,x,y)=>{sfx('corte');sfx('boom');shake=22;spl(L,x,y-80,60,{life:1.5})}]],
  back(t,L,D){const e=ramp(t,.35,.8),R=ROSTER[L.a.who],p=ramp(t,1.5,2.35)*26;for(const[i,dx,dy]of[[0,-24,-84],[1,24,-84],[2,-20,-54],[3,20,-54]]){const x0=L.c.x+(i%2?1:-1)*(62+i*9),y0=L.c.y,x1=L.c.x+dx+Math.sign(dx)*p,y1=L.c.y+dy;for(let k=0;k<=26*e;k++){const q=k/26,x=lerp(x0,x1,q)+Math.sin(q*6+t*7+i)*16*(1-q),y=lerp(y0,y1,q)-Math.sin(q*3.1)*18;disc(b,D.X(x),D.Y(y),6-q*3,'#1a0d16');disc(b,D.X(x),D.Y(y),5-q*3,R.a);if(k%4===1)D.R(R.b,D.X(x),D.Y(y),2,2)}}}},
 {n:'Acupuntura',d:2.2,cut:[2,8],vy:-420,
  a:t=>({atk:pose('terremoto',t%.6<.18||t>1.9?.2:.7)}),c:t=>({y:-56*ramp(t,.45,.55)+(t>1.05&&t<1.2?-8:0)+(t>1.65&&t<1.8?-10:0),rot:t>.5?-1.35:0,x:t>.5?wob(t,.7):0,air:1}),
  ev:[[.48,(L,x,y)=>{hitF(L,x,y-24,20);sfx('tajo')}],[1.05,(L,x,y)=>{hitF(L,x-14,y-30,18);sfx('tajo')}],[1.65,(L,x,y)=>{hitF(L,x+14,y-30,22);sfx('tajo')}],...each(.7,2.1,.18,(L,x,y)=>spl(L,x+rnd(-20,20),y-48,3,{vy:0}))],
  back(t,L,D){this.sp(t,L,D,0)},front(t,L,D){this.sp(t,L,D,1)},
  sp(t,L,D,k){const R=ROSTER[3];for(const[t0,dx,h,z]of[[.45,-8,86,0],[.45,16,70,1],[1.02,-24,82,1],[1.02,2,92,0],[1.62,26,84,0],[1.62,-14,96,1]])if(z===k){const e=ramp(t,t0,t0+.07)*h/2;if(e<1)continue;const x=D.X(L.c.x+dx),y=D.Y(L.c.y);for(let i=0;i<e;i++){const w=1+(e-i)/e*5|0;D.R('#1a0d16',x-w-1,y-i,w*2+2,1);D.R(i>e-5?'#fff1dc':R.a,x-w,y-i,w*2,1);if(i%5===0)D.R('#9ae0a8',x-w+1,y-i,1,1)}}}},
 {n:'Fruta picada',d:2.3,cut:[1,2,4,8,16],vy:-260,
  a:t=>{const k=(t-.35)/.22|0,on=t>.35&&t<1.45;return on?{x:(k%2?-1:1)*44*(1-2*ramp((t-.35)%.22,0,.12)),turn:k%2,atk:pose('embestida')}:t<.35?{hc:1}:{x:-10,turn:1,atk:t>1.75&&t<2?pose('gancho',.9):null}},c:t=>({x:t>.35&&t<1.45?wob(t):0,stiff:1}),
  ev:[...each(.4,1.45,.22,(L,x,y)=>{sfx('tajo');shake=Math.max(shake,6)}),[1.85,(L,x,y)=>sfx('beep')],[2.2,(L,x,y)=>{sfx('corte');sfx('corte');shake=20;spl(L,x,y-30,60,{life:1.4})}]],
  front(t,L,D){for(let k=0;k<5;k++){const t0=.42+k*.22,q=t-t0;if(q<0)continue;const an=[-.5,.6,-.15,1,.2][k],g0=q<.14?48:t>1.95?26:0;if(!g0)continue;const x=D.X(L.c.x),y=D.Y(L.c.y-14-k*9);for(let i=-g0;i<=g0;i++)D.R(Math.abs(i)<g0*.6?'#ffffff':'#ffe45c',x+Math.cos(an)*i*.8,y+Math.sin(an)*i*.5,2,q<.14?2:1)}}},
 {n:'Noche de feria',d:2.4,cut:[1,2,16],vy:-200,up:150,
  a:t=>t<.55?{atk:pose('luna',t*2)}:{atk:pose('respiro')},c:t=>({y:-150*ramp(t,.6,2.2)**1.4,rot:t>.4?t*9:0,air:1}),
  ev:[[.35,(L,x,y)=>hitF(L,x,y,16)],[.6,(L,x,y)=>sfx('cohetes')],[1.2,(L,x,y)=>sfx('cohetes')],...each(.65,2.3,.05,(L,x,y)=>part(x,y-150*ramp(L.t,.6,2.2)**1.4-10,3,['#ffd34d','#ff5a1f','#fff'],120,{vy:180,life:.7})),[2.36,(L,x,y)=>{sfx('boom');sfx('boom');shake=24;for(const c of['#ffe45c','#ff6f9f','#35d0ba','#c79bff'])part(x,y-175,26,[c,'#fff'],760,{g:260,shape:2,life:1.8});spl(L,x,y-170,40,{life:1.6})}]],
  front(t,L,D){if(t<.6)return;const y=L.c.y-150*ramp(t,.6,2.2)**1.4-28,x=L.c.x;for(const s of[-9,9]){D.R('#1a0d16',D.X(x+s)-3,D.Y(y)-8,7,17);D.R('#d9301f',D.X(x+s)-2,D.Y(y)-6,5,14);D.R('#ffe45c',D.X(x+s)-2,D.Y(y)-1,5,3);D.R(time*20&1?'#fff3a0':'#ff9d1c',D.X(x+s)-1,D.Y(y)+8,3,7)}}},
 {n:'Gran medusa',d:2.5,gone:1,
  a:t=>({x:26*ramp(t,.1,.5),atk:pose('respiro')}),c:t=>({y:-34*ramp(t,.8,1.3),rot:t>.9?t*3:0,sx:1-ramp(t,1.3,2.4)*.55,sy:1-ramp(t,1.3,2.4)*.55,tint:['#ff6f9f',ramp(t,.9,2.2)*.75],skel:t>1.9,air:1}),
  ev:[[.3,(L,x,y)=>sfx('onda')],[.85,(L,x,y)=>{sfx('splash');shake=12}],...each(1.1,2.4,.22,(L,x,y)=>{sfx('stick');part(x,y-50,5,['#ff6f9f','#b7f3ff'],120,{g:-160,life:.9});L.fl=.04}),[2.45,(L,x,y)=>{sfx('splash');sfx('hueso');shake=18;part(x,y-50,26,['#ff6f9f','#b7f3ff','#fff'],520,{life:1.3});part(x,y-50,14,['#fff1dc'],420,{shape:1,life:1.7,r:1.4})}]],
  front(t,L,D){const y=L.c.y-62-230*(1-ramp(t,.25,.85)),x=D.X(L.c.x),Y0=D.Y(y),q=Math.sin(t*11)*2,sq=t>1.1?Math.sin(t*26)*2:0;b.globalAlpha=.62;disc(b,x,Y0-8,30+sq,'#ff6f9f');D.R('#ff6f9f',x-30-sq,Y0-8,60+sq*2,22);b.globalAlpha=.9;for(let i=-3;i<=3;i++)for(let k=0;k<20;k+=2)D.R(i%2?'#b7f3ff':'#ffb3d1',x+i*9+Math.sin(k*.4+t*8+i)*3,Y0+14+k,3,2);disc(b,x-10,Y0-14+q,4,'#fff');disc(b,x+10,Y0-14+q,4,'#fff');D.R('#3b1f63',x-10,Y0-15+q,3,4);D.R('#3b1f63',x+9,Y0-15+q,3,4);b.globalAlpha=1}},
 {n:'Perforadora',d:2.3,cut:[8,16,1],vy:-640,
  a:t=>t<.3?{atk:pose('terremoto',.3)}:{hide:t<2.28},c:t=>({y:-46*ramp(t,.75,1),rot:0,spin:t>.8,x:t>.8?wob(t,3):0,air:1}),
  ev:[[.3,(L,x,y)=>{sfx('thud');part(L.a.x,y,24,'#5b4650',300,{vy:-160})}],...each(.35,.8,.08,(L,x,y)=>part(lerp(L.a.x,x,ramp(L.t,.35,.8)),y,5,'#8a5427',160,{vy:-140})),...each(.8,2.25,.11,(L,x,y)=>{sfx('saw');shake=Math.max(shake,7);spl(L,x,y-30,6,{vy:-80});part(x,y,3,'#8a5427',220,{vy:-160})}),[2.26,(L,x,y)=>{sfx('boom');sfx('hueso');shake=22;spl(L,x,y-40,50,{life:1.5})}]],
  back(t,L,D){const e=ramp(t,.74,.9);if(e<=0)return;const h=34*e|0,x=D.X(L.c.x),y=D.Y(L.c.y);for(let i=0;i<h;i++){const w=1+(h-i)*.42|0;D.R('#1a0d16',x-w-1,y-i,w*2+2,1);D.R((i+(t*60|0))%7<3?'#e8edf0':'#8d9aa6',x-w,y-i,w*2,1)}}},
 /* transformaciones: trueno, fénix, coloso, jaguar, sombra, hierro, hielo, veneno */
 {n:'Ira del cielo',d:2.3,gone:1,
  a:t=>({y:-34*ramp(t,.1,.4),atk:pose('terremoto',.3),air:1}),c:t=>({x:t>.4?wob(t,3):0,skel:t>.4&&(t*16|0)%2===0,tint:['#0b0b18',ramp(t,.6,2)*.85]}),
  ev:[...[.4,.75,1.05,1.3,1.5,1.7,1.85,2,2.1,2.2].map((q,i)=>[q,(L,x,y)=>{boltAt(x+(i%3-1)*16,y);if(i%2)L.fl=.05}]),[2.27,(L,x,y)=>{sfx('boom');shake=26;part(x,y-30,50,['#2b2430','#8fd8ff','#fff'],700,{life:1.6})}]]},
 {n:'Cremación',d:2.3,gone:1,
  a:t=>({y:-52*ramp(t,.1,.5),atk:pose('respiro'),air:1}),c:t=>({y:-40*ramp(t,.6,1.6),x:t>.5?wob(t):0,tint:['#1a0a05',ramp(t,.6,1.9)*.92],skel:t>1.95&&(t*18|0)%2===0,air:1}),
  ev:[[.5,(L,x,y)=>{sfx('boom');shake=14}],...each(.55,2.2,.16,(L,x,y)=>{sfx('burn');part(x,y-10,9,['#ff5a1f','#ffd34d','#fff'],200,{g:-700,vy:-160,life:1})}),[2.26,(L,x,y)=>{sfx('boom');sfx('burn');shake=24;part(x,y-60,50,['#ff5a1f','#ffd34d','#2b1a10'],680,{g:120,life:1.7})}]],
  back(t,L,D){this.fl(t,L,D,1)},front(t,L,D){b.globalAlpha=.5;this.fl(t,L,D,.55);b.globalAlpha=1},
  fl(t,L,D,k){const e=ramp(t,.5,.7);if(!e)return;const x=D.X(L.c.x),y=D.Y(L.c.y),h=92*e|0;for(let i=0;i<h;i+=2){const w=(22-i*.12)*k*(.85+Math.sin(i*.35-t*26)*.2);D.R('#e2472b',x-w,y-i,w*2,2);D.R('#ff9d1c',x-w*.66,y-i,w*1.32,2);D.R('#fff3a0',x-w*.3,y-i,w*.6,2)}}},
 {n:'Tortilla',d:2.4,gone:1,
  a:t=>({x:16*ramp(t,0,.25),atk:pose('terremoto',t<.6||t>.85&&t<1.15||t>1.45&&t<1.95?.2:.7)}),c:t=>{const s=t<.65?1:t<1.2?.62:t<2?.36:.08;return{sy:s,sx:1+(1-s)*.55,stiff:1}},
  ev:[[.65,(L,x,y)=>{hitF(L,x,y+14,18);sfx('thud')}],[1.2,(L,x,y)=>{hitF(L,x,y+18,24);sfx('thud')}],[2,(L,x,y)=>{hitF(L,x,y+24,50);sfx('boom');shake=28;part(x,y,30,'#8a5427',420,{vy:-160})}]],
  front(t,L,D){let y;if(t<.65)y=-190+134*ramp(t,.3,.65)**3;else if(t<1.2)y=t<.9?-56-60*ramp(t,.7,.9):-116+82*ramp(t,1,1.2)**3;else y=t<1.7?-34-150*ramp(t,1.3,1.7):-184+180*ramp(t,1.8,2)**3;const x=D.X(L.c.x),Y0=D.Y(L.c.y+y),h=60;D.R('#1a0d16',x-26,Y0-h,52,h+1);D.R('#c98a4b',x-24,Y0-h,48,h-1);D.R('#e0a878',x-24,Y0-18,48,17);for(let i=0;i<4;i++){D.R('#7a4a22',x-24+i*12,Y0-17,1,16);D.R('#f1c79a',x-22+i*12,Y0-16,8,3)}D.R('#7a4a22',x-24,Y0-20,48,2)}},
 {n:'Mil garras',d:2.2,cut:[1,2,4,8,16],vy:-480,
  a:t=>{const k=t/.16|0;return t>.3&&t<1.9?{x:(k%2?-1:1)*30,turn:k%2,y:k%3===2?-26:0,atk:pose('zarpazo',(t*3)%1),air:k%3===2}:{atk:pose('zarpazo',.4)}},c:t=>({x:t>.3?wob(t,3):0,rot:t>.3?Math.sin(t*40)*.15:0}),
  ev:[...each(.32,1.9,.16,(L,x,y)=>{sfx('tajo');spl(L,x,y-30,9);shake=Math.max(shake,8)}),[2.15,(L,x,y)=>{sfx('corte');sfx('corte');shake=22;spl(L,x,y-30,64,{life:1.5})}]],
  front(t,L,D){for(let k=0;k<11;k++){const q=t-.32-k*.16;if(q<0||q>.2)continue;const s=k%2?1:-1,x=D.X(L.c.x),y=D.Y(L.c.y-30);b.globalAlpha=1-q*4;for(let j=-1;j<=1;j++)for(let i=-20;i<=20;i++)D.R(j?'#ffb020':'#ffffff',x+i*s*.8+j*6,y+i+j*3,2,2);b.globalAlpha=1}}},
 {n:'Devorado',d:2.4,gone:1,
  a:t=>({atk:pose('respiro'),y:-10*ramp(t,.2,.6)+Math.sin(t*5)*3,air:1}),c:t=>{const e=ramp(t,.9,2.3);return{sy:Math.max(.05,1-e),x:t>.5?wob(t,1.5):0,tint:['#120a1c',ramp(t,.6,2)*.85]}},
  ev:[[.25,(L,x,y)=>sfx('onda')],[.6,(L,x,y)=>{sfx('stick');shake=8}],...each(.9,2.2,.26,(L,x,y)=>{sfx('stick');sfx('hueso');spl(L,x,y-10,7)}),[2.35,(L,x,y)=>{sfx('mega');shake=20;part(x,y,36,['#120a1c','#8a4fd0','#c79bff'],420,{vy:-260,g:200,shape:2,life:1.3})}]],
  back(t,L,D){const e=ramp(t,.2,.6),x=D.X(L.c.x),y=D.Y(L.c.y);for(let i=0;i<6;i++){const w=(38-i*5)*e+Math.sin(t*9+i)*2;D.R(['#8a4fd0','#5b2a96','#3b1f63','#1a0a2c','#0a0314','#000000'][i],x-w,y-3+i*.6,w*2,6-i*.7)}},
  front(t,L,D){const e=ramp(t,.45,.75)*(1-ramp(t,2.1,2.35)*.6);if(e<=0)return;const x=D.X(L.c.x),y=D.Y(L.c.y);for(const[dx,h,o]of[[-17,27,0],[15,32,1],[-6,17,2],[8,20,3]]){const H1=h*e|0;for(let i=0;i<H1;i++){const w=3-i/H1;D.R('#6d38b0',x+dx+Math.sin(i*.2+t*8+o)*3-w,y-i,w*2,1)}const tx0=x+dx+Math.sin(H1*.2+t*8+o)*3;for(let k=-1;k<=1;k++)D.R('#c79bff',tx0+k*3-1,y-H1-3,2,4)}}},
 {n:'Prensa hidráulica',d:2.4,cut:[1,2,4],vy:-560,
  a:t=>({x:30*ramp(t,0,.25),atk:pose('poder',t>.5?.6:.2)}),c:t=>({sx:t<.6?1:t<1.3?.68:t<2.1?.42:.14,sy:t<.6?1:t<1.3?1.06:t<2.1?1.14:1.3,stiff:1}),
  ev:[[.6,(L,x,y)=>{hitF(L,x,y,16);sfx('clang')}],[1.3,(L,x,y)=>{hitF(L,x,y,24);sfx('clang')}],...each(1.35,2.05,.12,(L,x,y)=>{sfx('saw');shake=Math.max(shake,4)}),[2.1,(L,x,y)=>{hitF(L,x,y-20,60);sfx('clang');sfx('boom');shake=26}]],
  front(t,L,D){const g0=t<.6?110-94*ramp(t,.25,.6)**3:t<1.3?t<.9?16+34*ramp(t,.65,.9):50-40*ramp(t,1,1.3)**3:t<2.1?10-ramp(t,1.35,2.1)*2:3;for(const s of[-1,1]){const x=D.X(L.c.x+s*g0),y=D.Y(L.c.y),x0=s<0?x-30:x;D.R('#1a0d16',x0-1,y-42,32,42);D.R('#aab4bb',x0,y-41,30,40);D.R('#5d6a76',s<0?x-5:x,y-41,5,40);D.R('#c7ccd1',x0,y-41,30,3);for(let i=0;i<3;i++)D.R('#33404a',x0+(s<0?4:20),y-35+i*12,4,4);D.R('#5d6a76',s<0?x0-40:x0+30,y-26,40,9)}}},
 {n:'Estatua rota',d:2.4,gone:1,
  a:t=>t<.35?{atk:pose('onda',.8)}:t<1.95?{hc:1}:{atk:pose('cargado',(t-1.95)*2.2)},c:t=>({stiff:t>.4,tint:['#a9e8ff',ramp(t,.3,.6)*.8],x:t>1.4&&t<1.95?wob(t,.8):0}),
  ev:[[.35,(L,x,y)=>{sfx('congelador');sfx('crack');part(x,y-30,24,['#a9e8ff','#fff'],260,{g:0,shape:2,life:.9})}],[1,(L,x,y)=>sfx('crack')],[1.4,(L,x,y)=>{sfx('crack');shake=8}],[2.1,(L,x,y)=>{sfx('punch');L.fl=.12}],[2.33,(L,x,y)=>{sfx('crack');sfx('boom');shake=24;part(x,y-30,60,['#a9e8ff','#ffffff','#4a8fb5'],680,{shape:1,life:1.9,r:1.6});if(cfg.gore)spl(L,x,y-30,24,{life:1.4})}]],
  front(t,L,D){const e=ramp(t,.35,.65);if(!e)return;const x=D.X(L.c.x),y=D.Y(L.c.y),h=36*e|0;b.globalAlpha=.42;D.R('#a9e8ff',x-15,y-h,30,h);b.globalAlpha=.9;D.R('#ffffff',x-15,y-h,30,1);D.R('#ffffff',x-15,y-h,1,h);D.R('#4a8fb5',x+14,y-h,1,h);D.R('#ffffff',x-10,y-h+4,2,Math.max(0,h*.4));const n=t>1.4?3:t>1?1:0;for(let k=0;k<n;k++){let cx=x-11+k*10,cy=y-h;for(let i=0;i<h;i+=2){D.R('#ffffff',cx,cy+i,1,3);cx+=(k*7+i*5)%3-1}}b.globalAlpha=1}},
 {n:'Disuelto',d:2.4,gone:1,
  a:t=>({atk:t<.5?pose('onda',.8):pose('respiro')}),c:t=>{const e=ramp(t,.8,2.35);return{sy:1-e*.9,sx:1+e*.7,x:t>.5&&t<1.8?wob(t):0,tint:['#6fcf4a',ramp(t,.4,1.2)*.8],skel:t>1.2&&t<1.75&&(t*12|0)%2===0}},
  ev:[[.4,(L,x,y)=>{sfx('splash');part(x,y-40,20,['#8df05c','#6fcf4a'],260,{life:.9})}],...each(.7,2.3,.17,(L,x,y)=>{sfx('stick');part(x+rnd(-22,22),y-rnd(30),5,['#8df05c','#c79bff'],70,{g:-260,life:.9})}),[2.35,(L,x,y)=>{sfx('splash');shake=14;part(x,y,34,['#8df05c','#6fcf4a','#fff1dc'],380,{vy:-220,life:1.4})}]],
  back(t,L,D){const e=ramp(t,.7,2.3),x=D.X(L.c.x),y=D.Y(L.c.y);if(e){D.R('#3f7a2a',x-34*e,y-2,68*e,4);D.R('#8df05c',x-30*e,y-2,60*e,2)}}}];
/* hay cuatro por cabeza: arriba la primera, abajo la segunda, hacia atrás la tercera, hacia el rival la cuarta y sin dirección se turnan.
   Las de luchadores y las ocho primeras formas van de 16 en 16; desde la 64, cuatro seguidas por cada forma nueva */
const fatIx=(k,n)=>k<16?k+n*16:64+(k-16)*4+n;
const fatId=f=>{const k=f.form?8+FK.indexOf(f.form):f.who,I=f.inp||{};f.fatN=I.u?0:I.d?1:I[f.face>0?'l':'r']?2:I[f.face>0?'r':'l']?3:isBot(f)||f.fatN===undefined?Math.random()*4|0:(f.fatN+1)%4;return fatIx(k,f.fatN)},fatV=()=>lance&&lance.k===2&&lance.s!==FATQ?FAT[lance.s]:null;
/* ¿se ve en grande en esta pantalla? quien participa, o todos si ya no queda nadie más */
const fatSee=()=>{if(!fatV()||demo())return false;const m=meF();return m===lance.a||m===lance.b||alive().length<=2};
const fatTxt=()=>fatV().n;
/* cámara de la escena, y un segundo más sobre lo que queda */
let fatS=null;
const fatPost=()=>fatS&&time>=fatS.at&&time-fatS.at<.9?1-(time-fatS.at)/.9:0;
function fatCam(){const on=fatSee(),V=fatV();if(!on&&!fatPost())return null;const z=Math.min(3,vw/230,Math.max(vw/520,vh/270)),q=(v,h,m)=>h*2>=m?m/2:clamp(v,h,m-h),x=on?(lance.a.x+lance.b.x)/2:fatS.x,y=on?lance.a.y-62-(V.up?ramp(lance.t,.6,2.2)*50:0):fatS.y;return{x:q(x,vw/z/2,W),y:q(y,vh/z/2,H),z}}
function fatDim(D,bw,bh){const k=fatPost();if(!k)return;b.globalAlpha=.8*Math.min(1,k*1.6);D.R('#0a0208',0,0,bw,bh);b.globalAlpha=1}
/* reloj de la escena: suena y chispea en cada equipo por su cuenta */
function fatStep(dt){const L=lance,V=fatV();if(!V)return;L.c=L.b;if(L.fl>0)L.fl-=dt;if(guest())L.t+=dt;L.b.fat=L.s;L.b.fatT=time;fatS=fatSee()?{x:(L.a.x+L.b.x)/2,y:L.a.y-62-(V.up?50:0),at:1e9}:null;L.fi=L.fi||new Set;V.ev.forEach((e,i)=>{if(L.t>=e[0]&&!L.fi.has(i)){L.fi.add(i);if(L.t-e[0]<.4)quiet(()=>e[1](L,L.b.x,L.b.y))}})}
/* al morir: el cuerpo desaparece o se separa en las partes de esa ejecución. Devuelve true si ya decidió */
function fatEnd(f){if(f.fat==null||!(Math.abs(time-f.fatT)<1.2))return false;const V=FAT[f.fat],R=f.rag;f.fat=null;if(fatS)fatS.at=time;if(!V||!R)return false;if(V.gone){R.gone=1;return true}if(!cfg.gore||!V.cut)return true;
 R.cut=0;for(const k of V.cut){R.cut|=k;const vx=(R.p[LIMB[k][0]].x-R.p[1].x)*.22+rnd(-5,5),vy=k===1?rnd(9,13):rnd(3,9);for(const i of LIMB[k]){R.p[i].ox-=vx;R.p[i].oy+=vy}const s=R.p[STUMP[k]];quiet(()=>part(s.x,s.y,14,BLOOD,360,{vx:vx*30,vy:-160,life:1.4}))}R.bleed=2.4;quiet(()=>sfx('corte'));return true}
/* golpe final; solo lo decide el anfitrión */
function fatKill(L){const V=FAT[L.s],{a,b:c}=L;c.inv=0;c.hitBy=a;c.hitT=4;a.dmg+=c.hp;addFu(a,15);c.fat=L.s;c.fatT=time;if(V.up)for(let d=V.up;d>20;d-=30)if(!inSolid(c.x,c.y-d)&&!inSolid(c.x,c.y-d-40)){c.y-=d;break}
 c.ground=null;c.vx=a.face*(V.vx||0);c.vy=V.vy||-200;kill(c,V.n);a.inv=Math.max(a.inv,.5)}
/* pose de cada uno durante la escena; null si no participa */
function fatFig(f){const V=fatV();if(!V||f.dead||f!==lance.a&&f!==lance.b)return null;const L=lance,t=L.t;L.c=L.b;const me=f===L.a,q=(me?V.a:V.c)(t,L)||{},o=Object.create(f);
 Object.assign(o,{x:f.x+(q.x||0)*(me?-f.face:1),y:f.y+(q.y||0),face:q.turn?-f.face:f.face,atk:q.atk||null,ground:q.air?null:f.ground||{},climb:null,crouch:false,rollT:0,vx:0,vy:0,sq:0,hc:q.hc||0,blk:false,gun:null,mel:null,hold:null,holdF:false,charge:0,swim:false,rag:null,inv:0,getup:0,flash:!me&&L.fl>0?1:0,stun:me||q.stiff?0:1});if(q.spin&&(t*22|0)%2)o.face*=-1;q.f=o;return q}
/* mezcla lo ya pintado en la rejilla hacia un color */
function ztint(col,k){if(k<=0||Z.x1<0)return;const v=c32(col),B=v>>16&255,G1=v>>8&255,R1=v&255;for(let y=Z.y0;y<=Z.y1;y++)for(let x=Z.x0;x<=Z.x1;x++){const i=y*ZN+x,p=zb[i];if(p)zb[i]=(0xff000000|((p>>16&255)*(1-k)+B*k&255)<<16|((p>>8&255)*(1-k)+G1*k&255)<<8|(p&255)*(1-k)+R1*k&255)>>>0}}
/* esqueleto en la rejilla, con los pies en el origen */
function zSkel(z){const w='#fff6e8',d='#1a0d16';z.e(w,1,-50,9,8);z.r(w,-4,-44,11,5);z.r(d,-1,-52,4,5);z.r(d,5,-52,4,5);z.r(d,3,-46,2,3);z.l([0,-40,0,-20],1.5,w,0);for(let i=0;i<4;i++)z.l([-8+i,-37+i*4,8-i,-37+i*4],1.1,w,0);z.r(w,-6,-21,12,4);z.l([-7,-37,-14,-28,-11,-19],1.4,w,0);z.l([7,-37,14,-29,18,-38],1.4,w,0);z.l([-4,-18,-8,-9,-6,0],1.6,w,0);z.l([4,-18,8,-9,7,0],1.6,w,0)}
function fatBack(D,bw,bh){const V=fatV();if(!V)return;const L=lance;L.c=L.b;if(fatSee()){const q=Math.min(1,L.t*4);b.globalAlpha=.8*q;D.R('#0a0208',0,0,bw,bh);b.globalAlpha=.28*q;const c=fatCol(L)[0],x=D.X(L.b.x),y=D.Y(L.b.y-34);for(let i=0;i<14;i++){const a=i*TAU/14+L.t*.5;for(let r=44;r<170;r+=5)D.R(c,x+Math.cos(a)*r,y+Math.sin(a)*r,2+r/50,2+r/50)}b.globalAlpha=1;const g0=D.Y(Math.max(L.a.y,L.b.y));D.R('#1a0d16',0,g0,bw,bh);D.R(c,0,g0,bw,1)}if(V.back)V.back(L.t,L,D)}
function fatFront(D){const V=fatV();if(V&&V.front)V.front(lance.t,lance,D);b.globalAlpha=1}
