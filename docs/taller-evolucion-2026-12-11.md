# Evolución del taller · entregas ordenadas

Solicitud: implementar las mejoras de deducción, misiones, roles y modalidades y publicar cada entrega cuando esté comprobada. **Ritmo configurable y sonidos quedan fuera de esta serie**, a petición expresa del usuario. Los tiempos y velocidad del modo clásico se conservan.

| Entrega | Alcance | Estado |
| --- | --- | --- |
| 1. Pistas en reuniones | Frases con persona y sala, preguntas, vista previa del mensaje y validación compartida sin confirmar afirmaciones | Publicado · PR #43 |
| 2. Identidad jugable por mapa | Misiones manipulables propias de cada escenario, con alternativas de toque y teclado | Publicado · PR #44 |
| 3. Roles especiales opcionales | Dos habilidades limitadas, asignadas por el servidor y separadas del personaje elegido; modo clásico disponible | Publicado · PR #45 |
| 4a. Grupos mayores | Hasta 15 participantes, uno o dos infiltrados, aliados privados y victoria/votación coherentes | Publicado · PR #46 |
| 4b. Persecución | Modalidad diferenciada del clásico, sin reuniones ni roles secretos | Publicado · PR #47 |

Cada entrega requiere pruebas del portal, compilación, comprobación de interfaz, revisión en GitHub, publicación coordinada del servidor y cliente y verificación del enlace principal. Las reglas de Firestore y los planes de hosting se conservan. El equilibrio con grupos humanos y teléfonos físicos se registra como pendiente hasta realizar ese piloto.

## Entrega 1 · Pistas

Se amplían las cinco frases existentes con «Vi a [persona] en [sala]», «Estaba con [persona] en [sala]», «Estaba a solas en [sala]», «Encontré a [persona] desconectado en [sala]» y «¿Dónde estabas, [persona]?». Los campos aparecen según el mensaje y se muestra el texto antes de enviarlo.

Cliente y servidor usan el mismo formateador. Valida identidad, sala del mapa y estado público durante la reunión; no consulta posiciones anteriores, roles ni tareas para dar validez a una afirmación. Un infiltrado puede mentir. No existe texto libre, se mantiene la recarga de dos segundos y las personas en apoyo no pueden enviar pistas. El servidor almacena únicamente autor y texto, como antes.

283 pruebas del portal, compilación y lint aprobados. La nueva prueba recorre las frases en los tres mapas y comprueba objetivos inválidos, salas inexistentes, mensajes del infiltrado, recarga y privacidad. Capacidad añadida: `meetingMessagesVersion: 1`; la versión de mapas y las capacidades anteriores se conservan.

Publicado: integración `58ec72a2a1e65ee19fdc899b4e83f8c8e474651e`, Render Free `dep-dce4h4u7bikc739t2o70` y Hosting `9e24bbe316aa2210`. GitHub Actions del PR y main aprobados (48821612415 y 48824727748). Se verificaron salud, 66 recursos, reglas sin cambios y nuevas frases visibles en el ensayo público, sin errores de consola. [Registro](releases/taller-pistas-production-2026-12-11.json).

## Entrega 2 · Misiones propias del escenario

Archivo tiene una máquina y tarea diferente por mapa: **Boreal**, alinear tres ruedas del archivador; **Aurora**, unir cuatro estrellas siguiendo el manifiesto; **Nébula**, regar los tres semilleros indicados por el archivo de semillas. Las máquinas tienen arte SVG propio dentro del mueble sólido existente. No cambian la geometría, colisiones, rutas, número de tareas, velocidad o tiempos del clásico.

Los controles son botones, ajustes discretos y objetivos por número, con toque o Tab/Enter. Cada paso requiere el intento vigente, la secuencia correcta y confirmación del servidor. Cerrar una tarea no la completa. Funciona con guardianes, coartadas, apoyo, práctica y bots; el mapa original conserva el sello anterior.

284 pruebas aprobadas, compilación y lint correctos. Nuevas comprobaciones para los tres escenarios y las cuatro semillas, respuestas incorrectas, pasos antiguos, cancelación, finalización como apoyo y privacidad. Capacidad añadida: `scenarioTasksVersion: 1`.

Publicado: integración `ccdde1a57295c23f7a4d1308dbadf15d20b3e591`, Render Free `dep-dce4r6m1egvs73fkner0` y Hosting `d6ba91482f8a63bd`. GitHub Actions del PR y main aprobados (48855871883 y 48856443230). Se completaron las tres tareas en el navegador y se creó y cerró una sala desde producción. Salud y los 66 recursos comprobados; reglas sin cambios. Render requirió reconstruir sin caché para servir la nueva capacidad. [Registro](releases/taller-escenarios-production-2026-12-11.json).

## Entrega 3 · Roles opcionales

Casilla desactivada por defecto al crear una sala o preparar bots. El servidor asigna un **Vigía** y un **Técnico** entre los guardianes con una semilla aleatoria independiente del personaje. La sala anuncia la opción; solo cada titular conoce su habilidad. No se publican roles ni objetivos ajenos en el roster o las cámaras.

El Vigía puede marcar a la persona más cercana dentro de 140 unidades y con visión directa: obtiene una orientación privada durante 12 segundos, sin revelar su rol. Tiene 45 segundos de recarga. La señal se corta en reuniones, comunicaciones caídas, desconexión del personaje o al comenzar otra interacción. El Técnico repara luces o comunicaciones desde el panel correspondiente con 60 segundos de recarga. No evita la cooperación de energía crítica ni abre puertas. Botón contextual y tecla H; las habilidades no están disponibles como apoyo.

289 pruebas aprobadas, compilación y lint correctos. Incluyen asignación, privacidad, obstáculos, alcance, objetivo inválido, recarga, interrupción de señales, reparación en los tres mapas y sala con cuatro conexiones reales, validación de opciones y reinicio. Capacidad: `specialRolesVersion: 1`. El equilibrio entre personas reales se mantiene pendiente de piloto.

Publicado: integración `eb4e76ffcfbd86da1fa322aecc3cfebda72d1068`, Render Free `dep-dce547egekts73cb2e1g`, Hosting `4363f21d4cfec94a`. GitHub Actions del PR y main aprobados (48860584325 y 48860897039). Salud y 66 recursos verificados; reglas sin cambios. [Registro](releases/taller-roles-production-2026-12-11.json).

## Entrega 4a · Equipos grandes

Salas de **4–15 personas con un infiltrado** o **7–15 con dos**, seleccionados sin reemplazo por el servidor. La sala indica su configuración y el mínimo para iniciar; invitados no pueden modificarla. Cada infiltrado conoce solo a su compañero, puede consultar su nombre en su rol y no puede desactivarlo. Los guardianes conservan los roles ajenos ocultos. Quince colores y alias distinguen a los participantes aunque se repita personaje.

Expulsar al primer infiltrado no acaba la partida. El veredicto indica cuántos quedan y si corresponde continuar. Los guardianes ganan por todas las tareas (incluyendo apoyo) o expulsar al último infiltrado; los infiltrados por paridad, energía crítica o tiempo. Reiniciar conserva la configuración. Bots de 4, 6, 8, 10, 12 o 15 participantes, compatibles con ambos equipos y habilidades. Sin cambios de ritmo o sonidos.

295 pruebas aprobadas, compilación y lint correctos. Incluyen admisión hasta 15 y rechazo del participante 16, mínimo de siete para dos infiltrados con WebSockets reales, roles privados, aliados, ambas expulsiones, paridad y tareas de apoyo; posiciones iniciales válidas en todos los mapas. Capacidad: `groupsVersion: 1`. La carga y el equilibrio con 15 dispositivos humanos quedan pendientes del piloto.

Publicado: integración `bc99b75107f9e468add667476ccab494fe70fbb3`, Render Free `dep-dce5bd0473hc73bnkkig`, Hosting `bfd3b885dbaf49aa`. GitHub Actions del PR y main aprobados (48863234986 y 48863511488). Salud, 66 recursos y reglas comprobados. Prueba pública: crear y cerrar una sala de dos infiltrados, mínimo siete y máximo quince correctos. [Registro](releases/taller-grupos-production-2026-12-11.json).

## Entrega 4b · Persecución

Modalidad opcional para 4–15 personas o bots en los tres mapas. El perseguidor es conocido desde el comienzo: nombre en una franja compacta y marca propia cuando está a la vista. **El equipo gana por todas las misiones, incluidas las de apoyo, o resistiendo ocho minutos. El perseguidor debe desactivar a todos**; llegar a paridad no acaba esta modalidad. Sus posiciones siguen filtradas por distancia y paredes. Tiene visión de 420 unidades frente a 280; velocidad y recarga de desactivación se conservan.

No hay reportes, reuniones, sabotajes, pasadizos, observación o habilidades especiales en esta modalidad; el servidor rechaza esas acciones y se ocultan sus controles. El perseguidor no tiene coartadas. Los bots escapan de perseguidores visibles, continúan sus misiones y apoyo, o persiguen sin detenerse a reportar señales. La modalidad se valida al crear y se conserva al reiniciar. Clásico sigue siendo el valor por defecto y mantiene roles privados y todas sus reglas.

302 pruebas aprobadas, compilación y lint correctos. Se comprueban opciones incompatibles, visibilidad, acciones prohibidas, recarga, captura de los tres guardianes, supervivencia, misiones de apoyo, navegación de bots en todos los mapas y cuatro WebSockets reales con reinicio. Capacidad: `pursuitVersion: 1`. Equilibrio con personas y teléfonos físicos pendiente de piloto.

Publicado: integración `3e2d9effa6b6f95f3c4f9daefea87bc580613224`, Render Free `dep-dce5k1sipgvc7394c30g`, Hosting `bcd5a1cec8188fea`. GitHub Actions del PR y main aprobados (48866450166 y 48866810780). Salud, 66 recursos y reglas comprobados. Se probaron las dos perspectivas con bots y los textos finales en la vista previa, y se creó y cerró una sala de Persecución en producción, con mínimo cuatro y máximo quince correctos, sin errores de consola. [Registro](releases/taller-persecucion-production-2026-12-11.json).

La serie queda implementada y publicada en cinco entregas independientes (PR #43–47). La siguiente validación es un piloto con personas y teléfonos físicos para observar equilibrio, claridad y carga con grupos grandes; los sonidos y el ritmo configurable continúan fuera del alcance solicitado.
