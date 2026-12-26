/* Transformaciones: con la furia llena, el botón de transformarse más una dirección elige la forma.
   Mientras dura, la barra de furia es el tiempo que queda. El mismo botón usa el poder de la forma.
   t duración · dmg daño que hace · def daño que recibe · spd velocidad · j salto · aj saltos en el aire · sc tamaño · arm aguanta golpes
   look [máscara, adorno, capa, piel] · c [aura, brillo] · sky [color, oscuridad] */
const FORM={
 trueno:{n:'Trueno',how:'sin dirección',t:15,dmg:1.24,def:.85,spd:1.25,j:1.08,aj:1,as:1.2,look:['#2f55d8','#ffe45c','#ffe45c','#8fb8ff'],c:['#8fd8ff','#ffe45c'],sky:['#05071c',.66],txt:'Se oscurece el cielo y caen rayos sobre tus rivales. Poder: rayo directo.'},
 fenix:{n:'Fénix',how:'↑',t:14,dmg:1.19,def:.88,spd:1.12,j:1.1,aj:3,look:['#ff5a1f','#ffd34d','#ffb020','#ffb27a'],c:['#ff7a1c','#ffe45c'],sky:['#2a0705',.5],txt:'Saltas tres veces más en el aire, el fuego no te daña y tus golpes queman. Poder: llamarada.'},
 coloso:{n:'Coloso',how:'↓',t:13,dmg:1.33,def:.74,spd:.82,j:.95,sc:1.8,arm:1,look:['#c98a4b','#7a4a22','#e2372b','#e0a878'],c:['#c98a4b','#ffe9b8'],sky:['#1c0f08',.42],txt:'Te vuelves gigante: más alcance y daño, y los golpes flojos no te frenan. Poder: pisotón.'},
 jaguar:{n:'Jaguar',how:'→',t:14,dmg:1.02,def:.88,spd:1.5,j:1.15,aj:1,as:1.45,look:['#e8a33a','#2b1a10','#2b1a10','#e8a33a'],c:['#ffb020','#6fcf4a'],sky:['#07140a',.42],txt:'Corres y golpeas mucho más rápido. Poder: zarpazos.'},
 sombra:{n:'Sombra',how:'←',t:14,dmg:1.12,def:.88,spd:1.25,j:1.05,aj:1,steal:.2,look:['#2a1840','#c79bff','#120a1c','#4a3668'],c:['#8a4fd0','#c79bff'],sky:['#0a0314',.62],txt:'Cada golpe te cura. Poder: apareces detrás del rival y golpeas.'},
 hierro:{n:'Hierro',how:'↓ →',t:13,dmg:1.05,def:.67,spd:.85,j:.92,arm:2,look:['#aab4bb','#5d6a76','#5d6a76','#c7ccd1'],c:['#c7ccd1','#8ff0e0'],sky:['#0c1014',.42],txt:'Recibes un tercio menos de daño y nadie te derriba. Poder: imán que atrae y aturde.'},
 hielo:{n:'Escarcha',how:'↓ ←',t:14,dmg:1.24,def:.73,spd:1.05,j:1,look:['#a9e8ff','#ffffff','#4a8fb5','#8fd0ea'],c:['#a9e8ff','#ffffff'],sky:['#061a2a',.48],txt:'Tus golpes ralentizan. Poder: congela a quien esté cerca.'},
 veneno:{n:'Veneno',how:'↑ →',t:14,dmg:1.25,def:.78,spd:1.15,j:1.05,aj:1,look:['#6fcf4a','#3b1f63','#3b1f63','#9adf6a'],c:['#8df05c','#c79bff'],sky:['#0b1a06',.48],txt:'Tus golpes envenenan. Poder: nube tóxica.'}};
const FK=Object.keys(FORM),fm=f=>f.form?FORM[f.form]:{dmg:1,def:1,spd:1,j:1};
let bolts=[],formW=0;
/* quien está transformado ahora. Solo puede haber uno: los demás esperan. formW: segundos que los bots dejan pasar antes de ocupar el turno */
const formOn=()=>F.find(f=>f.form&&!f.dead)||null;
/* elegir la forma: tfTrack recuerda la última dirección marcada; mientras se mantiene Transformarse se puede cambiar y al soltar se confirma.
   Letras: u arriba, d abajo, w hacia el rival, k hacia atrás. lock: salió por secuencia (1: ↑↓ o ↓↑ · 2: toque doble) */
const TFD={uk:'cosmos',uw:'veneno',dw:'hierro',dk:'hielo',u:'fenix',d:'coloso',w:'jaguar',k:'sombra'};
function tfTrack(f,I,dt){const s=side(f),w=s>0?I.r:I.l,k=s>0?I.l:I.r,h=w&&!k?'w':k&&!w?'k':'',v=I.d&&!I.u?'d':I.u&&!I.d?'u':'',c=v+h||'n',q=f.tq||(f.tq={c:'n',t:0,sel:'',by:'',at:-9,v:'',vt:-9,lock:0}),now=f.mt,e=c!==q.c,pc=q.c;
 if(e){q.c=c;q.t=0}else q.t+=dt;if(c==='n')return;q.at=now;
 /* toques dobles (→← ←→ ↓↓): solo cuentan los que se hacen con Transformarse ya pulsado, para no confundirlos con caminar */
 const s1=c.length<2&&e&&f.tf&&pc.length<2&&(pc==='n'||h),dob=s1&&now-(q.sht??-9)<.5?{wk:'ciclon',kw:'calavera',dd:pc==='n'?'reloj':''}[q.sh+c]||'':'',libre=q.lock===2&&s1&&pc==='n';
 if(s1){q.sh=dob?'':c;q.sht=now}
 if(dob){q.sel=dob;q.by=c;q.lock=2}
 else if(c===v&&q.v&&q.v!==v&&now-q.vt<.6){q.sel=v==='u'?'marea':'mariachi';q.by=v;q.lock=1}
 else if(q.lock&&c===q.by&&!libre);
 /* al soltar una diagonal una tecla se levanta antes que la otra: eso no cambia lo elegido */
 else if(c.length>1||!(q.by.length>1&&q.by.includes(c)&&q.t<.16)){q.sel=TFD[c];q.by=c;q.lock=0}
 if(v){q.v=v;q.vt=now}}
const pickForm=f=>f.tq&&f.tq.sel||'trueno';
function tfOpen(f){const q=f.tq;if(q)q.sh='';if(q&&(q.lock===2||f.mt-q.at>(q.lock?.45:.16))){q.sel=q.by='';q.lock=0;q.v=''}f.tf={t:0}}
function tfGo(f,I,act,dt){f.tf.t+=dt;if(f.form||f.fu<100){f.tf=null;return}if(I.trans||f.tf.t<.13||!act)return;f.tf=null;if(guest())return;if(formOn())pop(f.x,f.y-80,'Ya hay alguien transformado','#c79bff');else morph(f,pickForm(f))}
function boltFx(x,y,i){const c=FORM[FK[i]].c;sfx('trueno');bolts.push({x,y,t:0,c,s:Math.random()*99});shake=Math.max(shake,9);part(x,y,14,[c[0],c[1],'#fff'],380,{shape:2,g:0,life:.6})}
function bolt(x,y,form){const i=FK.indexOf(form);ev('b',R0(x),R0(y),i);quiet(()=>boltFx(x,y,i))}
function morph(f,k){const S=FORM[k];if(!S||formOn())return;f.form=k;f.sty=0;f.styS={};f.uu=f.ua=0;f.fu=100;f.stun=.6;f.inv=.95;f.atk=null;f.lag=0;f.skCd=1;f.psvT=1.4;f.burn=f.frz=f.psn=0;f.vx=0;f.crouch=0;
 pop(f.x,f.y-100,'¡'+S.n+'!',S.c[1]);sfx('morph');shake=16;part(f.x,f.y-30,34,[...S.c,'#fff'],480,{shape:2,g:0,life:1});
 bolt(f.x,f.y,k);if(k==='trueno'){bolt(f.x-90,f.y,k);bolt(f.x+90,f.y,k)}
 for(const t of F)if(!t.dead&&foe(f,t)&&Math.abs(t.x-f.x)<150&&Math.abs(t.y-f.y)<90){t.vx=Math.sign(t.x-f.x||1)*520;t.vy=-240;t.stun=Math.max(t.stun,.3)}}
function endForm(f){if(!f.form)return;const c=FORM[f.form].c;f.form='';f.fu=0;f.ua=0;if(!f.dead){sfx('empty');part(f.x,f.y-30,16,c,220,{g:-80})}}
/* tamaño, aura y efectos que corren solos; vale para anfitrión e invitados */
function formUpd(f,dt){const S=f.form&&FORM[f.form],T=(f.boss?match&&match.mode==='jefe'?2:1.35:1)*(f.boss?1:mdOn('gigantes')?1.45:mdOn('mini')?.62:1)*(uaIs(f,'coloso')?2.5:S&&S.sc||1);f.scale+=(T-f.scale)*Math.min(1,dt*9);if(Math.abs(T-f.scale)<.01)f.scale=T;
 if(f.psn>0){f.psn-=dt;if(!guest()){f.psnA=(f.psnA||0)+dt;if(f.psnA>.4){f.psnA=0;hurt(f,2.4,f.psnBy,0,0,0,'veneno')}}if(Math.random()<.2)part(f.x+rnd(-12,12),f.y-rnd(50),1,'#8df05c',30,{g:-120,life:.8})}
 if(f.flt>0){f.flt-=dt;if(!guest()&&!f.dead&&!f.ground&&!f.cl)f.vy-=G*.6*dt;if(Math.random()<.25)part(f.x+rnd(-14,14),f.y-rnd(50),1,'#ff9fe0',20,{g:-160,shape:2,life:.7})}
 if(!S||f.dead)return;
 if(Math.random()<.6)part(f.x+rnd(-16,16)*f.scale,f.y-rnd(56)*f.scale,1,S.c,60,{g:-420,life:.8,shape:f.form==='trueno'?2:0,r:1.2});
 if(f.atk&&SPN[f.atk.k])for(let i=0;i<2;i++)part(f.x+f.face*rnd(4,34)*f.scale,f.y-rnd(10,50)*f.scale,1,S.c,90,{vx:-f.vx*.25,g:-60,life:.8,shape:f.form==='hielo'||f.form==='trueno'?2:0,r:1.7});
 if(guest())return;
 f.fu-=100/S.t*dt;if(f.form==='fenix')f.burn=0;if(FUPD[f.form])FUPD[f.form](f,dt);f.psvT-=dt;
 if(f.form==='trueno'&&f.psvT<=0&&phase==='fight'){f.psvT=2;const L=F.filter(t=>!t.dead&&foe(f,t)&&t.y<M.kill);if(L.length){const t=pick(L),x=t.x+rnd(-70,70);bolt(x,t.y,'trueno');for(const q of F)if(!q.dead&&foe(f,q)&&Math.abs(q.x-x)<36&&Math.abs(q.y-t.y)<70)hurt(q,6,f,0,-260,0,'rayo')}}
 if(f.fu<=0)endForm(f)}
/* poder de cada forma */
const around=(f,r,fn)=>{for(const t of F)if(!t.dead&&foe(f,t)&&!(t.inv>0)&&Math.hypot(t.x-f.x,(t.y-f.y)*1.3)<r)fn(t,Math.sign(t.x-f.x||1))};
function power(f){if(guest())return;const k=f.form,S=FORM[k];if(!S)return;f.fu=Math.max(1,f.fu-12);
 const ring=(r,c)=>{part(f.x,f.y-26,30,c,r*3,{g:0,shape:2,life:.7});shake=Math.max(shake,12)};
 if(k==='trueno'){const t=rival(f);const x=t?t.x:f.x+f.face*160,y=t?t.y:f.y;bolt(x,y,k);for(const q of F)if(!q.dead&&foe(f,q)&&Math.abs(q.x-x)<44&&Math.abs(q.y-y)<80)hurt(q,17,f,f.face*160,-520,1,'rayo');digAt(x,y+8,30,HPC)}
 else if(k==='fenix'){ring(150,['#ff5a1f','#ffd34d','#fff']);sfx('burn');around(f,150,(t,s)=>{if(hurt(t,14,f,s*360,-420,1,'llamarada')){t.burn=2;t.burnBy=f}})}
 else if(k==='coloso'){ring(270,['#fff6e8','#c98a4b']);sfx('boom');around(f,270,(t,s)=>{if(t.ground)hurt(t,19,f,s*260,-620,1,'pisotón')});for(const c of crates)if(Math.abs(c.x-f.x)<270)kick(c,Math.sign(c.x-f.x)*160,-420,rnd(-.1,.1));for(let i=-3;i<=3;i++)digAt(f.x+i*36,f.y+8,20,HPC)}
 else if(k==='hierro'){ring(380,['#8ff0e0','#c7ccd1']);sfx('clang');around(f,380,(t,s)=>{if(hurt(t,6,f,0,0,0,'imán')){t.vx=-s*Math.min(900,Math.abs(t.x-f.x)*4.2);t.vy=-190;t.stun=Math.max(t.stun,.65)}})}
 else if(k==='hielo'){ring(180,['#a9e8ff','#fff']);sfx('congelador');sfx('crack');around(f,180,t=>{if(hurt(t,9,f,0,0,0,'escarcha')){t.frz=2.6;t.stun=Math.max(t.stun,.9)}})}
 else if(k==='veneno'){ring(170,['#8df05c','#c79bff']);sfx('aire');around(f,170,(t,s)=>{if(hurt(t,7,f,s*220,-160,0,'nube tóxica')){t.psn=6;t.psnBy=f}})}
 else if(FPW[k])FPW[k](f,ring)}
/* lo que añade cada forma a un golpe que conecta */
function formHit(f,t,d,ko){const k=f.form;if(!k)return;if(FORM[k].steal)f.hp=Math.min(f.max,f.hp+d*FORM[k].steal);
 if(k==='fenix'){t.burn=1.1;t.burnBy=f}else if(k==='hielo')t.frz=Math.max(t.frz,.9);else if(k==='veneno'){t.psn=Math.max(t.psn||0,3);t.psnBy=f}else if(k==='trueno'&&ko)bolt(t.x,t.y,k);else if(FHIT[k])FHIT[k](f,t)}
/* habilidades comunes con el elemento de la forma. Los golpes ya aplican formHit; aquí va lo que cambia en cada una.
   on: texto para la lista · onda: cambios del proyectil. El daño base no sube: solo cambia el efecto. */
const ELEM={
 trueno:{on:'La Onda es más rápida, aturde un instante y salta a otro rival cercano.',onda:{spd:780}},
 fenix:{on:'La Onda deja una llama donde pega. Terremoto, Meteoro y Voltereta dejan fuego en el suelo.',onda:{}},
 coloso:{on:'La Onda es más grande y empuja más. El Muro tiene tres cajas.',onda:{hr:16,k:360}},
 jaguar:{on:'La Onda sale doble, con zarpazos más flojos.',onda:{dmg:8,k:140}},
 sombra:{on:'La Onda atraviesa rivales y cajas, y también te cura.',onda:{thru:1}},
 hierro:{on:'La Onda atrae en vez de empujar. El Muro aguanta el doble.',onda:{k:-260}},
 hielo:{on:'La Onda ralentiza más tiempo. Terremoto, Meteoro y Voltereta enfrían a quien esté cerca.',onda:{}},
 veneno:{on:'La Onda envenena más tiempo. Terremoto, Meteoro y Voltereta sueltan veneno alrededor.',onda:{}}};
const elemC=f=>f.form?FORM[f.form].c:null;
function elemW(f,g){const e=g==='onda'&&ELEM[f.form];return e?{...GUN[g],...e.onda}:GUN[g]}
/* al conectar un proyectil lanzado con forma; f es quien lo recibe */
function elemShot(s,f){const k=s.el,o=s.f;if(k==='trueno'){f.stun=Math.max(f.stun,.3);let b=null,d=190;for(const t of F)if(t!==f&&!t.dead&&foe(o,t)&&!(t.inv>0)){const q=Math.hypot(t.x-f.x,t.y-f.y);if(q<d){d=q;b=t}}if(b){bolt(b.x,b.y,k);hurt(b,6,o,0,-120,0,'rayo')}}
 else if(k==='fenix')flame(f.x,f.y-14,o);else if(k==='hielo')f.frz=Math.max(f.frz,1.5);else if(k==='veneno'){f.psn=Math.max(f.psn||0,4);f.psnBy=o}else if(FSHOT[k])FSHOT[k](f,o)}
const flame=(x,y,o)=>{if(fires.length<90)fires.push({x,y,vx:0,vy:-60,w:8,h:8,t:0,life:1.2,src:o})};
/* golpe contra el suelo o salto atrás: deja el elemento alrededor, sin daño directo */
function elemBurst(f,x,y,r){const k=f.form;if(!k||guest())return;part(x,y-10,14,[...FORM[k].c,'#fff'],r*2.4,{g:0,shape:2,life:.7});
 if(k==='fenix'){for(const q of[-1,1])if(!inSolid(x+q*r*.45,y-14))flame(x+q*r*.45,y-14,f);return}
 for(const t of F)if(!t.dead&&foe(f,t)&&!(t.inv>0)&&!t.blk&&Math.abs(t.x-x)<r&&Math.abs(t.y-y)<56){const q=Math.sign(t.x-x||1);
  if(k==='hielo')t.frz=Math.max(t.frz,1.3);else if(k==='veneno'){t.psn=Math.max(t.psn||0,2.5);t.psnBy=f}else if(k==='trueno')t.stun=Math.max(t.stun,.25);else if(k==='hierro')t.vx-=q*220;else if(k==='coloso')t.vx+=q*260;else if(k==='marea')t.vx+=q*320;else if(k==='cosmos')t.flt=.9;else if(k==='mariachi')t.stun=Math.max(t.stun,.2);else if(FBUR[k])FBUR[k](f,t)}
 if(k==='trueno')bolt(x,y,k)}
/* cielo: color y cuánto oscurecer según quién esté transformado */
let night=0,nightC='#05071c',nightF='';
function sky(){const o=formOn(),S=o?FORM[o.form].sky:null;if(S){nightC=S[0];if(nightF!==o.form){nightF=o.form;night=Math.min(night,.05)}}night+=((S?S[1]:0)-night)*.08;return night}
