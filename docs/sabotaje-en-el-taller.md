# Sabotaje en el taller

Modalidad de deducción para 4–8 personas, cada una desde su dispositivo, con los doce guardianes existentes. Se abre desde Pausa activa o `/juego#deduccion`. Una persona crea una sala, comparte la invitación, y todas confirman que están listas antes de empezar. No requiere instalar aplicaciones.

## Cómo jugar

- El servidor asigna un infiltrado en secreto. Cada guardián tiene tres tareas; el equipo gana al completarlas todas o expulsar al infiltrado.
- En computadora se usan las flechas o WASD. En teléfono se usa la cruceta. Seleccionar una tarea muestra su dirección; al acercarse se habilita Trabajar. Los tres escenarios tienen misiones interactivas; el taller original conserva el trabajo de 2,5 segundos sin moverse.
- El infiltrado puede fingir tareas, desactivar a un guardián cercano y sabotear la energía. Las tareas fingidas no aumentan el progreso del equipo. Un sabotaje exige reparar los dos paneles centrales en 45 segundos.
- Se puede reportar una señal perdida cercana o convocar una reunión desde la mesa central, una vez por persona. Primero hay 20 segundos para conversar; después, 25 para elegir y confirmar el voto. Los mensajes rápidos sirven para compartir pistas sin escribir en el teléfono.
- Los votos se revelan juntos al cerrar. Empate u omisión no expulsan a nadie. Quien queda fuera puede seguir completando tareas como fantasma, pero no vota ni envía mensajes.
- El infiltrado gana si queda un solo guardián activo, se agota un sabotaje o pasan ocho minutos de exploración. Las reuniones detienen ese reloj.
- Tras el resultado, quien organiza puede volver al vestíbulo y reutilizar el mismo código. Todos deben confirmar otra vez que están listos.

La partida ocupa la pantalla disponible. En móvil vertical la cámara sigue al guardián con una vista más cercana. El rol se puede consultar de nuevo; los demás dispositivos no reciben esa información antes del resultado.

## Plano y ambiente publicados · 1 de diciembre de 2026

El botón **Plano** abre un esquema de salas y pasillos con tu ubicación, tus tareas y los paneles de una emergencia. Elegir una tarea la marca al regresar al recorrido; Escape cierra el plano y devuelve el foco al botón. No muestra posiciones ajenas, señales perdidas ni roles. En línea la ronda continúa y el personaje deja de moverse mientras consultas; en práctica se detiene la simulación.

Durante la ronda aparece el objetivo pendiente y una indicación para actuar o consultar los pasillos. Una emergencia dirige al panel pendiente más cercano; los fantasmas siguen recibiendo sus tareas. El vestíbulo indica cuántas personas faltan, quién debe confirmar que está listo y cuándo puede empezar quien organiza. La confirmación del voto muestra el nombre elegido. Se corrigió el acceso a las estaciones antes de inicializarlas, que podía impedir abrir una reunión.

Los escenarios comparten la geometría publicada y suman detalles propios: controles de taller en Boreal, consolas de observación y baldosas hexagonales en Aurora, y jardineras y suelo de invernadero en Nébula. El mobiliario elevado coincide con los obstáculos existentes; las marcas decorativas están pintadas en el suelo. Se corrigieron las dimensiones SVG de los suelos para que se dibujen los pasillos.

Verificación local: 187 pruebas del portal aprobadas, incluidas 25 de deducción; lint de los archivos del juego y compilación aprobados. En navegador se revisaron los tres escenarios, selección de tareas y cierre del plano con Escape; en una sala local con un navegador y tres clientes WebSocket se comprobó preparación, inicio, reunión y confirmación del voto. Se revisó el plano a 320×568 y 844×390, y el mapa a 1366×768, sin desbordamiento del documento. Consola sin errores. Capturas en `design/deduction/2026-12-01/`. La entrega se publicó mediante el [PR #24](https://github.com/Lacer13/geovictoria-intranet/pull/24) y la promoción de Hosting `5e72f5e52ceea455`; continúa pendiente la valoración en teléfonos físicos.

## Red y operación

El servidor existente `server/arena.mjs` conserva `/arena` y añade `/deduccion`. Las reglas de movimiento, colisiones, tareas, recargas, reuniones, votos y victoria se resuelven en el servidor. Solo acepta intenciones de movimiento y acciones; filtra posiciones lejanas y datos privados antes de enviar cada vista. Se validan origen, tamaño, frecuencia, secuencia y ronda de los mensajes.

La reconexión tiene 30 segundos de margen mediante un token privado guardado en `sessionStorage`. Los movimientos caducan a los 350 ms sin nueva entrada. Si alguien sale explícitamente o no vuelve a tiempo, la ronda termina sin ganador; así no se otorga una victoria por abandono. El organizador se reemplaza si deja la sala.

El piloto usa memoria de un único proceso: hasta ocho salas y 64 conexiones de esta modalidad. No guarda historial ni puntajes y no añade reglas o colecciones de Firestore. Un reinicio del servidor elimina las salas y partidas en curso. No se añaden dependencias ni se contratan servicios.

Para desarrollar: `node server/arena.mjs` y `npm run dev`. La configuración habitual de `VITE_ARENA_URL` se reutiliza sustituyendo `/arena` por `/deduccion`. Antes de entrar, el cliente comprueba que `/health` anuncie `deduction`; si el servidor público aún tiene la versión anterior, muestra un aviso en lugar de crear una sala incompatible.

## Verificación

El 27 de noviembre de 2026 se completó una ronda con cuatro pestañas reales: invitación, personajes, roles distintos, movimiento, tarea compartida, reunión, mensajes, recuperación al recargar, votos, ganador idéntico y regreso al mismo vestíbulo. No se registraron errores de consola ni se escribieron datos de producción. Capturas: `design/deduction/sala-cuatro.jpg` y `resultado-cuatro.jpg`.

El 30 de noviembre se revisó la versión final con un navegador y tres clientes WebSocket locales: sala de cuatro, distribución inicial, partida a 320×568, 844×390 y 1366×768 sin scroll del documento, cámara vertical 560×420, retorno a cámara completa, confirmación de salida y foco de teclado contenido en su diálogo. Consola sin errores. Capturas: `mapa-mobile.jpg` y `mapa-escritorio.jpg`.

Pasaron las 176 pruebas del portal, incluida la compatibilidad de Arena y 14 casos de deducción: privacidad de roles, colisiones, tareas reales y fingidas, fantasmas, sabotajes, reuniones, votos, mensajes, límites de salas, reconexión, abandono, cambio de organizador y revancha con rechazo de entradas de la ronda anterior. Compilación y lint de los archivos modificados aprobados.

## Publicación · 30 de noviembre de 2026

Con autorización «publicalo por favor», se fusionó el [PR #22](https://github.com/Lacer13/geovictoria-intranet/pull/22) en `main` (commit `795a7bd882c37072d64c52001042416d84261000`). Render desplegó ese commit en el servicio Free existente, con rama `main` y despliegues automáticos desactivados. [Despliegue activo](https://dashboard.render.com/web/srv-dc05vvuc6qcc73b7l8jg/deploys/dep-dc6p6v7f3r2c73apm270).

Se promovió la versión inmutable de Hosting `92d2c19dc1fa05a9` al [juego principal](https://geovictoria-intranet-peru.web.app/juego#deduccion). Los 65 recursos del cliente coinciden por SHA-256 con la vista previa probada. `/health` anuncia Arena y Deducción y permite el origen principal. Las reglas de Firestore permanecen iguales. GitHub Actions aprobó 176 pruebas del portal y 53 de permisos.

Comprobación pública con un navegador y tres clientes WebSocket: creación de sala, cuatro participantes listos, inicio, rol privado, movimiento por Internet, tarea de energía y progreso 1/9, recuperación tras recargar con la misma tarea completada, cierre sin ganador al expirar una desconexión y vuelta al mismo código de sala. Consola sin errores; sala de prueba cerrada. Captura `design/deduction/produccion-cuatro.jpg`. El registro técnico y la versión anterior de Hosting están en `docs/releases/deduccion-production-2026-11-30.json`.

Queda pendiente el piloto humano en teléfonos físicos y redes distintas. La corrección de resultados del PR #21 permanece separada de esta entrega.

La comprobación pública usó un navegador y tres clientes WebSocket en Estación Aurora: sala de cuatro, preparación, inicio, plano, selección de tarea, reunión, confirmación de omisión, resultado compartido y salida confirmada. También se abrió la práctica de Nébula con visión limitada y su plano. Consola sin errores; conexiones de prueba cerradas. Los 65 recursos del cliente coinciden por SHA-256 con la vista previa y la compilación local. GitHub Actions aprobó las pruebas del portal, la compilación y las reglas en emulador. Se conserva el servidor publicado y no se desplegaron reglas de Firestore. Registro y recuperación: `docs/releases/taller-plano-ambiente-production-2026-12-01.json`.

## Animación de pérdida de señal · Publicada el 1 de diciembre de 2026

Cuando el infiltrado desactiva a alguien, la víctima ve una escena breve de interferencia y pasa a modo apoyo. Puede saltar la escena con el botón o Escape; la partida continúa para el resto. Después aparece una ayuda desplegable que explica que sus tareas siguen contando y cuáles son las acciones que ya no puede realizar. Si la desactivación cierra la ronda, la escena termina antes de mostrar el resultado. Una expulsión por voto conserva su presentación propia.

El infiltrado recibe confirmación de la acción. Los testigos solo reciben el efecto si estaban vivos, dentro del alcance de visión y con vista directa de ambos participantes al ocurrir la desactivación. Alejarse o quedar detrás de una pared también oculta el efecto. Acercarse después no revela quién lo hizo. El servidor filtra los datos antes de enviarlos; no se transmiten las listas de testigos. Los eventos son breves, están acotados y no se guardan. La escena personal se deduplica por ronda y no se reproduce al recuperar una conexión.

Los doce guardianes usan sprites de reposo, movimiento, trabajo, interferencia y reacción. TecnoIA, ConectIA y CierreIA conservan sus atlas v2; los demás reutilizan sus atlas existentes. Las coartadas del infiltrado tienen la misma animación de trabajo que las tareas reales. La carga se limita a los personajes que se muestran, con recuperación mediante el atlas anterior o el retrato si falta un recurso. La preferencia del sistema de movimiento reducido muestra fotogramas estáticos y suprime las transiciones.

Para revisarla sin reunir un equipo: **Probar en solitario → Más opciones → Ver animación de señal**. La demostración pausa la práctica, conserva tareas y posición y se cierra con **Volver a la práctica** o Escape. No crea rivales ni cambia el rol de práctica. Esta tanda se publicó junto con la sala 7 y las siete ubicaciones. Servidor y cliente se actualizaron juntos; `/health` anuncia `signalEffectsVersion: 1` y `workshopVersion: 3`. Las demás mejoras están ordenadas en el [roadmap del taller](roadmap-taller-experiencia.md#secuencia-de-mejoras-acordada--1-de-diciembre-de-2026).

## Sala 7 y siete ubicaciones · Publicadas el 1 de diciembre de 2026

La primera publicación usaba una sala compartida con código **7**. La corrección posterior permite salas independientes con códigos del formato **7A7B7**, para cuatro a ocho personas; quien crea cada sala elige su mapa. Las rondas en curso conservan la restricción de entrada; al terminar, quien organiza puede volver al vestíbulo para repetir con el mismo código. Los tokens privados de reconexión siguen identificando a cada participante.

Taller Boreal, Estación Aurora y Jardín Nébula tienen siete habitaciones con sus estaciones: Luces, Regalos, Energía, Envíos, Comunicaciones, Faro y Archivo. La plaza de reunión sigue siendo el punto común de los pasillos. Archivo tiene una tarea de tres documentos: aplicar el sello solicitado en cada ficha. En práctica se prueban siete tareas; cada participante en línea sigue recibiendo tres, elegidas entre las siete estaciones. El taller original se conserva como compatibilidad interna.

El servidor y el cliente comparten la versión 3 del mapa. El contenedor incluye también los módulos de eventos de animación y del código de sala. Se comprobaron las rutas hacia las siete estaciones y ambos paneles en cada escenario, la validación de la tarea nueva y que crear otra sala no borre ni cambie la sala 7 existente. La publicación incluye las animaciones descritas en la sección anterior.

Se fusionó el [PR #25](https://github.com/Lacer13/geovictoria-intranet/pull/25), commit `87c2d721bd2da8c23cff90162050bc3bb4fcd42c`. Render Free desplegó ese commit y se promovió la versión revisada de Hosting `6b86f772ec8dc9dc`. Pasaron 196 pruebas del portal, incluidas 34 de deducción, y las verificaciones de GitHub Actions. Los 65 recursos del cliente coinciden por SHA-256 con la vista previa y la compilación local. En producción se creó la sala 7 de Aurora con un navegador y tres clientes WebSocket, se confirmó el inicio y su plano de siete habitaciones. También se revisaron las siete tareas de práctica de Nébula y la demostración de pérdida de señal. Consola sin errores; conexiones de prueba cerradas. Registro y recuperación coordinada de Render y Hosting: `docs/releases/taller-senales-sala7-production-2026-12-01.json`. No se desplegaron reglas de Firestore.

## Códigos alternados · Corrección solicitada el 1 de diciembre de 2026

Cada sala recibe un código distinto de cinco caracteres: **7, letra, 7, letra, 7**. Las dos letras pueden ser de A a Z, por ejemplo `7A7B7` o `7M7R7`. Hay hasta ocho salas simultáneas; el generador evita reutilizar los códigos ocupados y cada equipo conserva su mapa, organizador y participantes. El campo de entrada admite letras minúsculas y las normaliza a mayúsculas. La invitación rellena el código y la reconexión conserva el token privado. La versión de códigos se anuncia como `roomCodeVersion: 2`; los siete destinos de cada mapa no cambian.

La corrección quedó publicada en Render y Hosting mediante el [PR #26](https://github.com/Lacer13/geovictoria-intranet/pull/26), commit `0434f8953b732b9bd779345e196cc1c48dede58f`. Pasaron 197 pruebas, incluidas 35 de deducción, y GitHub Actions. Se comprobaron dos salas simultáneas con códigos distintos y entrada por invitación al equipo correcto; los 65 recursos públicos coinciden con la compilación y la vista previa. Registro: `docs/releases/taller-codigos-alternados-production-2026-12-01.json`.
