# Avance del taller · 2 de diciembre de 2026

Punto de continuación solicitado por el usuario. Rama `codex/taller-ambiente-misiones`, basada en `04d961a75a25cb9fd1a4c99b712bc381132c6bd9` (joystick publicado). Este avance se conserva como borrador y no está publicado en producción.

## Implementado

- Mesas de trabajo, sillas con colisión, miradores, cinta de Envíos, monitores y vegetación. Animación discreta de objetos visibles y cercanos, control de ambiente y respeto al movimiento reducido. El mobiliario se dibuja sobre la niebla cuando su borde es visible, manteniendo el bloqueo de visión de los personajes.
- Dos rutas de tareas: preparar regalos y despacharlos en Envíos; sintonizar un módulo en Comunicaciones e instalarlo en Faro. La primera estación conserva el objeto, la segunda completa la tarea. El avance sobrevive a cerrar la misión, una reunión y la reconexión. Las coartadas no suman puntos al equipo.
- Energía crítica, luces apagadas, comunicaciones caídas y puertas temporales. Reparaciones de circuitos y frecuencia, validación de proximidad, colisiones de puertas compartidas con la predicción y rechazo de cierres en umbrales ocupados.
- Reunión con etapas, conversación y votación separadas en móvil, selección y confirmación, participantes que ya votaron y distribución de votos al cerrar. Los destinos de votos permanecen ocultos hasta el resultado. Ensayo individual con participantes claramente identificados como ejemplos.
- Plano con elección cuando dos tareas comparten estación. Práctica con selección de sabotajes y ensayo de reunión.

La versión de mapas sube a **4**. La nueva interfaz requiere actualizar el servidor de partidas junto con Hosting al publicar. Render y el juego principal conservan la versión anterior; no se han modificado reglas, servicios de pago ni dependencias.

## Comprobaciones realizadas

Pasaron **231 pruebas del portal**, incluidas 15 nuevas sobre rutas, sabotajes, privacidad, mobiliario y cuatro conexiones WebSocket reales con reconexión. El lint de los archivos modificados pasó. Al guardar este avance volvió a pasar la compilación con los últimos ajustes visuales. Las 53 pruebas de permisos no se han repetido para esta entrega; no hay cambios de reglas.

En navegador local se completó la ruta de regalos y se repararon luces y comunicaciones en práctica. Se comprobó la recuperación de objetivos tras reparar la antena, la selección de rutas en el plano y la reducción de animaciones. Se revisaron 320×568, 390×844, 844×390 y escritorio sin desbordamiento del documento en las vistas inspeccionadas. La emulación del medio táctil y de la preferencia reducida usa un arnés local ignorado; falta prueba en teléfono físico.

Una sala local con un navegador y tres clientes reales comprobó selección de sabotaje, visión reducida, apertura de reparación, mensajes, tres votos pendientes del voto del navegador y retorno al mapa después de confirmar la omisión. En esa reparación se completaron tres de los cuatro pasos antes de que las luces se restauraran por tiempo; la reparación completa está probada en práctica y en las pruebas de reglas. La pantalla de resultado se vio en el ensayo individual; su captura en la sala real quedó pendiente por su ventana de cinco segundos. No se observaron errores ni avisos en las consolas revisadas. Captura de la reunión: `design/deduction/2026-12-02/experience-meeting-desktop.jpg`.

## Retomar aquí

1. **Revisar el temporizador de puertas en práctica.** En la última comprobación del navegador, tras esperar 15 segundos reales el ensayo todavía mostraba 7 segundos de los 10 iniciales. Las pruebas de simulación sí abren las puertas al cumplir diez segundos de juego. Aún no se ha determinado si la diferencia procede de la limitación de fotogramas/visibilidad del entorno de prueba o del reloj de práctica. No considerar aprobada esta comprobación.
2. Terminar la revisión visual de los tres mapas, las dos rutas completas en navegador y las reuniones en móvil vertical y horizontal. Verificar cierre y recuperación de foco de los paneles; registrar capturas finales y revisar costo de dibujo sin prometer una tasa de fotogramas.
3. Revisar mensajes y guías del vestíbulo y pulir cualquier texto o estado inconsistente. La experiencia funciona como primera implementación y conserva pendientes de aceptación.
4. Ejecutar los controles finales, revisar GitHub Actions y preparar una vista previa nueva. No se ha desplegado una vista previa de este avance.
5. Tras la revisión del usuario, publicar cliente y servidor compatibles y comprobarlos juntos. El joystick del PR #28 sigue siendo la versión pública actual.

El usuario pidió guardar lo avanzado para continuar después; no autorizó publicar esta entrega.
