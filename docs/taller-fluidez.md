# Fluidez del taller · Primera etapa

El usuario indicó que el movimiento daba tirones o respondía tarde y pidió implementar las mejoras por partes. Esta entrega separa el dibujo del mapa de los mensajes de red. El servidor conserva su simulación de 20 pasos por segundo y envía posiciones diez veces por segundo; el navegador dibuja cámara, personaje y sprites entre esos mensajes mediante `requestAnimationFrame`.

## Comportamiento

Las intenciones se envían hasta veinte veces por segundo. Un cambio de teclado o cruceta solicita el envío siguiente sin añadir mensajes por encima de ese límite. El servidor devuelve únicamente a cada participante la secuencia de entrada aplicada (`inputAck`, con `motionVersion: 1`); no transmite las entradas ni confirmaciones de otros jugadores.

El personaje propio puede anticipar visualmente las intenciones pendientes, con las colisiones y velocidad existentes. La anticipación está acotada a 350 ms; no determina tareas, reportes, desactivaciones, posiciones del servidor ni resultados. Las confirmaciones corrigen la presentación gradualmente. El movimiento remoto se suaviza sobre las posiciones ya recibidas, sin inventar desplazamientos posteriores a la última muestra.

Al desaparecer alguien de la vista enviada por el servidor, se elimina del dibujo inmediatamente. El recorte de personajes conserva tanto la visión confirmada como la visión presentada; los muros siguen ocultando nombres, sombras y efectos. Se evitan trayectos visuales que crucen paredes. El área de rasterización de la oscuridad se limita a la cámara en lugar de ocupar el mapa completo.

La cámara usa la misma posición presentada que el personaje y la luz. Los sprites existentes tienen su propio avance visual entre mensajes. Una pérdida de muestras de más de 250 ms detiene la anticipación; cambios de ronda, recuperación, muerte, desplazamientos grandes y bloqueo por paneles restablecen la base confirmada. El cliente anterior sigue siendo compatible con el servidor nuevo. Ante un servidor anterior, el cliente nuevo conserva la corrección visual sobre posiciones confirmadas, pero no habilita anticipación en línea sin `inputAck`.

En práctica se conservan los pasos fijos de simulación y las siete tareas. El dibujo puede avanzar entre pasos sin exigir que toda la interfaz se actualice en cada fotograma. Pausa, plano y demostración de señal detienen el recorrido; una misión permite seguir avanzando su tiempo de validación, manteniendo neutral el movimiento.

## Comprobación

Pasaron 208 pruebas del portal, incluidas diez de movimiento visual y transporte y una nueva prueba de confirmaciones con cuatro clientes WebSocket. Cubren entradas pendientes y confirmadas, parada, normalización diagonal, paredes, desaparición de participantes, recuperación, ronda nueva, bloqueo por tareas, compatibilidad, frecuencia de mensajes a 20 y 30 Hz y retrasos de 40, 90 y 140 ms por dirección con variaciones de entrega. Los tiempos de respuesta de esas pruebas son simulados, no una medición de un teléfono.

En navegador local se comprobó recorrer Boreal, cámara y personaje alineados, pausa sin desplazamiento, misión de Energía completa y regreso al mapa, pantalla de 320×568 sin desbordamiento y una ronda de cuatro conexiones con otro guardián en movimiento. La sala y las conexiones de prueba se cerraron. Capturas en `design/deduction/2026-12-02/fluidez-*.png`.

La instrumentación local de desarrollo observa intervalos entre fotogramas y tiempo de dibujo sin enviar telemetría. En una muestra de 60 fotogramas de la sala, el intervalo medio fue 30,7 ms y su percentil 95 fue 62,9 ms; el percentil 95 del trabajo JavaScript de dibujo fue 1,3 ms. Es una muestra del navegador integrado de esta laptop, con la compilación de desarrollo y automatización activa. No acredita 60 FPS estables ni sustituye la prueba en teléfonos físicos. La versión de producción omite esa instrumentación.

## Publicación y siguiente revisión

Esta etapa se publicó el 2 de diciembre de 2026 actualizando el servidor que confirma entradas y promoviendo el cliente probado. La práctica funciona sin servidor. No cambia Firestore, los mapas, el número de tareas, la velocidad de juego ni las condiciones de victoria. No incorpora dependencias ni servicios de pago.

Antes de añadir efectos nuevos se debe comparar la sensación de control en un teléfono y una laptop, comprobar parada y esquinas y distinguir retraso de conexión de falta de fotogramas. La siguiente entrega aborda el joystick y la disposición de controles, siguiendo el orden actualizado del roadmap.

## Publicación verificada · 2 de diciembre de 2026

Con autorización «publicalo por favor», se fusionó el [PR #27](https://github.com/Lacer13/geovictoria-intranet/pull/27) en `main`, commit `27f0adbe16dea640384212a4f8560c56fb1264e9`. Render Free desplegó ese commit en `dep-dc83jsp5efls73a7hku0`. Se promovió la versión inmutable de Hosting `6c46e3d31cf9cc74` al [juego principal](https://geovictoria-intranet-peru.web.app/juego#deduccion), sustituyendo `0e92adbea6957525`. Los 65 recursos coinciden por SHA-256 con la vista previa. GitHub Actions aprobó 208 pruebas del portal, 53 de permisos y compilación. Las reglas de Firestore permanecen iguales.

Se comprobó una sala pública de Boreal con un navegador y tres clientes WebSocket: preparación, inicio, movimiento propio con cámara alineada, un participante remoto en movimiento y confirmación de entradas aplicadas. La salida se confirmó y se cerraron las conexiones de prueba. La primera apertura encontró un error de precarga de CSS; una recarga completa recuperó la página y la ronda posterior no produjo errores nuevos de consola. No se publicaron puntajes. El registro está en `docs/releases/taller-fluidez-production-2026-12-02.json` y la captura en `design/deduction/2026-12-02/fluidez-produccion.png`.

La validación humana en teléfonos y redes distintas sigue pendiente. La publicación activa la primera etapa; no significa que ya estén implementados el joystick, el ambiente adicional, las nuevas misiones o las etapas posteriores.
