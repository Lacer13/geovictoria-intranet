# Personajes desconectados reconocibles · 7 de diciembre de 2026

El marcador circular con exclamación se sustituye por el guardián en una postura estática e inclinada, con menor intensidad, un enchufe desconectado y la etiqueta **Desconectado**. En el mapa conserva el personaje, el color y el alias de quien fue desactivado. El alias propio se omite temporalmente al estar cerca de uno de estos personajes para no tapar su estado; vuelve al alejarse. La figura inmóvil se distingue del apoyo que controla la persona después de la desactivación.

El mismo componente se usa en las cámaras. Cada señal recibe solo la apariencia pública del personaje que ya puede ver: coordenadas, personaje y color. No incorpora alias, identificador, rol, tareas ni información del atacante. Se mantienen el límite por habitación, alcance, paredes, luces y comunicaciones. Si el servidor anterior aún no envía la apariencia, se muestra un guardián genérico inactivo sin atribuirlo a un personaje concreto.

El botón de reporte, la escena compartida y la reunión usan «personaje desconectado». Se conservan la distancia para reportar, los tres segundos de introducción, el tiempo de conversación y las reglas de victoria. Las pérdidas de conexión de red mantienen su funcionamiento anterior.

En **Probar en solitario → Más opciones → Ver personaje desconectado** se puede ver una demostración con el guardián elegido. No crea participantes, cuerpos ni resultados en la práctica. La postura es fija y no añade temporizadores o animaciones en bucle. No cambia sprites, dependencias ni reglas de Firestore.

## Validación

278 pruebas del portal aprobadas, incluida una nueva que comprueba la apariencia transmitida por las cámaras y su exclusión detrás de una pared, fuera de la habitación, con luces apagadas y durante un corte de comunicaciones. Compilación, lint y revisión de diferencias correctos.

Revisión de navegador: demostración a 320 × 568 sin desbordar el documento; sala local con un navegador y tres clientes WebSocket, personaje de ConectIA en el mapa y en su cámara, proximidad y botón de reporte, escena de tres segundos y paso a conversación con los textos nuevos. Se cerró la sala desde su confirmación de salida. [Mapa](../design/deduction/2026-12-07/desconectados/mapa.jpg), [cámaras](../design/deduction/2026-12-07/desconectados/camaras.jpg) y [vista móvil](../design/deduction/2026-12-07/desconectados/mobile.jpg). La comprobación de teléfono físico no se realizó.

## Publicación

Publicado en el [juego principal](https://geovictoria-intranet-peru.web.app/juego#deduccion) con autorización del usuario mediante el PR #41, integrado en `9b689d9f1f26e87fa781bbc786345f13d652168e`. GitHub Actions aprobó también la integración en main (ejecución 47933078811).

Se promovió la versión probada de Hosting `f80fdc4ba3d82f86`; sus 66 recursos públicos coinciden por SHA-256 con la compilación revisada. Render Free publicó el mismo commit en `dep-dcbj4gl9el5s73au7l9g` y confirmó «Deploy succeeded | Live». Salud correcta, mapas versión 7 y reportSceneVersion 1. La ampliación de apariencia en cámaras es aditiva y compatible con el cliente anterior. Las reglas de Firestore permanecen iguales.

Comprobación del enlace público: acceso a práctica y demostración de personaje desconectado visibles, con el guardián inactivo, enchufe y etiqueta; sin errores ni advertencias de consola. [Registro de publicación y reversión](releases/taller-desconectados-production-2026-12-07.json).
