# Respaldo local de Amigo secreto · 4 de diciembre de 2026

Respaldo solicitado expresamente por el usuario al revisar la sincronización de las dos computadoras. Rama: `codex/respaldo-amigo-secreto-2026-12-04`. Se copiaron las modificaciones locales de la carpeta principal sin cambiar su rama, índice o archivos de trabajo.

## Qué contiene

- Administración de incorporaciones y grupos adicionales después del sorteo, componentes de resultados y acceso a las asignaciones.
- Funciones de almacenamiento y reglas de Firestore correspondientes.
- Estilos, pruebas, documentación y el registro local `docs/releases/amigo-secreto-incorporaciones-production-2026-12-02.json`.
- Se excluyó únicamente la caché generada de Firebase.

## Base y estado

La copia local seguía en `04d961a75a25cb9fd1a4c99b712bc381132c6bd9`. El respaldo conserva esa base para representar fielmente el trabajo encontrado; no sustituye al main actualizado del juego (`4c8f0ce`, revisado el 4 de diciembre).

El registro de incorporaciones indica una publicación histórica de Hosting `e9175971f0b4dc2b`. Sin embargo, las fuentes de esta mejora no forman parte del main actual. La publicación posterior del juego utiliza otra compilación. Este hallazgo requiere reconciliar las fuentes antes de volver a desplegar toda la plataforma.

Este respaldo **no publica**, no cambia permisos desplegados y no modifica sorteos ni envía correos. Sus pruebas específicas no se volvieron a ejecutar durante el respaldo. El juego actualizado se comprobó por separado: 239 pruebas aprobadas y 66 recursos públicos coincidentes con la última publicación.

## Para continuar

1. Integrar esta rama sobre main conservando las mejoras actuales del juego.
2. Resolver `package.json` combinando los scripts de pruebas; no reemplazarlo por la versión antigua del respaldo.
3. Revisar las reglas de Firestore y probar incorporaciones, grupos adicionales y privacidad en emulador.
4. Compilar y preparar una vista previa integrada de Amigo secreto y el juego.
5. Verificar ambos recorridos antes de decidir una publicación.

La carpeta principal conserva los cambios locales originales. La carpeta de trabajo del juego ya está al día con main.
