/* Escenarios en píxeles. Todo va en píxeles de arte (mundo / 2). */
const TH=[
 {sky:['#3b1f54','#7a2f63','#c8485f','#f2805a','#ffc27a'],far:'#5b2a5c',mid:'#3a1a40',wall:'#a34a48',dk:'#7d3440',lt:'#c0625a',top:'#f0c79a',plank:'#c98a4b',ink:'#24101f'},
 {sky:['#2a6f8f','#4fa3b0','#8fd0c4','#d5efd2','#fff3cf'],far:'#5e9aa6',mid:'#356a7a',wall:'#8b8f94',dk:'#6b7078',lt:'#a9adb0',top:'#c98f55',plank:'#b97b45',ink:'#142430'},
 {sky:['#3f7fb0','#7fb6c9','#f4d9a0','#f7b877','#e88a5f'],far:'#c9795a',mid:'#8f4c46',wall:'#3f6f6b',dk:'#2f5553',lt:'#5a918a',top:'#d9dfdc',plank:'#c7772f',ink:'#1d2228'},
 {sky:['#170c16','#2c101c','#4e1720','#7f2620','#b8432a'],far:'#3a1720',mid:'#251019',wall:'#5a5058',dk:'#443b44',lt:'#776b74',top:'#d99a2b',plank:'#8d7f86',ink:'#120a10'},
 {sky:['#120d26','#1d1440','#2c1c5c','#3a2470','#4a2c80'],far:'#2a1b55',mid:'#1b1138',wall:'#4a4668',dk:'#383454',lt:'#625e86',top:'#8f8ab8',plank:'#6f5fc0',ink:'#0c0818'},
 {sky:['#070a1c','#0d1433','#18204a','#2a2a63','#4a3277'],far:'#141a3a',mid:'#241a35',wall:'#3a3f55',dk:'#2b2f42',lt:'#50566f',top:'#6f7894',plank:'#8a5427',ink:'#080612'},
 {sky:['#3a2a6b','#8a3f7d','#e0605f','#ff9a5a','#ffd98a'],far:'#7a4a86',mid:'#3f2a4f',wall:'#e0b070',dk:'#c4904f',lt:'#f2cf94',top:'#ffe2a8',plank:'#b97b45',ink:'#2a1424'},
 {sky:['#1c2730','#26343f','#31444f','#3d5560','#4b6670'],far:'#2a3a44',mid:'#1f2b34',wall:'#7d858a',dk:'#666e74',lt:'#969ea3',top:'#b5bcc0',plank:'#d08a38',ink:'#10171c'},
 {sky:['#3a1c14','#4a2418','#5a2d1c','#6b3722','#7d4228'],far:'#5a2d1c',mid:'#3f1e14',wall:'#8a4f28',dk:'#6b3a1c',lt:'#a9683a',top:'#d99a55',plank:'#c27a3c',ink:'#1c0c08'}];
const LX=240,LY=100,LW=1280,LH=1100,BW=960,BH=460;
let farC,midC,skyC,baseC,worldC,worldX,theme=TH[0],sr=1;
const hr=()=>(sr=(sr*16807)%2147483647)/2147483647,hi=(a,b)=>a+Math.floor(hr()*(b-a));
const PF={T:'f6666',A:'69f99',C:'78887',O:'69996',S:'78e1e',L:'8888f',U:'99996',H:'99f99'};
TH.push(...GTH);
function word(c,s,x,y,k,col){c.fillStyle=col;[...s].forEach((l,i)=>[...PF[l]].forEach((r,j)=>{const b=parseInt(r,16);for(let n=0;n<4;n++)if(b>>(3-n)&1)c.fillRect(x+(i*5+n)*k,y+j*k,k,k)}))}
function neon(c,s,x,y,col){const w=s.length*10+6;c.fillStyle='#1a0d16';c.fillRect(x,y,w,18);c.fillStyle=col;c.fillRect(x+1,y+1,w-2,1);c.fillRect(x+1,y+16,w-2,1);c.fillRect(x+1,y+1,1,16);c.fillRect(x+w-2,y+1,1,16);word(c,s,x+4,y+4,2,col);c.fillStyle='#1a0d16';c.fillRect(x+4,y+18,2,6);c.fillRect(x+w-6,y+18,2,6)}
function disc(c,x,y,r,col){c.fillStyle=col;r=Math.max(.5,r);x=Math.round(x);y=Math.round(y);for(let j=-Math.floor(r);j<=r;j++){const w=Math.floor(Math.sqrt(r*r-j*j)+.3);c.fillRect(x-w,y+j,w*2+1,1)}}
function paintSky(){let c;[skyC,c]=mk(64,BH);const S=theme.sky,n=S.length-1,B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
 for(let y=0;y<BH;y++){const v=Math.min(n-.001,y/(BH*.82)*n),i=v|0,f=v-i;for(let x=0;x<64;x++){c.fillStyle=S[(f>.5?(f-.5)*2:0)>(B[(y%4)*4+x%4]+.5)/16?i+1:i];c.fillRect(x,y,1,1)}}}
function paintBack(i){let f,m;[farC,f]=mk(BW,BH);[midC,m]=mk(BW,BH);const T=theme,R=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x|0,y|0,w|0,h|0)};sr=77+i*991;
 if(i===0){disc(f,600,215,46,'#ffe0a0');disc(f,600,215,38,'#fff0c4');
  const city=(c,col,win,y,s)=>{for(let x=0;x<BW-20;){const w=hi(34,70)*s,h=hi(50,170)*s;R(c,col,x,y-h,w,BH);R(c,tn(col,1.15),x,y-h,w,2);if(hr()<.5){R(c,col,x+w*.3,y-h-16,w*.35,12);R(c,col,x+w*.32,y-h-6,2,7);R(c,col,x+w*.6,y-h-6,2,7)}else R(c,col,x+w*.5,y-h-18,1,18);
   for(let a=x+5;a<x+w-6;a+=8)for(let b=y-h+8;b<BH;b+=11)if(hr()<.36)R(c,hr()<.3?win[1]:win[0],a,b,4,5);x+=w+hi(0,5)}};
  city(f,T.far,['#c9626a','#ffb07a'],300,1);city(m,T.mid,['#ffb84f','#7fe0d0'],385,1.15);
  for(let k=0;k<3;k++)for(let x=0;x<BW;x++){const t=x%160/160,y=150+k*34+Math.round(66*t*(1-t));R(m,T.ink,x,y,1,1);if(x%14<7){const q=x%14;R(m,['#ff6f9f','#35d0ba','#ffe45c'][(x/14|0)%3],x,y+1,1,q===0||q===6?3:q%2?8:10)}}}
 if(i===1){disc(f,170,120,26,'#fffbe8');for(let k=0;k<9;k++){const x=hi(0,BW-90),y=hi(30,150);for(let j=0;j<4;j++)R(f,'#eaf6e6',x+j*7+hi(0,6),y+j%2*4,hi(20,40),5)}
  R(f,'#4c8a98',0,318,BW,200);for(let k=0;k<160;k++)R(f,'#8fc7c4',hi(0,BW),hi(320,BH),hi(3,14),1);
  for(let x=40;x<BW-120;x+=215){R(f,T.far,x+40,130,8,190);R(f,T.far,x+78,130,8,190);R(f,T.far,x-34,124,170,8);R(f,T.far,x+58,98,7,28);for(let q=0;q<48;q++){R(f,T.far,x+58-q*1.8,100+q*.5,2,1);R(f,T.far,x+62+q*1.4,100+q*.5,2,1)}R(f,T.far,x-14,132,1,50);R(f,'#d9583f',x-26,182,26,14);for(let y=150;y<300;y+=24)R(f,T.far,x+44,y,38,2)}
  R(m,T.mid,190,300,560,90);for(let q=0;q<34;q++)R(m,T.mid,190-34+q,300+q*.1,2,90-q*1.4);R(m,'#c84b3a',170,372,570,22);R(m,'#eef4ea',300,240,120,60);R(m,'#eef4ea',322,206,72,34);R(m,'#d9583f',340,166,30,40);R(m,'#fff3cf',340,176,30,7);for(let x=308;x<412;x+=16)R(m,T.mid,x,254,9,9);
  for(let j=0;j<7;j++)for(let r=0;r<2+j%2;r++){const x=452+j*40,y=280-r*20,c=['#d9583f','#e8a33d','#3a7d8c','#5d9a5a'][(j+r)%4];R(m,c,x,y,38,20);for(let q=2;q<38;q+=4)R(m,tn(c,.8),x+q,y+2,1,16)}}
 if(i===2){disc(f,520,120,30,'#fff6dd');for(let x=0;x<BW;x+=240){const mesa=(x,w,h,y,c)=>{for(let j=0;j<h;j++){const g0=j<h*.45?j*.12:j*.5-h*.17;R(f,j%9<2?tn(c,1.12):j%13>10?tn(c,.9):c,x-g0,y-h+j,w+g0*2,1)}};mesa(x+36,80,130,345,'#e6a070');mesa(x+150,56,84,345,'#d68a60')}R(f,T.far,0,344,BW,200);
  R(m,T.mid,0,392,BW,200);for(let x=0;x<BW;x++)if(hr()<.5)R(m,tn(T.mid,1.2),x,392+hi(0,60),hi(1,5),1);
  for(let x=40;x<BW-30;x+=96){const h=56+x*7%62;R(m,'#3f6b4c',x-6,394-h,12,h);R(m,'#5d8a5a',x-3,396-h,2,h-4);R(m,'#3f6b4c',x+6,362,12,8);R(m,'#3f6b4c',x+12,342,7,24);R(m,'#3f6b4c',x-18,354,12,7);R(m,'#3f6b4c',x-19,338,6,22)}}
 if(i===3){for(let x=0;x<BW;x+=120){R(f,T.far,x+12,50,34,420);R(f,tn(T.far,1.3),x+16,50,4,420);R(f,T.far,x,40+x%7*6,108,16);for(let y=120;y<400;y+=70){R(f,'#ff8a3c',x+66,y,26,34);R(f,T.far,x+78,y,2,34);R(f,T.far,x+66,y+16,26,2)}}
  for(let x=30;x<BW-120;x+=240){R(m,T.mid,x+64,0,8,180);for(let j=0;j<96;j++)R(m,j<6?'#ff9d3c':j<9?'#ffd34d':T.mid,x+j*.26,180+j,140-j*.52,1);R(m,T.mid,x+162,110,28,360);R(m,tn(T.mid,1.5),x+166,110,3,360);for(let y=130;y<BH;y+=46)R(m,tn(T.mid,1.7),x+160,y,32,3)}}
 if(i>8)paintGearMap(i,f,m,R);else if(i>4)paintDuel(i,f,m,R);
 if(i===4){for(let k=0;k<5;k++){const x=100+k*190;for(let y=0;y<330;y++){f.fillStyle=y%2?'rgba(190,170,255,.10)':'rgba(190,170,255,.16)';f.fillRect(x-10-y*.28,y+20,20+y*.56,1)}R(f,'#fff7d0',x-9,14,18,7);R(f,T.ink,x-12,4,24,10)}R(f,T.ink,0,0,BW,5);
  for(let r=0;r<7;r++)for(let x=-6;x<BW;x+=17){const px=x+r%2*8+hi(-2,3),y=232+r*28,c=pick2(['#6a4a8f','#8f4a6a','#4a6a8f','#7a5a4a','#4a7a6a']),k=.55+r*.09;R(m,tn(c,k),px-6,y+9,15,30);R(m,tn(pick2(['#c98258','#e6b48a','#8a5638']),k),px-3,y,9,9);if(hr()<.3)R(m,tn(pick2(['#e2372b','#ffe45c','#1fa7c9','#ff6f9f']),k),px-4,y-1,11,6);if(hr()<.22){R(m,tn(c,k),px+7,y-6,3,16)}}}}
/* fondos de las arenas de 1 contra 1 */
function paintDuel(i,f,m,R){const T=theme;
 if(i===5){for(let x=0;x<BW-20;){const w=hi(40,80),h=hi(150,300);R(f,T.far,x,420-h,w,h+60);for(let a=x+5;a<x+w-6;a+=9)for(let b=430-h;b<420;b+=12)if(hr()<.3)R(f,pick2(['#ffcf7d','#7fd8ff','#c79bff']),a,b,4,5);x+=w+hi(0,6)}
  for(let x=0;x<BW;x+=240){R(m,T.mid,x+6,190,214,280);for(let b=196,k=0;b<400;b+=7,k++)for(let a=x+6-(k%2)*8;a<x+220;a+=16){const l=Math.max(x+6,a);R(m,hr()<.15?'#3a2a50':'#2e2142',l,b,Math.min(x+219,a+15)-l,6)}R(m,'#1a0d16',x+4,186,218,5);
   const n=['#ff6f9f','#35d0ba','#ffe45c','#7fd8ff'][x/240%4];neon(m,['TACOS','LUCHA','SALSA','CASA'][x/240%4],x+30,212,n);R(m,'#120a1c',x+28,262,64,120);for(let b=266;b<380;b+=6)R(m,'#4a5068',x+30,b,60,4);R(m,'#120a1c',x+118,270,44,64);R(m,'#ffcf7d',x+121,273,38,58);R(m,'#120a1c',x+139,273,2,58);R(m,'#120a1c',x+121,300,38,2);
   for(let y=0;y<80;y++){m.fillStyle=y%2?'rgba(255,220,140,.10)':'rgba(255,220,140,.05)';m.fillRect(x+196-y*.5,300+y,8+y,1)}R(m,'#120a1c',x+198,288,4,110);R(m,'#fff0c4',x+192,292,16,6);R(m,'#2f6b4c',x+100,352,16,30);R(m,'#3f8a60',x+100,350,16,4)}}
 if(i===6){disc(f,480,250,54,'#ffe9b0');disc(f,480,250,44,'#fff6d8');for(let k=0;k<8;k++){const x=hi(0,BW-90),y=hi(60,190);for(let j=0;j<3;j++)R(f,'#ffb48a',x+j*9,y+j*4,hi(30,60),3)}
  for(let x=0;x<BW;x++){const h=22*Math.sin(x*.012)+16*Math.sin(x*.031+2);if(h>4)R(f,T.far,x,300-h,1,h+2)}R(f,'#b4557a',0,300,BW,200);for(let k=0;k<420;k++){const y=hi(302,400),c=Math.abs(hi(0,BW)-480);R(f,hr()<.5?'#ffd98a':'#e0708a',hr()<.45?480+hi(-60,60):hi(0,BW),y,hi(4,16),1)}
  R(m,'#c98a62',0,372,BW,100);for(let x=0;x<BW;x++)R(m,'#ffe2c8',x,372+Math.round(Math.sin(x*.05)*2),1,2);
  for(let x=60;x<BW-40;x+=224){for(let y=0;y<170;y++)R(m,y%12<2?'#2b1b38':T.mid,x+Math.sin(y*.012)*34,406-y,9-y*.02,1);const X=x+Math.sin(170*.012)*34+4,Y=236;for(let a=0;a<7;a++){const an=-.3-a*.42;for(let q=0;q<58;q++){const px=X+Math.cos(an)*q,py=Y+Math.sin(an)*q*.55+q*q*.013;R(m,q%4<1?'#2f5a4a':'#234539',px,py,3,Math.max(2,9-q*.12))}}disc(m,X-2,Y+4,4,'#6b3a1c');disc(m,X+6,Y+5,4,'#6b3a1c')}}
 if(i===7){for(let x=0;x<BW;x+=80){R(f,T.far,x,60,10,400);R(f,tn(T.far,1.2),x+2,60,2,400)}for(let q=0;q<4;q++)R(f,T.far,0,64+q*24,BW,6);for(let x=20;x<BW;x+=160){R(f,'#9fd3e0',x+10,150,60,34);for(let k=1;k<4;k++)R(f,T.far,x+10+k*15,150,2,34)}
  for(let x=10;x<BW-150;x+=240){R(m,'#c4602a',x,170,6,230);R(m,'#c4602a',x+154,170,6,230);for(let r=0;r<3;r++){const y=230+r*62;R(m,'#c4602a',x,y,160,6);for(let a=x+10;a<x+136;){const w=hi(20,38),h=hi(18,44);const c=pick2(['#a9743f','#8a5a30','#4a6b7a','#7a4a3a']);R(m,c,a,y-h,w,h);R(m,tn(c,1.2),a,y-h,w,3);R(m,tn(c,.75),a+w/2-2,y-h,4,h);a+=w+hi(2,8)}}}
  for(let x=200;x<BW;x+=240){R(m,T.ink,x,0,2,120);R(m,T.ink,x-12,120,26,7);R(m,'#fff0c4',x-9,127,20,3);for(let y=0;y<150;y++){m.fillStyle=y%2?'rgba(255,240,190,.07)':'rgba(255,240,190,.11)';m.fillRect(x-9-y*.3,130+y,20+y*.6,1)}}}
 if(i===8){for(let x=0;x<BW;x+=22){R(f,x%44?'#5a2d1c':'#633320',x,0,21,BH);R(f,'#3f1e14',x+21,0,1,BH)}for(let x=40;x<BW-120;x+=320){R(f,'#24100a',x,150,96,84);R(f,'#2a3a6b',x+5,155,86,74);disc(f,x+64,178,9,'#fff3cf');R(f,'#24100a',x+46,155,3,74);R(f,'#24100a',x+5,190,86,3)}
  for(let x=0;x<BW;x+=320){R(m,'#2a130c',x+130,190,170,220);for(let r=0;r<3;r++){R(m,'#a9683a',x+130,240+r*46,170,5);for(let a=x+138;a<x+292;a+=hi(10,15)){const c=pick2(['#2f7059','#94302a','#a87424','#35667f','#7d62a3']);R(m,c,a,222+r*46,7,18);R(m,c,a+2,214+r*46,3,8);R(m,tn(c,1.5),a+1,224+r*46,1,12)}}
   R(m,'#ffcf5c',x+60,250,36,36);disc(m,x+78,268,14,'#e2372b');disc(m,x+78,268,9,'#fff1dc');disc(m,x+78,268,4,'#e2372b');R(m,T.ink,x+30,0,2,110);R(m,'#ffb020',x+20,110,22,12);R(m,'#fff0c4',x+24,114,14,8)}
  for(let k=0;k<2;k++)for(let x=0;x<BW;x++){const t=x%160/160,y=60+k*40+Math.round(50*t*(1-t));R(m,T.ink,x,y,1,1);if(x%16<9)R(m,['#ff6f9f','#35d0ba','#ffe45c','#8a4fd0'][(x/16|0)%4],x,y+1,1,x%16%3===1?7:11)}}}
const pick2=a=>a[hi(0,a.length)];
const tn=(h,k)=>{const n=parseInt(h.slice(1),16),f=s=>{const q=n>>s&255;return clamp(k>1?q+(255-q)*(k-1):q*k,0,255)|0};return`rgb(${f(16)},${f(8)},${f(0)})`};
function plankArt(c,x,y,w){const T=theme;c.fillStyle=T.ink;c.fillRect(x-1,y-1,w+2,9);for(const q of[x+8,x+w-12]){c.fillRect(q,y+8,4,5);c.fillRect(q+1,y+13,2,3)}c.fillStyle=T.plank;c.fillRect(x,y,w,7);c.fillStyle=tn(T.plank,1.45);c.fillRect(x,y,w,2);c.fillStyle=tn(T.plank,.7);c.fillRect(x,y+5,w,2);for(let q=x+13;q<x+w;q+=17)c.fillRect(q,y+2,1,4)}
function paintWorld(i){let c;[baseC,c]=mk(LW,LH);const CX=c;c.translate(LX,LY);const T=theme,R=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};sr=5+i*313;
 if(i===4){const x=250,w=300,y=345;for(const q of[x+4,x+w-10]){R(T.ink,q-1,y-52,8,53);R('#e2372b',q,y-51,6,52);R('#ff8a7a',q+1,y-51,2,52)}['#e2372b','#fff1dc','#1fa7c9'].forEach((k,j)=>{R(T.ink,x+10,y-46+j*15,w-20,4);R(k,x+10,y-45+j*15,w-20,2)})}
 if(i===1){for(const x of[330,392,454])R(T.ink,x,415,8,60),R('#7a5230',x+1,415,6,60)}
 if(i===3){for(const x of[284,500]){R(T.ink,x,350,12,200);R(T.dk,x+1,350,10,200)}R(T.ink,398,-100,4,300)}
 for(const s of solids){let x=s.x/2,y=s.y/2,w=s.w/2,h=s.h/2;if(s.x<=-40){x-=LX;w+=LX}if(s.x+s.w>=W+40)w+=LX;if(s.y+s.h>H-5)h=LH;if(dig){c.save();c.beginPath();c.rect(Math.round(x)-1,Math.round(y)-1,Math.round(w)+2,Math.round(h)+2);c.clip()}
  R(T.ink,x-1,y-1,w+2,h+2);R(T.wall,x,y,w,h);
  if(i===0){for(let r=0,b=y+6;b<y+h&&b<LH-LY;b+=6,r++)for(let a=x-(r%2*7);a<x+w;a+=14){const q=hr();const l=Math.max(x,a),e=Math.min(x+w,a+13);if(e>l)R(q<.12?T.lt:q>.82?T.dk:T.wall,l,b,e-l,5);if(e<x+w)R(T.dk,e,b,1,6)}for(let b=y+11;b<y+h&&b<LH;b+=6)R(T.dk,x,b,w,1);
   if(w>90)for(let a=Math.max(x,-LX)+22;a<x+w-34;a+=52){const on=hr()<.6;R(T.ink,a,y+30,28,36);R(on?'#ffcf7d':'#4a2050',a+2,y+32,24,32);if(on)R('#fff0c4',a+3,y+33,8,12);R(T.ink,a+13,y+32,2,32);R(T.ink,a+2,y+46,24,2);R(T.top,a-2,y+66,32,3)}}
  else if(i===1){if(s.w===200){const k=s.x<800?'#d9583f':'#3a7d8c';R(k,x,y,w,h);for(let a=x+3;a<x+w-3;a+=5){R(tn(k,.75),a,y+5,2,h-8);R(tn(k,1.2),a+2,y+5,1,h-8)}}else if(s.h===50){R('#7a4a2a',x,y,w,h);for(let b=y+8;b<y+h;b+=6)R('#5a351d',x,b,w,1);for(let a=x+14;a<x+w;a+=36)R('#2b2430',a,y+10,8,8),R('#6b7078',a+2,y+12,4,4)}
   else for(let q=0;q<w*2.4;q++)R(hr()<.5?T.dk:T.lt,hi(x,x+w-3),hi(y+8,Math.min(LH,y+h)),hi(1,4),1)}
  else if(i===2&&s.h>50){for(let a=x+9;a<x+w-4;a+=16){R(T.dk,a,y+8,3,h-12);R(T.lt,a+3,y+8,1,h-12)}R('#e8b44a',x,y+28,w,5);R('#c98a2b',x,y+32,w,1)}
  else if(i===3){for(let a=x-x%40;a<x+w;a+=40){for(let b=y+8;b<y+h&&b<LH;b+=30){const l=Math.max(x,a),e=Math.min(x+w,a+39);if(e<=l)continue;R(T.lt,l,b,e-l,1);R(T.dk,l,b+29,e-l,1);R(T.dk,e,b,1,30);R(T.lt,l+3,b+4,2,2);R(T.lt,e-5,b+4,2,2);if(hr()<.2)R('#7d4a34',l+hi(4,20),b+hi(8,20),hi(3,9),hi(2,6))}}}
  else if(i===4){if(s.h===90){['#e2372b','#fff1dc','#1fa7c9'].forEach((k,j)=>{R(k,x+j*w/3,y+6,w/3+1,h-6);R(tn(k,.8),x+j*w/3,y+h-6,w/3+1,6)});word(c,'LUCHA',x+w/2-24,y+17,2,'#e2372b')}else for(let q=0;q<900;q++)R(hr()<.5?T.dk:T.lt,hi(x,x+w-4),hi(y+8,y+90),hi(1,5),1)}
  else if(i===8){if(s.h===60){R('#6b3a1c',x,y,w,h);for(let a=x+6;a<x+w-20;a+=26)R('#8a4f28',a,y+9,20,h-12)}else for(let b=y+8,k=0;b<LH-LY;b+=9,k++){R(T.dk,x,b,w,1);for(let a=x+(k%2)*30;a<x+w;a+=60)R(T.dk,a,b,1,9)}}
  else if(i===12||i===9){for(let a=x-x%48;a<x+w;a+=48)for(let b=y+8;b<y+h&&b<LH;b+=26){R(T.lt,Math.max(x,a),b,Math.min(47,x+w-a),1);R(T.dk,a+47,b,1,26);R(T.dk,a+3,b+4,2,2)}}
  else if(i===11){for(let b=y+7,k=0;b<y+h&&b<LH;b+=14,k++)for(let a=x-(k%2)*15;a<x+w;a+=30){R(hr()<.2?T.lt:T.wall,Math.max(x,a),b,Math.min(29,x+w-a),13);R(T.dk,Math.max(x,a),b+13,Math.min(30,x+w-a),1);R(T.dk,a+29,b,1,14)}}
  else if(i>4)for(let q=0;q<2600;q++)R(hr()<.5?T.dk:T.lt,hi(x,x+w-6),hi(y+7,y+130),hi(1,i===6?7:4),1);
  if(i===3)for(let a=x;a<x+w;a++)for(let b=0;b<6;b++)R(((a+b)/6|0)%2?'#2b2430':T.top,a,y+b,1,1);
  else{const k=i===4&&s.h===90?'#efe6d6':T.top;R(k,x,y,w,6);R(tn(k,1.5),x,y,w,2);R(tn(k,.7),x,y+5,w,1)}if(dig){for(let a=0;a<w;a++){const q=hi(0,4);c.clearRect(Math.round(x)+a,Math.round(y+h)-q+1,1,q+1);R(T.ink,x+a,y+h-q,1,1)}c.restore()}}
 if(M.lim)for(const[e,d]of[[M.lim[0]/2,-1],[M.lim[1]/2,1]]){const y=370; // borde de la pista
  if(i===5){const x=d<0?e-34:e;R(T.ink,x-1,y-39,36,40);R('#2f6b4c',x,y-34,34,34);R('#3f8a60',x,y-38,34,6);for(let q=5;q<34;q+=8)R('#24543b',x+q,y-28,3,24)}
  else if(i===6){for(const[a,b,c]of[[14,0,16],[30,2,20],[8,-14,11]])disc(CX,e+d*a,y-b-c*.4,c,'#6b5a6b'),disc(CX,e+d*a-3,y-b-c*.6,c*.6,'#8a7688')}
  else if(i===7){const x=d<0?e-60:e;R(T.ink,x-1,y-62,62,63);R(d<0?'#d9583f':'#3a7d8c',x,y-61,60,61);for(let q=4;q<58;q+=6)R(d<0?'#a8402c':'#2a5f6b',x+q,y-56,3,52)}
  else{const x=d<0?e-40:e;for(const[a,b]of[[0,0],[20,0],[10,-26]]){R(T.ink,x+a-1,y+b-27,22,28);R('#a9683a',x+a,y+b-26,20,26);R('#5d6a76',x+a,y+b-21,20,3);R('#5d6a76',x+a,y+b-8,20,3)}}}
 if(M.train)for(const s of solids)if(s.h>50)for(const x of[34,66,s.w/2-66,s.w/2-34]){const X=s.x/2+x;disc(c,X,394,12,T.ink);disc(c,X,394,9,'#6b727c');disc(c,X,394,3,'#d9dfdc');R(T.ink,X-1,378,3,12)}
 for(const[x,a,b]of M.ladders){const X=x/2;for(let y=a/2+4;y<b/2;y+=8){R(T.ink,X-7,y-1,15,4);R(T.top,X-6,y,13,2)}for(const q of[X-8,X+6]){R(T.ink,q-1,a/2,4,(b-a)/2);R(T.top,q,a/2,2,(b-a)/2)}}
 for(const p of M.st)plankArt(c,p.x/2,p.y/2,p.w/2);
 if(i===0){neon(c,'TACOS',350,110,'#ff6f9f');neon(c,'LUCHA',640,220,'#35d0ba')}
 if(i===2||i===1)for(let q=0;q<2;q++){const x=q?690:110,y=(i===2?660:740)/2-30;R(T.ink,x-1,y,4,30);R('#ffe45c',x-4,y-5,10,6);R('#fff7d0',x-3,y-4,8,3)}}
function paintMap(){const i=MAPS.indexOf(M);theme=TH[i];paintSky();paintBack(i);paintWorld(i)}
/* capa con marcas: quemaduras de explosiones que duran toda la ronda */
function cleanWorld(){if(!worldC)[worldC,worldX]=mk(LW,LH);worldX.setTransform(1,0,0,1,0,0);worldX.globalCompositeOperation='copy';worldX.drawImage(baseC,0,0);worldX.globalCompositeOperation='source-atop'}
function scorch(x,y,r){if(!worldX)return;const q=r/2;for(let k=0;k<q*2.2;k++){const a=Math.random()*TAU,d=Math.random()*q*.62;worldX.fillStyle=Math.random()<.6?'rgba(20,10,18,.5)':'rgba(60,30,30,.4)';const s=1+Math.random()*3|0;worldX.fillRect(LX+x/2+Math.cos(a)*d|0,LY+y/2+Math.sin(a)*d|0,s,s)}}
