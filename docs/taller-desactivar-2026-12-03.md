# Taller: desactivación y experiencia · 3 de diciembre de 2026

## Cambios

El botón Desactivar conserva contraste durante la recarga y muestra su motivo: espera de conexión, recarga, falta de un guardián visible al alcance o acción disponible. Se mantienen el alcance de 66 unidades, las paredes y los tiempos del servidor. El atajo Q y el clic activan la misma acción.

La escena de interferencia se muestra tanto al infiltrado como a la víctima, con texto y personajes según su perspectiva. Dura 2,2 segundos, admite cierre anticipado y movimiento reducido, neutraliza las entradas y permite mostrar después el resultado si la ronda termina. Los testigos conservan únicamente el efecto visible en el mapa; la recepción privada y la protección contra repeticiones tras reconectar no cambian. La práctica permite ensayar ambas perspectivas en Más opciones.

El reloj de práctica cuenta el tiempo visible transcurrido aunque se reduzcan los fotogramas; limita el movimiento que recupera después de un bloqueo. Las puertas se abren tras diez segundos activos, sin consumir el tiempo en pausa. Se evita mostrar once segundos por errores de redondeo. Los paneles recuperan el foco al cerrar y la confirmación de voto deja de cubrir las opciones en pantallas bajas.

Esta publicación incorpora también el borrador de ambiente, mobiliario, rutas de entrega, cuatro sabotajes y reuniones por etapas guardado en 2069452. Requiere mapas versión 4 en Hosting y Render juntos. Conserva siete ubicaciones por mapa y códigos 7A7B7.

## Validación

- 233 pruebas del portal aprobadas, incluidas 17 de experiencia. Nuevas regresiones: Desactivar concuerda con alcance/visión/recarga del servidor y puertas a pocos fotogramas en los tres mapas.
- Compilación, lint del taller y revisión del diff aprobados.
- Navegador local: cuatro participantes, preparación, inicio, estados legibles de Desactivar, acción por clic y escena para actor y víctima; salida de la ronda y limpieza de participantes.
- Dos rutas completadas mediante la interfaz de práctica: Regalos–Envíos y Comunicaciones–Faro. Plano general de Aurora y Nébula y recorrido de Boreal revisados.
- Ensayo de reunión en 390×844 y 844×390, selección, confirmación de omisión y distribución de cuatro votos. Escena revisada en 320×568 sin desbordamiento. Cierre del ensayo restaura foco a Más opciones.

La comprobación automática de 233 pruebas usa Node del runtime de desarrollo; el Node integrado en la app no puede cargar el módulo gráfico nativo de esta laptop. No se modificaron dependencias para resolverlo. Sigue siendo necesaria la valoración de la experiencia y del rendimiento en los dispositivos reales del equipo.

## Publicación autorizada

El usuario solicitó «implementemos ello y publiquemoslo por favor». Se usa el servicio Render Free existente y Firebase Hosting; no se despliegan reglas de Firestore. Los identificadores y las comprobaciones públicas se registrarán en docs/releases/taller-experiencia-production-2026-12-03.json al terminar.
