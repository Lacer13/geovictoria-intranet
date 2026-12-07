# Partidas con bots y paredes más claras · 6 de diciembre de 2026

## Partida individual completa

**Jugar con bots** abre la preparación desde la entrada del taller. Permite elegir guardián, infiltrado o rol aleatorio, y un equipo de cuatro, seis u ocho participantes en cualquiera de los tres mapas. Solo una persona es humana; el resto se identifica como bot. Se conserva la práctica libre como opción aparte.

Los guardianes automáticos recorren las estaciones, realizan las tareas con sus pasos y entregas, reparan fallas, reportan señales perdidas, conversan y votan. El infiltrado automático busca encuentros a la vista, respeta proximidad y recargas y usa los cuatro sabotajes. Se reutilizan las reglas, las colisiones, las misiones, las reuniones, la escena de expulsión y los resultados de las salas en línea.

Cada bot decide únicamente con su vista personalizada. Las sospechas nacen de una pérdida de señal presenciada o de afirmaciones públicas; repetir una acusación no añade testigos. Si faltan pistas, los guardianes omiten. No leen otros roles, ubicaciones fuera de vista ni votos pendientes. La navegación usa los muebles sólidos y las puertas actuales; no teletransporta personajes.

La ronda se ejecuta en el navegador sin abrir conexiones al servidor de partidas ni guardar resultados competitivos. La pausa detiene bots, misiones y reloj; ocultar la pestaña pausa automáticamente. Volver no reproduce el tiempo ausente. Reiniciar crea una ronda nueva y rechaza acciones con el número de la anterior. Salir cierra el temporizador y conserva las credenciales de una sala en línea anterior.

## Paredes, visibilidad y celular

Los muebles ya no se vuelven a dibujar como bloques de pared. Los tabiques tienen bordes bajos y materiales claros según el escenario; el fondo y las sombras dejan de formar masas casi negras. El borde de la sombra arquitectónica se suaviza. El escenario estático queda legible, pero los jugadores, nombres, señales y efectos mantienen el filtrado y el recorte por paredes. El movimiento ambiental se detiene fuera de vista.

En celular vertical las misiones se abren bajo demanda y se cierran al elegir un destino. Las acciones principales se agrupan y las herramientas secundarias se compactan. A 320×568 el mapa dispone de 250 píxeles de alto en la situación inicial de guardián, frente a los 56 de la distribución anterior observada durante esta revisión. El diálogo de preparación se mantiene fijo dentro de la pantalla y permite desplazamiento interno.

## Validación

Pasaron 270 pruebas del portal, incluidas diez nuevas que cubren configuraciones y privacidad, rutas reales, entregas, partidas completas en los tres mapas y tamaños, reportes, evidencia de testigos, votos, desactivación y reparación, la escena de cinco segundos, pausa, pestaña oculta, reinicio y limpieza. La ejecución con WebSocket requiere permiso de red local; el intento aislado quedó detenido y se cerró, y la ejecución completa con ese permiso terminó sin fallos. Lint del taller y revisión de diferencias aprobados.

En navegador se probaron la entrada, ambos roles, cinco bots en movimiento, reporte y conversación automáticos, omisión confirmada, resultado compartido, pausa y salida. Como infiltrado se abrió el selector y se activaron luces apagadas. Se comprobaron 320×568 y 844×390 sin desbordar el documento, selección y cierre de misiones y los controles de desactivación. La revisión final local no registró errores ni avisos de consola. Capturas en design/deduction/2026-12-06/bots/.

El comportamiento es una primera versión de bots con reglas, no inteligencia de nivel humano. El equilibrio de encuentros y el rendimiento en teléfonos físicos siguen requiriendo un piloto humano.

## Publicación

Se mantiene la preferencia del usuario de publicar las mejoras al terminarlas. La entrega incluye las estaciones reconocibles de la rama anterior y necesita cliente y servidor con mapas versión 7. No añade dependencias, servicios de pago ni reglas de Firestore. Publicado y verificado mediante el PR #39, merge d99e6534f4556acdc8ea0e5279fbf28f08e8d213. Render dep-dcb3ctd9el5s73bb8etg confirma mapas versión 7; Hosting 6ed7a5dace3d44f4 es la vista previa promovida sin recompilar. Coinciden los 66 recursos de cliente por SHA-256. CI de PR y main aprobada, incluida la verificación de reglas en emulador. Registro: docs/releases/taller-bots-production-2026-12-06.json.

Una ronda local completa en Nébula terminó por tareas y permitió revancha. En producción arrancó la partida con siete bots y también una sala de cuatro navegadores (7E7V7), sin errores ni avisos en sus consolas. Se cerraron las sesiones de prueba desde la interfaz.
