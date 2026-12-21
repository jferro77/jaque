# Sistema de diseño — temas «Arcade neón» y «Cuaderno» (Diversión, Fase 3, 2026-12-20)

Sustituyen a «Nocturno» (abajo, como historia). Elegidos por el usuario en la Fase 2 de `docs/plan-diversion.md`
(maquetas en `docs/propuestas-visuales/index.html`). Muestra viva: **`/?v=kit`**. Reglas resumidas para las fases
siguientes: skill `jaque-ui` (borrador en `docs/jaque-ui-skill.md`).

## Temas
- `src/ui/theme.ts`: `ThemeId = 'arcade' | 'cuaderno'` en `localStorage['jaque:theme']` y `<html data-theme>`.
  Cualquier valor antiguo (`light`, `dark`, «como el sistema») migra a `arcade` al arrancar, sin preguntar.
  **Modo claro/oscuro por tema** (2026-12-21): ajuste «Modo» Claro / Oscuro / Automático en `localStorage['jaque:mode']`
  y `<html data-mode="light|dark">` (ya resuelto). Sin valor guardado, cada tema va en su modo de siempre (Arcade
  oscuro, Cuaderno claro), así que a nadie le cambia nada. Migración (`migrateMode`): quien aún tuviera el `light` de
  «Nocturno» guardado pasa a Arcade **claro** (lo que eligió entonces); `dark` y «como el sistema» no guardan modo.
  «Automático» sigue a `prefers-color-scheme` en vivo. Lógica pura con tests en `src/ui/theme.test.ts`.
- Selector con vista previa (`src/ui/ThemePicker.tsx`): en la bienvenida («Elige tu estilo») y en Ajustes › Apariencia.
  Debajo de los dos temas, el «Modo» (3 chips); cada vista previa enseña su tema en el modo que tendría, así que se ven
  las 4 combinaciones (colores fijos en `LOOK[tema][modo]`).
- Barra del navegador (`meta theme-color`, `THEME_BAR[tema][modo]` = fondo): Arcade `#07060f` / claro `#f3f1fb`;
  Cuaderno `#f5ead6` / oscuro `#1d1813`. Android (borde a borde): `SystemBars.setStyle` de `@capacitor/core` pone los
  iconos de la barra de estado claros u oscuros según el modo. Manifiesto PWA: `#07060f`.

## Tokens (`src/index.css`)
- Cada token es `light-dark(Cuaderno claro, Arcade oscuro)`; `color-scheme` lo decide el **modo** (`data-mode`), y las dos
  combinaciones nuevas sustituyen los tokens en `:root[data-theme='arcade'][data-mode='light']` y
  `:root[data-theme='cuaderno'][data-mode='dark']`. La variante `dark:` = modo oscuro. Los `light-dark()` sueltos (sombras de
  `.btn`, rampas de `styles/ramps.css`) siguen al modo solos.
- Superficies de las reglas por tema como variables que cambian con el modo: Arcade `--a-s1/--a-s2` (degradado de
  tarjeta), `--a-edge`, `--a-track`, `--a-lime-ink`, `--a-gold-ink`, `--a-pink-ink`, `--a-mix`, `--a-ok-*`, `--a-ghost-*`,
  `--a-glow`, `--a-grid`; Cuaderno `--c-line` (contorno), `--c-shade` (sombra desplazada), `--c-ink`, `--paper`, `--c-speck*`.
- **Arcade claro**: fondo `#f3f1fb` con brillo lavanda y rejilla violeta, tarjeta blanca→`#f4f1ff`, borde `#ddd7f3`;
  texto `#15122b`, secundario `#524c7d`; marca de texto `#4a7a00` (botón principal y de juego siguen lima con texto
  oscuro); `coral #d0105a`, `ok #0e7638`, `flame #bc4300`; pilares en neón oscurecido (tácticas `#c8006c`, finales
  `#0089b3`, estrategia `#c27800`, cálculo `#7a3df0`, medio juego `#437600`, análisis `#2563eb`, aperturas `#10904a`);
  tablero `#bdb3f0`/`#7769cf`; entrenador en pantalla lavanda con el aro de neón.
- **Cuaderno oscuro**: papel de estraza `#1d1813` (fondo) / `#2a231c` (tarjeta, papel de las pegatinas), contornos de
  tiza `#e6d8bf`, sombra desplazada `#0b0806`; texto `#f3e8d3`, secundario `#bba98b`; marca `#f08a5d` con texto oscuro;
  acuarelas luminosas (tácticas `#ec84ad`, finales `#74bcdb`, estrategia `#e3ad45`, cálculo `#bf93dc`, medio juego
  `#a9c862`, análisis `#86ade8`, aperturas `#74d394`); tablero `#e8cf9f`/`#a47546`; entrenador en disco oscuro con tiza.
- Contraste comprobado (texto ≥ 4,5:1 sobre fondo, tarjeta y superficie; glifos ≥ 3:1) en las 4 combinaciones, con un
  script de tokens y una auditoría en el navegador a 375 px. De paso: `--color-gold-ink` (oro como texto: `text-gold-ink`)
  y en Cuaderno claro `ok` `#2a7047` y `flame` `#b5401a` (antes 4,4:1 y 4,1:1).
- Grises (fondo 900, tarjeta 800, superficie 700, texto 100, secundario 400): B `#07060f/#110f20/#2a2645/#f3f1ff/#8d88b5`;
  C `#f5ead6/#fffaf0/#ead8b8/#3b2a1f/#74604f`.
- Marca: B lima `#c6f432` (texto `#0b0a14`); C teja `#b8411a` (≥ 4,5:1 también sobre el papel del fondo; F9: antes `#c4481e`, 4,1:1 sobre papel; el botón de juego usa `#e5643a`
  con texto grande). Error (`coral`) B `#ff3d9a` / C `#b8344f`; `ok` `#4fd58c` / `#2a7047`; `flame` `#ff8a3d` / `#b5401a`.
- Pilares B (neón) / C (acuarela, ≥ 3:1 sobre papel): tácticas `#ff3d9a`/`#b23a6b`, finales `#22e0ff`/`#2f7fa3`,
  estrategia `#ffb31a`/`#b07806`, cálculo `#a77bff`/`#8a55a8`, medio juego `#c6f432`/`#5a7d1a`, análisis
  `#60a5fa`/`#3d6fb5`, aperturas `#4ade80`/`#2f7a4f`. Extras: `gold`, `sky`, `ink`.
- Variables por tema: `--line`, `--card-bg`, `--radius-*` (B 8/14/18, C 12/18/24), `--shadow-card`, `--ease-juice`,
  tablero `--board-light/dark/hl/sel/frame` (B lavanda `#9a90d6`/`#5e549e` con marcas cian y lima; C crema `#f8e7c5`/
  madera `#c79a62` con marcas ámbar). El color de tablero «Nocturno» de Ajustes pasa a llamarse «Del tema».
- Fondo: B brillo violeta arriba + rejilla de 40 px; C motas de papel.
- Clases base tematizadas: `.card` (B degradado y borde fino; C tinta y sombra desplazada), `.btn` (C pegatina
  redonda con tinta), `.btn-primary` (B lima con filo de luz y halo), `.chip`.

## Tipografía (`@fontsource`, OFL)
- B: **Chakra Petch** 500–700 (titulares, cifras, `GameButton` en mayúsculas) + **Inter Variable**.
- C: **Fraunces Variable** (titulares, cifras) + **Nunito Variable**. Space Grotesk se retiró.

## Iconos, entrenador y kit
- `RichIcon` (`src/ui/RichIcon.tsx`): desde dic. 2026, Fluent Emoji (MIT) para objetos y las piezas del tablero (cburnett)
  para las piezas y game-icons.net (CC BY 3.0) para los cofres, con acabado por tema en `ui/art/art.css`. Ver docs/iconos/referencias.md. `Icon` (trazo) sigue
  para controles pequeños.
- `Coach` dentro del marco del tema: B fondo con rejilla, contorno cian→magenta, aro de neón con arcos y piloto; C disco
  de papel con contorno de tinta, costura y sombra. Aro/piloto: lima/verde al acertar, magenta al corregir.
- Kit (`src/ui/game.tsx`, CSS `.g-*`): `GameButton` (B cara cortada con base 3D, rayado y destello; C pegatina con
  costura y barniz), `GlowBar`, `XpCounter`, `StarBadge`, `Chest` (contenido visible), `ComboBadge` (×N).

## Motor de feedback (`src/ui/juice.ts`)
- `juice(evento, { el, combo })`: `tap · correct · wrong · combo · xp · star · level · chest` → sonido (`sfx.ts`,
  Web Audio sintetizado: onda cuadrada en B, seno tipo marimba en C; el combo sube de tono), vibración
  (`lib/haptics.ts`: `light/success/error/heavy`) y animación del elemento (pop, shake, stamp/flash, bounce).
  `confetti()` (canvas-confetti, colores del tema) y `flyXp()` («+N XP» que vuela a `[data-xp-target]`).
- Respeta `prefers-reduced-motion` (sin animaciones ni confeti) y los ajustes «Sonidos (jugadas y premios)»
  (`jaque:sound`) y «Vibración» (`jaque:haptics`, nuevo; también lo respeta `buzz`).

---

# Historia: «Nocturno» (fase 6a de la transformación, 2026-12-14; sustituido)


Elegido por el usuario entre 3 propuestas (Eléctrico, Nocturno, Deportivo). Tokens en `src/index.css` (`@theme`).

## Color
- **Oscuro es la firma**: fondo `#14121f` (gray-900), tarjetas `#211e34` (gray-800), rampa de grises violácea.
  En claro la rampa se invierte (sin cambios de fase 0) y la lima se oscurece para dar 4,5:1.
- **Marca** (`brand`): lima `#c6f432` en oscuro con texto `#14121f` (`on-brand`); `#4d7300` en claro con texto blanco.
  `brand-field` (tarjeta héroe, onboarding): noche índigo `#1f1a3a` en ambos modos, texto blanco.
- **Magenta** (`coral`, nombre conservado): jaque, error, borrar — `#ff4d94` / `#c0175d`. Racha: `flame` naranja.
- **Un color por pilar**: `tactics` magenta, `endgames` cian, `strategy` ámbar, `calc` violeta, `middlegame` lima,
  `analysis` azul, `openings` verde (`--color-<pilar>`). Aplicados en 6b con `PILLAR_LOOK` (`lessons/look.ts`):
  glifo SVG por pilar (`swords`, `branches`, `crown`, `rook`, `bolt`, `analysis`, `lessons`) sobre fondo
  `pillarSoft(color)` (`color-mix` al 18 %, borde al 40 %); relleno sólido con texto `text-gray-900` (invierte en claro).
  **Texto** sobre `pillarSoft` → `pillarInk(color)` (el color puro no llega a 4,5:1). Brillo de héroe → `heroGlow(color)`
  (45 % claro / 28 % oscuro). Sobre un fondo vivo fijo (p. ej. `#ff4d94`), texto oscuro fijo `#14121f`, no `gray-900`.
- Tarjeta héroe: `bg-brand-field` + `radial-gradient` del color del pilar + glifo grande al 25 %; cifras en lima fija
  `#c6f432` (el campo es oscuro en ambos modos).

- **Tablero** (6c): «Nocturno» por defecto, lavanda `#ebe7f6` / violeta `#9284cb` (oscuro `#dcd6ee` / `#7666b6`);
  última jugada y selección en lima, jaque magenta. Alternativas en Ajustes: Pizarra, Madera, Mar (`data-board`).
- **Kit** (6c, `src/ui/kit.tsx`): `IconTabs` (pestañas de pantalla, color del pilar), `CoachSays` (estado/feedback),
  `HeroCard` (cifra principal de la pantalla), `GlyphTile` (glifo de cabecera). Usarlos en 6d en vez de chips y tarjetas
  sueltas. En 6d se añadió `SectionHead` (título de sección con glifo).
- **Medallas** (6d, `gamification/medals.tsx`): metal por escalón (bronce→diamante) con el glifo de la familia
  (`medalLook.ts`); el campo `icon` (emoji) de `lib/achievements.ts` ya no se pinta.
- **Niveles** (6d, `plan/levelLook.ts`): glifo, color y etiqueta corta por nivel (onboarding, prueba, repertorio).

## Tipografía
- Titulares y cifras (`font-display`, `.figure`): **Space Grotesk Variable** (300–700; los pesos 800–900 de las
  clases se quedan en 700). Texto (`font-sans`): **Inter Variable**. Autoalojadas con `@fontsource-variable`, OFL.

## Forma y movimiento
- Escala de 4 px; radios `--radius-sm` 12, `--radius-card` 20, `--radius-lg` 28. Botón «de juego» con canto
  `0 4px 0` que se hunde. Animaciones `rise`, `fade`, `pop` (150–360 ms); parpadeo del entrenador desactivado con
  `prefers-reduced-motion`.

## Entrenador (`src/ui/Coach.tsx`)
- Tres personajes originales elegibles en Ajustes → Apariencia (`src/ui/coachPrefs.ts`, `jaque:coach`, por defecto
  Vera): **Vera** (melena, gafas redondas, americana turquesa), **Marco** (canas y barba, índigo), **Alex** (rizos,
  gafas de pasta, naranja). Retrato de busto en SVG, estilo ilustración editorial, sin dependencias, 32–120 px.
- `mood` según la función: `explica` (palma abierta) · `piensa` (índice en la barbilla, cálculo/pregunta) ·
  `acierto` (pulgar) · `corrige` (serio y amable) · `pista` (índice arriba) · `celebra` (puño y confeti) ·
  `anima` (puño al pecho, racha en riesgo). Uso: `<Coach mood="pista" size={52} />`; `who` lo fija.
- La mascota del caballo (`Mascot.tsx`) se retiró.
