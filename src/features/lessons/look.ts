import { t } from '../../i18n'
import type { IconName } from '../../ui/Icon'
/** Color (token `--color-<pilar>` de «Nocturno») y glifo de cada pilar del temario. */
export const PILLAR_LOOK: Record<string, { icon: IconName; color: string; bg: string }> = {
  TAC: { icon: 'swords', color: 'var(--color-tactics)', bg: 'bg-tactics' },
  CAL: { icon: 'branches', color: 'var(--color-calc)', bg: 'bg-calc' },
  FIN: { icon: 'crown', color: 'var(--color-endgames)', bg: 'bg-endgames' },
  EST: { icon: 'rook', color: 'var(--color-strategy)', bg: 'bg-strategy' },
  MED: { icon: 'bolt', color: 'var(--color-middlegame)', bg: 'bg-middlegame' },
  ANA: { icon: 'analysis', color: 'var(--color-analysis)', bg: 'bg-analysis' },
  APE: { icon: 'lessons', color: 'var(--color-openings)', bg: 'bg-openings' },
}

/** Fondo suave del color del pilar (vale en claro y oscuro). */
export const pillarSoft = (color: string, pct = 18) => `color-mix(in oklab, ${color} ${pct}%, transparent)`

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
