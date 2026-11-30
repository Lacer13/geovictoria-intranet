# Sabotaje en el taller

Modalidad de deducción para 4–8 personas, cada una desde su dispositivo, con los doce guardianes existentes. Se abre desde Pausa activa o `/juego#deduccion`. Una persona crea una sala, comparte la invitación, y todas confirman que están listas antes de empezar. No requiere instalar aplicaciones.

## Cómo jugar

- El servidor asigna un infiltrado en secreto. Cada guardián tiene tres tareas; el equipo gana al completarlas todas o expulsar al infiltrado.
- En computadora se usan las flechas o WASD. En teléfono se usa la cruceta. Seleccionar una tarea muestra su dirección; al acercarse se habilita Trabajar. Hay que permanecer quieto 2,5 segundos.
- El infiltrado puede fingir tareas, desactivar a un guardián cercano y sabotear la energía. Las tareas fingidas no aumentan el progreso del equipo. Un sabotaje exige reparar los dos paneles centrales en 45 segundos.
- Se puede reportar una señal perdida cercana o convocar una reunión desde la mesa central, una vez por persona. Primero hay 20 segundos para conversar; después, 25 para elegir y confirmar el voto. Los mensajes rápidos sirven para compartir pistas sin escribir en el teléfono.
- Los votos se revelan juntos al cerrar. Empate u omisión no expulsan a nadie. Quien queda fuera puede seguir completando tareas como fantasma, pero no vota ni envía mensajes.
- El infiltrado gana si queda un solo guardián activo, se agota un sabotaje o pasan ocho minutos de exploración. Las reuniones detienen ese reloj.
- Tras el resultado, quien organiza puede volver al vestíbulo y reutilizar el mismo código. Todos deben confirmar otra vez que están listos.

La partida ocupa la pantalla disponible. En móvil vertical la cámara sigue al guardián con una vista más cercana. El rol se puede consultar de nuevo; los demás dispositivos no reciben esa información antes del resultado.

## Red y operación

El servidor existente `server/arena.mjs` conserva `/arena` y añade `/deduccion`. Las reglas de movimiento, colisiones, tareas, recargas, reuniones, votos y victoria se resuelven en el servidor. Solo acepta intenciones de movimiento y acciones; filtra posiciones lejanas y datos privados antes de enviar cada vista. Se validan origen, tamaño, frecuencia, secuencia y ronda de los mensajes.

La reconexión tiene 30 segundos de margen mediante un token privado guardado en `sessionStorage`. Los movimientos caducan a los 350 ms sin nueva entrada. Si alguien sale explícitamente o no vuelve a tiempo, la ronda termina sin ganador; así no se otorga una victoria por abandono. El organizador se reemplaza si deja la sala.

El piloto usa memoria de un único proceso: hasta ocho salas y 64 conexiones de esta modalidad. No guarda historial ni puntajes y no añade reglas o colecciones de Firestore. Un reinicio del servidor elimina las salas y partidas en curso. No se añaden dependencias ni se contratan servicios.

Para desarrollar: `node server/arena.mjs` y `npm run dev`. La configuración habitual de `VITE_ARENA_URL` se reutiliza sustituyendo `/arena` por `/deduccion`. Antes de entrar, el cliente comprueba que `/health` anuncie `deduction`; si el servidor público aún tiene la versión anterior, muestra un aviso en lugar de crear una sala incompatible.

## Verificación

El 27 de noviembre de 2026 se completó una ronda con cuatro pestañas reales: invitación, personajes, roles distintos, movimiento, tarea compartida, reunión, mensajes, recuperación al recargar, votos, ganador idéntico y regreso al mismo vestíbulo. No se registraron errores de consola ni se escribieron datos de producción. Capturas: `design/deduction/sala-cuatro.jpg` y `resultado-cuatro.jpg`.

El 30 de noviembre se revisó la versión final con un navegador y tres clientes WebSocket locales: sala de cuatro, distribución inicial, partida a 320×568, 844×390 y 1366×768 sin scroll del documento, cámara vertical 560×420, retorno a cámara completa, confirmación de salida y foco de teclado contenido en su diálogo. Consola sin errores. Capturas: `mapa-mobile.jpg` y `mapa-escritorio.jpg`.

Pasaron las 176 pruebas del portal, incluida la compatibilidad de Arena y 14 casos de deducción: privacidad de roles, colisiones, tareas reales y fingidas, fantasmas, sabotajes, reuniones, votos, mensajes, límites de salas, reconexión, abandono, cambio de organizador y revancha con rechazo de entradas de la ronda anterior. Compilación y lint de los archivos modificados aprobados.

Queda pendiente el piloto humano en teléfonos físicos y redes distintas. La vista previa del cliente no habilita por sí sola el servidor público: publicar exige actualizar tanto Render como Firebase Hosting. La corrección de resultados del PR #21 permanece separada de esta entrega.
