# Siguiente sesión

## Etapa «Mejora continua» — estado (2026-12-20)
**Plan I1–I13 completo y auditado** (A1: I1–I7; A2: I8–I13, `MODIFIED_SCOPE_AUDIT.md`). Todas las propuestas
aprobadas (NEW-001…007, NEW-009…015, NEW-020, MEJ-001…012) están «Verificada». No queda nada aprobado sin
implementar: la siguiente sesión solo hace algo si el usuario aprueba algo nuevo o pide contenido (p. ej. más
partidas de Maestros, hasta ~30; más datos del explorador con `npm run data:explorer -- --mb=…`).

Pistas para cambios futuros: vista nueva → `e2e/views.spec.ts`; datos en `public/data/` sin conexión →
`account/offline.ts`; tabla Dexie solo local → `lib/backup.ts`; flujos de I8–I13 en `e2e/improve.spec.ts`. Dos
servidores de desarrollo a la vez: `npx vite --port 5188 --strictPort --bypass-lock`.

### Pendiente del usuario (etapa «Mejora continua»)
- Android real (Poco F3): velocidad y memoria del rival «Humano» (Maia corre en el hilo principal; ≈50 ms por jugada
  en escritorio, sin medir en móvil) y que las redes (+6,4 MB en la APK) cargan sin conexión.
- Voz (NEW-012): la WebView de Android no tiene `speechSynthesis`, así que en la APK no hay altavoz. Decidir si se
  añade un plugin nativo de TTS (p. ej. `@capacitor-community/text-to-speech`); en la web, probar con la voz del móvil.
- Contraste anterior a I8 sin tocar: «por aprender» del héroe de Aperturas (1,6:1 en claro), «Nueva» a 11 px y el
  contador «1» de `lessons/visual.tsx`.

**Etapa 1 terminada. Aprobadas** NEW-001…007, NEW-009…015, NEW-020 (con modificaciones, `FEATURE_IDEAS.md` §10
al final) y MEJ-001…012; **rechazada** NEW-008; grupo D sin decisión (no implementar). Plan por sesiones en
`MASTER_PLAN.md`. No implementar nada que no esté «Aprobada».

Al empezar la próxima sesión:
1. Leer este fichero → `APPROVAL_BACKLOG.md` (qué está aprobado) → la ficha de cada ID aprobado en `FEATURE_IDEAS.md`.
2. **No** repetir la investigación (`COMPETITIVE_RESEARCH.md` la recoge con fuentes). Solo ampliar si el usuario pide
   «investiga más NEW-xxx», añadiendo una sección fechada.
3. Si hay aprobaciones: anotarlas en el historial del backlog con las palabras del usuario, pasar a «En
   implementación», planificar (dependencias en `FEATURE_IDEAS.md` § 8: NEW-001 antes que NEW-002 y NEW-003), y
   registrar cada entrega en `IMPLEMENTATION_LOG.md`. Al terminar, auditoría selectiva en `MODIFIED_SCOPE_AUDIT.md`.
4. Si no hay aprobaciones: no implementar nada.

Pistas técnicas ya comprobadas para implementar (ahorran exploración):
- Motor: `features/engine/engine.ts` (`play(fen, skill)` usa `Skill Level`; `analyse` admite `multipv`).
- Jugar posiciones: `features/review/PlayVsEngine.tsx` (vista `play` en `lib/route.ts`, solo con FEN; se abre desde
  `GameReviewView.tsx:239`). Navegación: `App.tsx:50-58`.
- Tipos de paso de lección: `content/schema.ts` (`explain`, `demo`, `guess`, `quiz`); validador `scripts/validate-content.ts`.
- Errores de partidas: `analysisQueue.ts:333-345` (`db.mistakes`, tarjetas FSRS, `findDeviation` solo para desvíos propios).
- Maestría por tema: `lib/learning.ts` (`themeMastery`). Habilidad «Aprovechar ventaja»: `lib/insights.ts`.

## Pendiente del usuario (fuera del código, de la transformación anterior)
- Pruebas reales (JQ-014): login real (enlace mágico y Google), sync entre dos dispositivos, avisos push.
- Android (Poco F3): APK instalado pero no visto en pantalla; JQ-012 (pausa por batería tras recargar), JQ-010
  («Analizar todas» con la pantalla apagada), memoria del motor (JQ-011).
- (Hechos según `docs/STATUS.md`: logo nuevo, migración 0007 aplicada, `send-reminders` redesplegada, web publicada.)

## Limitaciones conocidas
- Inglés incompleto (JQ-015): lecciones (1/242), repertorios, avisos de `send-reminders`.
- `npm audit` de desarrollo: 9 avisos sin arreglo compatible (JQ-035). Producción: 0.
- Revisiones de partidas guardadas antes de la fase 4 siguen diciendo «Mejor» con mate en contra.
- Puzzles: 67 posiciones repetidas (no se regeneran para no romper el puzzle del día ni el repaso).
- Validador con profundidad 14 no determinista: si una lección no tocada falla por pocos cp, `--only=… --depth=18`.
- El campo `icon` (emoji) de `lib/achievements.ts` sigue en los datos sin pintarse.

**Ojo**: `docs/auditoria-2026-12-14.md` y `docs/iconos/final.png` siguen sin seguimiento; son del usuario: no
borrarlos ni incluirlos en commits salvo que lo pida.
