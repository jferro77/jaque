# Incidencias

Estados: **abierta** (confirmada) · **por verificar** (viene de la auditoría y no consta arreglada; comprobar antes de
tocar) · **corregida, sin verificar** · **cerrada** (corregida y verificada) · **bloqueo externo** · **riesgo**.
Gravedad: crítica / alta / media / baja. Entre paréntesis, el id de `docs/auditoria-2026-12-14.md` si viene de ahí.
Las incidencias de la auditoría ya cerradas (A-02, A-03, M-01…M-17 salvo lo indicado, B-01…B-07, B-10…B-12) están en
`docs/STATUS.md` y no se repiten aquí.

| Id | Gravedad | Fase | Estado | Problema | Dónde | Solución prevista |
|---|---|---|---|---|---|---|
| JQ-001 (A-04) | alta | 3 | abierta | 71 de 242 lecciones sin ejercicio de tablero (`guess`); crece con el nivel: N1 3, N2 9, N3 17, N4 22, N5 20 (medido 14-12) | `src/content/lessons/` | ≥ 2 ejercicios de tablero o quiz con `fen` por lección; validar con Stockfish |
| JQ-002 (A-01) | media | 3 | abierta (mejorada) | La correcta sigue siendo la opción estrictamente más larga en 190 de 473 quiz (40 %; era 90 %). El validador ya avisa si > 1,3× | lecciones, `lib/lessonRules.ts` | Reescribir distractores por lotes; bajar el umbral si procede |
| JQ-003 (M-07) | media | 3 | abierta | Repertorios sin notas por jugada clave; ideas automáticas | `src/content/repertoires/` | Campo nuevo de notas por ply + validación |
| JQ-004 (M-08) | media | 3 | abierta | Repertorio de Iniciación con 13–15 líneas largas (Dos Caballos con …Ca5) | repertorio N1 | 3–4 líneas cortas con su porqué |
| JQ-005 (B-08) | baja | 2 | por verificar | 3 posiciones de puzzle repetidas con distinto id; 592 puzzles con rating fuera de su franja | `public/data/puzzles`, `scripts/fetch-puzzles.ts` | Deduplicar por FEN; decidir si la franja es nominal |
| JQ-006 (B-09) | baja | 4 | por verificar | «Estudia a un rival» afirma «casi siempre abre 1.e4» sin mínimo de partidas | `features/review/ScoutView.tsx` | Mínimo 8–10 partidas con ese color |
| JQ-007 (B-13) | baja | 5 | por verificar | Fallo con jugada al azar da 2 XP y mantiene la racha | `lib/xp.ts` | 0 XP si < 3 s |
| JQ-008 (B-14) | media | 2/6 | por verificar | > 60 temas en el selector de puzzles, recuentos de miles, mates raros | Puzzles | Agrupar y destacar 10 comunes |
| JQ-009 (E-05) | baja | 4 | por verificar | Con mate en contra, cualquier jugada sale «Mejor» | `lib/review.ts` | Clase «Inevitable»/sin clase |
| JQ-010 | media | 4 | abierta | Android congela la WebView en segundo plano: «Analizar todas» no avanza | Android, `review/analysisQueue.ts` | Avisar «con la app abierta» o servicio en primer plano |
| JQ-011 | baja | 7 | abierta | El motor del tablero de análisis (`getEngine()`) sigue vivo toda la sesión (~160 MB) | `features/engine/engine.ts` | Cerrarlo al salir de esas pantallas |
| JQ-012 | baja | 1 | corregida, sin verificar en Android | Si se recarga con el análisis pausado por batería, se pierde el motivo de la pausa | `review/analysisQueue.ts`, `lib/analyzeAll.ts` | Motivo guardado en `localStorage` (`jaque:analyzeAllBattery`, como el estado, no sincronizado) y traducido al mostrarlo; al abrir, si ya carga, se reanuda. Test de lectura/escritura. Falta verlo en el Poco F3 |
| JQ-013 | alta | 6 | abierta | Mascota del caballo: el usuario quiere eliminarla y sustituirla por un entrenador propio | `src/ui/Mascot.tsx`, `home/CoachGreeting.tsx`, `lessons/visual.tsx` | Componente `Coach` nuevo con expresiones (ver `DESIGN_SYSTEM.md`) |
| JQ-014 | — | 1 | bloqueo externo | Nunca probados: login real (enlace mágico, Google), sync entre dos dispositivos reales, push reales | Supabase | Pedir al usuario la prueba con dos dispositivos. Fase 1: los conflictos de JQ-018 quedan cubiertos con tests de dos bases locales contra un remoto en memoria; sigue sin probarse con Supabase real |
| JQ-015 | media | 7 | abierta | Inglés incompleto: 1/242 lecciones, repertorios, privacidad y `send-reminders` solo en español | i18n, contenido | Fuera del alcance salvo privacidad (RGPD) |
| JQ-016 | baja | 5 | abierta | Si el nivel cambia a mitad del día, el plan se rehace y su celebración no sale ese día | `features/plan/todayPlan.ts` | Conservar el progreso del día al rehacer |
| JQ-017 | baja | 6 | abierta | Diseño actual percibido como aburrido (petición del usuario): paleta azul/gris, Nunito, sombras planas | `src/index.css`, toda la UI | Nueva identidad (fase 6) |
| JQ-018 | alta | 1 | cerrada (tests) | «Gana el registro más reciente entero» perdía progreso en 3 casos reales con dos dispositivos: un fallo de repaso FSRS lo borraba un «bien» posterior del otro; el plan de hoy que se estaba haciendo lo sustituía el que el otro generaba al abrirse; un logro tomaba la fecha más tardía | `lib/syncSpecs.ts`, `lib/sync.ts`, `lib/backup.ts` | `mergeCard` (vence antes), `mergeSetting` (solo `dayPlan`: mismo día/nivel/minutos → el primero), `mergeAchievement` (fecha más antigua); `merge` solo si el remoto también cambió; las copias no fusionan tarjetas. Revisión por `Spec` en `PROGRESS.md`. 5 tests nuevos |
| JQ-019 | baja | 1 | cerrada | La prueba de nivel y «Tu repertorio» dejaban en la pestaña del navegador el título genérico de Inicio | `src/App.tsx` | Título propio por pantalla (`OWN_TITLE`); el e2e de vistas comprueba «… · Jaque» en todas salvo Inicio |
