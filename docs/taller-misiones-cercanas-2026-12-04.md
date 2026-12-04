# Misiones cercanas sin cambiar la guía · 4 de diciembre de 2026

Seleccionar una misión solo orienta el recorrido. El botón de acción y la tecla E detectan cualquier tarea pendiente al alcance de la estación actual, aunque otra misión siga seleccionada. La etiqueta indica la tarea que se abrirá. Al terminar, la guía conserva su selección.

Cuando dos tareas comparten estación se prioriza la seleccionada si también está al alcance; en los demás casos se ofrece la tarea cercana. Las entregas siguen exigiendo preparar y llevar el objeto a su destino. Una reparación tiene prioridad en su panel, sin bloquear las tareas que estén al alcance en otras salas. Se conservan proximidad, paredes, tareas propias, coartadas y apoyo.

La corrección se comparte entre práctica, partidas en línea, botón táctil y teclado. Las reglas del servidor ya admitían estas acciones y se mantienen iguales.

## Validación

253 pruebas del portal, compilación y lint correctos. Las cuatro regresiones nuevas comprueban los tres mapas, guía distante, tareas que comparten estación, etapas de entrega, guardianes, coartadas, apoyo, reparaciones, paredes y estados bloqueados.

En navegador se seleccionó Regalos, se usó el traslado de práctica y se cambió la guía a Luces. Sin volver a seleccionar Regalos se abrió y terminó su tarea; Luces siguió marcada y el botón ofreció preparar el paquete en la misma estación. A 320 × 568 el botón quedó dentro de la pantalla y no hubo desplazamiento del documento. Escape cerró el panel y E volvió a abrir la tarea cercana; consola sin errores.

[Captura de Luces como guía y Regalos terminado](../design/deduction/2026-12-04/nearby/guia-luces-tarea-regalos.jpg).

[Vista previa](https://geovictoria-intranet-peru--misiones-cerca-pufrzkv6.web.app/juego#deduccion), disponible hasta el 11 de diciembre. La actualización continúa la corrección de experiencia de la entrega publicada del taller. No cambia el servidor ni las reglas de Firestore.

## Publicación

Publicado en el [juego principal](https://geovictoria-intranet-peru.web.app/juego#deduccion) mediante el [PR #35](https://github.com/Lacer13/geovictoria-intranet/pull/35), con GitHub Actions de PR y fusión aprobados. Se promovió la versión inmutable probada `2ca0c234fcd64d7c`; los 66 recursos publicados coinciden por SHA-256 con la compilación. El servidor y las reglas permanecen iguales.

En producción se dejó Luces seleccionada y se abrió «Clasifica los regalos» en Regalos sin volver a seleccionar esa misión. La guía permaneció en Luces, Escape cerró la tarea y no hubo errores de consola. [Registro y reversión](releases/taller-misiones-cercanas-production-2026-12-04.json).
