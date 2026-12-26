/* CrazyGames. Solo actúa en el paquete que arma crazygames/armar.py: ahí la página espera al SDK y lo deja en window.CG_SDK.
   En Vercel CG es null y nada de esto hace nada. Documentación: https://docs.crazygames.com/sdk/ */
const CG=window.CG_SDK||null,cgSet={muteAudio:false,disableChat:false};let cgUser='',cgPlaying=false,cgAt=-1e4,cgRoom='';
const cgDo=f=>{if(!CG)return;try{const r=f(CG);if(r&&r.catch)r.catch(()=>{});return r}catch(e){}};
/* idioma del jugador la primera vez; si no es español, inglés */
if(CG&&!store.getItem('trifulca'))cgDo(S=>{cfg.lang=/^es/i.test(S.user.systemInfo.locale||'')?'es':'en'});
const cgSettings=s=>{cgSet.muteAudio=!!(s&&s.muteAudio);cgSet.disableChat=!!(s&&s.disableChat);volume();if(document.readyState!=='loading'&&typeof chatDraw==='function')chatDraw()};
/* nombre de la cuenta de CrazyGames; los invitados eligen uno o reciben uno al entrar por invitación */
function cgName(u){const n=u&&cleanName(u.username);if(!n)return;cgUser=n;if(cfg.user!==n){cfg.user=n;save();if(!net.role){salonStop();salon.list=[];salonStart()}}drawSalon();drawMenu()}
const cgGuest=()=>{if(!cleanName(cfg.user)){cfg.user=(cfg.lang==='es'?'Luchador':'Fighter')+(100+Math.random()*900|0);save();salonStart()}};
const cgJoin=p=>{const c=String(p&&p.sala||'').toLowerCase();if(!/^[a-z]{5}$/.test(c)||c===net.code&&net.role)return;cgGuest();if(net.role)offline('');else if(state==='play')toMenu();online=true;view('prep');enterRoom(c,false)};
/* el SDK descarta los avisos con menos de 1 s entre ellos: se espera y se manda el estado que quede.
   Avisa cuándo se juega de verdad y en qué sala estás, para que tus amigos puedan unirse */
function cgTick(){if(!CG)return;const p=state==='play'&&!paused&&!(guest()&&net.pause)&&phase!=='done';if(p!==cgPlaying&&performance.now()-cgAt>1200){cgPlaying=p;cgAt=performance.now();cgDo(S=>p?S.game.gameplayStart():S.game.gameplayStop())}
 const n=net.role==='h'?1+[...net.peers.values()].filter(p=>p.slot<MP).length:net.names.filter(Boolean).length,ok=net.role==='h'?!!net.t:net.role==='g'&&net.ok,k=ok?net.code+(n<MP):'';
 if(k!==cgRoom){const had=cgRoom;cgRoom=k;cgDo(S=>{if(k)S.game.updateRoom({roomId:net.code,isJoinable:n<MP,inviteParams:{sala:net.code}});else if(had)S.game.leftRoom()})}}
const cgHappy=()=>cgDo(S=>S.game.happytime());
function cgStart(){if(!CG)return;cgDo(S=>{cgSettings(S.game.settings);S.game.addSettingsChangeListener(cgSettings)});
 cgDo(S=>S.game.addJoinRoomListener(cgJoin));cgDo(S=>S.user.addAuthListener(cgName));cgDo(S=>S.user.isUserAccountAvailable&&S.user.getUser().then(cgName));
 $('ninv').hidden=false;$('ninv').onclick=async()=>{const l=cgDo(S=>S.game.inviteLink({sala:net.code}));try{await navigator.clipboard.writeText(await l);nmsg('Enlace copiado. Mándaselo a tus amigos.')}catch(e){nmsg('No se pudo copiar el enlace. Pasa el código.')}};
 cgDo(S=>S.game.loadingStop());const v=cgDo(S=>S.game.inviteParams);if(v)cgJoin(v);else if(cgDo(S=>S.game.isInstantMultiplayer)){cgGuest();online=true;view('prep');host(false)}}
