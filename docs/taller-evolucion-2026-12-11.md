# Evolución del taller · entregas ordenadas

Solicitud: implementar las mejoras de deducción, misiones, roles y modalidades y publicar cada entrega cuando esté comprobada. **Ritmo configurable y sonidos quedan fuera de esta serie**, a petición expresa del usuario. Los tiempos y velocidad del modo clásico se conservan.

| Entrega | Alcance | Estado |
| --- | --- | --- |
| 1. Pistas en reuniones | Frases con persona y sala, preguntas, vista previa del mensaje y validación compartida sin confirmar afirmaciones | Publicado · PR #43 |
| 2. Identidad jugable por mapa | Misiones manipulables propias de cada escenario, con alternativas de toque y teclado | Pendiente |
| 3. Roles especiales opcionales | Dos habilidades limitadas, asignadas por el servidor y separadas del personaje elegido; modo clásico disponible | Pendiente |
| 4. Grupos y modalidad | Grupos mayores, soporte correcto de varios infiltrados y una modalidad de persecución diferenciada del clásico | Pendiente |

Cada entrega requiere pruebas del portal, compilación, comprobación de interfaz, revisión en GitHub, publicación coordinada del servidor y cliente y verificación del enlace principal. Las reglas de Firestore y los planes de hosting se conservan. El equilibrio con grupos humanos y teléfonos físicos se registra como pendiente hasta realizar ese piloto.

## Entrega 1 · Pistas

Se amplían las cinco frases existentes con «Vi a [persona] en [sala]», «Estaba con [persona] en [sala]», «Estaba a solas en [sala]», «Encontré a [persona] desconectado en [sala]» y «¿Dónde estabas, [persona]?». Los campos aparecen según el mensaje y se muestra el texto antes de enviarlo.

Cliente y servidor usan el mismo formateador. Valida identidad, sala del mapa y estado público durante la reunión; no consulta posiciones anteriores, roles ni tareas para dar validez a una afirmación. Un infiltrado puede mentir. No existe texto libre, se mantiene la recarga de dos segundos y las personas en apoyo no pueden enviar pistas. El servidor almacena únicamente autor y texto, como antes.

283 pruebas del portal, compilación y lint aprobados. La nueva prueba recorre las frases en los tres mapas y comprueba objetivos inválidos, salas inexistentes, mensajes del infiltrado, recarga y privacidad. Capacidad añadida: `meetingMessagesVersion: 1`; la versión de mapas y las capacidades anteriores se conservan.

Publicado: integración `58ec72a2a1e65ee19fdc899b4e83f8c8e474651e`, Render Free `dep-dce4h4u7bikc739t2o70` y Hosting `9e24bbe316aa2210`. GitHub Actions del PR y main aprobados (48821612415 y 48824727748). Se verificaron salud, 66 recursos, reglas sin cambios y nuevas frases visibles en el ensayo público, sin errores de consola. [Registro](releases/taller-pistas-production-2026-12-11.json).
