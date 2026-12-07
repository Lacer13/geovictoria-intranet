# Estaciones reconocibles y puntos de uso · 4 de diciembre de 2026

Primera entrega del análisis de experiencia solicitado tras el rediseño de regalos. Las siete tareas se realizan frente a sus muebles físicos, con diseños propios y materiales de cada escenario:

| Sala | Estación |
| --- | --- |
| Luces | Tablero de lámparas e interruptores |
| Regalos | Mesa de embalaje, caja con lazo, cinta y etiquetas |
| Energía | Generador y medidor |
| Envíos | Cinta de despacho con paquete |
| Comunicaciones | Antena y monitor de señal |
| Faro | Lámpara de baliza y regulador |
| Archivo | Escritorio con libro, documentos y sello |

Las máquinas ocupan los muebles sólidos existentes. El punto de interacción queda delante del mueble, fuera de su colisión y al lado libre de la silla. Se retiran las consolas centrales repetidas de los tres mapas nuevos; la presentación del mapa original se conserva. El punto muestra tarea pendiente, disponibilidad al acercarse o marca de terminado; las entregas reconocen su paso de preparación sin ocultar otras tareas pendientes en la misma sala. La guía y el plano apuntan al lugar real. Las cámaras comparten los nuevos modelos sin recibir objetivos privados de otros jugadores.

Se mantienen las reglas de tareas cercanas: elegir una misión guía el recorrido y no impide hacer otra al alcance. La cinta de Envíos y los indicadores reutilizan el ambiente existente, con reducción de movimiento y pausa de animación fuera de vista. No se añaden dependencias o servicios de pago.

## Validación y estado

260 pruebas del portal aprobadas, tres nuevas sobre puntos de uso transitables delante de los muebles, activación en la nueva ubicación y estados de preparación/entrega compartiendo estación. También pasan las pruebas de rutas de todos los mapas, sabotajes, cuatro conexiones WebSocket y reconexión. Compilación, lint y revisión de espacios correctos.

En navegador se revisaron las siete estaciones de Boreal, el tablero de Aurora y su observatorio, y Archivo de Nébula. Se completó Energía y se preparó el paquete, comprobando el cambio de destino a la cinta de Envíos y la posibilidad de usar Regalos mientras se sigue la entrega. Vistas de 320 × 568 y 844 × 390 sin desbordar el documento. Consola sin errores o avisos. [Generador](../design/deduction/2026-12-04/estaciones/energia.jpg) y [mesa de embalaje](../design/deduction/2026-12-04/estaciones/regalos.jpg).

Entrega disponible en [vista previa para probar en solitario](https://geovictoria-intranet-peru--estaciones-misiones-mg9kincn.web.app/juego#deduccion), publicada después junto con los bots y paredes el 6 de diciembre mediante el PR #39 (Hosting 6ed7a5dace3d44f4 y Render con mapas versión 7). El cliente y Render se actualizaron juntos a mapas versión 7, por las nuevas coordenadas de interacción; las colisiones no cambian. Firestore no necesita cambios. El rediseño anterior de regalos del PR #37 sí está publicado, versión Hosting `62df613eadc69fd8`. [Registro de regalos publicados](releases/taller-regalos-production-2026-12-04.json).

La siguiente entrega propuesta aborda la manipulación visual de las misiones y sus alternativas con toques y teclado. Ritmo configurable, nuevas frases de reunión y bots siguen pendientes.
