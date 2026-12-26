/* ---------- aplicación instalable (PC, Android, iPhone) ----------
   Es la misma página con icono y ventana propia, así que comparte salas y versión con el navegador.
   En CrazyGames, dentro de otra página o en Claude no hace nada. */
const appNat=/TrifulcaApp\//.test(navigator.userAgent),appWin=appNat||['standalone','fullscreen','minimal-ui'].some(m=>matchMedia(`(display-mode: ${m})`).matches)||navigator.standalone===true,appOk=!framed&&!window.claude&&'serviceWorker'in navigator&&isSecureContext;let appAsk=null;
const appOs=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1?'ios':/Android/.test(navigator.userAgent)?'and':'pc';
if(appOk){navigator.serviceWorker.register('sw.js').catch(()=>{});
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();appAsk=e;$('bpwa').hidden=appNat});
 addEventListener('appinstalled',()=>{appAsk=null;$('bpwa').hidden=true;$('inst').classList.remove('on')});
 $('binst').hidden=appWin;
 /* la app ya ocupa toda la pantalla: sobra el botón */
 if(appWin&&appOs!=='pc'){fsNo=true;$('bfull').style.display=$('pfull').style.display='none'}}
const instOpen=()=>{for(const c of $('instl').children)c.classList.toggle('me',c.dataset.os===appOs);$('instl').prepend($('instl').querySelector('.me'));$('inst').classList.add('on');$('instok').focus({preventScroll:true})};
$('binst').onclick=instOpen;$('bpwa').onclick=async()=>{const p=appAsk;appAsk=null;$('bpwa').hidden=true;if(p)p.prompt()};
/* botón Atrás del teléfono en la aplicación: cierra lo abierto, pausa la pelea o vuelve al inicio. Devuelve false si ya no hay nada que cerrar */
function appBack(){for(const[k,b]of[['ctl','ctlok'],['set','setok'],['inst','instok'],['logros','logok']])if($(k).classList.contains('on')){$(b).click();return true}
 if(state==='play'){if($('end').classList.contains('on'))$('tomenu').click();else $(paused?'resume':'bpause').click();return true}
 if(!$('prep').hidden){$('back').click();return true}return false}
/* dentro de la aplicación de Android se copia con el teléfono, porque el navegador interno no siempre deja */
if(window.TrifulcaApp&&TrifulcaApp.copiar)try{Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>TrifulcaApp.copiar(String(t))},configurable:true})}catch(e){}
$('instok').onclick=()=>$('inst').classList.remove('on');
