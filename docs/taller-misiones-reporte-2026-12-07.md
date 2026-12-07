# Misiones manipulables y reporte animado · 7 de diciembre de 2026

## Misiones

Luces permite arrastrar un cable entre terminales con el mismo símbolo, o elegir sus dos extremos con toque o teclado. Los cables confirmados permanecen encendidos y marcados; una respuesta incorrecta no dibuja una conexión terminada.

Regalos usa paquetes con volumen, etiquetas y cintas que cruzan el centro de la tapa. Por corrección del usuario, el lazo se coloca en ese cruce, con perspectiva y contraste revisados. El paquete se puede arrastrar al contenedor o seleccionar y después elegir su destino, también con teclado. Los símbolos distinguen los tres contenedores sin depender del color. Una cancelación o soltar fuera no envía una respuesta.

Energía muestra tres reguladores del generador y una palanca con una marca de objetivo. Se puede arrastrar, usar las flechas o los botones +/− y fijar el nivel. El diseño del teléfono conserva palanca, botones y confirmación dentro del diálogo sin desplazamiento adicional.

Todos los métodos envían los mismos valores, intentos y pasos a las reglas existentes. Los aciertos solo cambian al recibir la confirmación; una pausa breve al abrir cada paso evita enviar antes del intervalo mínimo del servidor. Se conservan coartadas, tareas de apoyo, las dos rutas entre salas y los acertijos de reparación. Envíos, antena, faro y Archivo conservan sus interfaces de esta entrega.

## Reporte

Al reportar una señal perdida, todas las personas reciben una escena de tres segundos con barrido de señal, el personaje encontrado, quien reporta y la zona. No muestra al atacante ni deduce su rol. Respeta movimiento reducido con una composición estática. Después comienza la conversación completa de veinte segundos y la votación habitual.

El servidor proporciona el tiempo restante; reconectar durante la escena reproduce únicamente lo que falta y los estados posteriores no la repiten. Durante esa introducción no se puede mover, conversar ni votar. El tiempo de exploración permanece detenido como en cualquier reunión. Los bots esperan esa misma transición. Las reuniones de emergencia mantienen su duración anterior.

Se puede ver en práctica desde **Más opciones → Ver animación de reporte**, con participantes de ejemplo. No altera el recorrido. Al abrir un diálogo se restablece el desplazamiento del contenedor de juego: corrige el encuadre que podía quedar corrido tras desplegar el menú móvil.

## Comprobaciones

277 pruebas del portal aprobadas, incluidas siete nuevas sobre destinos de arrastre, cables confirmados, valores y pasos válidos, privacidad y duración del reporte, recuperación, reuniones de emergencia y cuatro conexiones WebSocket reales con reconexión. Lint de archivos modificados, compilación y revisión de diferencias aprobados.

En navegador local se completaron las tres misiones. Se verificó arrastre real de paquetes y cables, selección por teclado, confirmaciones y transición del reporte a veinte segundos de conversación. Se revisaron 320×568 y 844×390; el regulador completo cabe a 320×568 y el reporte no queda recortado. Capturas en design/deduction/2026-12-07/misiones/. Hubo un aviso de transporte de Firestore durante las recargas locales; no se observó un error de ejecución del juego. Movimiento reducido revisado en código, sin cambiar la preferencia del dispositivo. No se declara una prueba en teléfono físico.

## Publicación

Se mantiene la preferencia de publicar al terminar. Cliente y servidor deben actualizarse juntos: mapas versión 7, reportSceneVersion 1 y las capacidades anteriores sin cambios. La salud anuncia esa capacidad y el cliente nuevo la comprueba antes de abrir una sala. No añade dependencias, servicios de pago ni reglas de Firestore. Publicado y verificado mediante el PR #40 (merge 6930e4ded464f01c80d518e2a7e21ddc645479c0). Render dep-dcb3vrjrjlhs73buigs0 confirma reportSceneVersion 1; Hosting 2e41b54fd5a54a60 es la vista previa promovida sin recompilar. Los 66 recursos de cliente coinciden por SHA-256 con la compilación y la vista previa. CI de PR y main aprobada, incluidas reglas en emulador. Registro: docs/releases/taller-misiones-reporte-production-2026-12-07.json.

En el enlace principal se verificaron arrastre de paquete y avance confirmado, demostración del reporte y transición a veinte segundos de conversación. También se creó y cerró la sala 7W7Q7 con la comprobación de compatibilidad nueva. Consola pública sin errores ni avisos. Capturas produccion-regalos.jpg y produccion-reporte.jpg.
