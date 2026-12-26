/* ---------- ayuda: movimientos, transformaciones y trucos en fichas de color ---------- */
/* sección → color y frase */
const MVC={'Básicos':['#ff9a6b','Combina golpe y patada seguidos.','Chain punches and kicks.'],'Con dirección':['#ffe45c','Mantén o toca una dirección y pega.','Hold or tap a direction and strike.'],'En el aire':['#8fd8ff','Se hacen mientras saltas.','Done while jumping.'],'Especiales':['#5fe3cf','Haz las direcciones rápido y termina con el botón.','Enter the directions quickly and finish with the button.'],'Defensa':['#a4e05a','Para no recibir daño.','To avoid damage.'],'Al límite':['#ff9fd6','Cuando a alguien le queda poca vida.','When someone is low on health.'],'Con media furia':['#ff9d1c','Cuestan la mitad de la barra. No se pueden usar transformado.','They cost half the bar. Not available while transformed.'],'Con furia llena':['#c79bff','Gasta la barra entera. Solo puede haber una persona transformada a la vez.','Uses the whole bar. Only one player can be transformed at a time.']};
/* qué hace cada movimiento, en los dos idiomas */
const MVD={
'Golpes seguidos':['Tres golpes rápidos para empezar cualquier combo.','Three quick punches to start any combo.'],
'Remate':['Cierra con una patada que no derriba: puedes seguir pegando.','Ends with a kick that does not knock down, so you can keep going.'],
'Hachazo':['Talonazo pesado que levanta al rival.','Heavy heel drop that pops your rival up.'],
'Codazo':['Corto y rápido. Enseguida puedes meter un especial.','Short and fast. You can go straight into a special.'],
'Patada giratoria':['La cadena que más lejos manda al rival. Derriba.','The chain that sends your rival the farthest. Knocks down.'],
'Martillo':['Lanza al rival muy arriba para seguir en el aire.','Launches your rival high to continue in the air.'],
'Gancho':['Levanta al rival. Muy bueno contra quien te salta encima.','Launches your rival. Great against jump-ins.'],
'Patada luna':['Patada con voltereta que manda al rival hacia arriba.','A flip kick that sends your rival up.'],
'Barrida':['Pega abajo, llega lejos y derriba.','Hits low, reaches far and knocks down.'],
'Embestida':['Te lanzas hacia delante y empujas con fuerza.','You charge forward and shove hard.'],
'Tijera':['Te lanzas con las dos piernas y empujas al rival.','You leap in with both legs and push your rival.'],
'Golpe cargado':['Rompe la guardia, manda lejos y derriba.','Breaks guard, sends far and knocks down.'],
'Patada cargada':['Una patada pesada que manda lejos al rival.','A heavy kick that sends your rival far.'],
'Golpe aéreo':['El más rápido en el aire.','The fastest one in the air.'],
'Patada voladora':['Cruza el aire de frente hacia el rival.','Flies straight at your rival.'],
'Cabezazo':['Pega hacia arriba, para quien está encima de ti.','Hits upward, for rivals above you.'],
'Bicicleta':['Varias patadas seguidas sin tocar el suelo.','Several kicks in a row without landing.'],
'Plancha':['Caes con todo el cuerpo. Puede romper el suelo.','You drop with your whole body. It can break the floor.'],
'Taladro':['Bajas girando y pegas varias veces. Puede romper el suelo.','You drill down, hitting several times. It can break the floor.'],
'Agarre aéreo':['Atrapas al rival en pleno salto.','You catch your rival mid-jump.'],
'Contraataque':['Respondes mientras te hacen volar. Vuelve a los 6 segundos.','You strike back while flying. Ready again in 6 seconds.'],
'Salto de pared':['Rebota para subir más o escapar de una esquina.','Bounce to climb higher or escape a corner.'],
'Patada de pared':['Sales disparado desde la pared.','You shoot off the wall.'],
'Onda':['Proyectil recto. Con un arma en la mano, atraviesa.','A straight projectile. With a weapon in hand, it pierces.'],
'Cometa':['Patada que cruza de lado a lado. También en el aire.','A kick that flies across. Works in the air too.'],
'Remolino':['Giras y pegas a quien esté cerca. También en el aire.','You spin and hit anyone nearby. Works in the air too.'],
'Sierra':['Avanzas dando vueltas y pegas varias veces.','You roll forward, hitting several times.'],
'Cohetazo':['Puñetazo que sube. Al salir no te pueden pegar.','A rising punch. You cannot be hit as it starts.'],
'Volcán':['Subes pegando varias veces.','You rise, hitting several times.'],
'Terremoto':['Levanta a todos los que pisan el suelo cerca de ti.','Launches everyone standing near you.'],
'Meteoro':['Saltas muy alto y caes con fuerza. Puede romper el suelo.','You leap very high and crash down. It can break the floor.'],
'Ráfaga':['Lluvia de puños de cerca.','A flurry of punches up close.'],
'Paso sombra':['Apareces detrás del rival. Vuelve a los 7 segundos.','You appear behind your rival. Ready again in 7 seconds.'],
'Suplex':['Agarras al rival aunque se cubra.','You grab your rival even if they block.'],
'Cadena':['Lanzas una cadena que engancha de lejos. Vuelve a los 6 segundos.','You throw a chain that hooks from afar. Ready again in 6 seconds.'],
'Muro':['Pone cajas delante de ti para cubrirte. Vuelve a los 8 segundos.','Puts crates in front of you as cover. Ready again in 8 seconds.'],
'Respiro':['Recuperas vida si no te interrumpen. Vuelve a los 12 segundos.','You recover health unless interrupted. Ready again in 12 seconds.'],
'Voltereta':['Saltas hacia atrás y esquivas. Vuelve a los 4 segundos.','You flip back and dodge. Ready again in 4 seconds.'],
'Vendaval':['Un golpe de viento que empuja. Vuelve a los 5 segundos.','A gust that pushes rivals. Ready again in 5 seconds.'],
'Clones':['Unas copias te ayudan 5 segundos. Vuelve a los 14 segundos.','Copies help you for 5 seconds. Ready again in 14 seconds.'],
'Parry':['Paras el golpe sin gastar guardia.','You stop the hit without losing guard.'],
'Parry perfecto':['Devuelve balas y ondas, y aturde a quien te pegó.','Sends back bullets and waves, and stuns the attacker.'],
'Último esfuerzo':['Empuja a todos y te cura un poco. Una vez por ronda.','Pushes everyone and heals you a bit. Once per round.'],
'Remate especial':['Una ejecución propia de tu luchador o transformación. Solo sale justo después de un combo de 4 golpes tuyos, con el rival al 25 % de vida o menos.','An execution unique to your fighter or transformation. It only works right after your own 4-hit combo, with the rival at 25% health or less.'],
'Megaonda':['Una onda gigante.','A giant wave.'],
'Tormenta':['Muchos golpes alrededor de ti.','Many hits all around you.'],
'Puño titánico':['Un puño gigante cae del cielo sobre tu rival. Avisa con una marca en el suelo.','A giant fist drops from the sky on your rival. A mark on the floor gives a warning.'],
'Coraza':['4 segundos recibiendo la mitad de daño, sin caer y devolviendo disparos. Vuelve a los 9 segundos.','4 seconds taking half damage, never falling and sending shots back. Ready again in 9 seconds.'],
'Transformarse':['Mantén el botón, marca la dirección y suelta cuando veas el nombre de la forma que quieres. Mira la pestaña Transformaciones.','Hold the button, enter the direction and release when you see the name of the form you want. See the Transformations tab.']};
for(const L of[MVD,MVC])for(const v of Object.values(L)){const[a,b]=v.slice(-2);EN.set(a,b)}
for(const[a,b]of Object.entries({'Todo':'All','Una a la vez:':'One at a time:','solo puede haber una persona transformada. Mientras dura cambian el fondo y la música; cuando termina, se puede transformar otra. Si te toca esperar, gasta media barra en una habilidad de furia.':'only one player can be transformed. The background and music change while it lasts; when it ends, someone else can transform. While you wait, spend half your bar on a fury move.','muy cerca':'very close','una por salto':'once per jump','luego':'then','Ataque':'Attack','Armas y objetos':'Weapons and items','Mapa':'Map','Reglas y chat':'Rules and chat','Agachado + saltar':'Crouch + jump',
 'Descargar aplicación':'Download app','Para PC, Android y iPhone':'For PC, Android and iPhone','Trifulca en tu equipo':'Trifulca on your device','Descargar para Windows':'Download for Windows','Descargar APK':'Download APK','Instalar desde el navegador, sin descargar':'Install from the browser, no download',
 'Abre el archivo y listo. Si Windows avisa que no conoce al autor, pulsa Más información y luego Ejecutar de todas formas.':'Open the file and you are set. If Windows says it does not know the publisher, click More info and then Run anyway.',
 'Abre el archivo descargado. Android te pedirá permiso para instalar aplicaciones desde el navegador.':'Open the downloaded file. Android will ask for permission to install apps from the browser.',
 'En Safari, toca Compartir y luego Agregar a inicio. Apple no permite instalar juegos fuera de su tienda.':'In Safari, tap Share and then Add to Home Screen. Apple does not allow installing games outside its store.',
 'Todos juegan juntos: PC, celular y navegador usan las mismas salas. Se actualiza sola y también abre sin internet.':'Everyone plays together: PC, phone and browser share the same rooms. It updates itself and also opens offline.','iPhone y iPad':'iPhone and iPad',
 'combo de 4 golpes a un rival con poca vida y luego lanzar; ↑, ↓, ← o → elige la ejecución':'4-hit combo on a low-health rival, then throw; ↑, ↓, ← or → picks the execution',
 'conecta 4 golpes seguidos a un rival con 25 % de vida o menos y, enseguida, pulsa Lanzar (o golpe y patada juntos). Sin el combo no sale. Cada luchador y cada transformación tiene cuatro ejecuciones propias: con ↑ sale la primera, con ↓ la segunda, con la dirección contraria al rival la tercera, hacia el rival la cuarta, y sin dirección se turnan.':'land 4 hits in a row on a rival at 25% health or less and right away press Throw (or punch and kick together). Without the combo it will not work. Every fighter and every transformation has four executions of its own: ↑ plays the first, ↓ the second, the direction away from your rival the third, towards your rival the fourth, and with no direction they take turns.'}))EN.set(a,b);
/* botones con forma de tecla: rojo golpe, azul patada, crema dirección */
const kBtn=t=>`<kbd class="${t==='golpe'?'kg':'kp'}">${t}</kbd>`,kDir=s=>s.trim().split(' ').map(d=>`<kbd class="kd">${d}</kbd>`).join('');
function howHtml(s){let m=/^([←→↑↓↘↙ ]+) \+ (golpe|patada)(?:, (.+))?$/.exec(s);if(m)return kDir(m[1])+'<i>+</i>'+kBtn(m[2])+(m[3]?`<em>${m[3]}</em>`:'');
 if(/^(golpe|patada)(, (golpe|patada))*$/.test(s))return s.split(', ').map(kBtn).join('<i>›</i>');m=/^(golpe|patada) \((.+)\)$/.exec(s);return m?kBtn(m[1])+`<em>${m[2]}</em>`:`<em class="kx">${s}</em>`}
{let h='',open=false;for(const[n,how]of MOVES)if(how)h+=`<article><h4>${n}</h4><div class="how">${howHtml(how)}</div><p>${MVD[n]?MVD[n][0]:''}</p></article>`;else{h+=(open?'</div></section>':'')+`<section class="hs" data-c="${n}" style="--c:${MVC[n][0]}"><h3>${n}</h3><p class="hi">${MVC[n][1]}</p><div class="hg">`;open=true}$('moves').innerHTML=h+'</div></section>'}
$('forms').innerHTML=FK.map(k=>{const S=FORM[k],U=ULT[k];return`<section class="hs" style="--c:${S.c[1]}"><h3>${S.n}</h3><p class="hi">${S.how}</p><p>${S.txt}</p><p><b>Habilidades:</b> ${ELEM[k].on}</p><div class="hg"><article><h4>↑ ${U[0][0]}</h4><p>${U[0][1]}.</p></article><article><h4>↓ ${U[1][0]}</h4><p>${U[1][1]}.</p></article></div></section>`}).join('');
/* filtro por sección */
for(const id of['moves','tips']){const box=$(id),nav=document.createElement('div'),S=[...box.children];nav.className='fil';nav.setAttribute('role','group');nav.setAttribute('aria-label','Secciones');nav.innerHTML=['Todo',...S.map(s=>s.dataset.c)].map((c,i)=>`<button data-i="${i-1}" aria-pressed="${!i}" style="--c:${i?S[i-1].style.getPropertyValue('--c'):'#fff1e4'}">${c}</button>`).join('');box.before(nav);
 nav.onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;S.forEach((s,j)=>s.hidden=i>=0&&i!==j);for(const x of nav.children)x.setAttribute('aria-pressed',x===b)}}
