/* ---------- mundo ---------- */
let state='menu',paused=false,M,solids,plats,movers,crates,items,shots,bombs,fires,parts,floats,feed,F=[],nodes,time=0,shake=0,slow=0,phase,phaseT,round,banner,drop,wave,match,hazT,sign,cam={x:W/2,y:H/2,z:1};
const demo=()=>state!=='play';
const inSolid=(x,y)=>dig?terrAt(x,y):solids.some(s=>x>s.x&&x<s.x+s.w&&y>s.y&&y<s.y+s.h);
const box=(o,s)=>o.x+o.w/2>s.x+.01&&o.x-o.w/2<s.x+s.w-.01&&o.y>s.y+.01&&o.y-o.h<s.y+s.h-.01;
function loadMap(i){
 M=MAPS[i];dig=!!(match&&match.dig);solids=M.solids.map(([x,y,w,h])=>({x,y,w,h:floorH(y,h),solid:1,deep:y+h>H||!!M.train}));terrLoad();gearLoad();ults=[];modClear();
 M.st=M.plats.map(([x,y,w])=>({x,y,w}));movers=M.movers.map(m=>({...m,bx:m.x,by:m.y,dx:0,dy:0}));
 crates=[];items=[];shots=[];bombs=[];fires=[];parts=[];floats=[];gibs=[];feed=[];sign=null;mkWorld();hazT=9;drop=4;slow=0;shake=0;
 if(M.nodes)nodes=M.nodes;else{buildNav();M.nodes=nodes}if(paintMap.m!==M.n+dig){paintMap();paintMap.m=M.n+dig}cleanWorld();
 const spots=[...nodes].sort(()=>Math.random()-.5);
 const KS=[0,1,0,3,0,4,2,5,0,1,0,3];
 for(let k=0,c=0;c<(M.duel?rul()==='punos'?0:5:12)&&k<spots.length;k++){const n=spots[k],O=OB[KS[c]];if(crates.every(o=>Math.hypot(o.x-n.x,o.y-n.y)>100)&&!M.ladders.some(l=>Math.abs(l[0]-n.x)<60)&&!gear.some(q=>Math.abs(q.x-n.x)<(q.t==='prensa'?90:60)&&Math.abs(q.y-n.y)<60)&&!inSolid(n.x-O.w/2,n.y-6)&&!inSolid(n.x+O.w/2,n.y-6)){crates.push(mkCrate(n.x,n.y-1,KS[c]));if(KS[c]===0&&Math.random()<.6)crates.push(mkCrate(n.x+rnd(-6,6),n.y-44,0));c++}}
 if(rul()!=='punos')for(let k=20;k<20+lootN();k++){const n=spots[k%spots.length];items.push(mkItem(...loot(),n.x,n.y-10))}
 tops()}
/* objetos al empezar la ronda: pocos, y algunos más si son muchos peleando */
const lootN=()=>(M.duel?2:clamp(Math.ceil(F.length*.6)+1,3,7))+(rul()==='armas'?2:0);
function loot(){let t=rnd(LOOT.reduce((s,l)=>s+l[2],0));for(const l of LOOT)if((t-=l[2])<0)return rul()==='armas'&&l[1]==='chile'?['hp','torta']:[l[0],l[1]];return['hp','torta']}
const mkItem=(k,id,x,y,q)=>({u:nid(),k,id,x,y,vx:0,vy:0,w:26,h:16,t:0,q:q??(k==='gun'?GUN[id].ammo:k==='mel'?MEL[id].uses:k==='nade'?NADE[id].q:1)});
function tops(){plats=M.st.concat(movers);if(gear.length)plats=plats.concat(traps())}
function move(o,dt){
 o.x+=o.vx*dt;o.wall=0;if(M.lim){const[a,b]=M.lim;if(o.x<a+14||o.x>b-14){o.x=clamp(o.x,a+14,b-14);o.wall=o.vx;o.vx=o.who===undefined?-o.vx*.4:0}}
 for(const s of solids)if(box(o,s)){if(dig&&o.who!==undefined&&o.vy>=0&&o.y-s.y<23){const q={x:o.x,y:s.y,w:o.w,h:o.h};if(!solids.some(k=>box(q,k))){o.y=s.y;continue}}const left=o.x<s.x+s.w/2;o.x=left?s.x-o.w/2:s.x+s.w+o.w/2;o.wall=o.vx;o.vx=0}
 const py=o.y;o.y+=o.vy*dt;o.ground=null;o.imp=0;
 for(const s of solids)if(box(o,s)){if(o.vy>=0){o.y=s.y;o.ground=s}else o.y=s.y+s.h+o.h;o.imp=o.vy;o.vy=0}
 if(o.vy>=0&&!(o.dropT>0))for(const p of plats)if(o.x+o.w/2>p.x&&o.x-o.w/2<p.x+p.w&&py<=p.y+3&&o.y>=p.y){o.y=p.y;o.ground=p;o.imp=o.vy;o.vy=0}
 if(crates.length&&!o.st&&o.life===undefined)objCol(o,dt,py)}
/* navegación de los bots */
function buildNav(){
 nodes=[];const S=[...solids.map(s=>({x:s.x,y:s.y,w:s.w})),...M.st,...gear.filter(g=>g.t==='trampa').map(g=>({x:g.x-g.w/2,y:g.y,w:g.w}))];
 S.forEach((s,i)=>{const n=Math.max(1,Math.round((s.w-32)/50));let prev=null;for(let k=0;k<=n;k++){const x=s.x+16+(s.w-32)*k/n;if(x<(M.lim?M.lim[0]+30:10)||x>(M.lim?M.lim[1]-30:W-10)||inSolid(x,s.y-25)){prev=null;continue}
  const a={x,y:s.y,s:i,one:i>=solids.length,e:[]};nodes.push(a);if(prev){a.e.push({b:prev,t:'w',c:50});prev.e.push({b:a,t:'w',c:50})}prev=a}});
 const clear=(a,b)=>{const t=Math.min(a.y,b.y)-35;for(let y=a.y-5;y>t;y-=20)if(inSolid(a.x,y))return 0;for(let k=0;k<=12;k++){const x=lerp(a.x,b.x,k/12);if(inSolid(x,t)||inSolid(x,t-28))return 0}for(let y=t;y<b.y-3;y+=20)if(inSolid(b.x,y))return 0;return 1};
 for(const a of nodes)for(const b of nodes)if(a.s!==b.s){const up=a.y-b.y,dx=Math.abs(a.x-b.x);
  if(up>138)continue;const disc=JV*JV-2*G*up,t=(JV+Math.sqrt(Math.max(0,disc)))/G;
  if(a.one&&up<0&&dx<28)a.e.push({b,t:'drop',c:60-up*.5});
  else if(dx<Math.min(270,RUN*t*.93)&&up>-420&&clear(a,b))a.e.push({b,t:'j',c:dx+Math.abs(up)*.6+45})}
 for(const[x,y1,y2]of M.ladders){const nr=y=>nodes.filter(n=>Math.abs(n.y-y)<4).sort((p,q)=>Math.abs(p.x-x)-Math.abs(q.x-x))[0],a=nr(y1),b=nr(y2);if(a&&b){a.e.push({b,t:'lad',x,c:120});b.e.push({b:a,t:'lad',x,c:120})}}
 for(const n of nodes)n.in=[];for(const n of nodes)for(const e of n.e)e.b.in.push({a:n,e})}
const near=(x,y)=>{let b=nodes[0],d=1e9;for(const n of nodes){const q=Math.abs(n.x-x)+Math.abs(n.y-y)*3;if(q<d){d=q;b=n}}return b};
function nextEdge(from,to){if(from===to)return null;for(const n of nodes)n.d=1e9;to.d=0;const q=[to];
 while(q.length){const n=q.shift();for(const{a,e}of n.in){if(a.off)continue;const d=n.d+e.c;if(d<a.d){a.d=d;q.push(a)}}}
 let best=null,d=1e9;for(const e of from.e)if(!e.b.off&&e.b.d+e.c<d){d=e.b.d+e.c;best=e}return best}

