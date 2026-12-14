# Roadmap del mapa y la experiencia de Sabotaje en el taller

## Estado vigente · 14 de diciembre de 2026

Las secciones siguientes conservan el historial de cada entrega; sus pendientes antiguos se sustituyen por los registros posteriores. La [serie de evolución](taller-evolucion-2026-12-11.md) está publicada: pistas en reuniones, misiones por escenario, roles opcionales, hasta 15 participantes y Persecución (PR #43–47). También están publicadas las [cámaras en los tres mapas clásicos y elección visible de personajes](taller-camaras-personajes-2026-12-11.md), PR #48.

Publicado por solicitud del usuario: [instrumentos manipulables de Faro y Comunicaciones y mobiliario/ambiente propio por mapa](taller-misiones-ambiente-2026-12-14.md), PR #49, con 310 pruebas y GitHub Actions aprobados. Se conservan los controles de movimiento reducido. Ritmo configurable y sonidos siguen excluidos por indicación del usuario.

Después de esta entrega quedan como siguientes prioridades propuestas el tutorial breve que reúna las ayudas existentes y un piloto humano de cuatro a ocho personas, seguido de validación de grupos de quince en dispositivos reales. No se consideran completados por las pruebas automáticas ni por la emulación del navegador.

Nueva tanda solicitada al comparar con Among Us: [actuación de los doce guardianes y guía contextual de la partida](taller-actuacion-guia-2026-12-14.md), publicada mediante el PR #50 con 314 pruebas y GitHub Actions aprobados. La guía no identifica roles ajenos y trabajar/simular conserva la misma apariencia. Los siguientes estudios de arte y presentación final se separan de este incremento.

## Historial del roadmap

El taller debe sentirse como un lugar que se pueda reconocer, explorar y aprender a jugar. Por indicación del usuario, Among Us es la referencia de experiencia: recorrer salas conectadas, realizar tareas, observar lo que ocurre cerca y discutir con información incompleta. La prioridad es poder probar a solas ese recorrido con visión limitada alrededor del personaje. La dirección visual será una vista desde arriba con volumen, iluminación suave y objetos propios del taller, usando los guardianes actuales.

Este roadmap amplía la modalidad publicada del [taller](sabotaje-en-el-taller.md). La versión publicada incorpora práctica, tres escenarios grandes, bloqueo de visión por paredes y seis familias de misiones interactivas. La entrega del 1 de diciembre añade orientación y una primera tanda de arte temático. El [análisis de Among Us](analisis-among-us-taller.md) explica las decisiones y las mejoras que faltan. Estado actualizado al 1 de diciembre de 2026.

## Orden de entrega

| Etapa | Resultado para quien juega | Estado inicial | Criterio para cerrarla |
| --- | --- | --- | --- |
| 1. Práctica individual | Entrar a explorar sin reunir cuatro personas, probar tareas y reparar energía. | Implementada para revisión. | Entrar sin servidor, recorrer las seis zonas, completar tareas, pausar, reiniciar y salir desde computadora y móvil. |
| 2. Identidad del mapa | Reconocer cada sala y sentir profundidad sin perder legibilidad. | Tres planos y primera tanda de suelos, marcas y muebles temáticos publicados. Valoración humana pendiente. | Zonas reconocibles, rutas claras, objetos coherentes con las colisiones y ninguna tarea inaccesible. |
| 3. Visión y descubrimiento | Ver solo el entorno cercano y necesitar desplazarse para investigar. | Rango y bloqueo por paredes implementados; equilibrio pendiente. | Nadie ve personajes, nombres o señales a través de paredes durante la exploración; las acciones respetan la misma visibilidad que el servidor. |
| 4. Orientación y controles | Saber qué hacer, dónde ir y por qué una acción está disponible. | Plano de tareas, objetivo contextual, guía de vestíbulo y confirmación de voto publicados. Piloto humano pendiente. | Personas nuevas completan dos tareas y participan en una reunión sin explicación externa. |
| 5. Tareas interactivas | Manipular luces, regalos y dispositivos en lugar de esperar siempre la misma barra. | Seis familias implementadas; tareas entre salas pendientes. | Cada tarea funciona con toque y teclado y el servidor valida su resultado una sola vez. |
| 6. Ambiente y personajes | Dar vida al taller con movimiento y sonido discretos. | Desactivación, transición a apoyo y sprites de guardianes publicados. Ambiente y sonido pendientes. | Los efectos ayudan a reconocer acciones y se pueden reducir o silenciar. |
| 7. Piloto y publicación | Jugar una ronda clara y estable en los dispositivos del equipo. | Pendiente por entrega. | Prueba humana con cuatro y ocho participantes, reconexión, votación y ganador consistente. |

Las etapas siguen este orden. No se fijan fechas de las siguientes entregas hasta validar la primera con el usuario.

## Primera entrega para probar a solas

Desde la entrada de Sabotaje aparece **Probar en solitario**. Se usa el guardián seleccionado; el alias es opcional. La práctica abre inmediatamente, no crea salas ni espera que arranque Render y no guarda puntajes.

El recorrido ofrece las seis tareas, una indicación hacia la tarea elegida y visión limitada activada al entrar. La vista general cambia el encuadre y conserva la oscuridad; solo **Iluminar todo**, dentro de **Más opciones**, permite revisar el arte completo del mapa en práctica. Allí también se puede ensayar la reparación de los dos paneles o reiniciar. No hay rival, expulsiones ni límite de tiempo. Tras completar las seis tareas se puede seguir explorando.

La práctica se pausa al cambiar de pestaña y ofrece continuar o salir. Su avance se conserva mientras esa sesión permanezca abierta; recargar o salir comienza un recorrido nuevo. Es un recorrido de aprendizaje, no una partida completa de deducción contra personajes automáticos.

El mapa, los controles y los pasos de las misiones se comparten con la modalidad en línea. Se puede elegir Taller Boreal, Estación Aurora o Jardín Nébula; en práctica, **Visitar tarea elegida** facilita probar cada estación directamente. Las reglas en línea siguen exigiendo de cuatro a ocho personas.

## Mapa con identidad y profundidad

La primera mejora distingue las seis zonas con número, color y nombre, y cambia los símbolos genéricos por estaciones ilustradas. Los bordes elevados, sombras y luces aportan volumen manteniendo la cámara desde arriba. Los rótulos y el camino principal deben seguir siendo legibles en celular.

| Zona | Identidad propuesta | Interacción futura |
| --- | --- | --- |
| Luces | Banco de bombillas, cableado y tonos violeta. | Encender una secuencia corta. |
| Energía | Baterías, generador y luz verde. | Ajustar tres indicadores. |
| Comunicaciones | Antena, monitores y tonos azules. | Sintonizar una señal. |
| Regalos | Cintas, paquetes y tonos rosados. | Emparejar etiquetas y paquetes. |
| Envíos | Cajas, cinta de despacho y tonos cálidos. | Ordenar una pequeña entrega. |
| Faro | Instrumentos, lente y luz celeste. | Alinear el haz del faro. |

Los tres escenarios conectan habitaciones mediante pasillos y rutas alternativas. La plaza central sirve de referencia y el mobiliario sólido tiene colisión y bloquea la luz. El siguiente trabajo de arte dará más identidad a las máquinas, puertas y objetos de cada escenario. La geometría ya se comparte entre cliente, servidor y práctica.

La cámara acompaña al personaje en computadora y teléfono, con un acercamiento que permite leer estaciones y reconocer guardianes. El plano completo es una consulta voluntaria. En práctica se puede iluminar para inspeccionar el arte; durante una ronda sigue vigente la información limitada de cada participante.

Antes de cambiar las rutas se comprobará que se pueda llegar a todas las estaciones y a ambos paneles, que las puertas no atrapen al personaje y que el espacio de reunión admita ocho guardianes con nombres legibles. El mapa general durante una partida mostrará zonas y tareas propias; nunca revelará posiciones o roles ocultos.

## Rango de visión y paredes

La primera entrega usa el rango existente de la partida: 280 unidades del mapa en condiciones normales y 145 durante un ensayo de sabotaje. El exterior queda oscuro y el borde de la luz se difumina. La práctica empieza con esa misma limitación; la cámara sigue al personaje en móvil vertical y permite alternar el encuadre general. Ver el plano de las salas no concederá información sobre los participantes que estén fuera de vista.

Las paredes y el mobiliario cortan la luz. Estar cerca por distancia no basta para ver a alguien del otro lado de un muro. El área visible se calcula con la geometría compartida; el servidor filtra personajes y señales con esa misma regla y comprueba visibilidad al desactivar o reportar. Los fantasmas y los resultados conservan sus vistas propias.

Se probarán esquinas, puertas estrechas, cambios de sala, fantasmas y reparaciones. Las pruebas comprobarán tanto el dibujo como los datos enviados: un nombre, sombra, efecto o mensaje no debe delatar a alguien oculto. El rango final se ajustará después de recorrer el nuevo mapa; los valores actuales son el punto de partida, no una equivalencia con los ajustes de Among Us.

## Orientación y experiencia del multijugador

La entrada separará claramente **Practicar**, **Crear sala** y **Entrar con código**. El vestíbulo explicará cuántas personas faltan y quién debe confirmar que está listo. La espera por el servidor tendrá un estado comprensible y una opción de reintento.

Durante la partida, la información principal será objetivo actual, progreso del equipo y acción cercana. Seleccionar una tarea destacará su estación y la dirección. Los controles explicarán situaciones como «Acércate al panel», «Quédate quieto» o «Disponible en 12 segundos», sin llenar el mapa de instrucciones simultáneas.

En teléfono se revisarán alcance del pulgar, tamaño del personaje y espacio para el escenario. La pausa solo detiene la práctica; en línea se mantendrá visible que la ronda continúa. El teclado conservará navegación, foco visible y atajos sin interferir con escribir un alias o elegir una opción.

Las reuniones tendrán una secuencia clara: quién convoca, conversación, selección, confirmación del voto y resultado compartido. Se destacará la persona elegida antes de confirmar y se explicarán empate y omisión. El cierre de ronda indicará el motivo, el infiltrado y cómo repetir con la misma sala.

## Tareas y ambiente por tandas

Las seis familias ya tienen pasos interactivos: circuitos, clasificación, reguladores, manifiesto, sintonización y orientación del faro. Se puede cerrar una tarea y volver al mapa; el servidor comprueba proximidad, visibilidad y avance. Una coartada del infiltrado no suma al equipo. La siguiente tanda añadirá misiones de varias salas y acciones propias de cada escenario.

La tanda de animación publicada añade reposo, movimiento, trabajo y reacción de los guardianes, una escena de pérdida de señal y una guía de apoyo. La demostración se abre desde práctica sin cambiar su avance. Los efectos ambientales, de reparación y celebración y el sonido se incorporarán después. El sonido tendrá control de volumen y silencio. La iluminación de un sabotaje y los indicadores de reparación comunicarán el problema sin destellos intensos. La reproducción de sprites y los efectos respetan la preferencia de movimiento reducido.

La primera entrega utiliza SVG, CSS y los personajes existentes. Este roadmap no añade suscripciones, compras de recursos ni servicios de pago. Cualquier recurso nuevo tendrá una licencia compatible y registrada en el repositorio.

## Comprobación y publicación de cada etapa

Cada entrega conservará su implementación, pruebas, capturas y estado en GitHub. Se verificará en computadora, móvil vertical y móvil horizontal. Durante el juego, el escenario y sus controles deben caber en la pantalla; los paneles extensos podrán desplazarse sin tapar las acciones principales.

Las pruebas de reglas cubrirán tareas, límites, colisiones y compatibilidad entre práctica y partidas. Las pruebas en navegador recorrerán entrada, pausa, reinicio, salida y las acciones nuevas. El piloto humano medirá si se entiende el siguiente paso, si alguna zona confunde y si la cámara o los controles dificultan jugar. Se registrará el dispositivo antes de atribuir mejoras de rendimiento.

La publicación usa la versión de vista previa revisada. Render y Hosting se actualizaron juntos el 30 de noviembre de 2026: el cliente comprueba la versión 2 del taller antes de abrir una sala. Los tres escenarios están disponibles para práctica y salas en línea. La corrección del PR #21 continúa fuera de esta entrega.

## Referencias de experiencia

La [presentación oficial de Among Us](https://www.innersloth.com/games/among-us/) describe tareas en equipo, sabotajes y reuniones con votación. La [guía publicada por Innersloth](https://innersloth.zendesk.com/hc/en-us/articles/7794240573460-Beginner-s-Guide-to-Among-Us) presenta Freeplay como un entorno para explorar y practicar sin presión. Estas referencias orientan el recorrido y el aprendizaje; la distribución, las tareas, el arte y los personajes de este taller se diseñan para GeoVictoria.

## Verificación de la primera entrega

Pasaron 179 pruebas del portal, incluidas tres nuevas de práctica. Se verificaron sus seis tareas, duración libre, reparación de ambos paneles, reinicio y correspondencia del movimiento y las colisiones con la modalidad en línea. También pasaron las 17 pruebas de deducción tras establecer la visión limitada como valor predeterminado, el lint de archivos modificados y la compilación.

En navegador local, con el servidor de partidas apagado, se comprobó entrar sin sala, caminar hasta Energía, completar la tarea, pausar y continuar, ensayar los dos paneles, reiniciar y volver a preparación. Se revisaron 320×568, 844×390 y 1366×768 sin scroll del documento durante el recorrido. La visión predeterminada es de 280 unidades; iluminar todo y volver a limitar la vista funcionan como herramientas de práctica. Consola sin errores. Capturas en `design/deduction/practica-mobile.jpg`, `practica-mapa.jpg` y `practica-vision.jpg`.

La valoración en un teléfono físico continúa pendiente. La verificación siguiente recoge la ampliación que sustituye los pendientes de distribución, paredes y misiones de aquella primera revisión.

## Verificación de la ampliación de mapas y misiones

La ampliación sustituye los pendientes de distribución, visión por paredes y primeras misiones interactivas descritos en la verificación inicial. Pasaron 184 pruebas del portal, con 22 casos de deducción y práctica. Se comprueban rutas transitables a todas las estaciones y paneles de los tres mapas, visión y reportes bloqueados por paredes, pasos inválidos o repetidos, coartadas, cancelación por movimiento y un mapa consistente para cuatro conexiones reales.

En navegador local se completaron las seis familias de misiones, se recorrió Boreal, se abrió la vista general de los tres mapas y se probó el traslado de práctica. Se verificaron controles y misiones a 320×568 y el recorrido a 844×390 y 1366×768 sin desbordamiento del documento. Se corrigió el orden de capas de los diálogos en teléfono. Consola sin errores. Capturas `design/deduction/multimap-*.jpg`; la de Aurora corresponde a su recorrido final asimétrico. La prueba humana con redes distintas sigue pendiente.

## Publicación de mapas y misiones · 30 de noviembre de 2026

Con autorización «publicalo por favor», se fusionó el [PR #23](https://github.com/Lacer13/geovictoria-intranet/pull/23) en `main`, commit `2242dac2e9ef11a0088e17bf589b48164b17ba08`. El servicio Render Free existente desplegó ese commit (`dep-dc6vs08m7kps73c4oocg`); `/health` confirma `workshopVersion: 2`. Se promovió la versión inmutable de Hosting `8e96b44d56f64f14` al juego principal. Los 65 recursos de cliente coinciden por SHA-256 con la vista previa probada. GitHub Actions aprobó las 184 pruebas del portal, las 53 de permisos y la compilación. Las reglas de Firestore permanecen iguales.

En producción se creó una sala de Estación Aurora con un navegador y tres clientes WebSocket, se confirmaron los cuatro participantes y se inició la ronda con el mapa elegido y rol privado. Se comprobó la entrada de movimiento y se cerró la ronda mediante su confirmación de salida. También se abrió la práctica pública de Jardín Nébula con visión limitada y seis tareas. Consola sin errores; conexiones de prueba cerradas. Evidencia en `design/deduction/multimap-produccion.jpg` y registro técnico en `docs/releases/taller-mapas-production-2026-11-30.json`. La prueba humana en teléfonos y redes distintas sigue pendiente.

## Publicación de plano y ambiente · 1 de diciembre de 2026

Se fusionó el [PR #24](https://github.com/Lacer13/geovictoria-intranet/pull/24), commit `7b0aa4940751c29c499bfee8a271d98a0bf74e59`, y se promovió la vista previa revisada `5e72f5e52ceea455` a Hosting principal. Los 65 recursos del cliente coinciden con la compilación local y la vista previa. Pasaron 187 pruebas del portal y las verificaciones de GitHub Actions, incluidas compilación y reglas en emulador. En producción se comprobaron la sala y reunión de cuatro conexiones, plano, selección de tarea, voto confirmado, resultado compartido y práctica de Nébula. Consola sin errores. Esta mejora conserva el servidor y las reglas publicados. Registro técnico: `docs/releases/taller-plano-ambiente-production-2026-12-01.json`.

## Secuencia de mejoras acordada · 1 de diciembre de 2026

El siguiente trabajo se divide en entregas que se puedan probar por separado. No se considera implementada una etapa solo por quedar incluida en esta lista.

| Entrega | Alcance | Estado |
| --- | --- | --- |
| 1. Desactivación y guardianes | Escena de interferencia, transición a fantasma, guía de apoyo, reacción del infiltrado y testigos y sprites de los doce guardianes. | Publicada con sala 7 y siete habitaciones por mapa. |
| 2. Salas con vida y sonido | Cintas de Envíos, luces y monitores, movimiento discreto en Nébula; efectos con silencio, volumen y movimiento reducido. | Siguiente entrega. |
| 3. Sabotajes distintos | Luces, comunicaciones y puertas temporales con reparaciones y límites propios, sin revelar posiciones ocultas. | Pendiente. |
| 4. Tareas entre salas | Recoger y entregar objetos o activar estaciones en orden, con avance validado por servidor y recuperación al volver. | Pendiente. |
| 5. Partida individual con bots | Guardianes automáticos, infiltrado, reuniones y resultado completo; modalidad distinta de la práctica actual. | Pendiente. |

La primera entrega añade eventos de pérdida de señal al servidor y se publicó actualizando Render y Hosting juntos. `/health` anuncia `signalEffectsVersion: 1`; el cliente comprueba esa capacidad antes de abrir una sala. Los clientes anteriores siguen entendiendo los datos existentes. No se añaden dependencias ni se cambian reglas de Firestore.

La validación local aprobó 194 pruebas del portal, incluidas 32 de deducción. Los casos nuevos cubren efectos personalizados en cuatro conexiones WebSocket, visión por paredes, reducción de alcance por sabotaje, testigos que llegan tarde, fantasmas, caducidad, reunión, desactivación final, deduplicación tras reconexión y fotogramas de los doce guardianes. La demostración se revisó a 320×568, 844×390 y escritorio; no desborda el documento. En una sala local con un navegador y tres clientes se comprobó la pérdida de señal y el movimiento posterior como apoyo. Consola sin errores. Capturas `design/deduction/2026-12-01/senal-*.jpg`. El piloto humano en teléfonos físicos continúa pendiente.

## Ajustes solicitados antes de continuar con ambiente

La publicación de la entrega 1 incorpora código de entrada fijo **7** y siete habitaciones por escenario. Archivo se añade con una tarea interactiva de sellado de registros; la plaza central conserva su función de reunión. El reparto de tareas en línea usa las siete estaciones sin cambiar las tres tareas por participante. Se incrementa la versión de mapas a 3 y se prueba que todos sus destinos sean transitables. La sala compartida 7 no se sobrescribe al intentar crearla otra vez.

Después de publicar y comprobar esta entrega se retomará la entrega 2, salas con vida y sonido. Las etapas posteriores conservan su orden.

## Publicación de señales, sala 7 y siete ubicaciones · 1 de diciembre de 2026

El [PR #25](https://github.com/Lacer13/geovictoria-intranet/pull/25) quedó fusionado en `87c2d721bd2da8c23cff90162050bc3bb4fcd42c`. Render y Hosting se actualizaron juntos, con `workshopVersion: 3`, `signalEffectsVersion: 1` y Hosting `6b86f772ec8dc9dc`. Pasaron 196 pruebas, incluidas las 34 de deducción y las comprobaciones de rutas, tarea de Archivo y contenedor de producción. GitHub Actions aprobó la compilación y las reglas en emulador. Se comprobó una sala pública 7 de cuatro conexiones en Aurora, su plano de siete habitaciones y la práctica de Nébula con siete tareas y demostración de señal. Los 65 recursos del cliente coinciden con la vista previa y la compilación local. Registro: `docs/releases/taller-senales-sala7-production-2026-12-01.json`. El siguiente bloque sigue siendo salas con vida y sonido.

### Corrección de códigos · 1 de diciembre de 2026

La aclaración del usuario sustituye la sala única 7 por salas independientes con código **7A7B7**: tres sietes fijos alternados con dos letras variables. Se conservan las siete ubicaciones, las animaciones y el orden de las próximas mejoras.

## Prioridad de experiencia actualizada · 2 de diciembre de 2026

El usuario confirmó que la lentitud consiste en tirones y respuesta tardía, y pidió implementar las ideas por partes. La fluidez y los controles pasan delante de añadir efectos. Se conservan los avances ya publicados y cada etapa tendrá pruebas, vista previa y estado en GitHub.

| Etapa | Resultado esperado | Estado |
| --- | --- | --- |
| 1. Movimiento y cámara | Respuesta visual local, confirmaciones del servidor, movimiento remoto suavizado, cámara y luz coordinadas. | Publicada el 2 de diciembre mediante el PR #27, con cliente y servidor comprobados por Internet; piloto humano pendiente. [Detalle y límites](taller-fluidez.md). |
| 2. Controles | Joystick móvil, acciones claras y ajustes de tamaño y posición con opciones accesibles. | Publicada el 2 de diciembre mediante el PR #28. Joystick táctil, cruceta, lado y tamaño; movimiento y detención aceptados por el usuario en su celular. Prueba simultánea con dos dedos en hardware pendiente. [Detalle](taller-controles-tactiles.md). |
| 3. Ambiente y sonido | Maquinaria, cintas, monitores y vegetación con movimiento discreto; efectos con volumen, silencio y movimiento reducido. | Pendiente. |
| 4. Misiones en el escenario | Resultados visibles al completar tareas y misiones de varias salas con avance validado. | Pendiente. |
| 5. Sabotajes variados | Luces, comunicaciones y puertas temporales con reparaciones distintas. | Pendiente. |
| 6. Información y reuniones | Cámaras limitadas o registros parciales, mensajes más útiles y lectura clara del voto. | Pendiente. |
| 7. Recorridos e identidad | Revisar encuentros para 4–8 personas y acciones propias de Boreal, Aurora y Nébula. | Pendiente. |
| 8. Partida individual con bots | Ronda completa con guardianes automáticos, infiltrado, reuniones y resultado, separada de la práctica actual. | Pendiente. |

El objetivo es mejorar la continuidad y respuesta, sin prometer una tasa de fotogramas que no se haya medido en el dispositivo del usuario. Antes de la etapa 3 se revisará el costo de dibujo y se ajustará la calidad si hace falta. Todas las etapas mantienen recursos propios y el piloto sin nuevos servicios de pago.

## Investigación e identidad por mapa · 4 de diciembre de 2026

Las entregas de ambiente, rutas entre salas, cuatro sabotajes y reuniones ya están publicadas; sustituyen los estados históricos pendientes de la tabla anterior. La nueva entrega añade sensores, cámaras limitadas, cinta de Boreal, compuerta de Nébula y estanterías secretas en los tres mapas. Detalle, pruebas y publicación en [Investigación y pasadizos](taller-investigacion-pasadizos-2026-12-04.md). Se mantienen como siguientes pasos el piloto humano de equilibrio con cuatro y ocho personas y la futura partida individual con bots.

### Ajuste de roles y cámaras · 4 de diciembre de 2026

Publicada mediante el PR #36: accesos secretos y cierre de Nébula reservados al infiltrado, tres cámaras físicas de Aurora y mobiliario y acabados propios en las siete salas de cada escenario. [Alcance, pruebas y publicación](taller-camaras-detalles-2026-12-04.md). Las tareas cercanas mantienen su acción independiente de la misión elegida para orientarse.

## Revisión visual y próximas prioridades · 4 de diciembre de 2026

El regalo señalado por el usuario era una figura plana decorativa sobre el piso. Se sustituye por una mesa de embalaje con paquetes de caras diferenciadas, tapas, lazos, etiquetas y sombras, dentro del mueble sólido existente de Regalos en los tres mapas. No añade colisiones ni animaciones o cambios de servidor.

Publicado mediante el PR #37 con autorización «publicalo por favor y continuemos con las mejoras». Hosting `62df613eadc69fd8`, 66 recursos verificados y servidor conservado en mapas versión 6. [Registro](releases/taller-regalos-production-2026-12-04.json).

La revisión del código y del juego definió esta secuencia de trabajo:

Actualización de estado: la prioridad 1 está implementada y preparada en vista previa, con 260 pruebas aprobadas; requiere publicación coordinada de mapas versión 7. [Estaciones reconocibles](taller-estaciones-2026-12-04.md). Las prioridades 2–7 continúan como propuestas pendientes.

1. **Estaciones reconocibles:** sustituir las consolas centrales similares por un tablero de luces, banco de regalos, generador, cinta de despacho, antena, faro y escritorio de Archivo. Mantener tamaño, perspectiva y sombras coherentes, y distinguir decoración de interacción con icono y contorno además del color.
2. **Tareas con manipulación clara:** paquetes hacia contenedores, conectores entre terminales y piezas que encajan. Conservar selección por toques y teclado como alternativa a arrastrar y una confirmación breve de acierto.
3. **Ritmo ajustable:** hoy las reglas fijan velocidad 150, tres tareas por participante y ronda de ocho minutos. Evaluar perfiles rápida/normal y encuentros para cuatro y ocho personas con mediciones de partida, antes de ampliar los mapas.
4. **Identidad por escenario:** las salas comparten familia visual y estaciones; diferenciar maquinaria de Boreal, tecnología de Aurora e invernaderos de Nébula mediante hitos legibles y decoración selectiva.
5. **Acciones al alcance:** resaltar el objeto utilizable, mejorar la lectura del estado y agrupar funciones secundarias en celular, conservando reportes y acciones urgentes accesibles.
6. **Conversación más útil:** ampliar las frases actuales con afirmaciones explícitas como «Vi a [persona] en [sala]», sin convertirlas en pruebas verificadas ni revelar datos ocultos. Revisar tiempos de conversación y votación según el grupo.
7. **Práctica guiada y bots por separado:** un recorrido corto con una tarea, un sabotaje, cámaras y un ensayo de reunión; después, bots para una ronda individual completa. La práctica libre actual continúa disponible.

Como referencia se revisó la [descripción oficial de Among Us](https://www.innersloth.com/games/among-us/): tareas, coartadas, vigilancia, sabotajes y rutas alternativas conectan observación y decisiones. La propuesta conserva arte propio. Estas prioridades son valoración de diseño; no equivalen a resultados de una prueba de usabilidad con usuarios. Para la fluidez, medir fotogramas y retraso de entrada en teléfono y laptop antes de sumar efectos continuos.

## Bots y lectura de paredes · 6 de diciembre de 2026

Implementada una primera partida individual completa con bots: tres mapas, tres opciones de rol, equipos de cuatro/seis/ocho, tareas y entregas, sabotajes, reportes, conversaciones, votación y ganador. La práctica libre sigue siendo independiente. También se sustituyen los bloques oscuros por tabiques claros y sombras suaves, y se compactan misiones y acciones en celular. [Alcance y comprobaciones](taller-bots-paredes-2026-12-06.md).

La siguiente validación es el equilibrio con personas y dispositivos reales. La manipulación visual más rica de misiones, ritmo configurable y nuevas frases continúan como mejoras futuras; no se consideran terminadas por esta entrega.

Publicada la entrega de bots, paredes y estaciones reconocibles mediante el PR #39 el 6 de diciembre. Cliente y Render usan mapas versión 7; 270 pruebas y CI aprobadas. [Registro de publicación](releases/taller-bots-production-2026-12-06.json).

## Primera tanda de misiones manipulables y reporte · 7 de diciembre de 2026

Implementadas la conexión de cables por arrastre, clasificación física de paquetes con lazo centrado y palanca de energía, con alternativas de toque y teclado. El reporte de una señal añade una escena compartida de tres segundos antes de los veinte segundos de conversación; incluye bots, recuperación y demostración de práctica. [Detalle y comprobaciones](taller-misiones-reporte-2026-12-07.md).

Las otras familias de misiones conservan su interfaz. Siguen pendientes su siguiente tanda de manipulación, el equilibrio con personas y teléfonos reales y el ritmo configurable.

Entrega de misiones manipulables y reporte publicada mediante el PR #40 el 7 de diciembre. Cliente y servidor verificados, reportSceneVersion 1 y 277 pruebas aprobadas. [Registro](releases/taller-misiones-reporte-production-2026-12-07.json).

## Lectura de personajes desconectados · 7 de diciembre de 2026

Se sustituye la exclamación de los cuerpos por el personaje inactivo, un icono de desconexión y la etiqueta «Desconectado», tanto en mapa como en cámaras. El reporte y la reunión usan el mismo término; la práctica incluye una demostración. 278 pruebas aprobadas. [Detalle y estado](taller-desconectados-2026-12-07.md).

Publicado mediante el PR #41 el 7 de diciembre: Hosting y Render verificados, 66 recursos coincidentes con la compilación, demostración pública correcta y GitHub Actions aprobado. Se conservan mapas versión 7, reportSceneVersion 1 y reglas de Firestore. [Registro](releases/taller-desconectados-production-2026-12-07.json).

## Reporte, apoyo y votación por etapas · 11 de diciembre de 2026

Primera entrega del feedback de jugadores: Reportar con resaltado y tecla R clara; apoyo que atraviesa paredes con movimiento compartido entre cliente y servidor; victoria por tareas de todo el equipo verificada; reunión con una etapa a la vez y espera tras confirmar el voto. 282 pruebas aprobadas, compilación y lint correctos. Publicada mediante el PR #42: Render y Hosting verificados, supportMotionVersion 1, 66 recursos coincidentes y GitHub Actions de main aprobado. [Alcance, comprobaciones y siguientes mejoras](taller-reporte-apoyo-2026-12-11.md), [registro de publicación](releases/taller-reporte-apoyo-production-2026-12-11.json).

Próximas tandas propuestas: ritmo configurable, avisos de sonido opcionales, más misiones manipulables, práctica guiada y coartadas con sala y persona. Requieren implementación y validación propias; se mantienen como pendientes el piloto humano de cuatro/ocho participantes y la comprobación en teléfonos físicos.
