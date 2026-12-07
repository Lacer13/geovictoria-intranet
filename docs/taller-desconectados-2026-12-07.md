# Personajes desconectados reconocibles · 7 de diciembre de 2026

El marcador circular con exclamación se sustituye por el guardián en una postura estática e inclinada, con menor intensidad, un enchufe desconectado y la etiqueta **Desconectado**. En el mapa conserva el personaje, el color y el alias de quien fue desactivado. El alias propio se omite temporalmente al estar cerca de uno de estos personajes para no tapar su estado; vuelve al alejarse. La figura inmóvil se distingue del apoyo que controla la persona después de la desactivación.

El mismo componente se usa en las cámaras. Cada señal recibe solo la apariencia pública del personaje que ya puede ver: coordenadas, personaje y color. No incorpora alias, identificador, rol, tareas ni información del atacante. Se mantienen el límite por habitación, alcance, paredes, luces y comunicaciones. Si el servidor anterior aún no envía la apariencia, se muestra un guardián genérico inactivo sin atribuirlo a un personaje concreto.

El botón de reporte, la escena compartida y la reunión usan «personaje desconectado». Se conservan la distancia para reportar, los tres segundos de introducción, el tiempo de conversación y las reglas de victoria. Las pérdidas de conexión de red mantienen su funcionamiento anterior.

En **Probar en solitario → Más opciones → Ver personaje desconectado** se puede ver una demostración con el guardián elegido. No crea participantes, cuerpos ni resultados en la práctica. La postura es fija y no añade temporizadores o animaciones en bucle. No cambia sprites, dependencias ni reglas de Firestore.

## Validación

278 pruebas del portal aprobadas, incluida una nueva que comprueba la apariencia transmitida por las cámaras y su exclusión detrás de una pared, fuera de la habitación, con luces apagadas y durante un corte de comunicaciones. Compilación, lint y revisión de diferencias correctos.

Revisión de navegador: demostración a 320 × 568 sin desbordar el documento; sala local con un navegador y tres clientes WebSocket, personaje de ConectIA en el mapa y en su cámara, proximidad y botón de reporte, escena de tres segundos y paso a conversación con los textos nuevos. Se cerró la sala desde su confirmación de salida. [Mapa](../design/deduction/2026-12-07/desconectados/mapa.jpg), [cámaras](../design/deduction/2026-12-07/desconectados/camaras.jpg) y [vista móvil](../design/deduction/2026-12-07/desconectados/mobile.jpg). La comprobación de teléfono físico no se realizó.

## Publicación

Disponible en [vista previa](https://geovictoria-intranet-peru--guardianes-desconectados-9i988kb7.web.app/juego#deduccion). Sus 66 recursos coinciden por SHA-256 con la compilación revisada. La apariencia de cámaras requiere actualizar el módulo de descubrimiento de Render; el cambio es aditivo y compatible con el cliente anterior. No cambia la geometría ni la versión 7 de mapas o reportSceneVersion 1.
