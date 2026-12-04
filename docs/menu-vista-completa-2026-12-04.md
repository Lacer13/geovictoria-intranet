# Menú compacto y acceso a Pausa activa · 4 de diciembre de 2026

El menú conserva una sola columna, como pidió el usuario. Pausa activa pasa de la última posición a la primera y se destaca con un fondo dorado. Se conservan todos los accesos, el video y Administración al pie. Los espacios y encabezados se reducen según la altura disponible; se elimina la insignia decorativa del país y la temporada para reservar espacio a las opciones.

La portada incorpora Pausa activa como primer acceso rápido, antes de las novedades. Los cinco accesos se distribuyen de forma adaptable, conservando Directorio, Guías, Nuestro equipo y Solicitudes.

## Verificación

- 239 pruebas del portal aprobadas, compilación y lint de los dos componentes correctos.
- Vista previa pública: las once acciones del menú se ven completas, sin desplazamiento vertical u horizontal, a 320 × 568, 390 × 650, 390 × 844, 1366 × 600 y 1366 × 768. Se comprobó que la navegación tiene una sola columna.
- En celular pequeño, los cinco accesos rápidos también entran en la primera vista de la portada, tras cerrar la bienvenida.
- Tab y Shift+Tab recorren el diálogo; Escape recupera el foco en Menú, el fondo permite cerrarlo y Pausa activa abre `/juego`. Video de VictorIA sigue abriendo la bienvenida.
- En ventanas muy bajas, celular horizontal o ampliación elevada se conserva el desplazamiento accesible de la lista. Por ejemplo, a 844 × 390 no caben once acciones en una columna con controles legibles: Pausa activa aparece primero y Administración permanece al pie.
- Los 66 recursos de índice y assets de la vista previa coinciden por SHA-256 con la compilación local. No cambia el servidor ni las reglas de Firestore.

## Revisión

[Vista previa](https://geovictoria-intranet-peru--menu-completo-jbzdnbjb.web.app/), disponible hasta el 11 de diciembre. La entrega está publicada en el [portal principal](https://geovictoria-intranet-peru.web.app/), tras la aprobación explícita y fusión del [PR #33](https://github.com/Lacer13/geovictoria-intranet/pull/33).

Capturas: [menú móvil](../design/ui/2026-12-04/menu/menu-movil.jpg), [menú de escritorio](../design/ui/2026-12-04/menu/menu-escritorio.jpg) y [portada móvil](../design/ui/2026-12-04/menu/inicio-movil.jpg).

[Registro de compilación y recursos](releases/menu-vista-completa-preview-2026-12-04.json).

## Publicación

Se promovió la versión inmutable `965cf23948b7a935` de la vista previa probada. Los 66 recursos publicados coinciden por SHA-256 con la compilación validada. El servidor y las reglas de Firestore permanecen iguales. En producción se verificó el menú de una columna a 320 × 568: once acciones completamente visibles, sin desplazamiento de la lista; Escape recupera el foco y los cinco accesos rápidos entran en la primera vista de la portada.

[Captura publicada](../design/ui/2026-12-04/menu/produccion-movil.jpg). [Registro de publicación y reversión](releases/menu-vista-completa-production-2026-12-04.json).
