/* ---------- versión y actualización automática ----------
   VER debe ser igual a «v» en version.json (GitHub lo comprueba al publicar). «app» es la versión mínima del programa de PC y del APK:
   súbela solo cuando cambie algo de la carpeta app/, porque obliga a descargar de nuevo.
   Al abrir, cada 5 minutos y al volver a la ventana se pregunta qué versión está publicada. Si hay una más nueva, el juego se recarga solo:
   nunca en medio de una pelea ni dentro de una sala. */
const VER='1.10.0',verN=v=>String(v).split('.').reduce((a,n)=>a*1000+(+n||0),0);
const verApp=(/TrifulcaApp\/([\d.]+)/.exec(navigator.userAgent)||[])[1],verOk=!framed&&!window.claude&&/^https?:$/.test(location.protocol);let verNew=null,verT=-1e9;
async function verAsk(){if(!verOk||performance.now()-verT<15000)return;verT=performance.now();try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const d=await r.json();
 if(verN(d.v)>verN(VER))verNew=d.v;if(verApp&&verN(verApp.includes('.')?verApp:verApp+'.0.0')<verN(d.app))$('bupd').hidden=false;verGo()}catch(e){}}
/* si al recargar siguiera saliendo la misma versión vieja, no vuelve a intentarlo hasta pasados 10 minutos */
function verGo(){if(!verNew)return;const busy=state!=='menu'||net.role||editing||cal||/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName);if(busy){$('vmsg').textContent='Hay una versión nueva. Se instala sola al volver al menú.';return}
 let q={};try{q=JSON.parse(sessionStorage.getItem('trifulca-v')||'{}')}catch(e){}if(q.v===verNew&&Date.now()-q.t<6e5)return;try{sessionStorage.setItem('trifulca-v',JSON.stringify({v:verNew,t:Date.now()}))}catch(e){return}
 $('vmsg').textContent='Actualizando el juego…';verNew=null;setTimeout(()=>location.reload(),700)}
$('ver').textContent='v'+VER;/* el primer APK no sabía abrir descargas: hay que bajarlo desde el navegador */
$('bupd').onclick=()=>{if(appOs==='and'&&verApp==='1')$('vmsg').textContent='Abre trifulca-jet.vercel.app en el navegador del teléfono y descarga el APK otra vez.';else instOpen()};
setInterval(()=>{verGo();if(performance.now()-verT>3e5)verAsk()},4000);addEventListener('online',()=>{verT=-1e9;verAsk()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)verAsk()});
for(const[a,c]of Object.entries({'Hay una versión nueva. Se instala sola al volver al menú.':'There is a new version. It installs itself when you return to the menu.','Abre trifulca-jet.vercel.app en el navegador del teléfono y descarga el APK otra vez.':'Open trifulca-jet.vercel.app in your phone browser and download the APK again.','Actualizando el juego…':'Updating the game…','Actualizar aplicación':'Update app','Hay un programa nuevo para tu equipo':'There is a new program for your device'}))EN.set(a,c);
verAsk();
