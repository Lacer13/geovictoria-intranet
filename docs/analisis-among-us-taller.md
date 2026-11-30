# Análisis de Among Us para mejorar Sabotaje en el taller

La experiencia que buscamos combina exploración, tareas breves y deducción con información incompleta. Ampliar el plano ayuda si cambia las rutas y los encuentros; el siguiente salto consiste en que cada escenario tenga acciones y decisiones propias. El taller conserva los guardianes y una ambientación propia de GeoVictoria.

Se revisaron las mecánicas principales mediante la presentación y las guías de Innersloth, los anuncios de Airship y The Fungle y la documentación de accesibilidad. El análisis cubre recorrido, tareas, visión, sabotajes, reuniones, roles, práctica y controles. Las referencias se indican junto a las decisiones que sustentan.

## Qué aporta la referencia

Among Us combina tareas compartidas, sabotajes, observación y reuniones para decidir una expulsión. Sus mapas incorporan áreas y desplazamientos diferentes: Airship añadió elección de sala inicial, escaleras y plataformas; The Fungle introdujo zonas de distinta naturaleza, tareas propias y otro sabotaje. Esto orienta un diseño con identidades y rutas distintas, más que variaciones de color del mismo plano. [Presentación oficial](https://www.innersloth.com/games/among-us/), [Airship](https://www.innersloth.com/airship-map-is-now-live-2/), [The Fungle](https://www.innersloth.com/new-map-the-fungle-out-now-emergency-meeting-38/amp/).

La guía de Innersloth destaca explorar en Freeplay, observar recorridos y contrastar tareas durante las reuniones. También diferencia tareas comunes, visuales y con espera. Para el taller se prioriza poder recorrer todos los escenarios y manipular misiones a solas, antes de añadir más habilidades de rol. [Guía de juego](https://innersloth.zendesk.com/hc/en-us/articles/7794240573460-Beginner-s-Guide-to-Among-Us).

## Comparación y decisiones

| Área | Mejora para nuestro juego | Estado de esta entrega |
| --- | --- | --- |
| Mapas | Escenarios amplios, salas conectadas, bucles y rutas alternativas. | Tres planos jugables con geometría propia y selector. |
| Cámara | Seguir al personaje para leer encuentros y estaciones; consultar el plano cuando haga falta. | Seguimiento en computadora y teléfono; vista general opcional. |
| Información | Limitar tanto la distancia como lo visible detrás de paredes. | Luz recortada por paredes y mobiliario; el servidor filtra participantes y señales. |
| Tareas | Interacciones reconocibles, con pasos, objetivo y confirmación. | Seis familias jugables en los tres mapas. |
| Tareas largas | Recorrer más de una sala y retomar una fase posterior. | Siguiente tanda; no implementadas aún. |
| Sabotajes | Forzar cambios de ruta y cooperación. | Energía y dos paneles; luces, comunicaciones y puertas quedan para otra tanda. |
| Reuniones | Explicar convocatoria, conversación, voto confirmado y cierre compartido. | Lógica existente conservada; presentación y pistas por zona por pulir. |
| Ajustes de sala | Elegir mapa, luego ajustar tiempos y dificultad con límites claros. | Mapa fijado por quien crea la sala; ajustes adicionales pendientes. |
| Sistemas de información | Dar pistas parciales desde un punto del mapa. | Cámaras o registro de pasos pendientes de diseño y equilibrio. |
| Desplazamientos especiales | Atajos con restricciones de rol y recarga. | Pendientes; se validarán después del piloto de visión. |
| Roles especiales | Añadir una habilidad cuando la gente entienda la partida base. | Guardianes e infiltrado actuales; roles adicionales pendientes. |
| Fantasmas | Mantener participación mediante tareas sin influir en votos. | Conservado, también con misiones interactivas. |
| Práctica | Explorar sin sala, elegir mapa y ensayar tareas sin presión. | Tres escenarios, iluminación opcional, traslado a la tarea elegida, pausa y reinicio. |
| Accesibilidad | Símbolos además de color; controles grandes y alternativas al arrastre. | Circuitos por símbolos, reguladores con botones o deslizador y controles con teclado. |
| Ambiente | Movimiento, sonidos y objetos relacionados con cada sala. | Volumen y luces en SVG; arte más elaborado, sonidos y animaciones adicionales pendientes. |
| Red | Validar movimiento, visión y progreso en el servidor. | Versión 2 publicada en Render; sala pública de cuatro conexiones comprobada en Aurora. |

La [documentación de accesibilidad de Innersloth](https://innersloth.zendesk.com/hc/en-us/articles/8531332682004-What-accessibility-options-are-available-in-Among-Us) incluye símbolos en circuitos, ajustes de visión y controles que evitan pulsaciones rápidas o sostenidas. Por ello, nuestras misiones se pueden completar con pulsaciones separadas, teclado y controles alternativos al deslizador. No se exige precisión por tiempo en esta entrega.

## Los tres escenarios

| Escenario | Tamaño del plano | Recorrido |
| --- | --- | --- |
| Taller Boreal | 2000 × 1280 unidades | Tres circuitos entre talleres, almacenes y plaza central. |
| Estación Aurora | 2320 × 1440 unidades | Anillo exterior y acceso al centro por dos ramales; Energía exige salir al anillo. |
| Jardín Nébula | 1920 × 1680 unidades | Dos alas verticales de invernaderos, galerías transversales y jardín central. |

Son entre cuatro y algo más de cinco veces la superficie total del plano original de 1000 × 640. Esa comparación corresponde a sus límites; el espacio transitable se define por salas y pasillos. Las pruebas comprueban rutas desde la plaza a las seis estaciones y a ambos paneles. El mobiliario sólido comparte colisión y bloqueo de visión.

## Las seis misiones interactivas

| Estación | Acción | Validación |
| --- | --- | --- |
| Luces | Conectar cuatro terminales con símbolos iguales. | Correspondencia y orden de los cuatro pasos. |
| Regalos | Clasificar tres paquetes por símbolo. | Contenedor correcto para cada paquete distinto. |
| Energía | Equilibrar tres reguladores. | Nivel solicitado antes de confirmar. |
| Envíos | Despachar cuatro pedidos según un manifiesto. | Orden completo, sin saltar pedidos. |
| Comunicaciones | Sintonizar tres frecuencias. | Frecuencia solicitada en cada paso. |
| Faro | Girar el haz y confirmar tres orientaciones. | Ángulo correcto en cada fase. |

Cada intento tiene identificador y número de paso. El servidor comprueba sala, ronda, proximidad, visibilidad y entrada; una respuesta antigua o repetida no vuelve a contar. Caminar o empezar una reunión cierra el intento. Las coartadas del infiltrado no suman al equipo. La práctica utiliza la misma validación de misiones y no envía resultados ni puntajes a producción.

## Próximas entregas

Primero se probará esta base con usuarios en teléfonos reales y en una sala de cuatro a ocho personas. Se ajustarán recorridos, alcance de visión y duración según dónde se produzcan confusiones o esperas. Después se incorporarán tareas entre salas y dos sabotajes no críticos, seguidos de pistas de observación y desplazamientos especiales. Los roles adicionales llegarán después de validar esas interacciones.

El arte seguirá una revisión por escenario: mobiliario y maquinaria propios, señalización de puertas, objetos animados y sonidos discretos. El criterio será que una persona reconozca una sala y su acción por lo que ve, sin necesitar memorizar todos sus nombres. El [roadmap de experiencia](roadmap-taller-experiencia.md) mantiene las entregas y sus criterios de salida.
