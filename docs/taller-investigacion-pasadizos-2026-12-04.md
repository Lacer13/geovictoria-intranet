# Investigación y pasadizos del taller · 4 de diciembre de 2026

> Actualización posterior publicada en el PR #36: las estanterías y el cierre de Nébula quedan reservados al infiltrado. Aurora incorpora tres cámaras físicas con piloto de uso. [Reglas y aspecto actuales](taller-camaras-detalles-2026-12-04.md). La descripción siguiente conserva el estado de la primera entrega.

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

Publicado en el [juego principal](https://geovictoria-intranet-peru.web.app/juego#deduccion) mediante el [PR #34](https://github.com/Lacer13/geovictoria-intranet/pull/34). Render Free desplegó el commit de fusión `2b78868483677565d198d56bab546eae7581d255`, despliegue `dep-dc9dsrs9v7es73a271vg`, con mapas versión 5. Hosting sirve `7de5a0f758af7d50`; los 66 recursos coinciden con la compilación validada. No se modificaron las reglas de Firestore o las dependencias.

Se verificó la consola de Aurora en producción con un navegador y tres clientes WebSocket: cuatro participantes listos, inicio, tres cámaras, cierre y salida de la sala por la interfaz; consola sin errores. Los participantes permanecieron en la plaza, por lo que las cámaras mostraron correctamente las salas vacías. La prueba local anterior sí mostró participantes dentro de las tres cámaras. [Captura pública](../design/deduction/2026-12-04/discovery/produccion-observatorio.jpg).

Al verificar la publicación se encontró que `/juego` conservaba el HTML durante una hora, mientras `/index.html` ya exigía revalidación. Se añadió `Cache-Control: no-cache` específicamente a `/juego` y se comprobó en la vista previa y producción; `/assets/**` conserva su caché inmutable. El cliente compilado no cambia. Una pestaña que ya hubiera guardado la versión anterior debe recargarse una vez.

[Registro de publicación, salud y reversión coordinada](releases/taller-secretos-production-2026-12-04.json). GitHub Actions del PR y de la fusión aprobados. El usuario autorizó implementar las mejoras 4 y 5, añadir pasadizos y publicarlas en esta conversación. Sigue pendiente valorar el equilibrio con cuatro y ocho personas en teléfonos físicos.
