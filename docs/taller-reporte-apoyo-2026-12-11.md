# Reporte, modo apoyo y reunión por etapas · 11 de diciembre de 2026

Primera entrega de las observaciones recibidas de jugadores. Publicada con autorización del usuario mediante el PR #42, con cliente y servidor actualizados.

## Cambios

- **Reportar:** botón con borde, fondo cálido y halo estático cuando hay un personaje desconectado visible a 80 unidades o menos. Tecla R en computadora, indicación de tocar en dispositivo táctil y anuncio accesible al estar disponible. El estado usa distancia y paredes como el servidor. Se mantiene apagado al estar lejos, sin conexión, desactivado, fuera de la partida o durante una misión, observación o traslado. No añade luces intermitentes ni animación continua.
- **Modo apoyo:** el movimiento confirmado por el servidor y la predicción visual permiten atravesar paredes, muebles, puertas y espacios entre salas, conservando los límites exteriores. La persona sigue invisible para los demás y puede terminar sus propias tareas. No recupera voto, reporte, reparación, sabotaje o desactivación.
- **Victoria por tareas:** ya formaba parte de las reglas. Se explicita en el progreso, las misiones y la ayuda. Se verifica que cuentan las tareas de todos los guardianes, también desactivados; una entrega no está completa hasta terminar la segunda estación. Las coartadas del infiltrado no suman. No basta con terminar solo las tareas propias.
- **Reunión:** una etapa a la vez, en una columna. Conversación con un selector de mensaje y solo el campo necesario de sala o persona. Durante la votación se elige, se confirma y aparece una espera sin controles duplicados. La conversación queda disponible bajo un desplegable. Opciones de salida y pausa quedan agrupadas. El foco vuelve al título al cambiar de etapa o confirmar el voto.

Se mantienen los tres segundos de reporte, veinte de conversación, veinticinco de votación, cierre anticipado cuando votaron todos y resultados compartidos. No se muestran destinos de votos antes del cierre. La selección puede cambiar antes de confirmar. Botones táctiles de al menos 44 px y reducción de movimiento respetada.

## Verificación

282 pruebas del portal, compilación y lint aprobados. Nuevas pruebas: disponibilidad del reporte contra la acción real; apoyo sobre obstáculos y puertas en los tres mapas, límites y poderes restringidos; reconciliación visual al cruzar paredes; victoria con la última entrega de un guardián inactivo en los tres mapas. La salud del servidor anuncia `supportMotionVersion: 1`.

Sala local con cuatro conexiones WebSocket: reporte por R y por botón, resaltado correcto, mensaje «Estaba en Regalos», elección y confirmación del voto y espera con conteo común. Movimiento real por teclado de x=490 a x=640 a través de una pared de Boreal. Última entrega en modo apoyo completada con E y los cuatro pedidos del manifiesto, seguida de la victoria por tareas en la interfaz.

Revisión de 1280 × 720 y 320 × 568: conversación, votación y espera legibles, sin desbordamiento del documento. El diálogo conserva desplazamiento interno cuando hace falta. No se realizó prueba en un teléfono físico.

Capturas: [reporte móvil](../design/deduction/2026-12-11/reporte-apoyo/reporte-mobile.png), [conversación](../design/deduction/2026-12-11/reporte-apoyo/conversacion.png), [conversación móvil](../design/deduction/2026-12-11/reporte-apoyo/conversacion-mobile.png), [voto recibido](../design/deduction/2026-12-11/reporte-apoyo/voto-recibido-mobile.png), [apoyo](../design/deduction/2026-12-11/reporte-apoyo/modo-apoyo.png) y [victoria por tareas](../design/deduction/2026-12-11/reporte-apoyo/victoria-por-tareas.png).

## Publicación

[Abrir juego principal](https://geovictoria-intranet-peru.web.app/juego#deduccion). La reunión puede revisarse desde **Probar en solitario → Más opciones → Ensayar reunión y votos**, y luego **Ensayar votación ahora**. Las partidas con bots usan las reglas nuevas sin servidor externo.

El PR #42 se integró en `6e3c20e1956b58d672fd1e34305e4768b8fe8632`. Render Free desplegó ese commit en `dep-dce1k3gu01pc73c21500` y confirmó «Deploy succeeded | Live». Después se promovió la versión probada de Hosting `316e98953b29b470`. La salud pública confirma `supportMotionVersion: 1`, mapas versión 7 y reportSceneVersion 1. El cliente comprueba esa compatibilidad antes de crear o recuperar una sala. No cambia Firestore, dependencias ni planes de pago.

[Registro de la vista previa y hashes](releases/taller-reporte-apoyo-preview-2026-12-11.json).

La vista previa se comprobó con conversación, cambio a votación, confirmación de omisión y resultado. Tras publicar, los 66 recursos del juego principal coinciden por SHA-256 con la compilación. Se creó y se cerró una sala de comprobación desde el cliente público, confirmando la conexión con el servidor actualizado. Práctica, conversación y votación visibles en producción, sin errores ni advertencias de consola.

GitHub Actions de la integración en main aprobado: ejecución [48816591746](https://github.com/Lacer13/geovictoria-intranet/actions/runs/48816591746), con pruebas, compilación y reglas en emulador. [Registro de publicación y reversión](releases/taller-reporte-apoyo-production-2026-12-11.json).

## Siguientes mejoras propuestas

Como referencia se revisó la [descripción oficial de Among Us](https://www.innersloth.com/games/among-us/): completar tareas o expulsar al infiltrado, reuniones, sabotajes, vigilancia y rutas alternativas. Se mantiene el arte y la identidad propios. El orden propuesto es:

1. **Ritmo configurable al crear la sala:** normal/rápido, con velocidad, número de tareas y tiempos de reunión explicados en una sola elección. Medir equilibrio con cuatro y ocho personas antes de fijar los valores.
2. **Señales de sonido opcionales:** un aviso corto al habilitar Reportar, votación próxima a terminar y tarea completada. Control de volumen y silencio, sin música constante ni descarga de recursos de pago.
3. **Más misiones con manipulación:** extender el trabajo de cables, paquetes y palanca al faro, archivo y comunicaciones, con alternativas de toque y teclado.
4. **Práctica breve guiada:** recorrer una tarea, reportar un ejemplo y votar; probar modo apoyo de forma explícita. Conservar exploración libre y bots.
5. **Coartadas más útiles:** afirmar «Vi a [persona] en [sala]» o «Pasé por [sala]» con campos progresivos y mensajes tratados como afirmaciones, sin revelar datos ocultos ni inventar pruebas.

Son propuestas pendientes, no funciones publicadas ni resultados de un piloto con jugadores reales.
