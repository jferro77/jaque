# Estado del proyecto

## Fase 0 — Andamiaje ✅ (2026-12-10)
Hecho:
- Node.js LTS (v26) instalado con winget.
- Vite 8 + React 19 + TypeScript + Tailwind 4 + vite-plugin-pwa (manifest en español, `autoUpdate`).
- Lint con oxlint (lo trae la plantilla de Vite; sustituye a ESLint).
- Vitest configurado dentro de `vite.config.ts`; test de ejemplo en `src/lib/levels.test.ts`.
- `src/lib/levels.ts`: los 5 niveles por rating de `PLAN.md`.
- `npm test`, `npm run lint` y `npm run build` pasan.

Decisiones:
- Nombre provisional del paquete/app: `jaque` / "Jaque".
- Icono PWA provisional: `public/favicon.svg` (sustituir en Fase 7 por iconos PNG 192/512).

## Siguiente: Fase 1 — Investigación y datos
Ver `PLAN.md` § Fase 1.
