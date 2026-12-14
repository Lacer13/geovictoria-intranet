# Instrumentos y ambiente propio por mapa

Estado: publicado el 14 de diciembre de 2026 mediante el PR #49. Entrega de las prioridades 3 y 4 solicitadas tras revisar el roadmap.

## Misiones

- Comunicaciones: consola de radio con onda de referencia discontinua, onda de sintonía, frecuencia solicitada, escala y recepción. Sintonizador por arrastre o flechas de teclado y botones de 5 MHz. Cada uno de los tres canales exige confirmación.
- Faro: instrumento óptico con haz dirigido, baliza objetivo con rombo y grados, ocho direcciones de al menos 44 × 44 px, arrastre del dial y botones de giro de 45°. Tres balizas confirmadas por separado; sin límite de precisión temporal.
- Los pasos se envían al servidor con el mismo intento, paso y valor. No se cambia la lógica, duración ni asignación de misiones, las entregas entre salas, las coartadas o el trabajo en apoyo. Las reparaciones que usan estos instrumentos también reciben la presentación nueva. Sin selección obligatoria de misión.

## Ambiente

- Boreal: paneles de herramientas, cajoneras y mecanismos de giro lento.
- Aurora: pantallas de navegación con constelaciones y órbitas, módulos de servidor y pilotos suaves.
- Nébula: jardineras con tres macetas, hojas, pequeñas flores en Luces y cubierta de invernadero.
- Seis muebles secundarios temáticos por mapa; se conserva la mesa de embalaje de Regalos. Las estaciones tienen acabados distintos y el faro un haz ambiental contenido en su mueble.
- Todo ocupa los muebles sólidos existentes. Se comparten arte y geometría con las cámaras; no hay nuevas colisiones ni cambios de visión o rutas. Las cámaras conservan ilustraciones estáticas.
- Se reutiliza el registro de ambiente y el único bucle de dibujo. Los efectos se ejecutan solo al estar visibles y cerca de la cámara; se pausan fuera de vista, en plano general, pausa, pérdida de conexión o pestaña oculta. El control de ambiente y la preferencia de movimiento reducido se mantienen. Sin sonidos nuevos, filtros de mapa adicionales ni dependencias.

## Validación

310 pruebas del portal aprobadas, lint de los archivos JavaScript/JSX modificados correcto y compilación correcta. Nuevas pruebas de correspondencia entre arrastre y direcciones con distintas posiciones y tamaños, centro e información inválida; contratos de los tres pasos en ambas misiones, cuatro semillas y tres mapas, errores, intentos antiguos y confirmaciones repetidas.

En navegador se completaron las tres balizas por botones y teclado, los tres canales por teclado y botones y se confirmó la continuación de la entrega en Faro. A 360 × 740 se probó arrastrar el haz hasta la baliza y se midieron ancho de documento de 360, panel de 330,4 y direcciones de 44 × 44, sin scroll horizontal. Radio revisada visualmente en escritorio y móvil emulado. Se inspeccionaron los tres escenarios, seis muebles propios por mapa y animaciones próximas activas en Boreal y Aurora; las lejanas permanecían pausadas. Control de ambiente y pausa detuvieron las animaciones. Sin errores ni advertencias de consola. No se atribuyen mediciones de FPS ni pruebas en teléfonos físicos a esta revisión.

La entrega es del cliente: el servidor conserva sus contratos vigentes y no necesita un despliegue nuevo. Reglas de Firestore y planes sin cambios. Las pruebas con grupos humanos y teléfonos físicos siguen pendientes.

## Publicación

El [PR #49](https://github.com/Lacer13/geovictoria-intranet/pull/49) se fusionó en `6f97d8cfd231b22772c1ef9c0dcb13354ee249f5`. GitHub Actions del PR (49309915380) y main (49310296369) aprobados. Se promovió la versión comprobada de Hosting `dab3117b32a688d3` al [juego principal](https://geovictoria-intranet-peru.web.app/juego#deduccion), sin recompilar otra variante.

Los 66 recursos públicos comprobados coinciden con la compilación. La salud del servidor conserva todas las capacidades y las reglas de Firestore permanecen sin cambios. En el juego principal se abrieron ambos instrumentos y se confirmó una baliza y un canal, observando el avance al segundo paso; después se cerró la práctica. Sin errores o advertencias de consola. El [registro de producción](releases/taller-misiones-ambiente-production-2026-12-14.json) conserva versiones, hashes y referencia de reversión.
