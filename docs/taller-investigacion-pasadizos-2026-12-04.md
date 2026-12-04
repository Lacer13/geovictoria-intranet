# Investigación y pasadizos del taller · 4 de diciembre de 2026

Cada mapa incorpora una herramienta y un recorrido propios, conservando las siete ubicaciones y las misiones existentes:

- **Boreal:** sensores para Luces, Envíos y Faro, y cinta de traslado bidireccional entre Regalos y Envíos.
- **Aurora:** observatorio con cámaras de Luces, Envíos y Faro. Solo muestran personas y señales dentro del alcance y sin paredes intermedias. Apagar luces reduce su alcance; comunicaciones caídas interrumpen la investigación.
- **Nébula:** sensores para Energía, Comunicaciones y Archivo; su consola cierra la galería este diez segundos, con recarga de veinticinco. No se cierra si hay una persona en el umbral y se abre automáticamente.
- **Los tres mapas:** estanterías secretas entre Archivo y Luces. Se abren con el botón contextual o G, tardan 1,2 segundos en trasladar al personaje y tienen doce segundos de recarga después de llegar. Ambos roles pueden usarlas. Los libros y su apertura son SVG propios, sin recursos o servicios de pago.

Investigar exige estar en la consola y deja al personaje quieto hasta cerrar el panel o cumplir doce segundos. Los sensores transmiten cantidades, sin nombres ni roles; las cámaras solo reciben su campo. Esos datos no aparecen en la vista normal del mapa. Las aperturas de pasadizos solo se transmiten dentro del alcance y con visión directa.

**Secretos del mapa** explica los mecanismos. En práctica permite acercarse directamente para probarlos; en línea solo ofrece la guía. La práctica comparte las reglas y no simula participantes inexistentes.

## Validación

249 pruebas del portal aprobadas, diez nuevas sobre transitabilidad, dos roles, recargas, paredes, privacidad, sabotajes, compuertas, reuniones, muerte, práctica a baja frecuencia de dibujo y cuatro conexiones WebSocket con recuperación de observación privada. Compilación y lint del taller, servidor y pruebas correctos.

Navegador local: pasadizo Archivo–Luces y cinta Regalos–Envíos en Boreal, sensores, observatorio de Aurora, compuerta de Nébula y cierre automático de la investigación. Guía y consola a 320 × 568 y recorrido a 844 × 390 sin desbordamiento del documento; los paneles largos conservan desplazamiento interior. Una sala con un navegador y tres clientes WebSocket mostró cada participante únicamente en su cámara, sin errores de consola, y se cerró por la interfaz.

Capturas: [guía de Boreal](../design/deduction/2026-12-04/discovery/guia-boreal.jpg), [observatorio](../design/deduction/2026-12-04/discovery/camaras-aurora.jpg), [sala con cuatro conexiones](../design/deduction/2026-12-04/discovery/camaras-equipo.jpg) y [compuerta móvil](../design/deduction/2026-12-04/discovery/compuerta-movil.jpg).

## Publicación

Vista previa: https://geovictoria-intranet-peru--taller-secretos-lo7q10y3.web.app/juego#deduccion. Requiere cliente y servidor con mapas versión 5. Se conserva Render Free; no cambia reglas de Firestore o dependencias. El usuario autorizó implementar las mejoras 4 y 5, añadir pasadizos y publicarlas en esta conversación.
