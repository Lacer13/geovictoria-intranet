# Expulsión por votación y revelación de rol · 4 de diciembre de 2026

## Comportamiento

La votación cerrada muestra durante cinco segundos una escena original de portal de señales con el personaje expulsado. Después de 1,8 segundos se confirma «era el infiltrado» o «no era el infiltrado». Los empates, las omisiones y las votaciones sin votos no expulsan personajes ni anuncian roles. Los resultados y el registro de votos siguen disponibles en un desplegable.

El servidor añade a lastVerdict únicamente expelledRole y resolvedAt. El resto de los roles permanece privado hasta el final. La comprobación del ganador de una votación se hace al terminar verdict, de modo que descubrir al infiltrado o expulsar por error al último guardián necesario no salta la escena. Durante esos cinco segundos se bloquean las acciones y la simulación de movimiento. La duración no reduce los ocho minutos de exploración.

La escena se ajusta al tiempo ya transcurrido al reconectar. Respeta la preferencia de movimiento reducido, donde se muestra una composición estática y la confirmación inmediata. Usa las miniaturas existentes de los guardianes para que el personaje esté disponible desde el primer momento; no añade servicios, dependencias ni imágenes de terceros.

En práctica: Más opciones → Ensayar reunión y votos → Ver escenas de expulsión. Permite ver el acierto, el error y un empate con participantes marcados como ejemplos; conserva el recorrido real de práctica.

## Compatibilidad y pruebas

Cliente y servidor deben actualizarse juntos. La salud anuncia verdictRevealVersion: 1; se conservan mapas versión 4, signalEffectsVersion 1 y códigos versión 2. Un cliente nuevo espera la actualización del servidor antes de crear o recuperar salas.

Pasaron 239 pruebas del portal, incluyendo cuatro regresiones nuevas: escena completa antes de una victoria, expulsión errónea con roles privados y apoyo, empate/omisión/paridad y cuatro conexiones WebSocket reales con reconexión durante el resultado. Compilación, lint del taller y del servidor y revisión de diferencias aprobados.

Navegador local: acierto con nombre/rol confirmado y personaje en el portal; error a 320×568 con todo el mensaje dentro de la pantalla y sin desbordamiento; empate a 844×390 sin expulsión; consola de la vista revisada sin errores ni avisos. La preferencia de movimiento reducido tiene su implementación estática; no se cambió la preferencia del dispositivo para probarla. Capturas en design/deduction/2026-12-04/voting/.

## Publicación

Se mantiene la preferencia del usuario de publicar las mejoras al terminarlas. Se utiliza Render Free y el Hosting existentes, sin desplegar reglas de Firestore. Publicación verificada en Firebase Hosting (bc365429d4678460) y Render (dep-dc96630m7kps73fgah6g, commit 0e584f6). Los 66 recursos de índice y assets coinciden por SHA-256 con la compilación y la vista previa. CI de PR y main aprobada. Registro: docs/releases/taller-expulsion-production-2026-12-04.json.

Además de la práctica, se completaron votaciones reales de cuatro participantes tanto en local como en producción. En la sala pública 7I7X7 apareció «Voto público 1 era el infiltrado» y después «¡El taller está a salvo!». Sin errores ni avisos en las cuatro consolas. Se cerró la sala saliendo por la interfaz. Capturas votacion-real.jpg y votacion-publica.jpg.
