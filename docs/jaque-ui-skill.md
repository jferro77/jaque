<!-- Borrador de la skill de proyecto `jaque-ui` (Fase 3 de diversión). Debe ir en .claude/skills/jaque-ui/SKILL.md;
     el modo automático bloqueó escribir ahí: pendiente de que el usuario lo apruebe. -->
---
name: jaque-ui
description: Sistema de diseño y «jugosidad» de Jaque (temas Arcade neón y Cuaderno, kit de juego, motor de feedback). Úsala siempre que vayas a crear o rediseñar una pantalla, componente, botón, icono, celebración, recompensa, sonido o animación de la app Jaque (fases 4–9 de docs/plan-diversion.md: mapa de lecciones, pantalla de recompensa, combos, repaso, niveles, resto de pantallas), aunque la petición no diga «diseño» ni «tema».
---

# Jaque UI — reglas del sistema de diseño

Jaque tiene **dos temas** elegidos por el usuario, cada uno en **modo claro u oscuro** (ajuste «Modo»: Claro / Oscuro /
Automático; sin elegir, cada tema en el suyo: Arcade oscuro, Cuaderno claro). Son 4 combinaciones:

| | B · Arcade neón (`arcade`) | C · Cuaderno (`cuaderno`) |
|---|---|---|
| Modo propio | oscuro; **Arcade claro**: blanco lavanda `#f3f1fb` con la rejilla violeta, tarjeta blanca, neón oscurecido para 4,5:1 (marca de texto `#4a7a00`), el botón de juego sigue lima con texto oscuro | claro; **Cuaderno oscuro**: papel de estraza oscuro `#1d1813`/`#2a231c`, contornos de tiza `#e6d8bf`, sombra desplazada casi negra, acuarelas más luminosas, marca `#f08a5d` |
| Fondo / tarjeta | `#07060f` con rejilla y brillo violeta / degradado `#16132b→#0d0b1a`, borde 1 px `#2a2645` | papel `#f5ead6` con motas / `#fffaf0`, contorno de tinta 2,5 px `#3b2a1f` y sombra desplazada `4px 4px 0` |
| Marca | lima `#c6f432` (texto `#0b0a14`) | teja `#b8411a` (botón de juego `#e5643a`) |
| Letra | Chakra Petch (titulares, cifras, botones en MAYÚSCULAS) + Inter | Fraunces (titulares, cifras) + Nunito |
| Forma | esquinas cortadas, hexágonos, radios pequeños | redondo, pegatina con costura |
| Movimiento | seco y rápido `cubic-bezier(.2,.8,.2,1)`, destellos, parpadeo | elástico `cubic-bezier(.3,1.4,.5,1)`, sello, balanceo, confeti de papel |

Referencia visual: `docs/propuestas-visuales/index.html` (temas B y C). Muestra viva de todo: **`/?v=kit`**.
Detalle de tokens: `docs/jaque-improvement/DESIGN_SYSTEM.md`.

## Cómo funciona el tema
- `src/ui/theme.ts`: `useTheme()`, `getTheme()`, `setTheme()`; `<html data-theme="arcade|cuaderno" data-mode="light|dark">`.
  Modo: `useThemeMode()` → `{ mode, pref }`, `setModePref('light'|'dark'|'auto')`, `resolveMode`, `migrateMode`
  (`jaque:mode`; sin valor = el del tema). `applyTheme` pone `meta theme-color` (`THEME_BAR[tema][modo]`) y los iconos
  de la barra de estado de Android (`SystemBars` de Capacitor). «Automático» sigue al sistema en vivo.
  Quien tenía «Nocturno» pasa a `arcade` (`migrateTheme`). El selector con vista previa es `src/ui/ThemePicker.tsx`
  (bienvenida y Ajustes › Apariencia).
- **Tokens** en `src/index.css` como `light-dark(Cuaderno claro, Arcade oscuro)`; `color-scheme` lo pone el modo y los
  bloques `:root[data-theme='arcade'][data-mode='light']` / `[data-theme='cuaderno'][data-mode='dark']` sustituyen los tokens. Usa SIEMPRE clases/variables de token
  (`bg-gray-800`, `text-gray-100`, `text-brand`, `var(--color-tactics)`…), nunca hex sueltos en componentes nuevos:
  así un componente sirve en los dos temas sin código extra.
- La rampa de grises es «al revés» en Cuaderno: `gray-900` = fondo, `gray-800` = tarjeta, `gray-100` = texto,
  `gray-400` = texto secundario (≥ 4,5:1), `gray-700` = superficie suave/borde.
- Pilares: `--color-tactics|endgames|strategy|calc|middlegame|analysis|openings` (B neón, C acuarela ≥ 3:1).
  Texto sobre fondo de pilar → `pillarInk(color)`; fondo suave → `pillarSoft(color)` (`features/lessons/look.ts`).
- Extras: `--color-gold` (relleno de estrellas e iconos; **como texto usa `text-gold-ink`**, que llega a 4,5:1), `--color-sky`, `--color-ink`, `--color-flame`; variables por tema
  `--line`, `--card-bg`, `--ease-juice`, `--board-*`.
- `dark:` de Tailwind = modo oscuro (no un tema). Para estilos distintos por tema en CSS: `[data-theme='arcade'] .x {}` /
  `[data-theme='cuaderno'] .x {}`, y dentro de esas reglas **nada de hex de superficie**: usa las variables que cambian con
  el modo — Arcade `--a-s1/--a-s2` (degradado de tarjeta), `--a-edge`, `--a-track`, `--a-lime-ink`, `--a-gold-ink`,
  `--a-pink-ink`, `--a-mix`; Cuaderno `--c-line` (contorno), `--c-shade` (sombra desplazada), `--c-ink` (texto sobre
  papel), `--paper`. Solo si algo no se resuelve con variables: `[data-theme='arcade'][data-mode='light'] .x {}` (al final
  de `index.css`). En TSX, `useTheme()` / `useThemeMode()` solo si cambia el dibujo (SVG), no para colores; `Coach` acepta
  `frame` y `mode` para vistas previas.
- Clases base ya tematizadas: `.card`, `.btn`, `.btn-primary`, `.btn-ghost`, `.chip`, tablero (`--board-light/dark/hl/sel/frame`).

## Kit de juego (`src/ui/game.tsx`) — úsalo antes de inventar
- `GameButton` (icon?, variant primary|ghost): **la** acción principal de la pantalla; una por pantalla. B: cara
  lima cortada con destello; C: pegatina naranja con costura. Para acciones secundarias, `.btn`.
- `GlowBar value color label`: progreso con brillo que barre (objetivo diario, dominio, bloque 2/4).
- `XpCounter value target`: cifra que cuenta; con `target` es el destino de `flyXp`.
- `StarBadge stars(0–3)`: estrellas al terminar (estampa en C, destello en B).
- `Chest open contents onOpen`: cofre con **contenido visible** (nunca botín opaco).
- `ComboBadge combo`: ×N desde 2 aciertos seguidos; sube de color a ×4 y ×6.
- `RichIcon name color size muted?` (`src/ui/RichIcon.tsx`): iconos de licencia libre (créditos en Acerca de). Objetos
  de **Fluent Emoji** (MIT; star, flame, bolt, crown, home, map, puzzle, trophy, user, castle, lock, check, book, repeat,
  bulb, target, crack, gift, buoy, snow, calendar, heart, eye, diamond, clock, chart, medal, magnifier, swords, brain…;
  ficheros en `public/art/`), piezas (pawn…king) = **las del tablero** (cburnett, `ui/art/chessPieces.ts`) rellenas
  con un degradado de `color`, y cofres de **game-icons.net** (CC BY 3.0; chest, chestOpen) con `color`, luz y contorno. Acabado por tema en `src/ui/art/art.css` (B halo neón con `color`; C contorno de tinta y
  sombra de pegatina); `muted` o un color gris = apagado. Glifo de trazo → rico: `richFor` (`ui/art/iconMap.ts`) y
  `TileGlyph`/`GlyphTile`/`SectionHead` ya lo usan. Iconos nuevos: añádelos a `FLUENT`/`GAME` (o piezas en `chess()`) en `scripts/build-art.ts`
  y ejecuta `node scripts/build-art.ts`. Nunca emoji sueltos en la interfaz. `Icon` (trazo) solo para controles.
- **Camino de lecciones** (F4): nodos `.g-node` (`is-current|done|todo`, `is-boss`, `is-chest`, `is-cracked`; color con
  `--c`), rastro `.g-trail`, burbuja `.g-node-start`, etiqueta `.g-node-tag`, globo `.g-pop` y cabecera `.g-unit-head`.
  Lógica pura en `lib/lessonPath.ts`; pantalla en `features/lessons/LessonPath.tsx` (muestra viva: Lecciones › Curso).
- **Pantalla de fin** (F5): `SessionEnd` (`features/gamification/SessionEnd.tsx`) es **la** pantalla al terminar
  lección, bloque de puzzles, repaso o práctica: estrellas, XP que cuenta, precisión, mejor combo, racha, barra del
  objetivo, misiones de hoy y cofre de sesión perfecta. Úsala para toda actividad nueva que termine: pásale un
  `SessionResult` (`lib/session.ts`: `kind`, `total`, `firstTry`, `bestCombo`, `xp` ya dado, `id` de `newSessionId()`),
  `primary` (botón de juego) y `actions`/`children` propios. El cierre (combo, marcas, misiones, cofre) lo hace
  `finishSession` (`sessionStore.ts`); no des esos premios a mano.
- **Combo** (F5): lleva el combo con `nextCombo(combo, aLaPrimera)` y muéstralo con `ComboBadge`; suena con
  `juice(c >= 2 ? 'combo' : 'correct', { combo: c })`. Solo cuenta acertar a la primera (nunca la velocidad).
- **Misiones** (F5): `DailyRing` / `MissionStrip` (mismo fichero) con `DAILY_LOOK` y `dailyTitle` (`missionLook.ts`);
  lógica en `lib/missions.ts`, progreso y cobro en `syncMissions()`. El reto semanal va debajo en el mismo bloque.
- **Salud de lo aprendido** (F6): `MemoryMeter value(0–1|null) size` (anillo de memoria; verde → dorado → grieta),
  `HealthBar value color icon label due onClick` (área que pierde color: `--sat`; grieta < 60 %) y `RescueTag`
  («¡Rescate!» en un ejercicio a punto de olvidarse). Lógica en `lib/memory.ts` (`memoryReport`, `cardHealth`,
  `isRescue`, `rescueBonus`, `tandaSize`, `recallOrder`); datos con `useMemory()` (`features/recall/memoryData.ts`).
  Para que algo «pierda color» usa la clase `g-health is-<tono>` con `--sat` (ver la lista de aperturas).
- **Repaso** (F6): toda tanda de repaso usa `RecallRun` (`features/recall/`, tandas 5–10, lo que antes se olvida
  primero, combo, reloj opcional que no da XP) o sigue su patrón; pasa `rescues` en el `SessionResult` y
  `finishSession` da el bonus (fuente `rescue`, una vez). «Defiende tu repertorio»: `DefendRun` + `lib/defend.ts`.
- **Nivel y colección** (F7): `LevelBadge level glyph color frame size` (emblema del nivel de jugador: pieza del
  tramo, número y marco; B hexágono, C sello) y `CollectTile name locked on fresh need progress onClick` (ficha de la
  vitrina: bloqueada se ve apagada con candado y su barra, nunca a ciegas). Niveles en `lib/playerLevel.ts`
  (`levelFor`, `tierOf`, `levelsGained`); desbloqueables en `lib/collection.ts` (`ITEMS`, `owns`, `newlyEarned`,
  `nextItems`); dibujo `ItemArt` (`features/collection/look.tsx`) y nombres en `labels.ts`. Equipar siempre con
  `equip(kind, value)` (`collectionStore.ts`, guarda en el ajuste sincronizado `collection`); lo puesto se lee con
  `useEquipped(kind)` (`ui/cosmetics.ts`). Premios nuevos: añádelos a `ITEMS` con su `need` (hito, nunca tiempo ni
  pago); `award` los detecta y avisa (`XpAward.items`, `levels`). La subida de nivel la celebra `LevelUp` (global).
  Piezas con otro acabado: variables `--piece-w/--piece-b` por `[data-pieces]` en `index.css`. CSS `.g-level*`,
  `.g-tile*`, `.g-levelup*`.
- **Competición** (F7): solo contra uno mismo (`GhostCard`, `lib/ghost.ts`: esta semana frente a la pasada a estas
  alturas) y con amigos reales por código (`FriendsCard`, `lib/friends.ts`, Supabase `0008_friends.sql`). Nunca
  rivales simulados.
- **Barra de ventaja** (F8): `EvalBar score orientation` (`src/ui/EvalBar.tsx`, CSS `.g-evalbar`; cifra «+1,3»/«M3»
  con `lib/evalBar.ts`). `score` desde las blancas (null = calculando: se queda donde estaba, atenuada). Va al lado del
  tablero con la prop `side` de `Board` (misma altura que las casillas). Sí en Análisis, revisión de partidas
  (jugada, «¿Y si…?», reintento) y contra el entrenador (`BotGame evalBar`, ajuste `jaque:bot-evalbar`); **nunca** en
  puzzles ni lecciones (revelaría la solución).
- **Cabeceras y navegación** (F8): `ScreenTitle icon color title` (dibujo en hexágono B / pegatina C) arriba de cada
  pantalla; `HeroCard` e `IconTabs` ya llevan el estilo del tema (`.g-herocard`, `.g-tab`). Barra inferior `.g-nav-tab`
  con `RichIcon`: 4 pestañas (Inicio, Lecciones, Puzzles, Jugar con «Tus partidas») + Más.
- **Inicio** (F8): `HomeHero` (entrenador con **un** aviso de `lib/coachNudge.ts`, cifras `.g-stat` y **un** botón
  «Continuar») y `QuickPlay` (fichas `.g-quick`). Avisos nuevos del entrenador: añádelos a `coachNudge` (prioridad y
  acción), nunca como tarjeta suelta. Recuperar racha: `repairOffer` (`lib/streak.ts`).
- Toda actividad que termina usa `SessionEnd` (también puzzle del día `daily`, retos `rush` y errores `mistakes`);
  sin ejercicios respondidos no hay pantalla de fin ni estrellas.
- `Coach mood size who? acc?` (`src/ui/Coach.tsx`; `acc` = atuendo, por defecto el equipado): retratos **Avataaars**
  (Pablo Stanley, vía DiceBear; generados en `ui/coach/avatars.ts` por `scripts/build-art.ts`, cara por gesto) con la
  mano del gesto encima, dentro del marco del tema (B aro de neón y luz de contorno cian/magenta; C disco de
  papel con tinta); el aro y el piloto se tiñen según el gesto. `CoachSays` (kit.tsx) = entrenador + bocadillo.

## Motor de feedback (`src/ui/juice.ts`) — un único punto
- `juice(event, { el, combo })` con `event` ∈ `tap | correct | wrong | combo | xp | star | level | chest`: sonido
  sintetizado (`sfx.ts`, timbre por tema), vibración (`lib/haptics.ts`) y animación del elemento `el`.
  Ya respeta `prefers-reduced-motion` (sin animación ni confeti), el ajuste «Sonidos» (`jaque:sound`) y
  «Vibración» (`jaque:haptics`). **No llames a `buzz`, `AudioContext` ni `navigator.vibrate` directamente** en
  código nuevo: pasa por `juice`.
- `flyXp(elementoOrigen, n)`: «+n XP» vuela hasta `[data-xp-target]` y lo hace saltar.
- `confetti('small'|'big', el?)`: confeti con los colores del tema (carga `canvas-confetti` bajo demanda).
- Mapa: acierto → `correct`; acierto seguido → `combo` con `combo: n`; fallo → `wrong` (suave, informa, no castiga);
  estrella ganada → `star`; subir de nivel/objetivo cumplido → `level`; abrir cofre → `chest`; botón de juego → `tap`.

## Reglas de diseño (de la investigación y el plan)
1. **Visual antes que texto**: una cifra o dibujo grande por pantalla y como mucho una frase del entrenador.
2. Solo brilla lo importante (B): botón principal, nodo actual, racha. El resto, apagado.
3. Recompensa ligada al acierto y a la precisión, **nunca a la velocidad**. Sin vidas, sin muros, sin rivales
   falsos, sin cofres aleatorios opacos, sin culpa.
4. Todo componente nuevo se mira en las **4 combinaciones** (tema × modo; `/?v=kit` o cambiando en Ajustes) y a 375 px.
5. Textos en español dentro de `t('…')` con traducción en `src/i18n/en/` (el test de i18n falla si falta).
6. Contraste: texto ≥ 4,5:1 en las 4 combinaciones (usa `gray-400` o más fuerte para secundario; el neón o la
   acuarela como texto, oscurecidos con `color-mix` en el modo claro), glifos ≥ 3:1.
7. Al añadir piezas al kit: componente en `src/ui/game.tsx`, CSS `.g-*` por tema al final de `src/index.css`,
   una entrada en `/?v=kit` y una línea aquí.
