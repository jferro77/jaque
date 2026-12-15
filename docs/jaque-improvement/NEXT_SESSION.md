# Siguiente sesión

**Fase completada**: 6d (Progreso, Logros, Cuenta/Ajustes, Onboarding y selector de temas), 2026-12-15. Detalle en
`PROGRESS.md`. Base: 336 tests (+1 fichero en vivo saltado), lint 0, build ✅.

**Siguiente tarea concreta: Fase 7 — Seguridad, rendimiento y accesibilidad** (orden: 6d ✅ → **7** → 8; ver
`MASTER_PLAN.md`, Fase 7).
1. `git status`. CSP (`index.html`/cabeceras), RLS y funciones de Supabase (`supabase/`), `npm audit`.
2. Privacidad/RGPD: textos de `PrivacyPage` solo en español (JQ-015), revisar qué se guarda y se envía.
3. Memoria del motor (JQ-011, medir), `scripts/a11y-audit.js` y **contraste de la paleta «Nocturno»** en claro y
   oscuro: en especial el texto sobre `pillarSoft(...)` de las losetas nuevas (temas de Puzzles, niveles del onboarding,
   píldoras de bienvenida) y el gris de las medallas bloqueadas.
4. Cerrar: documentos de esta carpeta, sección corta en `docs/STATUS.md`, commit.

**Pendiente de 6d** (no bloquea): ver medallas desbloqueadas (metal + glifo oscuro) y el aviso «¡Logro desbloqueado!»
con medalla; la prueba de nivel por dentro y su resultado (`HeroCard` del nivel); el repertorio con `IconTabs` de
niveles (5 pestañas, ¿caben en 375 px?); Progreso/Logros/Ajustes en escritorio. `DailyPuzzle`, `TodayCard`,
`StreakCalendar` y `PuzzleRun` no se tocaron en 6d (ya en 6b/6c). El campo `icon` (emoji) de `lib/achievements.ts`
sigue en los datos sin pintarse: se puede quitar cuando convenga. En la vista previa se recorrió el onboarding (mismo
nivel 1 y objetivo 50 que había) y el tema quedó en «claro» como estaba.

**Pendiente de 6c** (no bloquea): ver con partidas reales la lista (`GameRow` con iconos), el resumen con `Coach` y las
pestañas «Tus puntos débiles», «Tus aperturas» y «Estudia a un rival» por dentro; fin de un reto con récord; repaso de
aperturas con un fallo. `MistakeTrainer` y `PlayVsEngine` no se tocaron.

**Decisión del usuario pendiente**: logo/icono de la app — ¿usar `docs/iconos/final.png`? (hoy `ui/logo.png` y los
iconos de `scripts/make-icons.ts`). Preguntarlo; si dice que sí, regenerar iconos (PWA y Android) en la fase en curso (sigue sin respuesta en 6d).

**Pendiente de 6b** (no bloquea): ver «Tu plan de hoy» con tareas hechas y el plan terminado (necesita XP real del
día) y la tarjeta «Nivel completado» de Lecciones; el glifo `swords` es sencillo, revisar a 20–24 px en un móvil real.


**Pendiente de la Fase 5** (no bloquea): ver en la app 0 XP por fallo rápido (< 3 s) y el plan rehecho a mitad del
día; recorrer la prueba de nivel y la primera lección/puzzle hasta el final; conectar una cuenta real.

**Pendiente de la Fase 4** (no bloquea): ver en la app la clase «Inevitable» y los consejos del rival; medir la
memoria tras cerrar el motor; aviso de JQ-010 y, si molesta, servicio en primer plano en Android.

**Ojo con el validador**: con profundidad 14 el motor no es determinista entre ejecuciones. Si una lección no tocada
falla por pocos cp, comprobar con `--only=… --depth=18`.

**Para la Fase 8**: modo claro revisado pantalla a pantalla en escritorio y móvil.

**Pendiente de fases anteriores** (no bloquea): Fase 1: PWA sin conexión y aviso de versión nueva; JQ-012 en el Poco
F3; JQ-014 (login real y dos dispositivos). Fase 2: triple repetición contra el motor. Fase 3: quiz con distractores
y notas N4–N5 sin ver en la app.

**Ojo**: `docs/auditoria-2026-12-14.md` y `docs/iconos/final.png` siguen sin seguimiento; son del usuario: no
borrarlos ni incluirlos en commits salvo que lo pida.
