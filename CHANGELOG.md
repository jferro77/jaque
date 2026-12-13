# Cambios

## 1.0.0 — 2026-12-13

Primera versión estable, tras una auditoría completa (36 hallazgos) corregida en cinco fases. Detalle en
`docs/STATUS.md` (secciones «Auditoría — Fase 1» a «Fase 5»).

### Fase 1 — Datos, legal y errores
- Importar una copia fusiona con tus datos en vez de borrarlos (ya no vacía la nube).
- Pantalla de error por vista («Algo ha fallado en esta pantalla») sin perder el menú.
- Licencia GPL-3.0, política de privacidad en la app y en `privacidad.html`.
- Cuota por usuario en Supabase (filas y tamaño) con aviso en español.

### Fase 2 — Cargas y sincronización
- Avisos con salida en vez de «Cargando…» eterno (partidas borradas, sin red, temas o lecciones inexistentes).
- Premios de XP en cola: dos a la vez ya no se pisan.
- Sincronización incremental (solo lo que cambió) y rating de puzzles rehecho si jugaste en dos dispositivos.
- Atrás funciona paso a paso en la introducción; avisos sin duplicar; sin alarmas exactas en Android.

### Fase 3 — Cuentas y claridad
- Conectar Lichess/Chess.com valida el usuario y explica los errores en español.
- Cifras de nivel coherentes entre Inicio y Puzzles.
- Diálogos de confirmación propios y accesibles; borrar datos del dispositivo explica qué pasa.
- Los quiz del nivel 1 explican por qué falla cada opción, y dan XP.

### Fase 4 — Accesibilidad y rendimiento
- Tablero con teclado («Escribe tu jugada», en español o inglés) y descripción para lectores de pantalla.
- Contraste ≥ 4,5:1 y texto ≥ 12 px en toda la interfaz.
- Precache del armazón (de 4,3 MB a 1 MB) y «Descargar todo para usar sin conexión».
- JS inicial dividido (de 1.022 KB a 588 KB); pruebas E2E con Playwright; registro de errores anónimo.

### Fase 5 — Pulido final
- Las flechas ← → de Análisis y Revisión ya no actúan al escribir en un campo ni con Ctrl/Alt/Meta.
- Datos guardados corruptos en el navegador ya no rompen la app (`readJson`).
- Android: sin copias de seguridad de Google (el token de sesión no sale del móvil).
- Lint sin avisos; «prueba de nivel» en toda la interfaz; versión visible en Cuenta › Acerca de.
