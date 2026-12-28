# Jaque — app para aprender ajedrez

Plan completo y decisiones técnicas: `PLAN.md` (lee solo la sección de tu fase).
Estado actual: `docs/STATUS.md` (léelo al empezar; actualízalo al terminar).

## Comandos
- `npm run dev` — servidor de desarrollo
- `npm test` — tests (Vitest)
- `npm run lint` — oxlint
- `npm run build` — typecheck + build (genera PWA en `dist/`)

Node se instaló con winget; si `node` no se encuentra en una shell, recarga el PATH:
`$env:Path = [Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User")`

## Estructura
- `src/features/<área>/` — pantallas y componentes por área (puzzles, aperturas, lecciones, cuenta…)
- `src/lib/` — lógica pura (ajedrez, FSRS, niveles, sync); con tests `*.test.ts` al lado
- `src/content/` — lecciones en JSON (esquema único, validado por script)
- `public/data/` — datos estáticos filtrados (puzzles, aperturas)
- `scripts/` — descarga/filtrado de datos y validador de contenido
- `docs/` — investigación, temario, estado

## Reglas
- Español como idioma fuente + traducciones: los textos de la interfaz se escriben en español dentro de `t('…')`
  (`src/i18n/`) y se traducen en `src/i18n/en/`; las lecciones traducidas van en `src/content/lessons-<idioma>/`.
- Contenido de cursos original: los libros se usan como referencia, nunca se copia su texto.
- Toda jugada/evaluación de una lección debe pasar el validador (chess.js + Stockfish).
- No pegar ficheros de datos grandes en el chat: procesarlos con scripts.
- **Siempre, en todo lo que se añada**: al final, revisar que no falla y que no rompe lo que ya había, optimizarlo y explicarlo
  en el tutorial (`src/features/tour/steps.ts`). En un plan por fases, son las últimas fases.
- Una fase por sesión; al terminar, actualizar `docs/STATUS.md` y hacer commit.
