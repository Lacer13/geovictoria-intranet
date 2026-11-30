# Roadmap del mapa y la experiencia de Sabotaje en el taller

El taller debe sentirse como un lugar que se pueda reconocer, explorar y aprender a jugar. Por indicación del usuario, Among Us es la referencia de experiencia: recorrer salas conectadas, realizar tareas, observar lo que ocurre cerca y discutir con información incompleta. La prioridad es poder probar a solas ese recorrido con visión limitada alrededor del personaje. La dirección visual será una vista desde arriba con volumen, iluminación suave y objetos propios del taller, usando los guardianes actuales.

Este roadmap amplía la modalidad publicada del [taller](sabotaje-en-el-taller.md). La primera entrega incorpora práctica individual y una base visual nueva. Las siguientes etapas se validan recorriendo ese mismo mapa y jugando con el equipo. El estado inicial de este documento corresponde al 30 de noviembre de 2026.

## Orden de entrega

| Etapa | Resultado para quien juega | Estado inicial | Criterio para cerrarla |
| --- | --- | --- | --- |
| 1. Práctica individual | Entrar a explorar sin reunir cuatro personas, probar tareas y reparar energía. | Implementada para revisión. | Entrar sin servidor, recorrer las seis zonas, completar tareas, pausar, reiniciar y salir desde computadora y móvil. |
| 2. Identidad del mapa | Reconocer cada sala y sentir profundidad sin perder legibilidad. | Base visual implementada; distribución y mobiliario pendientes. | Zonas reconocibles, rutas claras, objetos coherentes con las colisiones y ninguna tarea inaccesible. |
| 3. Visión y descubrimiento | Ver solo el entorno cercano y necesitar desplazarse para investigar. | Rango circular implementado; bloqueo de visión por paredes pendiente. | Nadie ve personajes, nombres o señales a través de paredes; las acciones respetan la misma visibilidad que el servidor. |
| 4. Orientación y controles | Saber qué hacer, dónde ir y por qué una acción está disponible. | Guía contextual en práctica; mejora del multijugador pendiente. | Personas nuevas completan dos tareas y participan en una reunión sin explicación externa. |
| 5. Tareas interactivas | Manipular luces, regalos y dispositivos en lugar de esperar siempre la misma barra. | Pendiente. | Cada tarea funciona con toque y teclado y el servidor valida su resultado una sola vez. |
| 6. Ambiente y personajes | Dar vida al taller con movimiento y sonido discretos. | Pendiente. | Los efectos ayudan a reconocer acciones y se pueden reducir o silenciar. |
| 7. Piloto y publicación | Jugar una ronda clara y estable en los dispositivos del equipo. | Pendiente por entrega. | Prueba humana con cuatro y ocho participantes, reconexión, votación y ganador consistente. |

Las etapas siguen este orden. No se fijan fechas de las siguientes entregas hasta validar la primera con el usuario.

## Primera entrega para probar a solas

Desde la entrada de Sabotaje aparece **Probar en solitario**. Se usa el guardián seleccionado; el alias es opcional. La práctica abre inmediatamente, no crea salas ni espera que arranque Render y no guarda puntajes.

El recorrido ofrece las seis tareas, una indicación hacia la tarea elegida y visión limitada activada al entrar. La vista general cambia el encuadre y conserva la oscuridad; solo **Iluminar todo**, dentro de **Más opciones**, permite revisar el arte completo del mapa en práctica. Allí también se puede ensayar la reparación de los dos paneles o reiniciar. No hay rival, expulsiones ni límite de tiempo. Tras completar las seis tareas se puede seguir explorando.

La práctica se pausa al cambiar de pestaña y ofrece continuar o salir. Su avance se conserva mientras esa sesión permanezca abierta; recargar o salir comienza un recorrido nuevo. Es un recorrido de aprendizaje, no una partida completa de deducción contra personajes automáticos.

El mapa y los controles se comparten con la modalidad en línea. El movimiento, las paredes y el tiempo necesario para trabajar usan la misma lógica para que la práctica sirva como referencia del recorrido real. Las reglas en línea siguen exigiendo de cuatro a ocho personas.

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

La siguiente revisión sustituirá la sensación de cuadrícula por habitaciones con siluetas diferentes, entradas claras, pasillos y dos rutas entre zonas. La plaza de reunión seguirá siendo un punto de referencia reconocible. Cada sala tendrá mobiliario relacionado con su tarea y espacio para distinguir encuentros, entradas y salidas. Todo objeto que parezca bloquear el paso tendrá una colisión correspondiente; los adornos del suelo deben verse transitables. La geometría se definirá una sola vez para el cliente, el servidor y la práctica.

Se ampliará el recorrido para que la cámara acompañe al personaje también en computadora, con un acercamiento que permita leer estaciones y reconocer guardianes. El plano completo será una consulta voluntaria, en lugar de mostrar permanentemente todo el taller como un tablero. En práctica se podrá iluminar para inspeccionar el arte; durante una ronda seguirá vigente la información limitada de cada participante.

Antes de cambiar las rutas se comprobará que se pueda llegar a todas las estaciones y a ambos paneles, que las puertas no atrapen al personaje y que el espacio de reunión admita ocho guardianes con nombres legibles. El mapa general durante una partida mostrará zonas y tareas propias; nunca revelará posiciones o roles ocultos.

## Rango de visión y paredes

La primera entrega usa el rango existente de la partida: 280 unidades del mapa en condiciones normales y 145 durante un ensayo de sabotaje. El exterior queda oscuro y el borde de la luz se difumina. La práctica empieza con esa misma limitación; la cámara sigue al personaje en móvil vertical y permite alternar el encuadre general. Ver el plano de las salas no concederá información sobre los participantes que estén fuera de vista.

La siguiente prioridad es que las paredes corten la luz. Estar cerca por distancia no bastará para ver a alguien del otro lado de un muro. Se calculará un área visible desde el personaje usando los segmentos de la geometría compartida. El servidor filtrará personajes y señales con esa misma regla y comprobará la visibilidad al desactivar o reportar, para que la oscuridad corresponda al juego real. Esta ocultación por paredes aún no está implementada en la primera entrega.

Se probarán esquinas, puertas estrechas, cambios de sala, fantasmas y reparaciones. Las pruebas comprobarán tanto el dibujo como los datos enviados: un nombre, sombra, efecto o mensaje no debe delatar a alguien oculto. El rango final se ajustará después de recorrer el nuevo mapa; los valores actuales son el punto de partida, no una equivalencia con los ajustes de Among Us.

## Orientación y experiencia del multijugador

La entrada separará claramente **Practicar**, **Crear sala** y **Entrar con código**. El vestíbulo explicará cuántas personas faltan y quién debe confirmar que está listo. La espera por el servidor tendrá un estado comprensible y una opción de reintento.

Durante la partida, la información principal será objetivo actual, progreso del equipo y acción cercana. Seleccionar una tarea destacará su estación y la dirección. Los controles explicarán situaciones como «Acércate al panel», «Quédate quieto» o «Disponible en 12 segundos», sin llenar el mapa de instrucciones simultáneas.

En teléfono se revisarán alcance del pulgar, tamaño del personaje y espacio para el escenario. La pausa solo detiene la práctica; en línea se mantendrá visible que la ronda continúa. El teclado conservará navegación, foco visible y atajos sin interferir con escribir un alias o elegir una opción.

Las reuniones tendrán una secuencia clara: quién convoca, conversación, selección, confirmación del voto y resultado compartido. Se destacará la persona elegida antes de confirmar y se explicarán empate y omisión. El cierre de ronda indicará el motivo, el infiltrado y cómo repetir con la misma sala.

## Tareas y ambiente por tandas

Primero se desarrollarán dos tareas interactivas, Luces y Regalos, para validar el uso con toque y teclado. Después se extenderá el patrón a las otras cuatro. Se podrá cerrar una tarea sin perderse en el mapa y se distinguirán progreso, acierto y cancelación. En línea, el servidor comprobará proximidad, rol y progreso permitido; una coartada del infiltrado no sumará trabajo al equipo.

Los efectos se incorporarán después de tener controles claros: caminar, usar una estación, reparar energía, perder la señal y celebrar. El sonido tendrá control de volumen y silencio. La iluminación de un sabotaje y los indicadores de reparación comunicarán el problema sin destellos intensos. Se respetará la preferencia de movimiento reducido.

La primera entrega utiliza SVG, CSS y los personajes existentes. Este roadmap no añade suscripciones, compras de recursos ni servicios de pago. Cualquier recurso nuevo tendrá una licencia compatible y registrada en el repositorio.

## Comprobación y publicación de cada etapa

Cada entrega conservará su implementación, pruebas, capturas y estado en GitHub. Se verificará en computadora, móvil vertical y móvil horizontal. Durante el juego, el escenario y sus controles deben caber en la pantalla; los paneles extensos podrán desplazarse sin tapar las acciones principales.

Las pruebas de reglas cubrirán tareas, límites, colisiones y compatibilidad entre práctica y partidas. Las pruebas en navegador recorrerán entrada, pausa, reinicio, salida y las acciones nuevas. El piloto humano medirá si se entiende el siguiente paso, si alguna zona confunde y si la cámara o los controles dificultan jugar. Se registrará el dispositivo antes de atribuir mejoras de rendimiento.

La publicación usará la versión de vista previa que se haya revisado. Los cambios de reglas o geometría compartida que afecten al servidor requerirán actualizar Render y Hosting juntos. La primera base visual y la práctica conservan el protocolo y la geometría actuales, por lo que no necesitan reiniciar el servidor. La corrección del PR #21 continúa fuera de esta entrega.

## Referencias de experiencia

La [presentación oficial de Among Us](https://www.innersloth.com/games/among-us/) describe tareas en equipo, sabotajes y reuniones con votación. La [guía publicada por Innersloth](https://innersloth.zendesk.com/hc/en-us/articles/7794240573460-Beginner-s-Guide-to-Among-Us) presenta Freeplay como un entorno para explorar y practicar sin presión. Estas referencias orientan el recorrido y el aprendizaje; la distribución, las tareas, el arte y los personajes de este taller se diseñan para GeoVictoria.

## Verificación de la primera entrega

Pasaron 179 pruebas del portal, incluidas tres nuevas de práctica. Se verificaron sus seis tareas, duración libre, reparación de ambos paneles, reinicio y correspondencia del movimiento y las colisiones con la modalidad en línea. También pasaron las 17 pruebas de deducción tras establecer la visión limitada como valor predeterminado, el lint de archivos modificados y la compilación.

En navegador local, con el servidor de partidas apagado, se comprobó entrar sin sala, caminar hasta Energía, completar la tarea, pausar y continuar, ensayar los dos paneles, reiniciar y volver a preparación. Se revisaron 320×568, 844×390 y 1366×768 sin scroll del documento durante el recorrido. La visión predeterminada es de 280 unidades; iluminar todo y volver a limitar la vista funcionan como herramientas de práctica. Consola sin errores. Capturas en `design/deduction/practica-mobile.jpg`, `practica-mapa.jpg` y `practica-vision.jpg`.

La primera entrega sigue en revisión. El cambio de distribución del mapa, el bloqueo de visión por paredes y las demás etapas permanecen pendientes. La prueba en navegador no sustituye la valoración en un teléfono físico.
