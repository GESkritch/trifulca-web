/* ---------- entrada ---------- */
const down=new Set,tapped=new Set,touch={},touchTap=new Set;let remap=null;
addEventListener('keydown',e=>{
 if(remap){e.preventDefault();if(e.code!=='Escape'){for(const k of keys)for(const a in k)k[a]=k[a].filter(c=>c!==e.code);keys[remap.p][remap.a]=[e.code]}remap=null;save();drawKeys();return}
 if(e.code==='Escape'){if(document.activeElement===$('cin'))state==='play'?chatOpen(false):$('cin').blur();else if($('set').classList.contains('on'))$('set').classList.remove('on');else if($('ctl').classList.contains('on'))$('ctl').classList.remove('on');else if(state==='play')setPause(!paused);return}
 if(e.target.tagName==='INPUT'&&e.target.type!=='range')return;
 if((e.code==='Enter'||e.code==='NumpadEnter')&&net.role&&state==='play'&&chatAllowed()&&e.target.tagName!=='BUTTON'&&!keys.some(k=>Object.values(k).some(v=>v.includes(e.code)))){e.preventDefault();if(!e.repeat)chatOpen(true,true);return}
 if(state!=='play'||paused||e.ctrlKey||e.metaKey)return;if(!e.repeat)secretKey(e);
 if(keys.some(k=>Object.values(k).some(v=>v.includes(e.code)))){e.preventDefault();if(!e.repeat){down.add(e.code);tapped.add(e.code)}}});
addEventListener('keyup',e=>down.delete(e.code));
addEventListener('blur',()=>{down.clear();if(!net.role&&state==='play'&&!paused&&!$('end').classList.contains('on'))setPause(true)});
let pads=[];
function human(i){const k=keys[i],o={};for(const[a]of ACT)o[a]=!!k&&k[a].some(c=>down.has(c)||tapped.has(c));
 const p=pads[i];if(p){const q=padRead(p);for(const a in q)if(q[a]&&a!=='pausa')o[a]=true}
 if(i===0)for(const a in touch)if(touch[a]||touchTap.has(a))o[a]=true
 return o}

