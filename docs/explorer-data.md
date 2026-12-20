# Estadísticas de apertura (NEW-015): fuente y licencia

Datos: `public/data/explorer/n<nivel>.json` (uno por nivel de Jaque), generados con
`npm run data:explorer` (`scripts/build-explorer.ts`, lógica en `scripts/lib/explorer.ts`). El cliente solo lee
estos ficheros estáticos: no hay llamadas en tiempo real.

## Fuente
1. **API del explorador de Lichess** (preferida): el script la prueba con una sola petición. El 2026-12-20 respondía
   **HTTP 401** sin sesión (ahora exige estar autenticado), así que no se usa: no metemos tokens personales en un
   script del repositorio.
2. **Base abierta de partidas de Lichess** (la usada): <https://database.lichess.org/>, licencia **CC0** (dominio
   público). El script descarga los primeros `--mb` MB (por defecto 1200) del fichero del mes (`--month`, por
   defecto 2026-11) a `.cache/` (en `.gitignore`) y lo procesa en streaming (`zlib.createZstdDecompress` de Node).
   La muestra son las primeras partidas del mes, no una muestra aleatoria.

## Qué se calcula
- Partidas **blitz, rápidas y clásicas** (sin bala), por la **media de rating** de los dos jugadores.
- Franja por nivel (se solapan): N1 600–1300, N2 1000–1500, N3 1300–1800, N4 1600–2100, N5 1900–2600.
- Para cada posición de los 30 repertorios de `src/content/repertoires/` del nivel, y **un paso más** fuera de
  ellos (así hay datos de los huecos del repertorio), las jugadas más jugadas: `[san, partidas, victorias blancas,
  tablas]`. Hasta 6 jugadas con ≥ 1 % y ≥ 3 partidas, y siempre la del repertorio. Posiciones con < 20 partidas no
  se guardan.
- Se sigue el **orden de jugadas** de cada partida (como un árbol): una partida que llega a la misma posición por
  otro orden no cuenta. La clave en el JSON es la posición (FEN sin contadores), así que dos líneas del repertorio que
  transponen se suman.

## Interfaz
- Aperturas → entrenar una línea: barra victorias/tablas/derrotas (vista por tu color) de la última jugada y la
  corona con la más jugada por personas en esa posición.
- «Te juegan y no lo tienes»: barra de cómo te va contra esa respuesta y la contestación más jugada; al «Añadir
  respuesta», las 3 contestaciones humanas más jugadas (se pueden tocar para elegirlas).
- Sin conexión: caché `jaque-data` del service worker y «Descargar todo» (`account/offline.ts`).
- Crédito en Cuenta → Acerca de.

## Volver a generar
```
npm run data:explorer -- --month=2026-11 --mb=1200
```
