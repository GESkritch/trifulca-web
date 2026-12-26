/* Lápiz de píxeles: dibuja figuras en una rejilla pequeña (1 píxel de arte = 2 unidades del mundo),
   les pone luz arriba, sombra abajo y contorno. Todo el arte del juego sale de aquí, sin imágenes. */
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);const x=c.getContext('2d');x.imageSmoothingEnabled=false;return[c,x]};
const ZN=128,ZM=ZN/2,zb=new Uint32Array(ZN*ZN),zs=new Uint32Array(ZN*ZN),zimg=new ImageData(new Uint8ClampedArray(zb.buffer),ZN,ZN);
const[zc,zx]=mk(ZN,ZN),C32=new Map;
function c32(h){let v=C32.get(h);if(v===undefined){let s=h.slice(1);if(s.length===3)s=[...s].map(c=>c+c).join('');const n=parseInt(s,16);v=(0xff000000|(n&255)<<16|(n&0xff00)|n>>16&255)>>>0;C32.set(h,v)}return v}
function tone32(v,k){const f=n=>{const q=v>>n&255;return k>1?Math.min(255,q+(255-q)*(k-1)|0):q*k|0};return(0xff000000|f(16)<<16|f(8)<<8|f(0))>>>0}
const ZINK=c32('#1a0d16');
const Z={m:[.5,0,0,.5,ZM,ZM],st:[],x0:ZN,y0:ZN,x1:-1,y1:-1,white:0,
 begin(ox=ZM,oy=ZM,s=.5){this.m=[s,0,0,s,ox,oy];this.st=[];this.x0=this.y0=ZN;this.x1=this.y1=-1;this.white=0},
 push(){this.st.push(this.m.slice())},pop(){this.m=this.st.pop()},
 tr(x,y){const m=this.m;m[4]+=m[0]*x+m[2]*y;m[5]+=m[1]*x+m[3]*y},
 rot(a){const c=Math.cos(a),s=Math.sin(a),[A,B,C,D]=this.m;this.m[0]=A*c+C*s;this.m[1]=B*c+D*s;this.m[2]=C*c-A*s;this.m[3]=D*c-B*s},
 sc(x,y=x){const m=this.m;m[0]*=x;m[1]*=x;m[2]*=y;m[3]*=y},
 X(x,y){const m=this.m;return m[0]*x+m[2]*y+m[4]},Y(x,y){const m=this.m;return m[1]*x+m[3]*y+m[5]},
 k(){return Math.hypot(this.m[0],this.m[1])},
 put(x,y,c){if(x<1||y<1||x>=ZN-1||y>=ZN-1)return;zb[y*ZN+x]=this.white?0xffffffff:c;if(x<this.x0)this.x0=x;if(x>this.x1)this.x1=x;if(y<this.y0)this.y0=y;if(y>this.y1)this.y1=y},
 /* rellena una caja local; fn(u,v) da el color de cada píxel o null */
 f(x,y,w,h,fn){const[a,b,c,d,e,g0]=this.m,q=a*d-b*c,xa=a*x,xb=a*(x+w),xc=c*y,xd=c*(y+h),ya=b*x,yb=b*(x+w),yc=d*y,yd=d*(y+h),X0=Math.min(xa,xb)+Math.min(xc,xd)+e,X1=Math.max(xa,xb)+Math.max(xc,xd)+e,Y0=Math.min(ya,yb)+Math.min(yc,yd)+g0,Y1=Math.max(ya,yb)+Math.max(yc,yd)+g0;
  const i0=Math.max(1,Math.floor(X0)),i1=Math.min(ZN-2,X1),j1=Math.min(ZN-2,Y1),x9=x+w,y9=y+h,wh=this.white;let lc=null,lv=0;
  for(let j=Math.max(1,Math.floor(Y0));j<=j1;j++){const py=j+.5-g0,cy=c*py,ay=a*py;for(let i=i0;i<=i1;i++){const px=i+.5-e,u=(d*px-cy)/q;if(u<x||u>=x9)continue;const v=(ay-b*px)/q;if(v<y||v>=y9)continue;const col=fn(u,v);if(!col)continue;
   if(col!==lc){lc=col;lv=wh?0xffffffff:c32(col)}zb[j*ZN+i]=lv;if(i<this.x0)this.x0=i;if(i>this.x1)this.x1=i;if(j<this.y0)this.y0=j;if(j>this.y1)this.y1=j}}},
 r(col,x,y,w,h){const n=1.02/this.k();if(w<n){x-=(n-w)/2;w=n}if(h<n){y-=(n-h)/2;h=n}this.f(x,y,w,h,()=>col)},
 e(col,cx,cy,rx,ry=rx){this.f(cx-rx,cy-ry,rx*2,ry*2,(u,v)=>((u-cx)/rx)**2+((v-cy)/ry)**2<=1?col:null)},
 p(col,...p){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<p.length;i+=2){x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);y0=Math.min(y0,p[i+1]);y1=Math.max(y1,p[i+1])}
  this.f(x0,y0,x1-x0+.01,y1-y0+.01,(u,v)=>{let n=0;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if(p[i+1]>v!==p[j+1]>v&&u<(p[j]-p[i])*(v-p[i+1])/(p[j+1]-p[i+1])+p[i])n^=1;return n?col:null})},
 /* cápsula; edge: solo oscurece lo ya pintado, para separar miembros */
 seg(x1,y1,x2,y2,r,c,edge){const ax=this.X(x1,y1),ay=this.Y(x1,y1),dx=this.X(x2,y2)-ax,dy=this.Y(x2,y2)-ay,q=dx*dx+dy*dy||1e-9,R=Math.max(.72,r*this.k());
  for(let j=Math.floor(Math.min(ay,ay+dy)-R);j<=Math.max(ay,ay+dy)+R;j++)for(let i=Math.floor(Math.min(ax,ax+dx)-R);i<=Math.max(ax,ax+dx)+R;i++){const px=i+.5-ax,py=j+.5-ay,t=clamp((px*dx+py*dy)/q,0,1);if((px-dx*t)**2+(py-dy*t)**2<=R*R&&(!edge||i>=0&&j>=0&&i<ZN&&j<ZN&&zb[j*ZN+i]))this.put(i,j,c)}},
 l(p,r,col,edge=1){const c=c32(col),e=1/this.k();if(edge){const d=tone32(c,.5);for(let i=0;i<p.length-2;i+=2)this.seg(p[i],p[i+1],p[i+2],p[i+3],r+e,d,1)}for(let i=0;i<p.length-2;i+=2)this.seg(p[i],p[i+1],p[i+2],p[i+3],r,c)},
 end(line=1){if(this.x1<0)return;const{x0,y0,x1,y1}=this;for(let y=y0-1;y<=y1+1;y++)zs.set(zb.subarray(y*ZN+x0-1,y*ZN+x1+2),y*ZN+x0-1);
  for(let y=y0-1;y<=y1+1;y++)for(let x=x0-1;x<=x1+1;x++){const i=y*ZN+x,v=zs[i],U=y>0&&y>=y0?zs[i-ZN]*(y-1>=y0-1):0,D=y<=y1?zs[i+ZN]:0;
   if(v){if(!this.white&&v!==ZINK){if(!U)zb[i]=tone32(v,1.28);else if(!D)zb[i]=tone32(v,.72)}}
   else if(line&&(U&&U!==0||D||x>x0-1&&zs[i-1]||x<=x1&&zs[i+1]))zb[i]=ZINK}
  this.x0--;this.y0--;this.x1++;this.y1++},
 /* borde de color por fuera del contorno, para distinguir a cada quien */
 halo(col){if(this.x1<0)return;const v=c32(col),x0=this.x0=Math.max(2,this.x0),y0=this.y0=Math.max(2,this.y0),x1=this.x1=Math.min(ZN-3,this.x1),y1=this.y1=Math.min(ZN-3,this.y1);for(let y=y0-2;y<=y1+2;y++)zs.set(zb.subarray(y*ZN+x0-2,y*ZN+x1+3),y*ZN+x0-2);
  for(let y=y0-1;y<=y1+1;y++)for(let x=x0-1;x<=x1+1;x++){const i=y*ZN+x;if(!zs[i]&&(zs[i-1]||zs[i+1]||zs[i-ZN]||zs[i+ZN]))zb[i]=v}this.x0--;this.y0--;this.x1++;this.y1++},
 /* pega en c con el origen de la rejilla en (x,y) y limpia */
 blit(c,x,y,ox=ZM,oy=ZM){if(this.x1<0)return;const w=this.x1-this.x0+1,h=this.y1-this.y0+1;zx.putImageData(zimg,0,0,this.x0,this.y0,w,h);c.drawImage(zc,this.x0,this.y0,w,h,x-ox+this.x0,y-oy+this.y0,w,h);for(let j=this.y0;j<=this.y1;j++)zb.fill(0,j*ZN+this.x0,j*ZN+this.x1+1)}};
const SPR=new Map;
function spr(key,n,fn,s=.5){let c=SPR.get(key);if(!c){let x;[c,x]=mk(n,n);Z.begin(ZM,ZM,s);fn(Z);Z.end();Z.blit(x,n/2,n/2);SPR.set(key,c)}return c}
const ang=a=>((Math.round(a/TAU*32)%32)+32)%32;

/* ---------- armas y objetos ---------- */
const WEP={
 laser(z){z.r('#33404a',-3,2,5,8);z.r('#e8fbff',-10,-6,30,9);z.r('#2ad4ff',-4,-4,18,3);z.r('#5d6a76',20,-4,12,4)},
 recortada(z){z.p('#9c5a2a',-12,-2,0,-5,0,3,-10,8);z.r('#4b5560',-2,-6,24,4);z.r('#6b727c',-2,-2,24,4)},
 discos(z){z.r('#33404a',-3,3,5,8);z.r('#d9583f',-12,-6,32,10);z.e('#2b2430',8,-8,9,5);z.r('#ffe45c',6,-9,4,3)},
 bumeran(z){z.p('#e8892b',-8,8,-3,11,8,-2,20,11,25,8,11,-10,6,-10);z.r('#ffe45c',5,-9,6,4)},
 gallinas(z){z.r('#33404a',0,4,5,8);z.r('#c9a06a',-14,-9,40,13);z.r('#8a5427',-8,-9,3,13);z.r('#8a5427',10,-9,3,13);z.e('#ffffff',28,-4,6,6);z.r('#ff9d1c',33,-4,5,3);z.r('#e2372b',26,-12,5,4)},
 onda(){},mega(){},
 sable(z){z.p('#eef4f8',5,-3,40,-9,48,-5,40,-1,5,3);z.r('#ffcf5c',2,-6,4,12);z.r('#2b2430',-9,-2,12,5)},
 chacos(z){z.l([-6,0,12,0],2.4,'#8f3a2c');z.l([12,0,18,-4,24,-2],1,'#c7ccd1',0);z.l([24,-2,42,-6],2.4,'#8f3a2c')},
 pez(z){z.e('#8fd0ea',22,0,19,9);z.p('#5fa8c8',0,0,-10,-9,-7,0,-10,9);z.e('#dff6ff',26,3,12,4);z.r('#1a0d16',33,-4,3,3)},
 paraguas(z){z.r('#8a5427',-8,-1.5,20,3);z.p('#8a4fd0',8,-10,48,0,8,10);z.p('#c79bff',8,-3,48,0,8,4)},
 ancla(z){z.r('#7c878f',-8,-2,44,5);z.r('#7c878f',4,-9,4,18);z.p('#5d6a76',30,-20,40,-10,44,0,40,10,30,20,33,8,35,0,33,-8)},
 hielo(z){z.e('#a9e8ff',0,0,9);z.p('#ffffff',-1,-9,1,-9,1,9,-1,9);z.p('#ffffff',-9,-1,9,-1,9,1,-9,1);z.r('#5d6a76',-3,-13,6,5)},
 pato(z){z.e('#ffd34d',0,2,10,7);z.e('#ffd34d',7,-6,6,6);z.r('#ff9d1c',12,-6,6,3);z.r('#1a0d16',8,-9,2.4,2.4);z.r('#e2372b',-6,-7,4,4)},
 pistola(z){z.r('#8f3a2c',-3,0,6,9);z.r('#c7ccd1',-5,-5,22,6)},
 subfusil(z){z.r('#33404a',-3,0,5,9);z.r('#4c5d6a',-10,-5,28,7);z.r('#0fb5a5',6,2,5,12);z.r('#c7ccd1',18,-4,8,4)},
 escopeta(z){z.p('#9c5a2a',-15,-3,-1,-5,-1,3,-15,8);z.r('#6b727c',-2,-5,34,5);z.r('#c27a3c',10,0,12,4)},
 rifle(z){z.p('#2e6b4a',-16,-3,2,-5,2,3,-16,8);z.r('#3b8a60',2,-4,18,6);z.r('#6b727c',20,-3,25,3);z.r('#1fa7c9',0,-11,14,4)},
 cohetes(z){z.r('#33404a',0,3,5,8);z.r('#ff6f9f',-12,-8,42,11);z.r('#ffe45c',-4,-8,6,11);z.r('#ffe45c',14,-8,6,11)},
 soplete(z){z.r('#ff9d1c',-12,-2,16,12);z.r('#6b727c',4,-3,20,4);z.e('#7fd8ff',27,-1,3)},
 tubo(z){z.r('#aab4bb',-6,-3,46,5);z.r('#7c878f',30,-5,8,9)},
 machete(z){z.p('#e3e9ec',5,-4,36,-7,43,-1,36,4,5,3);z.r('#8f3a2c',-8,-3,13,6)},
 silla(z){z.r('#aab4bb',-4,-13,40,4);z.r('#aab4bb',-4,9,40,4);z.r('#aab4bb',34,-13,4,26);z.r('#1fa7c9',12,-14,16,28)},
 guitarra(z){z.r('#6b3a1e',-8,-2,30,4);z.e('#e8892b',38,0,14,11);z.e('#e8892b',24,0,8,8);z.e('#3a1c10',31,0,4)},
 granada(z){z.r('#c7ccd1',-3,-12,6,5);z.e('#4f8a3c',0,0,8);z.r('#a8d977',-4,-4,3,3)},
 molotov(z){z.r('#3f9a78',-5,-4,10,14);z.r('#3f9a78',-2,-10,4,6);z.e('#ff7a1c',0,-13,4)},
 magnum(z){z.r('#7a4a2a',-4,0,6,11);z.r('#8d9aa6',-5,-6,29,6);z.r('#5d6a76',0,-7,9,9)},
 ametralladora(z){z.r('#3b4652',-8,3,4,9);z.r('#e8b44a',-3,3,14,8);z.r('#5b6a78',-14,-7,34,10);z.r('#a9b6c0',20,-6,21,3);z.r('#a9b6c0',20,-1,21,3)},
 ballesta(z){z.r('#8a5427',-12,-3,38,5);z.l([14,-15,22,-8,23,-1,22,6,14,13],2,'#2e9a6b');z.l([14,-14,2,-1,14,12],.6,'#ffffff',0)},
 canicas(z){z.r('#7a4fc0',-2,3,5,8);z.r('#c79bff',-6,-6,28,9);z.e('#ff6f9f',-1,-9,4);z.e('#35d0ba',7,-9,4);z.e('#ffe45c',15,-9,4)},
 colmena(z){z.e('#ffc233',6,-3,15,11);z.r('#c9851a',-4,-11,3,16);z.r('#c9851a',4,-13,3,20);z.r('#c9851a',12,-11,3,16);z.e('#2b0b16',18,-3,4)},
 congelador(z){z.r('#bfefff',-12,-4,16,13);z.r('#4a8fb5',4,-4,20,5);z.p('#e8fbff',24,-8,32,-1,24,6)},
 sandias(z){z.r('#33404a',0,4,5,8);z.r('#3f9a48',-14,-9,44,13);for(const x of[-6,6,18])z.r('#23602c',x,-9,4,13);z.e('#ff4d5e',31,-2,5,6)},
 aire(z){z.r('#33404a',-4,6,5,8);z.r('#4a8fb5',-14,-6,24,12);z.p('#e8fbff',10,-5,32,-13,32,12,10,5)},
 bate(z){z.p('#e6b06f',-8,-2,14,-3,40,-6,45,0,40,6,14,3,-8,2);z.r('#8f3a2c',-8,-2,10,4)},
 mazo(z){z.r('#8a5427',-8,-2,40,4);z.r('#7c878f',28,-14,17,28);z.r('#d5dde2',28,-14,17,5)},
 sarten(z){z.r('#33404a',-8,-2,26,4);z.e('#5d6a76',31,0,13,12);z.e('#8d9aa6',30,-2,8,6)},
 motosierra(z){z.r('#33404a',-5,-13,13,4);z.r('#d5dde2',11,-4,32,7);for(let x=13;x<43;x+=6){z.r('#5d6a76',x,-6,3,3);z.r('#5d6a76',x,3,3,3)}z.r('#ff7a1c',-9,-8,20,15)},
 mina(z){z.r('#c8452f',-11,-3,22,8);z.r('#e8705a',-6,-5,12,3);z.e('#ffe45c',0,-6,3)},
 chicle(z){z.e('#ff8fc7',0,0,9);z.r('#ffd6ec',-5,-5,4,4)},
 racimo(z){z.e('#ff6f9f',-6,3,6);z.e('#35d0ba',6,3,6);z.e('#ffe45c',0,-6,6)},
 torta(z){z.r('#d08a38',-12,3,24,5);z.r('#e2372b',-12,1,24,2);z.r('#8df05c',-13,-2,26,3);z.e('#e6a24f',0,-3,13,7);z.r('#d08a38',-12,3,24,4)},
 chile(z){z.p('#e2372b',-9,-7,1,-9,9,-2,12,10,3,3,-6,2);z.p('#ff8a7a',-6,-5,0,-6,5,-2,-3,-2);z.r('#3f9a48',-12,-10,7,5);z.r('#3f9a48',-14,-14,3,5)},
 cafe(z){z.r('#ffffff',-9,-6,16,15);z.r('#c7ccd1',5,-6,3,15);z.r('#ffffff',8,-3,5,3);z.r('#ffffff',11,-3,3,9);z.r('#ffffff',8,3,5,3);z.r('#6b3d1c',-7,-6,12,3);z.r('#e2372b',-6,1,9,4);z.r('#ffe3d3',-4,-14,2,5);z.r('#ffe3d3',2,-13,2,5)}};
const wood=(w,h)=>(u,v)=>{const a=w/2-Math.abs(u),b=h/2-Math.abs(v);if(a<6||b<6)return a<2||b<2?'#6b3d1c':'#d99a55';if(Math.abs(u-v)<4)return'#d99a55';return((v+h)/8|0)%2?'#b0743a':'#9c6430'};
const OBART=[
 z=>z.f(-21,-21,42,42,wood(42,42)),
 z=>z.f(-16,-22,32,44,(u,v)=>{const e=16-Math.abs(u);if(e<2&&Math.abs(v)>18)return null;if(Math.abs(v)>17&&Math.abs(v)<20)return'#7e2216';if(Math.abs(v)<8)return Math.abs(u)<(v+7)*.6&&v>-6&&v<6?'#e2372b':'#ffe9c9';return e<4?'#a8321f':u<-4&&u>-9?'#ff8a62':'#e8542f'}),
 z=>z.f(-23,-23,46,46,(u,v)=>{const a=23-Math.abs(u),b=23-Math.abs(v);if(a<4||b<4)return'#5d6a76';if(a<10&&b<10&&a>5&&b>5)return'#e3e9ec';if(Math.abs(v)<5)return((u+v+60)/8|0)%2?'#ffc233':'#2b2430';return(u+v+80)%24<4?'#b7c3cb':'#93a1ab'}),
 z=>z.f(-20,-20,40,40,(u,v)=>{const r=Math.hypot(u,v),a=Math.atan2(v,u);return r>20?null:r>16?((a+4)*5|0)%2?'#2e2833':'#4b4550':r>10?'#3d3743':r>8?'#8d9aa6':r>3?((a+4)*2|0)%2?'#c7ccd1':'#8d9aa6':'#5d6a76'}),
 z=>{z.r('#c7ccd1',-4,-23,8,5);z.f(-11,-18,22,41,(u,v)=>v<-12&&Math.abs(u)>8?null:Math.abs(v)<5?'#ffffff':u<-3&&u>-7?'#8ff0e0':'#0fb5a5')},
 z=>{z.r('#8a5427',-36,-9,6,26);z.r('#8a5427',30,-9,6,26);z.f(-42,-17,84,9,(u,v)=>(u+90)%28<2?'#8a5427':'#e6b06f')}];
const SHOT={garra(z){z.p('#c7ccd1',-6,-3,4,-3,10,-9,13,-4,8,0,13,4,10,9,4,3,-6,3);z.r('#5d6a76',-9,-3,5,6)},fiera(z){z.e('#e8a33a',-2,0,15,7);z.e('#e8a33a',12,-5,7,6);z.p('#2b1a10',8,-9,9,-16,13,-10);z.r('#8df05c',14,-7,3,3);z.r('#2b1a10',-8,-4,4,3);z.r('#2b1a10',0,-2,4,3);z.l([-12,4,-18,10],2,'#e8a33a');z.l([4,5,12,11],2,'#e8a33a');z.l([-16,-2,-26,-8],1.6,'#2b1a10')},disco(z){z.e('#2b2430',0,0,11,6);z.e('#ffe45c',0,0,4,2.4)},bumeran(z){z.p('#e8892b',-12,9,-6,11,0,-2,6,11,12,9,3,-10,-3,-10);z.r('#ffe45c',-3,-9,6,4)},
 gallina0(z){z.e('#ffffff',0,0,10,8);z.r('#ff9d1c',9,-3,6,4);z.r('#e2372b',4,-11,6,5);z.r('#1a0d16',5,-5,2.4,2.4);z.p('#e8e0d0',-6,-2,2,-12,4,0)},gallina1(z){z.e('#ffffff',0,0,10,8);z.r('#ff9d1c',9,-3,6,4);z.r('#e2372b',4,-11,6,5);z.r('#1a0d16',5,-5,2.4,2.4);z.p('#e8e0d0',-6,0,2,10,4,0)},
 cohete(z){z.r('#ff6f9f',-10,-4,18,8);z.p('#ffe45c',8,-6,17,0,8,6)},flecha(z){z.r('#e6b06f',-22,-1.5,24,3);z.p('#d5dde2',2,-5,11,0,2,5);z.r('#e2372b',-26,-4,6,8)},
 sandia(z){z.e('#3f9a48',0,0,13,10);for(const x of[-8,-1,6])z.r('#23602c',x,-8,3,16)},canica0(z){z.e('#ff6f9f',0,0,6)},canica1(z){z.e('#35d0ba',0,0,6)},canica2(z){z.e('#ffe45c',0,0,6)},
 abeja0(z){z.e('#e8fbff',-1,-6,4,5);z.e('#ffc233',0,0,7,5);z.r('#2b0b16',-3,-5,3,10)},abeja1(z){z.e('#e8fbff',-1,-4,6,3);z.e('#ffc233',0,0,7,5);z.r('#2b0b16',-3,-5,3,10)}};

/* ---------- luchadores ---------- */
const knee=(x1,y1,x2,y2,b)=>[x1,y1,(x1+x2)/2+b,(y1+y2)/2,x2,y2];
function zHead(z,R,o,t){const{A,B,C,form}=o,w=Math.sin(t*14)*2;
 if(form==='trueno'){z.p('#ffe45c',-9,-6,-15,-16,-9,-15,-14,-28+w,-1,-14,-6,-14,-3,-7);z.p('#ffe45c',3,-8,2,-16,8,-15,9,-28-w,15,-13,10,-13,10,-6)}
 else if(form==='fenix')z.p('#ffb020',-10,-4,-20,-18+w,-8,-13,-6,-28-w,1,-14,8,-24+w,9,-8);
 else if(form==='jaguar'){z.p(A,-12,-5,-11,-20,-2,-10);z.p(A,3,-10,11,-20,12,-5)}
 else if(form==='coloso'){z.p('#ffe9b8',-10,-7,-21,-10,-20,-21,-14,-13,-6,-11);z.p('#ffe9b8',8,-9,17,-13,19,-23,22,-9,11,-4)}
 else if(form==='hielo')z.p('#e8fbff',-12,-6,-15,-20,-7,-12,-3,-27,3,-12,11,-20,11,-5);
 else if(form==='sombra')z.p('#120a1c',-8,-6,-24,-14+w,-15,-3,-26,2+w,-12,5);
 else if(form==='hierro')z.r('#8d9aa6',-3,-19,6,9);
 else if(form==='veneno')for(let k=0;k<3;k++)z.l([-7,k*4-2,-17,k*5+w,-24,3+k*6-w],2,'#c79bff',0);
 else if(form==='marea')z.p('#3fc9e8',-11,-4,-20,-16+w,-9,-13,-7,-25-w,1,-14,7,-27+w,8,-12,17,-17-w,11,-4);
 else if(form==='ciclon'){for(let k=0;k<4;k++){const q=5+k*3.4,o=Math.sin(t*9+k)*2.4;z.l([-q+o,-11-k*4.4,q+o,-12-k*4.4],1.7,k%2?'#f2fffb':'#7fd6c2',0)}z.p('#3d8f86',-10,-2,-23,-7+w,-15,1,-24,6-w,-10,6)}
 else if(form==='reloj'){for(let k=0;k<7;k++){const q=Math.PI*(1.08+k*.14)+w*.02;z.r('#c9973a',Math.cos(q)*15-2.2,Math.sin(q)*15-2.2,4.6,4.6)}z.e('#8a6424',0,-1,14.4,14)}
 else if(form==='cosmos'){z.l([-20,5,0,-3,20,-9],2.4,'#ff9fe0',0);z.e('#ffffff',-17,-14+w,2,2);z.e('#ffe45c',15,-19-w,2.6,2.6);z.e('#8f7bff',0,-23+w,3.4,3.4)}
 if(R.d==='cresta')z.p(B,-9,-6,-11,-20,-4,-14,0,-24,4,-14,10,-19,9,-5);
 if(R.d==='pico')for(const[a,b]of[[-10,-15],[0,-22],[10,-15]])z.p(C,a*.6-4,-7,a,b,a*.6+4,-7);
 if(R.d==='hoja'){z.p(C,0,-8,-16,-19,-1,-19);z.p(C,0,-8,15,-22,2,-20)}
 if(R.d==='pulpo')for(let k=0;k<3;k++)z.l([-7,k*4-2,-16,k*5+Math.sin(t*6+k)*3,-23,2+k*6+Math.sin(t*6+k+1)*4],2,A,0);
 z.e(A,0,0,12.5,12);
 if(R.d==='flama')z.p(B,-12,9,-10,-3,-6,3,-3,-9,1,3,5,-1,8,9,0,12);
 else if(R.d==='rayo')z.p(B,0,-12,-9,1,-4,1,-8,11,4,-3,-1,-3,6,-12);
 else if(R.d==='casco'){z.f(-12.5,-12,25,9,(u,v)=>(u/12.5)**2+(v/12)**2<=1?C:null);z.r(C,8,-6,8,3);z.e('#fff7c2',7,-9,3.5)}
 else z.f(-12.5,0,13,12,(u,v)=>(u/12.5)**2+(v/12)**2<=1&&(u+7)**2+(v-6)**2<49?B:null);
 if(o.dead){z.r('#1a0d16',0,-4,4,2.4);z.r('#1a0d16',7,-4,4,2.4)}
 else if(form){const g=form==='sombra'?'#ff5a8a':form==='jaguar'?'#8df05c':'#ffffff';z.r('#1a0d16',-2,-6,14,8);z.r(g,-1,-4,5,4);z.r(g,6,-4,5,4)}
 else{z.r('#ffffff',-1,-5,5,7);z.r('#ffffff',6,-5,5,7);const c=o.hurt?'#e2372b':'#1a0d16';z.r(c,2,-3,2.2,o.hurt?2.2:4);z.r(c,9,-3,2.2,o.hurt?2.2:4)}
 z.r('#1a0d16',2,6,o.yell?6:7,o.yell?4:2);
 if(form==='calavera'){z.r('#1a0d16',-2.5,-6,6.6,7.4);z.r('#1a0d16',5.4,-6,6.6,7.4);z.r('#ff9d1c',-.4,-4,2.6,2.8);z.r('#ff9d1c',7.6,-4,2.6,2.8);z.r('#1a0d16',3.6,2.4,2.2,2.2);for(let k=0;k<4;k++)z.r('#1a0d16',-1+k*3,6,1.2,4);for(let k=0;k<5;k++)z.e(k%2?'#ffc94d':'#ff8a1f',-10+k*5,-11-(k%2?1.5:0)-(k===2?2:0),3.6,3.4)}
 if(form==='reloj'){z.e('#fff1c4',-6,0,4.6,4.6);z.l([-6,0,-6+Math.sin(t*3)*3.4,-Math.cos(t*3)*3.4],.7,'#1a0d16',0);z.r('#c9973a',-2.4,-12,4.8,4)}
 if(form==='mariachi'){z.p('#1d1d29',-24,-8,-19,-14,19,-14,24,-8,17,-10,-17,-10);z.r('#ffd34d',-22,-10,44,2);z.p('#1d1d29',-10,-13,-6,-27,6,-27,10,-13);z.r('#ffd34d',-9,-16,18,3);z.r('#1a0d16',3,4,8,2)}}
const looks=f=>{const R=ROSTER[f.who],ice=f.frz>0;if(f.rag&&f.rag.char)return{form:'',A:'#2a2026',B:'#1a1218',C:'#17101a',skin:'#3a2c30',dead:1,hurt:1,yell:false};const O=f.form&&FORM[f.form].look;return{form:f.form,A:ice?'#a9e8ff':O?O[0]:R.a,B:O?O[1]:R.b,C:O?O[2]:R.c,skin:ice?'#8fd0ea':O?O[3]:'#c98258',dead:f.dead,hurt:f.ko>0||f.stun>.2,yell:!!f.atk}};
/* pc: dibuja solo esa pieza suelta; sin pc, el cuerpo sin las piezas que perdió */
function zRag(z,f,t,pc){const R=ROSTER[f.who],o=looks(f),{A,B,skin}=o,P=f.rag.p,k=f.scale,cut=f.rag.cut||0,n=P[1],h=P[2],W=cut&32,q=pc===32?0:pc,on=b=>q?q===b:!(cut&b)&&(pc?b<8:!W||b>4),c0=pc?P[LIMB[pc][0]]:h,s=-f.face*.55;let ax=h.x-n.x,ay=h.y-n.y,m=1.7;
 /* partido en dos, cada mitad se orienta con lo que le queda: la cabeza o las rodillas */
 if(cut&32){const u=pc===32,g=u?(cut&1?null:[n.x-P[0].x,n.y-P[0].y]):(cut&24)===24?null:[P[cut&8?9:7].x-h.x,P[cut&8?9:7].y-h.y],D=g?Math.hypot(...g)||1:1;m=1.1;ax=(g?g[0]/D:f.face)*18*k;ay=(g?g[1]/D:.1)*18*k}
 
 const L=(b,a,c,d)=>q?[P[c].x,P[c].y,(P[c].x+P[d].x)/2,(P[c].y+P[d].y)/2,P[d].x,P[d].y]:[P[a].x,P[a].y,P[c].x,P[c].y,P[d].x,P[d].y],dot=(p,r,c)=>z.l([p.x,p.y,p.x+.1,p.y],r,c),red=(p,r)=>{const g=f.rag.char?'#2a2026':BLOOD[0];dot(p,r,g);z.l([p.x,p.y,p.x+.1,p.y],r*.42,'#fff1dc',0)};
 z.tr(-c0.x,-c0.y);if(!q&&(pc||!W))z.p(o.C,n.x,n.y,n.x+ax*.5-ay*s,n.y+ay*.5+ax*s,n.x+ax*m-ay*s*1.2,n.y+ay*m+ax*s*1.2,n.x+ax*(m-.2),n.y+ay*(m-.2));
 if(on(4)){z.l(L(4,1,5,6),3*k,skin);if(q)red(P[5],3.2*k)}if(on(16)){z.l(L(16,2,9,10),3.6*k,A);dot(P[10],4*k,B);if(q)red(P[9],3.8*k)}
 if(pc===32){/* la mitad de arriba, con lo que cuelga */const X=n.x+ax*.6,Y=n.y+ay*.6;for(const d of[-1,1])z.l([X+d*2,Y,X+ax*.3+d*4+Math.sin(t*5+d)*2,Y+ay*.3+3,X+ax*.45+d*2,Y+ay*.5+5],1.6*k,d>0?'#e0707f':'#a83248');z.l([n.x,n.y,X,Y],7.5*k,skin);red({x:X,y:Y},5.4*k);if(cut&7)red(n,5*k)}
 else if(!q&&W){z.l([h.x-ax*.12,h.y-ay*.12,h.x,h.y],7.5*k,A);red({x:h.x-ax*.2,y:h.y-ay*.2},5.4*k);if(cut&24)red(h,5*k)}
 else if(!q){z.l([n.x,n.y,h.x,h.y],7.5*k,skin);z.l([n.x+ax*.75,n.y+ay*.75,h.x,h.y],7.5*k,A,0);if(cut&7)red(n,5*k);if(cut&24)red(h,5*k)}
 if(on(8)){z.l(L(8,2,7,8),3.6*k,A);dot(P[8],4*k,B);if(q)red(P[7],3.8*k)}
 if(on(1)){const a=q?(f.rag.spin=(f.rag.spin||0)+clamp((P[0].x-P[0].ox)*.05,-.3,.3)):Math.atan2(P[0].y-n.y,P[0].x-n.x)+Math.PI/2;z.push();z.tr(P[0].x,P[0].y);z.rot(a);z.sc(f.face*k,k);o.hurt=1;if(q)z.e(BLOOD[0],0,11,6,4);zHead(z,R,o,t);z.pop()}
 if(on(2)){z.l(L(2,1,3,4),3.3*k,skin);dot(P[4],4*k,B);if(q)red(P[3],3.4*k)}}
function zF(z,f,t){
 z.white=f.flash>0?1:0;if(f.rag){zRag(z,f,t);return}
 const R=ROSTER[f.who],o=looks(f),{A,B,C,skin}=o,at=f.atk,ak=at?at.k:'',q=at?clamp(at.t/at.d,0,1):0,carry=f.hold||f.holdF;
 const sq=clamp((f.sq||0)+(f.ground||f.climb?0:Math.min(.1,Math.abs(f.vy)/9000)),-.3,.3);z.sc(f.face*f.scale*(1-sq),f.scale*(1+sq));
 const roll=f.rollT>0,cr=f.crouch,air=!f.ground&&!f.climb,run=Math.abs(f.vx)>40&&!air&&!cr&&!roll;
 if(roll){z.tr(0,-16);z.rot((.38-f.rollT)*17);z.tr(0,20)}
 else if(ak==='embestida'){z.tr(0,-20);z.rot(.55);z.tr(0,20)}else if(ak==='plancha'){z.tr(0,-24);z.rot(at.t<.12?-at.t*4:-1.15);z.tr(0,24)}
 else if(ak==='cometa'||ak==='paredon'){z.tr(0,-24);z.rot(-.5);z.tr(0,24)}else if(ak==='remolino'||ak==='tormenta'||ak==='giro'||ak==='viento'||ak==='demoledora'&&at.t<.2)z.sc(Math.cos(at.t*24)>0?1:-1,1);
 else if(ak==='sierra'||ak==='luna'||ak==='volcan'||ak==='bicicleta'||ak==='voltereta'){z.tr(0,-26);z.rot((ak==='sierra'?1:-1)*(ak==='luna'||ak==='voltereta'?Math.min(1,q*1.5)*TAU:at.t*17));z.tr(0,26)}
 else if(ak==='taladro'){z.tr(0,-24);z.sc(Math.cos(at.t*30)>0?1:-1,1);z.tr(0,24)}else if(ak==='tijera'){z.tr(0,-10);z.rot(-.95);z.tr(0,18)}
 else if(ak==='terremoto'||ak==='poder'){if(at.t>.2)z.tr(0,4)}
 else if(f.swim){z.tr(0,-24);z.rot(.35+Math.sin(t*5)*.08);z.tr(0,24)}
 const ch=f.hc>.2,low=cr||roll?14:f.blk?5:f.getup>0?16*f.getup/.22:ch?4:0,bob=f.ground&&!run?Math.sin(t*4+f.who):0,lean=run?3:0;
 const hy=-22+low*.8,sy=-39+low+bob,hx=cr?2:0,kx=hx+2+lean+(f.blk?-2:0)+(ch?-3:0),p=f.anim;
 if(f.form==='fenix')for(const[c,k]of[['#ff7a1c',1],['#ffd34d',.66]]){const u=Math.sin(t*(air?18:7))*9;z.p(c,kx-4,sy+2,kx-22*k,sy-20*k-u*k,kx-44*k,sy-16*k-u*1.4*k,kx-36*k,sy-2*k-u*.6,kx-40*k,sy+8*k,kx-24*k,sy+8*k,kx-22*k,sy+18*k)}
 const lag=clamp(f.vx*f.face*.05,-10,20),fl=clamp(-f.vy*.02,-14,14),wv=Math.sin(t*9+f.who)*3;
 if(f.form!=='fenix')z.p(C,kx-3,sy-3,-13-lag*.6,sy+8+fl*.4,-14-lag+wv*.6,hy+11-Math.abs(lag)*.5-fl+wv,-4-lag*.5,hy+12-fl*.6,kx+3,sy+3);
 let L,Q;if(f.climb){L=[4,-6+Math.sin(p)*6];Q=[-4,-6-Math.sin(p)*6]}
 else if(ak==='remolino'||ak==='tormenta'){L=[32,-26];Q=[-4,-2]}else if(ak==='patadon'){L=[8+Math.sin(q*Math.PI)*(at.n?36:30),-6-Math.sin(q*Math.PI)*(at.n?34:18)];Q=[-4,0]}
 else if(ak==='giro'||ak==='demoledora'||ak==='luna'||ak==='voltereta'||ak==='volcan'||ak==='bicicleta'||ak==='sierra'){L=[26,-20];Q=[-6,-4]}else if(ak==='taladro'){L=[3,4];Q=[-3,2]}else if(ak==='tijera'){L=[26,-8];Q=[20,-2]}
 else if(ak==='hacha'){const s=Math.sin(q*Math.PI);L=[10+s*26,q<.5?-10-s*44:-8-s*30];Q=[-4,0]}
 else if(ak==='patada'||ak==='cometa'||ak==='paredon'||ak==='contra'||ak==='plancha'){L=[24,-16];Q=ak==='plancha'?[22,-8]:[-8,-12]}
 else if(ak==='barrida'){L=[8+Math.sin(q*Math.PI)*36,-3];Q=[-6,0]}
 else if(ak==='puño'&&at.n===2){L=[Math.sin(q*Math.PI)*34,-28];Q=[-3,0]}
 else if(ak==='gancho'||ak==='cohetazo'){L=[7,-12];Q=[-6,0]}
 else if(f.swim){L=[4+Math.sin(t*9)*7,-2];Q=[-4-Math.sin(t*9)*7,-2]}
 else if(air){L=[9,-9];Q=[-8,-4]}else if(run){L=[Math.sin(p)*15,-Math.max(0,Math.cos(p))*9];Q=[-Math.sin(p)*15,-Math.max(0,-Math.cos(p))*9]}
 else if(f.blk||ch){L=[11,0];Q=[-11,0]}else{L=[7,0];Q=[-7,0]}
 z.l(knee(hx-1,hy,Q[0],Q[1]-4,4),3.6,A);z.l([Q[0],Q[1]-3,Q[0]+4,Q[1]-3],3,B);
 const gun=f.gun&&!at&&!f.climb&&!roll&&!carry&&!f.blk&&!ch,aim=f.aim||0,rc=(f.recoil||0)*5,gx=kx+Math.cos(aim)*(15-rc),gy=sy+3-Math.sin(aim)*(15-rc);
 if(carry)z.l(knee(kx-3,sy+2,kx-7,sy-22,-5),3,skin);else if(f.blk)z.l(knee(kx-3,sy+2,kx+12,sy-3,2),3,skin);
 else if(gun&&GUN[f.gun].len>22)z.l(knee(kx-2,sy+2,gx+Math.cos(aim)*9,gy-Math.sin(aim)*9+2,-2),3,skin);
 else z.l(knee(kx-3,sy+2,f.climb?-7:-8-Math.sin(p)*6*run,f.climb?sy-12-Math.sin(p)*6:sy+15,-3),3,skin);
 z.l([kx-1,sy+4,(hx+kx)/2-1,hy-1],8.4,skin);z.r(A,hx-8,hy-4,17,8);z.r(B,hx-8,hy-6,17,3);z.r('#ffe45c',hx+3,hy-7,5,5);z.l([kx-6,sy-1,kx+5,hy-6],1.2,A,0);
 z.l(knee(hx+2,hy+1,L[0],L[1]-4,5),3.6,A);z.l([L[0],L[1]-3,L[0]+4,L[1]-3],3,B);
 z.push();z.tr(kx+2,sy-13);if(ak==='embestida')z.rot(.3);zHead(z,R,o,t);z.pop();
 const arm=(x,y,b=1)=>{z.l(knee(kx,sy+3,x,y,b),3.2,skin);z.l([x,y,x+.1,y],4.4,B)};
 if(carry)arm(kx+8,sy-22,5);
 else if(f.blk){arm(kx+14,sy+4,5)}
 else if((ak==='arma'||!at&&!gun&&!f.climb&&!roll)&&f.mel&&!(f.charge>0)){const an=f.mel==='motosierra'?(at?-.05+rnd(-.07,.07):-.5):at?lerp(-2.2,.7,clamp((q-.15)/.45,0,1)):ch?-2.3:-1.1,X=kx+Math.cos(an)*13+3,Y=sy+4+Math.sin(an)*13;
  z.push();z.tr(X,Y);z.rot(an);WEP[f.mel](z);z.pop();arm(X,Y,2)}
 else if(gun&&!(f.charge>0)){z.push();z.tr(gx,gy);z.rot(-aim-rc*.03);WEP[f.gun](z);z.pop();arm(gx-2,gy+3,-1)}
 else{const s=Math.sin(q*Math.PI);let h=[kx+10,sy+12+Math.sin(p)*5*run];
  if(ak==='puño'&&at.n<2)h=[kx+8+s*24,sy+1];else if(ak==='gancho'||ak==='cohetazo')h=[kx+10+s*6,sy+8-Math.min(1,q*1.6)*46];else if(ak==='respiro')h=[kx+7,sy-16+Math.sin(at.t*12)*3];else if(ak==='onda'||ak==='mega'||ak==='cadena'||ak==='viento')h=at.t<.14?[kx-8,sy+12]:[kx+24,sy+4];else if(ak==='rafaga'||ak==='zarpazo')h=[kx+8+Math.abs(Math.sin(at.t*36))*24,sy+Math.sin(at.t*52)*11];else if(ak==='codazo'||ak==='sombrazo')h=[kx+6+s*20,sy+3-s*4];else if(ak==='aereo')h=[kx+8+s*24,sy+6];else if(ak==='cabezazo')h=[kx+8,sy+12];else if(ak==='martillo')h=q<.35?[kx-6,sy-22]:[kx+22,sy-20+Math.min(1,(q-.35)*4)*30];else if(ak==='terremoto'||ak==='poder'||ak==='meteoro'||ak==='muro'||ak==='esfuerzo'||ak==='clon')h=at.t<.2?[kx+6,sy-24]:[kx+12,sy+26];else if(ak==='tormenta')h=[kx+22,sy+Math.sin(at.t*50)*14];else if(ak==='cargado')h=[kx-12+clamp(q*3,0,1)*46,sy+2];else if(ak==='llave'||ak==='suplex'||ak==='agarre')h=[kx+17,sy-12+at.t*30];else if(ak==='embestida')h=[kx+12,sy+10];
  else if(ch)h=[kx-14,sy+2];else if(f.climb)h=[kx+6,sy-12+Math.sin(p)*6];else if(f.swim)h=[kx+16,sy+4+Math.sin(t*9)*7];else if(f.charge>0)h=[kx-12,sy-10];else if(f.armT>0)h=[kx+18,sy-4];else if(f.stun>.2)h=[kx+4,sy+18];else if(air)h=[kx+13,sy-4];
  if(f.charge>0){z.push();z.tr(h[0],h[1]-6);WEP[f.nade](z);z.pop()}arm(h[0],h[1])}}
/* tarjeta del menú y retrato del marcador */
function portrait(c,who,i){c.imageSmoothingEnabled=false;const R=ROSTER[who];c.fillStyle=R.c;c.fillRect(0,0,96,56);c.fillStyle='rgba(26,13,22,.22)';for(let k=0;k<12;k++)if(k%2)for(let y=0;y<56;y++)c.fillRect(k*12-14+(y>>1),y,6,1);c.fillStyle='rgba(26,13,22,.45)';c.fillRect(0,50,96,6);
 Z.begin(ZM,ZM+30,.68);zF(Z,{...mkF({who,face:i%2?-1:1}),ground:{}},1);Z.end();Z.blit(c,48,51,ZM,ZM+30)}
function bust(who,dead,form=''){return spr('b'+who+(dead?1:0)+form,34,z=>{z.tr(-2,6);zHead(z,ROSTER[who],{...looks({who,form}),dead},0)},.95)}
