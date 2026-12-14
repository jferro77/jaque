import { t } from '../../i18n'
/** Color y dibujo de cada pilar del temario. */
export const PILLAR_LOOK: Record<string, { emoji: string; grad: string; soft: string }> = {
  TAC: { emoji: '⚔️', grad: 'from-[#ff8a5c] to-[#e0442a]', soft: 'bg-[#ff8a5c]/15' },
  CAL: { emoji: '🧠', grad: 'from-[#b48cff] to-[#6d3fd6]', soft: 'bg-[#b48cff]/15' },
  FIN: { emoji: '👑', grad: 'from-[#ffd25c] to-[#e08a12]', soft: 'bg-[#ffd25c]/15' },
  EST: { emoji: '🏰', grad: 'from-[#4fd1b5] to-[#178a74]', soft: 'bg-[#4fd1b5]/15' },
  MED: { emoji: '⚡', grad: 'from-[#7d93ff] to-[#3446d1]', soft: 'bg-[#7d93ff]/15' },
  ANA: { emoji: '🔍', grad: 'from-[#5cc8ff] to-[#1d7fc0]', soft: 'bg-[#5cc8ff]/15' },
  APE: { emoji: '📖', grad: 'from-[#7be08f] to-[#2b9a49]', soft: 'bg-[#7be08f]/15' },
}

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
