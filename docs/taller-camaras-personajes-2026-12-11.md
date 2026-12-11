# Cámaras encontrables y elección visible de personajes

Estado: publicado en cliente y servidor el 11 de diciembre de 2026 mediante el PR #48.

La revisión encontró cámaras únicamente en Aurora; Boreal y Nébula tenían sensores. El acceso «Investigar» aparecía solo cerca de la consola y el plano no la señalaba. La elección de personaje estaba en un desplegable que se podía saltar al ir directamente a crear o entrar en una sala.

## Cámaras

- Consola de cámaras en la plaza, a la derecha de la mesa, en los tres mapas del modo clásico. Boreal y Aurora vigilan Luces, Envíos y Faro; Nébula vigila Energía, Comunicaciones y Archivo. Se conservan sensores en otra pestaña.
- Botón «Cámaras» visible en partida y práctica: guía, plano y explicación de G o toque. Al estar al alcance cambia a «Ver cámaras · G». La práctica permite visitar la consola para probarla. El plano marca la consola y las tres cámaras; la consola muestra una pista local al acercarse.
- Se conservan las paredes, alcance, apagones, comunicación, consulta de 12 s y recarga de 8 s. Cada usuario recibe solo su observación y el piloto rojo se transmite únicamente cerca de la cámara. Sin roles o tareas en las imágenes. Persecución conserva sus reglas sin cámaras.
- La guía de cámaras cede ante una reparación pendiente o un trabajo en curso. Tras abrir la consola se retoma la orientación normal hacia misiones.

## Personajes

- «Crear sala» y «Entrar con código» abren primero una elección visual de los doce personajes con nombre, área, selección y alias. La conexión se inicia al confirmar el personaje.
- «Elegir o cambiar personaje» reemplaza el desplegable del perfil. «Jugar en equipo» lleva al perfil en lugar de saltarlo.
- «Cambiar personaje» en la sala actualiza únicamente al participante que lo solicita, antes de empezar. Si cambia, debe marcar «Estoy listo» otra vez. Se validan personajes existentes y se rechazan cambios durante una ronda. El personaje sigue independiente del rol y las habilidades.

308 pruebas del portal, compilación y lint aprobados. Cobertura de cámaras y conexiones reales en los tres mapas, límites y privacidad, y cambio de personaje por WebSocket, validación, autor, preparación y bloqueo durante la partida. Capacidades añadidas: `cameraConsoleVersion: 1` y `characterChoiceVersion: 1`. Sin cambios de geometría, reglas de Firestore, dependencias o planes de hosting.

Vista previa revisada con los controles de la interfaz: apertura de las tres consolas, tres imágenes por mapa, pestaña de sensores, guía y traslado de práctica. El selector aparece tanto al crear como al entrar con código, permite cambiar la selección y se midió a 360 × 740 (tres columnas, ancho de documento 360 y panel 344, sin desbordamiento horizontal). Sin errores de consola. La prueba de usabilidad con personas y teléfonos físicos queda pendiente.

## Publicación y comprobación en producción

- [PR #48](https://github.com/Lacer13/geovictoria-intranet/pull/48), fusionado en `2004f1d7765b3351ff9c47ac5f7e17a9baf987aa`. GitHub Actions aprobado para el PR (ejecución 48886371364) y main (48886647696).
- Cliente publicado en [el juego principal](https://geovictoria-intranet-peru.web.app/juego#deduccion), versión de Hosting `386215eeb629c993`. Los 66 recursos públicos comprobados coinciden con la compilación revisada.
- Servidor Render en estado Live, despliegue `dep-dce7ahgn74is73fd4umg` del mismo commit, conservando el plan Free. Salud pública correcta con ambas capacidades nuevas y las anteriores. Reglas de Firestore sin cambios.
- Dos sesiones del juego público confirmaron crear y entrar en una sala con personajes distintos, ver los personajes de ambos participantes y cambiar el personaje antes de empezar. El cambio restablece la preparación del participante. Se abandonaron ambas sesiones de prueba.
- En la práctica pública se comprobó el marcador de consola en el plano, la orientación a la plaza, la guía y el botón «Ver cámaras · G», las tres imágenes de Boreal y la pestaña de sensores. Se cerró la práctica. Sin errores de consola.

El [registro de producción](releases/taller-camaras-personajes-production-2026-12-11.json) conserva versiones, hashes, salud del servidor y referencia para revertir Hosting. La comprobación en teléfonos físicos con participantes sigue pendiente.
