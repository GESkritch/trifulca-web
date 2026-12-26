/* ---------- paso del mundo ---------- */
function movStep(){for(const m of movers){const p=time*m.s+(m.ph||0),nx=m.bx+Math.sin(p)*m.ax,ny=m.by+(m.cir?Math.cos(p):Math.sin(p))*m.ay;m.dx=nx-m.x;m.dy=ny-m.y;m.x=nx;m.y=ny;for(const o of[...F,...items])if(o.ground===m){o.x+=m.dx;o.y+=m.dy}}}
function fxStep(dt){
 for(const p of parts){p.t+=dt;p.vy+=(p.g||0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.985;if(p.shape===1&&p.vy>60){if(inSolid(p.x,p.y)){p.y-=p.vy*dt;p.vy*=-.4;p.vx*=.6}else for(const q of plats)if(p.x>q.x&&p.x<q.x+q.w&&p.y>=q.y&&p.y-p.vy*dt<=q.y){p.y=q.y-1;p.vy*=-.4;p.vx*=.6;break}}}parts=parts.filter(p=>p.t<p.life);
 for(const p of floats)p.t+=dt;floats=floats.filter(p=>p.t<.9);for(const p of feed)p.t+=dt;feed=feed.filter(p=>p.t<5);
 for(const q of bolts)q.t+=dt;bolts=bolts.filter(q=>q.t<.34);
 gibStep(dt);hitBlood();shake*=.88;}
function step(dt){
 time+=dt;phaseT+=dt;movStep();
 tops();modStep(dt);formW=formOn()?4:formW-dt;
 for(const f of F){if(!f.dead){if(f.human!==undefined&&!demo()){if(f.auto)think(f,dt);else f.inp=!net.role?human(f.human):f.human===0?localInp():remoteInp(f.human)}else think(f,dt);if(f.human===undefined||f.auto||demo()){const I=f.inp;if(I.u&&!f.climb&&!I.hit&&!I.kick)I.jump=I.u;if(f.stun>0&&f.cbN>1&&Math.random()<[.03,.1,.2][f.diff??cfg.diff]){const k=pick(['l','r']);I[k]=!f.pv[k]}holeGuard(f)}}if(f.human>0&&net.role==='h'&&!f.auto){hitUndo(f);rewound(f,()=>stepF(f,dt))}else stepF(f,dt);gearF(f,dt);formUpd(f,dt);
  if(!f.dead&&f.y>M.kill){f.inv=0;kill(f,'caída')}else if(!f.dead&&fellThrough(f)){f.inv=0;kill(f,'vacío');f.vy=420}
  if(match.mode==='practica'){if(!f.form)f.fu=100;if(!f.dead&&f.hp<f.max&&!(f.cbT>0)&&f.ko<=0)f.hp=f.max}
  ragUpd(f,dt)}
 pastLog();lanceStep(dt);clonStep(dt);
 for(let i=1;i<F.length;i++)for(let j=0;j<i;j++)bump(F[i],F[j]);tutStep(dt);
 if(!demo())(tapped.clear(),touchTap.clear());
 gearStep(dt);ultStep(dt);stepObjs(dt);
 for(const i of[...items]){i.t+=dt;if(i.lock>0)i.lock-=dt;i.vy=i.para?Math.min(110,i.vy+G*dt):i.vy+G*dt;move(i,dt);if(i.wall)i.vx=-i.wall*.5;if(i.ground){i.para=0;i.vx*=.8;if(i.imp>240){i.vy=-i.imp*.36;i.ground=null}}i.a=i.ground||i.para?(i.a||0)*.8:(i.a||0)+i.vx*dt*.05;if(M.liquid&&i.y>M.liquid[2]+8){if(M.lava){i.t=99;splash(i.x,6)}else{i.vy=Math.min(i.vy,0)*.8-G*dt*1.15;i.vx*=.96;i.para=0}}if(i.y>M.kill+40||i.t>32)items.splice(items.indexOf(i),1)}
 // proyectiles
 stepShots(dt);clash();
 for(const b of[...bombs]){b.t+=dt;const S=BM[b.k];
  if(b.on){if(b.on.dead||!F.includes(b.on)){b.on=null}else{b.x=b.on.x+b.dx;b.y=b.on.y+b.dy;b.vx=b.vy=0}}
  else if(!b.st){b.a+=b.vx*dt*.03;b.vy+=G*.75*dt;const vx=b.vx,vy=b.vy;move(b,dt);if(b.wall)b.vx=-vx*.5;if(b.ground){b.vy=vy>120&&b.k!=='mina'?-vy*.42:0;b.vx*=.72}
   if(b.k==='chicle'){const f=F.find(f=>!f.dead&&f!==b.src&&(!b.src||foe(b.src,f))&&Math.abs(f.x-b.x)<20&&b.y<f.y+4&&b.y>f.y-58);if(f){b.on=f;b.dx=(b.x-f.x)*.6;b.dy=b.y-f.y;sfx('stick')}else if(b.ground||b.wall){b.st=1;b.vx=b.vy=0;sfx('stick')}}}
  if(b.k==='pato'&&(b.ground||b.wall)){if(!b.dir)b.dir=b.src?b.src.face:1;if(b.wall)b.dir*=-1;b.vx=b.dir*170;if(b.ground&&Math.random()<.04)b.vy=-260;if(b.t<b.fuse&&F.some(f=>!f.dead&&f!==b.src&&(!b.src||foe(b.src,f))&&Math.abs(f.x-b.x)<26&&Math.abs(f.y-b.y)<44))b.t=b.fuse}
  if(b.k==='mina'&&b.ground){b.vx=0;b.arm=(b.arm||0)+dt;if(b.arm>.6&&b.t<b.fuse&&F.some(f=>!f.dead&&f!==b.src&&(!b.src||foe(b.src,f))&&Math.abs(f.x-b.x)<36&&Math.abs(f.y-b.y)<40)){b.t=b.fuse-.14;sfx('beep')}}
  if(b.k==='molotov'){const hit=F.some(f=>!f.dead&&foe(b.src,f)&&Math.abs(f.x-b.x)<20&&b.y<f.y&&b.y>f.y-58);if(b.ground||b.wall||hit||b.t>4){bombs.splice(bombs.indexOf(b),1);if(b.pow)explode(b.x,b.y-6,62,b.pow,b.src);sfx('crack');sfx('burn');for(let i=b.mini?-1:-4;i<=(b.mini?1:4);i++)ignite(b.x+i*15,b.y-14,b.src,i*26);part(b.x,b.y,20,['#ff5a1f','#ffd34d'],300)}}
  else if(b.t>b.fuse){bombs.splice(bombs.indexOf(b),1);explode(b.x,b.y-6,b.mini?72:S[0],b.mini?30:S[1],b.src,b.k==='racimo'?1:b.k==='hielo'?3:0);
   if(b.k==='hielo')for(const f of F)if(!f.dead&&Math.hypot(f.x-b.x,f.y-27-b.y)<S[0]&&(f===b.src||!b.src||foe(b.src,f)))f.frz=2.6;
   if(b.k==='racimo')for(let i=-2;i<=2;i++)bombs.push({u:nid(),k:'granada',mini:1,x:b.x+i*4,y:b.y-12,vx:i*130+rnd(-40,40),vy:-rnd(330,520),w:8,h:8,t:0,fuse:rnd(.7,1.2),src:b.src,a:0})}
  if(b.y>H+80&&bombs.includes(b))bombs.splice(bombs.indexOf(b),1)}
 for(const f of[...fires]){f.t+=dt;f.vy+=G*.6*dt;move(f,dt);if(f.ground)f.vx=0;for(const p of F)if(!p.dead&&p.inv<=0&&Math.abs(p.x-f.x)<20&&p.y>f.y-24&&p.y<f.y+22&&(p===f.src||!f.src||p.team!==f.src.team)&&p.rollT<=0){p.burn=Math.max(p.burn,.9);p.burnBy=f.src}if(f.t>f.life||f.y>H)fires.splice(fires.indexOf(f),1)}
 fxStep(dt);
 if(phase==='fight'){drop-=dt;if(drop<0&&items.length<lootN()+1&&rul()!=='punos'){drop=rul()==='armas'?rnd(3,5):rnd(6,10)*(F.length>4?.7:1);const n=pick(nodes),i=mkItem(...loot(),n.x,-30);i.para=1;items.push(i)}hazard(dt)}
 flow(dt)}
/* balas: el anfitrión decide los daños; el invitado usa el mismo código solo para dibujarlas */
function stepShots(dt){const real=!guest();
 for(const s of[...shots]){const w=s.w,lg=real?lagOf(s.f):0;s.t+=dt;let gone=s.t>s.life?3:0;
  if(!real&&w.sync){s.tx+=s.vx*dt;s.ty+=s.vy*dt;s.x+=s.vx*dt+(s.tx-s.x)*.25;s.y+=s.vy*dt+(s.ty-s.y)*.25;continue}
  if(w.puno){titanStep(s,dt);continue}
  if(gear.length)gearShot(s);if(w.grav)s.vy+=w.grav*dt;
  if(w.rocket){s.vx*=1.012;s.vy*=1.012;quiet(()=>part(s.x,s.y,2,['#ffe45c','#ff6f9f','#35d0ba'],70,{g:100,life:.6}))}
  if(w.back){s.vx-=Math.sign(s.v0??=s.vx)*1500*dt;if(!s.ret&&Math.sign(s.vx)!==Math.sign(s.v0)){s.ret=1;s.hit.clear()}if(s.ret){s.vy+=clamp((s.f.y-34-s.y)*8-s.vy,-900,900)*dt*4;if(Math.abs(s.f.x-s.x)<22&&Math.abs(s.f.y-34-s.y)<40)gone=2}}
  if(w.home){let e=null,d=420;for(const f of F)if(!f.dead&&foe(s.f,f)){const q=Math.hypot(f.x-s.x,f.y-30-s.y);if(q<d){d=q;e=f}}const a=Math.atan2(s.vy,s.vx)+Math.sin(s.t*17+s.u)*.05;let k=0;if(e){k=Math.atan2(e.y-30-s.y,e.x-s.x)-a;k=Math.atan2(Math.sin(k),Math.cos(k))}const b=a+clamp(k,-7*dt,7*dt);s.vx=Math.cos(b)*w.spd;s.vy=Math.sin(b)*w.spd}
  const n=w.flame?1:Math.max(1,Math.ceil(Math.hypot(s.vx,s.vy)*dt/9)),hr=w.hr||0;
  for(let k=0;k<n&&!gone;k++){const px=s.x,py=s.y;s.x+=s.vx*dt/n;s.y+=s.vy*dt/n;
   if(inSolid(s.x,s.y)){
    if(w.bounce&&(s.b=(s.b||0)+1)<=w.bounce){const hx=inSolid(s.x,py),hy=inSolid(px,s.y);if(hx||!hy)s.vx*=-.82;if(hy||!hx)s.vy*=-.82;s.x=px;s.y=py;quiet(()=>sfx('boing'));break}
    gone=1;if(real&&dig&&!w.flame&&!w.air&&!w.boom){const v=Math.hypot(s.vx,s.vy)||1;digAt(s.x+s.vx/v*5,s.y+s.vy/v*5,w.big?40:13,w.big?HPC:w.dmg)}if(!w.flame&&!w.air)quiet(()=>part(px,py,4,'#ffe9b8',160));else if(real&&w.flame&&!w.ice&&Math.random()<.12)ignite(s.x-s.vx*.03,s.y-20,s.f);break}
   for(const f of F){if(f.dead){const h=f.rag&&f.rag.p[2];if(h&&!s.hit.has(f)&&Math.abs(h.x-s.x)<24&&Math.abs(h.y-s.y)<24){s.hit.add(f);despiece(f,w.dmg||8,Math.sign(s.vx)*5);for(const p of f.rag.p){p.ox-=clamp(s.vx*(w.air?.016:.004),-9,9)*rnd(.5,1);p.oy+=rnd(1,3)}f.rag.still=0}continue}
    if(!foe(s.f,f)||s.hit.has(f)||f.inv>0)continue;const P=lg?pastAt(f,lg):f;if(Math.abs(s.x-P.x)>=15*f.scale+hr||s.y>=P.y+2+hr||s.y<=P.y-f.h*f.scale-4-hr)continue;
    s.hit.add(f);if(real){const pr=f.dom>0?2:parry(f,-Math.sign(s.vx));if(pr===2){const o=s.f;f.dom>0?domFx(f):parFx(f,2);s.f=f;s.vx*=-1.15;s.vy=o&&!o.dead&&Math.abs(o.x-s.x)>30?clamp((o.y-30-s.y)/Math.abs(o.x-s.x),-1,1)*Math.abs(s.vx)-(w.grav?w.grav*Math.abs(o.x-s.x)/Math.abs(s.vx)/2:0):-s.vy;s.u=nid();s.t=0;s.v0=undefined;s.ret=0;s.hit=new Set([f]);s.skip=[];break}if(pr){parFx(f,1);gone=2;break}}
    if(w.boom){gone=1;break}
    if(!real){if(!w.pierce&&!w.air&&!w.thru){gone=1;break}continue}
    if(f.mel==='sarten'&&f.atk&&f.atk.k==='arma'&&!w.flame&&!w.air&&Math.sign(s.vx)!==f.face){s.f=f;s.vx*=-1.1;s.u=nid();s.t=0;s.hit=new Set([f]);sfx('clang');pop(f.x,f.y-72,'¡Devuelta!','#ffe45c');continue}
    const head=!w.flame&&!w.air&&!w.tira&&f.h>40&&s.y<P.y-40*f.scale;const hh=hurt(f,w.dmg*(head?1.5:1),s.f,Math.sign(s.vx)*w.k,w.air?-300:0,w.big||w.air&&!w.hid,w.n.toLowerCase());if(hh&&w.tira&&!f.dead&&f.sta>0&&!f.blk){const q=s.f.x-f.x;f.vx=Math.sign(q)*clamp((Math.abs(q)-34)*3.1,60,1100)*(fm(f).arm?.45:1);f.vy=-300;f.ground=null;f.stun=Math.max(f.stun,.5);f.climb=null}
    if(hh&&s.el&&!f.dead&&!f.blk)elemShot(s,f);if(s.psn){f.psn=Math.max(f.psn||0,4);f.psnBy=s.f}if(w.ice)f.frz=1.4;else if(w.flame){f.burn=1.6;f.burnBy=s.f}else{part(s.x,s.y,5,['#fff',ROSTER[f.who].a],220,{shape:1});if(head&&!w.pel)pop(f.x,f.y-72,'¡Máscara!','#ffe45c');sfx('punch')}
    if(!w.pierce&&!w.air&&!w.thru){gone=1;break}}
   if(!gone)for(const c of crates)if(!c.held&&!(s.skip||[]).includes(c)&&!s.hit.has(c)&&inObj(c,s.x,s.y,hr*.5)){s.hit.add(c);if(real){const kk=Math.min(700,w.k*1.1+20);c.src=s.f;c.srcT=1.5;kick(c,Math.sign(s.vx)*kk,w.air?-260:-kk*.15,Math.sign(s.vx)*(s.y<c.y?.03:-.03));if(!w.air&&!w.boom)hitCrate(c,w.dmg,s.f)}if(!w.pierce&&!w.air&&!w.thru)gone=1;break}
   if(real&&w.air)for(const b of bombs)if(!s.hit.has(b)&&!b.on&&Math.hypot(b.x-s.x,b.y-s.y)<44){s.hit.add(b);b.vx=Math.sign(s.vx)*700;b.vy=-240;b.src=s.f;b.st=0}}
  if(s.x<-60||s.x>W+60||s.y<-400||s.y>H+60)gone=2;
  if(gone){const i=shots.indexOf(s);if(i>=0)shots.splice(i,1);if(w.boom&&gone!==2&&real)explode(s.x,s.y,w.boom[0],w.boom[1],s.f,w.boom[2])}}}
function ignite(x,y,src,vx=0){if(fires.length<90)fires.push({x,y,vx,vy:-60,w:8,h:8,t:0,life:rnd(3,4.6),src})}
function hazard(dt){hazT-=dt;
 if(M.train){if(hazT<0&&!sign){sign={x:W+900,warn:1};sfx('horn')}if(sign){sign.x-=900*dt;for(const f of F)if(!f.dead&&Math.abs(f.x-sign.x)<40&&f.y-f.h<262&&f.y>180)hurt(f,38,null,-700,-250,1,'señal');if(sign.x<-200){sign=null;hazT=rnd(11,17)}}}
 if(M.lava&&hazT<0){hazT=rnd(1.8,3.6);const x=pick([rnd(425,515),rnd(1085,1175)]);bombs.push({u:nid(),k:'molotov',x,y:830,vx:rnd(-60,60),vy:-rnd(850,1150),w:10,h:10,t:0,fuse:4,src:null,a:0,lava:1});part(x,835,10,['#ff5a1f','#ffd34d'],250,{vy:-200})}}

