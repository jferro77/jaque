import { useEffect, useState } from 'react'
import { Chess } from '../../../lib/chessjs'
import Board from '../../board/Board'
import { moveToUci } from '../../../lib/chess'
import { localSan } from '../../../lib/openings'
import Icon from '../../../ui/Icon'
import type { DemoStep } from '../../../content/schema'
import { GlossText } from '../../glossary/Glossary'
import { CoachText } from '../visual'
import Layout from './Layout'
import { t } from '../../../i18n'
import RichIcon from '../../../ui/RichIcon'

/** Paso «demo»: una secuencia de jugadas que se avanza a mano, con notas. */
export default function Demo({ step, onDone, footer }: { step: DemoStep; onDone: () => void; footer: React.ReactNode }) {
  const [n, setN] = useState(0)
  const positions = (() => {
    const c = new Chess(step.fen)
    const out = [{ fen: c.fen(), uci: undefined as string | undefined, san: '' }]
    for (const san of step.moves) {
      const m = c.move(san)
      out.push({ fen: c.fen(), uci: moveToUci(m), san: m.san })
    }
    return out
  })()
  useEffect(() => {
    if (n === step.moves.length) onDone()
  }, [n, step.moves.length, onDone])
  const cur = positions[n]
  const note = n > 0 ? step.notes?.[n - 1] : ''
  return (
    <Layout
      board={
        <Board
          fen={cur.fen}
          orientation={step.orientation}
          lastMove={cur.uci}
          arrows={n === 0 ? step.arrows : undefined}
          highlights={n === 0 ? step.highlights : undefined}
        />
      }
    >
      <CoachText text={step.text} />
      <p className="rounded-[12px] bg-gray-900 px-3 py-2 font-mono text-gray-300">
        {positions
          .slice(1, n + 1)
          .map((p, k) => (k % 2 === 0 ? `${k / 2 + 1}. ` : '') + localSan(p.san))
          .join(' ') || '—'}
      </p>
      {note && <p key={n} className="animate-rise rounded-[16px] border-l-4 border-[#ffd25c] bg-gray-800 p-3 text-gray-100"><RichIcon name="bulb" color="var(--color-gold)" size={20} className="mr-1 -mt-0.5" /><GlossText text={note} /></p>}
      <div className="flex gap-2">
        <button className="btn min-h-11" disabled={n === 0} onClick={() => setN(n - 1)} aria-label={t('Jugada anterior')}>
          <Icon name="back" size={18} />
        </button>
        <button className={`btn min-h-11 flex-1 ${n < step.moves.length ? 'btn-primary' : ''}`} disabled={n === step.moves.length} onClick={() => setN(n + 1)}>
          <Icon name="play" size={16} /> {n === 0 ? t('Ver la primera jugada') : n < step.moves.length ? t('Siguiente jugada') : t('Fin de la secuencia')}
        </button>
      </div>
      {footer}
    </Layout>
  )
}
