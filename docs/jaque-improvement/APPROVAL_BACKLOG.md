# Backlog de aprobación (etapa «Mejora continua»)

Estados: Pendiente de revisión · Aprobada · Rechazada · Aprobada con modificaciones · En implementación ·
Implementada · Verificada. **Solo el usuario cambia una propuesta a «Aprobada»**, con aprobación explícita en el chat
(una valoración positiva no basta). Especificación de cada una: `FEATURE_IDEAS.md`.

| ID | Nombre | Grupo | Complejidad | Impacto | Estado | Fecha | Notas del usuario |
|---|---|---|---|---|---|---|---|
| NEW-001 | Jugar contra el entrenador | A | Media | Muy alto | Aprobada | 2026-12-15 | |
| NEW-002 | Prácticas jugables (finales y posiciones clave) | A | Media | Alto | Aprobada | 2026-12-15 | Depende de NEW-001 |
| NEW-003 | Remata tu ventaja | A | Baja-Media | Alto | Aprobada | 2026-12-15 | Depende de NEW-002 |
| NEW-004 | Visión del tablero | A | Baja | Medio-Alto | Aprobada | 2026-12-15 | |
| NEW-005 | Ruta del nivel con requisitos | A | Baja | Alto | Aprobada | 2026-12-15 | |
| NEW-006 | ¿Cuál no pierde? | B | Baja-Media | Medio | Pendiente de revisión | 2026-12-15 | «no me convencen demasiado» (grupo B) |
| NEW-007 | Tácticas a ciegas | B | Baja-Media | Medio | Pendiente de revisión | 2026-12-15 | Pidió investigar más → ficha ampliada en FEATURE_IDEAS §10 |
| NEW-008 | Ciclos de puzzles | B | Baja | Bajo-Medio | Pendiente de revisión | 2026-12-15 | Preguntó por qué es dudosa → explicado en FEATURE_IDEAS §10 |
| NEW-009 | Huecos del repertorio | B | Media | Medio | Pendiente de revisión | 2026-12-15 | «no me convencen demasiado» (grupo B) |
| NEW-010 | Adivina la jugada del maestro | B | Media | Medio | Pendiente de revisión | 2026-12-15 | «no me convencen demasiado» (grupo B) |
| NEW-011 | Glosario enlazado | B | Baja-Media | Medio | Pendiente de revisión | 2026-12-15 | «no me convencen demasiado» (grupo B) |
| NEW-012 | Voz del entrenador | C | Baja-Media | Bajo-Medio | Pendiente de revisión | 2026-12-15 | |
| NEW-013 | Retos semanales temáticos | C | Baja-Media | Incierto | Pendiente de revisión | 2026-12-15 | Pidió investigar más → ficha ampliada en FEATURE_IDEAS §10 |
| NEW-014 | Rival «humano» con red neuronal | C | Alta | Alto si funciona | Pendiente de revisión | 2026-12-15 | «no está mal»: valoración positiva, falta aprobación explícita |
| NEW-015 | Estadísticas de apertura precalculadas | C | Alta | Medio | Pendiente de revisión | 2026-12-15 | «bastante bien»: valoración positiva, falta aprobación explícita |
| NEW-016 | Explicaciones con LLM | D | — | — | Pendiente de revisión (se recomienda rechazar) | 2026-12-15 | |
| NEW-017 | Ligas y juego online | D | — | — | Pendiente de revisión (se recomienda rechazar) | 2026-12-15 | |
| NEW-018 | Tablebases online | D | — | — | Pendiente de revisión (se recomienda rechazar) | 2026-12-15 | |
| NEW-019 | Cursos/vídeos de terceros | D | — | — | Pendiente de revisión (se recomienda rechazar) | 2026-12-15 | |
| NEW-020 | ¿Y si…? Explorar variantes en tus partidas | A (propuesta) | Media | Alto | Pendiente de revisión | 2026-12-15 | Idea del usuario; ficha en FEATURE_IDEAS §10 |
| MEJ-001 | Historial de puzzles | Pequeña | Baja | Medio | Aprobada | 2026-12-15 | |
| MEJ-002 | Entrenar mi tema más flojo | Pequeña | Baja | Medio | Aprobada | 2026-12-15 | |
| MEJ-003 | «Juega esta posición» en lecciones y Análisis | Pequeña | Baja | Medio | Aprobada | 2026-12-15 | Mejor tras NEW-001 |
| MEJ-004 | Copiar FEN/PGN y compartir | Pequeña | Baja | Medio | Aprobada | 2026-12-15 | |
| MEJ-005 | Tema del puzzle con enlace a su lección | Pequeña | Baja | Medio | Aprobada | 2026-12-15 | |
| MEJ-006 | Tope de repasos por día | Pequeña | Baja | Medio | Aprobada | 2026-12-15 | |
| MEJ-007 | Resumen al terminar el plan | Pequeña | Baja | Bajo-Medio | Aprobada | 2026-12-15 | |
| MEJ-008 | Atajos de teclado documentados | Pequeña | Baja | Bajo | Aprobada | 2026-12-15 | |
| MEJ-009 | Confirmar jugada (opción) | Pequeña | Baja | Bajo-Medio | Aprobada | 2026-12-15 | |
| MEJ-010 | Buscar lección | Pequeña | Baja | Medio | Aprobada | 2026-12-15 | |
| MEJ-011 | Mensajes del entrenador menos repetitivos | Pequeña | Baja | Bajo | Aprobada | 2026-12-15 | |
| MEJ-012 | Retomar donde lo dejaste | Pequeña | Baja | Medio | Aprobada | 2026-12-15 | |

## Historial de decisiones
- 2026-12-15 — Usuario: «el grupo A lo apruebo entero. Apruebo las mejoras pequeñas también» → NEW-001…005 y
  MEJ-001…012 **Aprobadas**. Grupo B: «no me convencen demasiado» (siguen pendientes, no rechazadas). Experimentales:
  «New 14 no está mal. Y New 15 también está bastante bien» → **no** se toma como aprobación (regla: valoración
  positiva ≠ autorización); se le pregunta. Pide investigar NEW-007 y NEW-013, explicar por qué NEW-008 es dudosa, y
  propone la idea de mover piezas dentro del análisis de sus partidas → NEW-020.
