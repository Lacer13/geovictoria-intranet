# Actuación de guardianes y guía de la partida

Estado: publicado el 14 de diciembre de 2026 mediante el PR #50. El usuario pidió revisar Among Us y mejorar animaciones y experiencia conservando los personajes del taller.

## Referencia y decisiones

Among Us reúne tareas, sabotajes, vigilancia, coartadas y reuniones: esas bases ya existen en el taller. Su actualización de agosto de 2026 añadió una guía para consultar participantes, roles y ajustes. Tomamos de ella la idea de explicar la configuración durante la ronda, sin mostrar identidades de roles secretos. [Descripción oficial](https://www.innersloth.com/games/among-us/), [Match Info Guide](https://www.innersloth.com/new-crewmate-role-the-judge-emergency-meeting-43/).

La guía oficial también explica que las tareas visuales pueden confirmar inocencia cuando están habilitadas. Esta entrega mantiene nuestra deducción actual: trabajo y coartada tienen exactamente la misma presentación, sin prueba visual de inocencia. [Guía de juego](https://innersloth.zendesk.com/hc/en-us/articles/7794240573460-Beginner-s-Guide-to-Among-Us).

## Animaciones

- Capa cosmética compartida por los doce guardianes: marcha con balanceo y ligera inclinación, entrada/salida suaves y sombra que acompaña la elevación. La fase y cadencia de actuación varían por personaje, sin cambiar su velocidad física.
- Reloj local que no reinicia el ciclo con cada paquete del servidor. Se reutiliza el único bucle de dibujo del mapa; no se añaden temporizadores por personaje ni recursos gráficos.
- Estado «working» propio: usa arte neutral de reposo, gesto discreto y un indicador de tres puntos. Antes reutilizaba «power», que podía parecer un ataque. Las coartadas se ven igual. Impacto y desactivación conservan prioridad.
- Reducción de movimiento: pose estable, sin balanceo ni pulsación de sombra/indicador. Pausa, suspensión y estados sin actualización congelan el reloj. Los respaldos de atlas/hojas/retrato se conservan y la actuación puede seguir con el retrato si fallan las hojas.
- Anillos, nombres, posiciones, colisión y recorte de visión permanecen en la capa del actor. El efecto solo transforma el dibujo interior y la sombra.

## Guía

Botón «Guía de esta partida» en el encabezado de práctica, bots y salas. Panel con una sección visible: Objetivo, Roles de la sala o Controles. Explica victoria por misiones de apoyo, tareas/coartadas, roles habilitados y teclas con su alternativa táctil. El rol de cada persona no se publica; la guía recibe solo los ajustes públicos.

Clásico muestra uno/dos infiltrados y Vigía/Técnico únicamente si están activados. Persecución explica perseguidor conocido, supervivencia y captura de todos, con Q y sin acciones incompatibles. Práctica conserva su modalidad sin límite. La guía no pausa una ronda en línea ni los bots; detiene las entradas locales. La práctica espera. Escape, cierre, retorno de foco y cierre por cambio de fase/partida se conservan.

La revisión detectó que el adaptador de bots no enviaba modo, cantidad de infiltrados y activación de habilidades junto al estado. Se añaden únicamente esos ajustes públicos, también tras reiniciar, igual que en las salas del servidor.

## Validación

314 pruebas generales aprobadas y 17 pruebas de movimiento/actuación/guía aprobadas tras el último ajuste de controles. Compilación y lint correctos. Pruebas del reloj entre paquetes, pausa/reanudación, coordenadas intactas, arte de trabajo neutral, prioridad de reacciones, movimiento reducido en doce perfiles, configuración de bots/reinicio y privacidad de la guía.

Navegador: movimiento y detención de TecnoIA; trabajo con arte neutral e indicador; guía de práctica, retorno de foco y controles; Clásico con ocho participantes, dos infiltrados y habilidades opcionales; Persecución con tecla Q. La guía desapareció al comenzar una reunión. A 360 × 740 se midieron documento de 360 y panel de 330,4 sin desbordamiento horizontal; contraste del cierre corregido. Sin errores ni advertencias de consola. Rondas locales de prueba cerradas y tamaño del navegador restablecido. No se declara piloto en teléfonos físicos ni medición de FPS.

Entrega del cliente, compatible con el servidor vigente. Sin cambios de reglas, geometría, tiempos, velocidad, sonidos, dependencias o planes.

## Publicación

[PR #50](https://github.com/Lacer13/geovictoria-intranet/pull/50), integración `77fd2a5ac60231ba0360feb5af66e4bb90a153e6`, con árbol idéntico al candidato revisado. GitHub Actions del PR (49316539921) y main (49317057168) aprobados. Hosting `877cd6d75d085044` promovido por ID inmutable al [juego principal](https://geovictoria-intranet-peru.web.app/juego#deduccion).

Los 66 recursos comprobados coinciden con la compilación; salud del servidor y capacidades correctas, reglas sin cambios. En producción se comprobó reposo, desplazamiento, apertura de la guía, controles, cierre con Escape y salida de práctica. Sin errores ni advertencias de consola. Se cerró la pestaña temporal de comprobación. El [registro de producción](releases/taller-actuacion-guia-production-2026-12-14.json) conserva hashes, versiones y referencia para revertir Hosting.

## Siguiente revisión propuesta

Valorar con el equipo la legibilidad de caminar y trabajar. Después, producir expresiones y actuaciones ilustradas propias por personaje y una presentación final del equipo ganador, con presupuestos de carga y pruebas móviles antes de ampliar la tanda. El tutorial guiado y el piloto humano siguen pendientes. Ritmo configurable y sonidos permanecen excluidos por indicación del usuario.
