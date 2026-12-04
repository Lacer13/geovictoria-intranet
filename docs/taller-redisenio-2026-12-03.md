# Rediseño visual y de uso del taller · 3 de diciembre de 2026

Estado: rediseño listo para publicación, rama `codex/taller-diseno-experiencia`. El usuario autorizó «cuando termines publicalo por favor». El usuario eligió «Taller cálido y colorido, con pisos y salas bien definidos».

## Incluido

- Materiales SVG propios: tablones de madera, baldosas grandes y pasillos de piedra; alfombra circular de reunión. Paleta coherente por cada una de las siete salas, compartida por los pisos, las tarjetas y las miniaturas. Sin imágenes generadas, texturas remotas ni filtros de mapa completo.
- Cámara adaptada a las dimensiones reales del espacio del mapa, con escala acotada y plano general completo. La simulación y la predicción usan las mismas dimensiones de cámara; no se alteran coordenadas, colisiones, niebla, privacidad ni las reglas del servidor.
- Entrada reorganizada: accesos directos a equipo/práctica, miniaturas reales de los tres mapas, ficha del guardián, formularios separados y explicación de alias demasiado corto. La selección y el código de cinco caracteres conservan sus funciones.
- Misiones con iconos, colores de sala, destino/paso, cuenta personal y selección visible. En móvil se desplaza la lista horizontal para mantener a la vista la misión activa.
- Acciones con iconos y condiciones visibles: estación, señal reportable, mesa de reunión, recargas y sabotaje. Se conserva Desactivar y su escena para ambos participantes.
- Paneles de misión con objetivo destacado, avance, controles táctiles grandes y cierre visible. Escape cierra la misión y se recupera el foco. Plano, reuniones, resultados, pausa y sabotajes comparten la paleta.
- Vestíbulo con estados de preparación más claros, progreso de personas listas y acción principal de inicio cuando organiza el anfitrión.

## Validación

Pasaron 235 pruebas del portal (73 específicas del taller), incluidos dos casos nuevos de cámara para escritorio, móvil, pantallas panorámicas, límites y medición inicial. Compilación y lint de los archivos del juego aprobados.

Navegador local: pisos y lista de Boreal; preparación de paquete y transición a entrega; lectura y cierre con Escape a 320×568; mapa y tarjetas a 390×844; vista completa y materiales de Aurora y Nébula; ensayo de votación confirmado con cuatro votos de omisión y su resultado; plano de Nébula a 320×568; formulario sin desbordamiento a 320 px. Sala local de cuatro navegadores: entrada, preparación, inicio y barra del infiltrado con cinco acciones dentro de 1280×720. La comprobación posterior de movimiento se interrumpió por tiempos de espera del controlador de pestañas; se recuperó una pestaña nueva de práctica, sin errores de aplicación en su consola. No atribuir esta comprobación a un problema reproducido del juego ni dar por verificado el último recorrido de desactivación de esta tanda.

Capturas en `design/deduction/2026-12-03/redesign/`: entrada, piso/misiones y panel de misión. El despliegue y las verificaciones públicas se registrarán al terminar en docs/releases/taller-redisenio-production-2026-12-03.json. El cambio de cliente es compatible con el servidor publicado. Mapas versión 4, siete ubicaciones y códigos 7A7B7 conservados; sin dependencias nuevas.

## Próxima revisión

Valorar el estilo en una partida del equipo y en teléfonos físicos; seguir valorando las variantes de reparación con el equipo y revisar el comportamiento con diferentes redes y dispositivos. La publicación de esta propuesta debe partir de esta rama y del cliente compilado que se termine de revisar; los cambios son de cliente y no requieren una nueva versión de mapas del servidor.
