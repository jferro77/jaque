import { t } from '../../i18n'
import type { IconName } from '../../ui/Icon'
import type { RichIconName } from '../../ui/RichIcon'
/** Color (token `--color-<pilar>` de «Nocturno») y glifo de cada pilar del temario. */
/** `rich` = icono rico del pilar (losas, mapa de lecciones, Inicio); `icon` = glifo de trazo para chips pequeños. */
export const PILLAR_LOOK: Record<string, { icon: IconName; rich: RichIconName; color: string; bg: string }> = {
  TAC: { icon: 'swords', rich: 'knight', color: 'var(--color-tactics)', bg: 'bg-tactics' },
  CAL: { icon: 'branches', rich: 'brain', color: 'var(--color-calc)', bg: 'bg-calc' },
  FIN: { icon: 'crown', rich: 'king', color: 'var(--color-endgames)', bg: 'bg-endgames' },
  EST: { icon: 'rook', rich: 'rook', color: 'var(--color-strategy)', bg: 'bg-strategy' },
  MED: { icon: 'bolt', rich: 'bolt', color: 'var(--color-middlegame)', bg: 'bg-middlegame' },
  ANA: { icon: 'analysis', rich: 'magnifier', color: 'var(--color-analysis)', bg: 'bg-analysis' },
  APE: { icon: 'lessons', rich: 'book', color: 'var(--color-openings)', bg: 'bg-openings' },
}

/** Fondo suave del color del pilar (vale en claro y oscuro). */
export const pillarSoft = (color: string, pct = 18) => `color-mix(in oklab, ${color} ${pct}%, transparent)`

/**
 * Brillo de las tarjetas héroe (fondo índigo fijo). En oscuro los colores de pilar son claros: al 45 % la esquina
 * dejaba el texto blanco al 70 % en ~3,2:1 (lima, cian, ámbar); al 28 % queda ≥ 4,5:1 (Fase 7).
 */
export const heroGlow = (color: string) =>
  `radial-gradient(120% 140% at 100% 0%, light-dark(${pillarSoft(color, 45)}, ${pillarSoft(color, 28)}), transparent 60%)`

/**
 * Color del pilar para TEXTO sobre `pillarSoft(...)`: el color puro se queda en 3,9–4,4:1 (Fase 7, auditoría de
 * contraste); mezclado un 30 % con el color del texto (`gray-100`, oscuro en claro y claro en oscuro) pasa de 4,5:1 en
 * los dos temas sin perder el tono. Los glifos (no texto) pueden seguir usando el color puro (basta 3:1).
 */
export const pillarInk = (color: string) => `color-mix(in oklab, ${color} 70%, var(--color-gray-100))`

/** Trocea un texto largo en bocadillos cortos (párrafos y luego frases, ~150 caracteres). */
export function chunkText(text: string, max = 150): string[] {
  const out: string[] = []
  for (const para of text.split(/\n+/).map((p) => p.trim()).filter(Boolean)) {
    const sentences = para.match(/[^.!?…]+(?:[.!?…]+["»)]?|$)\s*/g) ?? [para]
    let cur = ''
    for (const s of sentences) {
      if (cur && (cur + s).length > max) {
        out.push(cur.trim())
        cur = ''
      }
      cur += s
    }
    if (cur.trim()) out.push(cur.trim())
  }
  return out.length ? out : [text]
}

/** Nombre de cada pilar del temario. */
export const PILLAR_NAMES: Record<string, string> = {
  TAC: t('Táctica'),
  CAL: t('Cálculo'),
  FIN: t('Finales'),
  EST: t('Estrategia'),
  MED: t('Medio juego'),
  ANA: t('Análisis'),
  APE: t('Aperturas'),
}
