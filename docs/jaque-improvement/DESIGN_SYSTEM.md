# Sistema de diseño — «Nocturno» (definitivo desde la fase 6a, 2026-12-14)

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
