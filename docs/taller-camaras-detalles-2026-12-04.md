# Accesos del infiltrado, cámaras y ambientación · 4 de diciembre de 2026

Las estanterías secretas Archivo–Luces quedan reservadas al infiltrado en los tres mapas. El cierre temporal de la compuerta de Nébula también exige ese rol, tanto en la interfaz como en el servidor. La cinta pública de Boreal sigue disponible para ambos roles. Las restricciones sustituyen la disponibilidad para ambos roles descrita en la entrega anterior.

Aurora cuenta con tres cámaras físicas identificadas: **Luces, Envíos y Faro**. Su piloto rojo indica que alguien está observando, sin revelar quién ni desde otra sala. El observatorio reproduce los materiales y muebles del escenario. Cada señal está limitada a su propia habitación, alcance y visión directa: no muestra personas a través de paredes, muebles sólidos o puertas hacia otra sala. Luces apagadas reduce el alcance; comunicaciones caídas corta las señales y apaga los pilotos. Los sensores de Boreal y Nébula conservan sus cantidades anónimas.

Las siete salas de cada mapa incorporan detalles propios: cajas, tableros y cableado en Boreal; equipos, ventilación y ventanales en Aurora; jardineras, acristalamiento y riego en Nébula. Los nuevos muebles sólidos comparten colisión y oclusión con el servidor. Los detalles planos son estáticos y reutilizados por las cámaras, sin otro bucle de animación ni servicios de pago.

La práctica empieza como guardián. **Más opciones → Ensayar como infiltrado** permite comprobar las funciones exclusivas y volver al rol de guardián. La guía ofrece el mismo cambio con un botón explícito antes de visitar un acceso exclusivo. Este selector no existe en partidas en línea.

## Validación

257 pruebas del portal aprobadas, incluidas acciones falsas de guardianes, imposibilidad de cambiar de rol en línea, cobertura limitada por habitación, pilotos sin identidad del observador, colisiones, rutas transitables a todas las estaciones y cuatro clientes WebSocket con reconexión. Compilación y lint correctos.

Revisión en navegador: estantería bloqueada para guardián, cambio explícito de rol en práctica, consola de Nébula con y sin control de compuerta, cámara física en Luces, tres señales con muebles y sombras, vistas 320 × 568 y 844 × 390 sin desbordar el documento. Una sala local con un navegador y tres clientes WebSocket mostró una persona en cada cámara. Vista previa final de Nébula sin errores ni avisos de consola. Las capturas están en [cámaras con equipo](../design/deduction/2026-12-04/camaras-detalles/camaras-equipo.jpg) y [jardín](../design/deduction/2026-12-04/camaras-detalles/nebula.jpg).

## Publicación

Vista previa: [cámaras y detalles](https://geovictoria-intranet-peru--camaras-detalles-i4l42gyw.web.app/juego#deduccion). Requiere publicar Render y Hosting juntos por el cambio de colisiones a mapas versión 6. No cambia dependencias ni reglas de Firestore. El registro de versión conserva los recursos exactos probados; la valoración de equilibrio con personas en teléfonos físicos sigue pendiente.
