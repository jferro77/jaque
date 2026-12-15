# Siguiente sesión

**La transformación integral (fases 0–8) está terminada** (2026-12-15). Detalle en `PROGRESS.md`; pruebas en
`TEST_RESULTS.md`. Estado final: 337 tests (+2 saltados), lint 0, build ✅, e2e 32/32, a11y 0 fallos en las pantallas
auditadas y en el onboarding. No hay una fase siguiente planificada: lo que quede se abre como tarea nueva.

## Depende del usuario (fuera del código)
1. **Supabase**: aplicar `supabase/migrations/0007_harden_functions.sql` en el SQL Editor (`docs/supabase.md` § 9) y
   redeplegar `send-reminders` (`supabase functions deploy send-reminders --no-verify-jwt`). No se tocó producción.
2. **Logo/icono**: ¿usar `docs/iconos/final.png`? Hoy siguen `ui/logo.png` y los iconos de `scripts/make-icons.ts`.
   Si dice que sí: regenerar iconos PWA y Android con ese fichero (sin respuesta desde la 6a).
3. **Pruebas reales (JQ-014)**: login real (enlace mágico y Google), sync entre dos dispositivos, avisos push.
4. **Android (Poco F3)**: JQ-012 (motivo de pausa por batería tras recargar), JQ-010 («Analizar todas» con la pantalla
   apagada), memoria del motor (JQ-011: `adb shell dumpsys meminfo app.jaque` antes/después de salir de Análisis y
   esperar > 60 s; en Chrome, Administrador de tareas: debe bajar ~160 MB), glifo `swords` a 20–24 px.
5. **No desplegado**: nada de las fases 0–8 se ha publicado desde aquí.

## Limitaciones conocidas
- Inglés incompleto (JQ-015): lecciones (1/242), repertorios, `public/privacidad.html` y avisos de `send-reminders`.
- `npm audit` de desarrollo: 9 avisos sin arreglo compatible (JQ-035); revisar al actualizar `@capacitor/cli` y
  `vite-plugin-pwa`. Producción: 0.
- Revisiones de partidas guardadas antes de la fase 4 siguen diciendo «Mejor» con mate en contra (no se rehacen).
- Puzzles: 67 posiciones repetidas en los datos actuales (no se regeneran para no romper el puzzle del día ni el repaso).
- Validador con profundidad 14 no determinista: si una lección no tocada falla por pocos cp, `--only=… --depth=18`.
- El campo `icon` (emoji) de `lib/achievements.ts` sigue en los datos sin pintarse; se puede quitar.

## Sin ver en la app (necesitan datos reales; lógica con tests)
Medallas desbloqueadas y su aviso; prueba de nivel completa y su resultado; plan con tareas hechas, plan terminado y
rehecho a mitad del día (JQ-016); 0 XP por fallo rápido (JQ-007); tarjeta «Nivel completado»; lista de partidas,
resumen con `Coach`, «Tus puntos débiles», «Tus aperturas», «Estudia a un rival» (JQ-006), clase «Inevitable»; fin de
reto con récord; repaso de aperturas con fallo; triple repetición contra el motor; PWA sin conexión real y aviso de
versión nueva (el e2e `offline.spec.ts` cubre la parte automatizable); quiz con los distractores nuevos.

**Ojo**: `docs/auditoria-2026-12-14.md` y `docs/iconos/final.png` siguen sin seguimiento; son del usuario: no
borrarlos ni incluirlos en commits salvo que lo pida.
