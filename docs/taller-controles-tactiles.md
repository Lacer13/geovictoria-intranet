# Etapa 2: controles táctiles del taller

Entrega del 2 de diciembre de 2026, posterior a la fluidez publicada en el PR #27. El joystick pertenece a Sabotaje en el taller y se comparte entre práctica y partidas en línea.

## Experiencia

El joystick aparece cuando el dispositivo declara un puntero principal de precisión baja (`pointer: coarse`), como un teléfono o una tableta táctil. El ancho de la ventana no lo activa: una computadora conserva flechas y WASD aunque su ventana sea estrecha. Un equipo híbrido cuyo puntero principal sea el ratón conserva el teclado.

Arrastrar desde la base mueve al guardián en cualquier dirección; la distancia del pulgar regula la velocidad. El centro tiene una zona neutra del 12 % para evitar movimientos accidentales. La velocidad máxima y las colisiones siguen siendo las existentes. Una diagonal nunca aporta más velocidad que una dirección recta.

**Controles** permite elegir joystick o cruceta, izquierda o derecha y tamaño normal o grande. La preferencia queda en este navegador, funciona aunque el almacenamiento esté bloqueado y se conserva al volver a entrar. En práctica, el ajuste pausa el recorrido. En línea se detiene el movimiento propio y se avisa que la ronda continúa.

El control vuelve al centro al soltar, cancelar el toque, perder la captura, cambiar de tamaño, salir de la pestaña o abrir un plano, misión, reunión, animación, confirmación de salida o ajustes. Para volver a moverse hay que tocar de nuevo. Un segundo dedo no toma el joystick ni cancela el primero y puede usar los botones de acción. La cruceta sigue disponible para quien prefiera botones separados; los blancos táctiles tienen al menos 44 px.

En vertical corto la franja del control se compacta y los ajustes usan un icono accesible. Se mantienen el progreso, la indicación del objetivo y los avisos. Los paneles extensos pueden desplazarse dentro de su diálogo.

## Implementación y comprobación

La posición del pulgar actualiza un vector y la transformación de la palanca sin renderizar React por cada movimiento. El transporte existente agrupa los envíos a 20 Hz y el servidor continúa validando todas las acciones. No hay cambios de protocolo, servidor, reglas, dependencias ni servicios de pago.

Pasaron **216 pruebas del portal**, incluidas ocho nuevas sobre zona neutra, velocidad radial, propiedad del dedo, cancelación, vuelta al centro, equivalencia de simulación, preferencias y movimiento/detención con cuatro conexiones WebSocket reales. El lint de los archivos modificados y la compilación también pasaron. GitHub Actions aprobó además las **53 pruebas de permisos** en emulador: ejecución `46950564870`.

En navegador se recorrió la práctica con el mismo componente de producción en un arnés local ignorado que simula únicamente el medio de entrada táctil. Se revisaron 320×568, 390×844 y 844×390 sin desbordamiento del documento; joystick y cruceta, ambos lados y tamaños, persistencia, plano, misión y pausa. En 320×568 la práctica conserva aproximadamente 233 px de alto para el mapa con el joystick normal. Se comprobó una sala local con un navegador y tres participantes WebSocket, arrastre, detención, ajustes y salida confirmada. La computadora conservó el teclado, también en ventana de 320 px. No aparecieron errores ni avisos en la consola de esas pruebas.

El usuario probó la vista previa en su celular y confirmó «Sí, se mueve y se detiene bien». Esta aceptación valida ese recorrido; la prueba específica de mover y pulsar una acción simultáneamente con dos dedos y la orientación en hardware físico siguen pendientes. No se atribuye una mejora de fotogramas a esta entrega.

Capturas: `design/deduction/2026-12-02/joystick-{mobile,landscape,online-small,desktop-keyboard}.jpg`. El arnés permanece en `.tools/`, fuera del control de versiones y de la compilación publicada.

## Vista previa y publicación

[Probar el joystick](https://geovictoria-intranet-peru--taller-joystick-9z1hele4.web.app/juego#deduccion). Disponible hasta el 9 de diciembre. En celular, entrar en **Probar en solitario**; en computadora se mantiene el teclado. Registro y comparación de los recursos: `docs/releases/taller-joystick-preview-2026-12-02.json`.

El [PR #28](https://github.com/Lacer13/geovictoria-intranet/pull/28) se fusionó el 2 de diciembre de 2026 en `5ddb9aa42889c44b70f4df4c56edfd50872eb88e` con autorización expresa del usuario. Se promovió la versión probada `9a06ceb51b591e3f` al [juego principal](https://geovictoria-intranet-peru.web.app/juego#deduccion). Sus 65 recursos de cliente coinciden con la vista previa. No se desplegaron servidor ni reglas.

En producción se comprobaron entrada a práctica, movimiento por teclado, ausencia de joystick en computadora, pausa, continuación y salida. Consola sin errores ni avisos. El servidor conserva sus capacidades del taller y las reglas permanecen en el mismo conjunto. Registro: `docs/releases/taller-joystick-production-2026-12-02.json`. La siguiente etapa es ambiente y sonido, precedida de revisar el costo de dibujo para conservar la fluidez.
