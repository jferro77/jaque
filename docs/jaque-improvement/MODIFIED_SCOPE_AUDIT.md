# Auditoría del alcance modificado (etapa «Mejora continua», etapa 3)

Solo se audita lo que tocó la implementación de propuestas aprobadas: ficheros creados o modificados (según
`git diff <commit-base>..HEAD --stat` y `IMPLEMENTATION_LOG.md`), componentes y funciones alterados, modelos de datos
(Dexie, Supabase, `syncSpecs`), rutas afectadas y funciones existentes que dependan de ellos. **No** se repite la
auditoría completa de Jaque.

Comprobaciones por entrada: funcionalidad y errores · diseño «Nocturno» (alineación, solapes, 375 px y escritorio,
claro/oscuro) · rendimiento (motor, memoria, renders) · seguridad (RLS, datos, permisos) · compatibilidad (web, PWA,
Android, offline, sync) · regresión (tests, e2e, rutas). Cada fallo encontrado se corrige y se vuelve a comprobar.

Commit base de la etapa (antes de implementar nada): `ccddb1f` (último antes de I1).

## A1 · Auditoría de I1–I7 (2026-12-20)
**Alcance**: `git diff ccddb1f..HEAD --stat` (114 ficheros de código/datos + lecciones) e `IMPLEMENTATION_LOG.md`
I1–I7; funciones afectadas: rutas, Board/PlayVsEngine, GameReviewView/Análisis, lecciones y validador, plan y
nivel, FSRS con tope, Dexie/copia/sync, PWA offline y Android.

Comprobado:
- **Regresión**: `npm test` (422), `npm run lint`, `npm run build` y `npm run e2e` (32 → 39 con las vistas nuevas).
- **Rutas**: las 7 vistas nuevas (`match`, `lessons&pestana=practicas`, `practica=`, `mistakes&modo=nopierde`,
  `convert`, `vision`, `blind`) se abren sin errores ni desbordamiento a 375 px (añadidas a `e2e/views.spec.ts`).
- **Diseño**: `scripts/a11y-audit.js` con Playwright en 15 pantallas + partida en curso + ayuda `?`, oscuro y claro,
  375 y 1280 px; vista previa a 375 px de Jugar, ¿Cuál no pierde? y A ciegas.
- **Datos**: Dexie v6/v7 (`variations`, `visionStats`), copia de seguridad, «Borrar datos», tope de repasos
  (`dueCards`/`gradeCard`/`allowedDue`), ajustes sincronizados (`reviewCap`, `reviewsDone`, récords).
- **Motor y batería**: `BotGame` (generación + `stop` al salir), `useVariations` (caché por FEN, cancelación),
  ¿Cuál no pierde? (búsqueda corta solo si falta la refutación), temporizadores de Visión/A ciegas (se limpian).
- **Seguridad**: HTML inyectado solo en `GridBoard` con clases de piezas internas (sin datos del usuario); compartir
  usa `navigator.share`/portapapeles con alternativa; sin tablas nuevas en Supabase (RLS sin cambios).
- **i18n**: todas las cadenas `t('…')` de los ficheros tocados tienen traducción en `src/i18n/en/`.

Encontrado y corregido:
1. e2e rojo desde I1/I7: el test de puzzle por teclado esperaba «¡Correcto!» (MEJ-011 lo varía) y el de FEN inválido
   esperaba «Ir a Partidas» (desde MEJ-003 el botón es «Volver»). Tests actualizados.
2. La copia de seguridad no incluía `visionStats` (I5, solo local: se perdía al cambiar de dispositivo) → añadida.
3. «Borrar datos de este dispositivo» dejaba la partida a medias de «Jugar» (`jaque:play-current`) → se borra.
4. «Descargar todo» no guardaba `data/safe-moves.json`: «¿Cuál no pierde?» fallaba sin conexión sin errores propios
   → incluido.
5. `useVariations`: lecturas/escrituras de Dexie sin gestionar el error (promesa rechazada sin capturar) → capturadas.
6. Contraste/tamaño: botones A/B de ¿Cuál no pierde? con `text-gray-900` sobre color fijo (1,9:1 en claro) → texto
   `#14121f` fijo y letra en ficha oscura; anillos de la Ruta del nivel a 11 px, «jug.» de PlayStep a 10 px y
   «Tu nivel» de Jugar a 9 px → 12 px (y centrado); coordenadas de `GridBoard` a 8 px y 60 % → 10 px opacas.

Pendiente (fuera del alcance, no tocado): el contador «1» de `lessons/visual.tsx` (opacidad 75 %, 3,9:1 en claro)
es anterior a I1–I7. Sigue lo de `NEXT_SESSION.md` que necesita al usuario (Android real, sync entre dispositivos).
