# Plan — App para aprender ajedrez (nombre provisional: "Jaque")

Objetivo: app gratuita (web + móvil) con cuenta y sincronización, cursos de altísima calidad,
nivel elegible, conexión con Lichess / Chess.com para personalizar, personalización de
aperturas sin romper la base, y gamificación tipo Duolingo (racha, XP, notificaciones).

---

## 1. Decisiones técnicas (cerradas, no re-debatir en cada fase)

| Pieza | Elección | Motivo |
|---|---|---|
| App | **React + Vite + TypeScript**, PWA | Un solo código para PC y móvil |
| Móvil nativo | **Capacitor** (Android/iOS) envolviendo la PWA | Notificaciones locales fiables, tiendas |
| Estilos | Tailwind CSS | Rápido y consistente |
| Lógica ajedrez | `chess.js` | Estándar, MIT |
| Tablero | `react-chessboard` (MIT) o `chessground` (GPL, el de Lichess) | Si la app es open source, chessground es mejor |
| Motor | **Stockfish WASM** en Web Worker | Análisis en el dispositivo, gratis |
| Finales | API de tablebases de Lichess | Gratis, sin descargar GBs |
| Backend / cuentas | **Supabase** (plan gratis): auth email + Google, Postgres, RLS | Cuenta y sync entre dispositivos |
| Datos offline | IndexedDB (Dexie) + sync con Supabase | Funciona sin conexión |
| Repetición espaciada | **FSRS** (`ts-fsrs`) | Mejor que SM-2; como el MoveTrainer de Chessable |
| Hosting | Cloudflare Pages o Vercel (gratis) | |
| Licencia | Open source (GPL-3) | Permite Stockfish + chessground sin problemas |

**Portabilidad de datos:** exportar/importar todo el progreso en JSON + borrar cuenta (RGPD).

**Coste "todo gratis":** web/PWA y Android gratis salvo la cuota única de Google Play (25 $).
iOS en App Store exige 99 $/año; alternativa gratis: PWA instalada en iPhone (push desde iOS 16.4).

## 2. Fuentes de datos (gratuitas y con licencia libre)

- **Puzzles:** base de puzzles de Lichess (CC0, ~5 M, con rating y temas) → filtrar a ~50–100 k bien repartidos por rating y tema.
- **Aperturas:** `lichess-org/chess-openings` (CC0, ECO + nombres + PGN).
- **Partidas de usuario:** API de Lichess (OAuth o usuario público) y API pública de Chess.com (`/pub/player/{user}/games/archives`, solo usuario, sin login).
- **Partidas clásicas:** partidas de maestros históricos (las partidas no tienen copyright) para ejemplos de estrategia.

## 3. Referencias pedagógicas (estructura e ideas, NO copiar texto)

Los libros tienen copyright: se usan para diseñar el temario y los conceptos; los textos y
explicaciones de la app se redactan de forma original.

- **Base de progresión:** Método de los Pasos (Steps Method, Brunia/van Wijgerden) y la serie de Yusupov (azul/naranja/verde).
- **Táctica:** Chess Tactics for Champions (Polgar), 1001 Chess Exercises (Weteschnik/Neiman), Woodpecker Method (Smith/Tikkanen: repetición en ciclos).
- **Estrategia:** Silman (Reassess Your Chess: desequilibrios), Nimzowitsch (Mi sistema), Logical Chess (Chernev), Pawn Structure Chess (Soltis), Aagaard (Excelling at…).
- **Finales:** Silman's Complete Endgame Course (por niveles de rating), De La Villa (100 finales que hay que saber), Dvoretsky (para nivel alto).
- **Cálculo y pensamiento:** Kotov (Piense como un gran maestro), Aagaard (Calculation), Heisman (Seeing/blunder check).
- **Apps:** Chessable (FSRS/MoveTrainer), Lichess (Practice, Puzzle Storm/Streak, Learn), Chess.com (lecciones, Game Review), Aimchess (perfil de debilidades a partir de tus partidas), ChessTempo (puzzles por tema), Listudy, Duolingo (racha, congeladores, ligas, notificaciones), ChessKid (gamificación para principiantes).

## 4. Diseño del producto

**Niveles (elegibles o por test de colocación / rating importado):**
1. Iniciación (0–800) · 2. Club bajo (800–1200) · 3. Club (1200–1600) · 4. Avanzado (1600–2000) · 5. Experto (2000+)

**Pilares del curso por nivel** (núcleo fijo, no personalizable):
Táctica · Cálculo · Finales · Estrategia/estructuras · Medio juego típico · Análisis de partidas propias.

**Personalizable (sin romper la base):**
- Repertorio de aperturas: el sistema propone 2–3 opciones sanas por nivel (p. ej. con blancas: Italiana / Londres / Española; contra 1.e4: Caro-Kann / Siciliana / 1…e5) y el usuario elige. Lo que cambia es *qué* apertura, no la calidad ni el resto del temario.
- Peso relativo de pilares (dentro de límites), duración de la sesión diaria (5/10/20 min), objetivos.

**Personalización con datos:**
- Importa las últimas N partidas → Stockfish en worker → clasifica errores por fase (apertura/medio/final), tema táctico, tiempo, estructuras → "perfil de debilidades" (estilo Aimchess).
- El plan diario prioriza lecciones y puzzles de esos temas; las desviaciones de tu repertorio en partidas reales se vuelven tarjetas de repaso.

**Tipos de lección:** explicación interactiva (tablero + texto paso a paso) → "adivina la jugada" → ejercicios → repaso espaciado. Formato de contenido en JSON (+PGN) con un esquema único.

**Gamificación:** racha diaria con congeladores, XP, objetivo diario, puzzle del día, logros, Puzzle Rush/Streak, ligas semanales (más adelante). Notificaciones: recordatorio de racha, puzzle diario, repasos pendientes (Capacitor Local Notifications + Web Push).

## 5. Fases

Cada fase = **una sesión nueva** (contexto limpio). Al terminar, la sesión actualiza
`docs/STATUS.md` (qué hecho, qué pendiente, decisiones nuevas). La siguiente sesión solo lee
`CLAUDE.md`, `PLAN.md` (sección de su fase) y `docs/STATUS.md`. Así no se arrastra contexto.

### Fase 0 — Andamiaje (pequeña)
- `git init`, proyecto Vite+React+TS+Tailwind, PWA, ESLint, Vitest.
- `CLAUDE.md` corto con convenciones (estructura de carpetas, comandos, reglas: textos en español, contenido original).
- `docs/STATUS.md`.
- **Hecho cuando:** `npm run dev` y `npm test` funcionan.

### Fase 1 — Investigación y datos
- Usar la skill `deep-research` para sintetizar libros/apps → `docs/curriculum.md`: temario por nivel y pilar, lista de lecciones (título, objetivos, conceptos, posiciones ejemplo), y repertorios propuestos por nivel.
- Script en `scripts/` que descarga y filtra la base de puzzles de Lichess y las aperturas → `public/data/` (ficheros pequeños, por tema/rating).
- Descargar Stockfish WASM (paquete npm oficial `stockfish`).
- **Hecho cuando:** existe `docs/curriculum.md` completo y los datos filtrados están en el repo.

### Fase 2 — Núcleo de ajedrez
- Tablero, movimientos legales, Stockfish en worker, entrenador de puzzles (por tema y rating, con rating Glicko propio del usuario), repetición FSRS, entrenador de aperturas (MoveTrainer), visor de lecciones según el esquema JSON.
- Tests de la lógica.
- **Hecho cuando:** se puede resolver puzzles, entrenar una apertura y reproducir una lección de ejemplo.

### Fase 3 — Cuentas, sincronización e integraciones
- Supabase: auth, tablas (perfil, progreso, tarjetas FSRS, racha, ajustes), RLS, sync offline-first.
- Exportar/importar/borrar datos.
- Conectar Lichess (OAuth PKCE) y Chess.com (usuario) → importar partidas y rating → nivel sugerido.
- **Hecho cuando:** dos dispositivos con la misma cuenta ven el mismo progreso.

### Fase 4 — Personalización
- Test de colocación, análisis de partidas importadas, perfil de debilidades, generador del plan diario, elección de repertorio dentro de las opciones del nivel.
- **Informe detallado de tus partidas** (Lichess y Chess.com; la API pública de Chess.com no da su clasificación de jugadas, así que se calcula con Stockfish en local):
  - **Revisión de partida al estilo Chess.com Game Review** (mismas categorías y experiencia; algoritmo propio basado en probabilidad de victoria, el de Chess.com es privado; iconos y textos propios, sin su marca): Brillante, Gran jugada, Mejor, Excelente, Buena, Teoría, Imprecisión, Error, Oportunidad perdida, Error grave; precisión % por jugador, rendimiento estimado de la partida, gráfico de evaluación, momentos clave, explicación en lenguaje natural de cada error y la mejor alternativa, y botón "Reintentar errores".
  - Ideas de otras apps: Aimchess (radar de habilidades: apertura, táctica, finales, aprovechar ventaja, recursos defensivos, gestión del tiempo, con entrenamiento diario sacado de tus partidas), Lichess ("Aprende de tus errores", insights), Chess.com Insights (estadísticas por apertura/fase/hora), OpeningTree/Chessbook (árbol de tu repertorio real con resultados y desviaciones), DecodeChess (explicaciones de por qué una jugada es buena o mala), Maia/Noctie (bot que juega como un humano de tu nivel para practicar posiciones de tus partidas).
  - **Puzzles personalizados de tus propios errores**: cada error grave u oportunidad perdida se convierte en un ejercicio con repaso FSRS.
  - Galería de tus brillantes (con tablero para revivirlas), tu mejor partida (precisión más alta / más brillantes), récords.
  - En qué fallas: errores por fase, por tema táctico (horquillas no vistas, piezas colgadas…), por apertura, por control de tiempo y apuros de reloj, conversión de ventajas, finales.
  - Evolución en el tiempo (precisión, rating, temas mejorados) y enlace directo de cada debilidad a lecciones y puzzles.
  - Análisis por lotes en un Web Worker, con progreso, resultados guardados (no se reanaliza) y límite configurable de partidas.
- **Hecho cuando:** con un usuario real de Lichess sale un plan coherente.

### Fase 5 — Contenido de los cursos (la más grande, partir en sub-sesiones)
- 5a Iniciación · 5b Club bajo · 5c Club · 5d Avanzado · 5e Experto · 5f Repertorios de aperturas.
- Cada sub-sesión redacta las lecciones de su nivel siguiendo `docs/curriculum.md` y el esquema JSON, **verificando cada jugada y evaluación con Stockfish/chess.js** mediante un script validador (ninguna lección entra si el validador falla).
- **Hecho cuando:** el validador pasa y cada lección tiene explicación + ejercicios.

### Fase 6 — Gamificación y notificaciones
- Racha, congeladores, XP, logros, puzzle del día, Puzzle Rush, notificaciones (web push + Capacitor local).

### Fase 7 — Interfaz y pulido
- Leer `guide(topic: design)` antes; diseño propio, modo oscuro, responsive móvil/PC, animaciones, accesibilidad, onboarding.

### Fase 8 — Empaquetado, QA y despliegue
- Capacitor Android (y iOS si se quiere pagar la cuenta), deploy web gratis, `/code-review`, pruebas en el navegador.

## 6. Ahorro de tokens

- Una sesión por fase (o sub-fase), contexto limpio; solo leer los docs necesarios.
- Opus para fases 0–4 y 7 (arquitectura/diseño); **Sonnet para la fase 5** (redacción masiva), con un validador automático que garantiza la corrección ajedrecística en vez de revisar a mano.
- No pegar ficheros grandes de datos en el chat: scripts que los procesan.
- `CLAUDE.md` breve; los detalles viven en `docs/`.

## 7. Prompt para lanzar cada fase

```
Trabaja en la Fase N del proyecto en C:\Programacion\Aprender ajedrez.
Lee CLAUDE.md, la sección "Fase N" de PLAN.md y docs/STATUS.md; nada más salvo lo que necesites.
Cumple el criterio "Hecho cuando". Al acabar, actualiza docs/STATUS.md (hecho, pendiente,
decisiones) y haz commit. No empieces la fase siguiente.
```
