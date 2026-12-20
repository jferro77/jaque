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

## A2 · Auditoría de I8–I13 (2026-12-20)
**Alcance**: `git diff 55b0838..HEAD --stat` (97 ficheros: código, `glossary.json`, `masters.json`, datos del
explorador y redes de Maia) e `IMPLEMENTATION_LOG.md` I8–I13 (NEW-009…015); funciones afectadas: Aperturas y
repertorio, CoachText/lecciones (glosario), voz, Lecciones → Maestros y validador, plan diario y Logros (retos
semanales), Jugar con Maia, datos de aperturas, Dexie/copia/«Borrar datos»/sync/«Descargar todo»/PWA y Android.

Comprobado:
- **Regresión**: `npm test` (485), `npm run lint`, `npm run build` y `npm run e2e` (41 → 45: nuevo
  `e2e/improve.spec.ts` con hueco del repertorio cubierto con una respuesta humana, hoja del glosario, rival humano
  que contesta con la red descargada y caída al entrenador con la red ausente; la vista Maestros ya estaba en
  `views.spec.ts`). `validate:content` pasa en Maestros (`--masters`, 62 momentos) y en el glosario (96 términos).
- **Diseño**: `scripts/a11y-audit.js` con Playwright y datos sembrados en 12 pantallas (inicio con reto semanal,
  Aperturas con huecos y cobertura, «Añadir respuesta», entrenador con barra humana, lista y hoja del glosario,
  Maestros y una partida, Jugar «Humano» y partida, Logros con medalla de temporada, Cuenta), oscuro y claro, 375 y
  1280 px: sin desbordamiento ni errores de consola.
- **Rendimiento**: las redes de Maia (5 × 1,3 MB) solo se piden al jugar con «Humano» o con «Descargar todo»
  (fuera del precache, caché `jaque-maia` sin respuestas HTML); los datos del explorador (92–270 KB, 22–58 KB gzip)
  solo al abrir Aperturas; glosario en el trozo de lecciones y Maestros en su propio trozo perezoso.
- **Seguridad y licencias**: todo se sirve del mismo origen (CSP sin cambios; `DecompressionStream` no pide
  permisos); Maia-1 GPL-3 y partidas de Lichess CC0 acreditadas en «Acerca de»; sin tablas nuevas en Supabase.
- **Datos**: Dexie v8 (`repReplies`, solo local) en copia y «Borrar datos»; `weekChallenge` y medallas
  `season:` sincronizados con las tablas existentes; recuento de huecos idempotente (por id de partida).

Encontrado y corregido:
1. Barras de victorias/tablas/derrotas (`HumanStats.WdlBar`, I13): cifras a 10 px y `text-gray-900` sobre colores
   fijos (1,6–2,8:1 en claro) → 12 px, texto oscuro fijo `#14121f` y gris de tablas fijo.
2. Maestros: «/130» del marcador a 4,2:1 → `text-gray-300`.
3. Maestros: si el motor no cargaba (sin conexión, fallo de WASM) la jugada se quedaba «pensando» para siempre con
   una promesa rechazada sin capturar → cuenta 0 y la partida sigue; premio final con error capturado.
4. Huecos del repertorio: el recuento inicial de partidas ya analizadas (`jaque:rep-replies-v1`) no se repetía tras
   «Borrar datos» ni al restaurar una copia anterior a `repReplies` → la marca se borra en ambos casos.
5. Rival humano: cada nivel usado se quedaba en memoria toda la sesión (hasta 5 redes) → solo la última.
6. «Acerca de» decía que solo Stockfish y Chessground son GPL v3 → incluye las redes de Maia.

Pendiente (fuera del alcance, no tocado): «por aprender» del héroe de Aperturas (`text-gray-900` sobre verde fijo,
1,6:1 en claro) y la etiqueta «Nueva» a 11 px son anteriores a I8; el contador «1» de `lessons/visual.tsx` (ya
anotado en A1). Necesita al usuario: velocidad de Maia y memoria en Android real (≈50 ms por jugada en escritorio;
la inferencia va en el hilo principal) y la voz, que la WebView de Android no ofrece (haría falta un plugin de TTS).
