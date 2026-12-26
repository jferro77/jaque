import { useState } from 'react'
import { Chess } from '../../../lib/chessjs'
import Board from '../../board/Board'
import { moveToUci, sanLineToUci, type Color } from '../../../lib/chess'
import WhyWrong, { type WrongMove } from '../../engine/WhyWrong'
import type { GuessStep } from '../../../content/schema'
import { GlossText } from '../../glossary/Glossary'
import { CoachText, Feedback } from '../visual'
import { buzz } from '../../../lib/haptics'
import Layout from './Layout'
import { t } from '../../../i18n'
import { coachLine } from '../../../lib/coachLines'
import RichIcon from '../../../ui/RichIcon'

const sideOf = (fen: string): Color => (fen.split(' ')[1] === 'w' ? 'white' : 'black')

/** Paso «guess»: el alumno busca la jugada (o la secuencia) en el tablero; pista al 2.º fallo y solución al 3.º. */
export default function Guess({
  step,
  onDone,
  onResult,
  footer,
}: {
  step: GuessStep
  onDone: () => void
  /** Resuelto: true si fue a la primera (sin fallos ni pista). */
  onResult: (firstTry: boolean) => void
  footer: React.ReactNode
}) {
  const [ply, setPly] = useState(0)
  const [fen, setFen] = useState(step.fen)
  const [lastMove, setLastMove] = useState<string>()
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [hint, setHint] = useState(false)
  const [tick, setTick] = useState(0)
  /** Fallos en este paso: al 2.º sale la pista y al 3.º la solución (con flecha en el tablero). */
  const [wrong, setWrong] = useState(0)
  /** Última jugada fallada (A-03): se explica qué la refuta, sin destapar la solución hasta el 3.er fallo. */
  const [wrongMove, setWrongMove] = useState<WrongMove | null>(null)
  const solved = ply >= step.solution.length
  const revealed = wrong >= 3
  const success = (wrong > 0 ? t('Ahora sí.') + ' ' : '') + step.success
  const user = sideOf(step.fen)

  function onMove(uci: string) {
    if (solved) return
    const c = new Chess(fen)
    const exp = new Chess(fen)
    const expected = moveToUci(exp.move(step.solution[ply]))
    // También valen otro mate (si la solución acaba en mate) y las alternativas de `alsoAccept`.
    let alt: string | null = null
    if (uci !== expected && ply === step.solution.length - 1) {
      try {
        const t = new Chess(fen)
        const m = t.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
        const listed = (step.alsoAccept ?? []).some((a) => moveToUci(new Chess(fen).move(a)) === uci)
        if ((exp.isCheckmate() && t.isCheckmate()) || (listed && m)) alt = t.fen()
      } catch {
        alt = null
      }
    }
    if (alt) {
      setFen(alt)
      setLastMove(uci)
      setPly(step.solution.length)
      setMsg({ ok: true, text: success })
      onResult(wrong === 0 && !hint)
      onDone()
      return
    }
    if (uci !== expected) {
      const n = wrong + 1
      setWrong(n)
      let correct: string[] | undefined
      try {
        correct = n >= 3 ? sanLineToUci(fen, step.solution.slice(ply)) : undefined
      } catch {
        correct = undefined
      }
      setWrongMove({ fen, wrong: uci, correct })
      if (n === 2 && step.hint) setHint(true)
      setMsg({
        ok: false,
        text:
          n >= 3
            ? (step.failure ?? t('Mira la flecha: esa es la jugada. Hazla en el tablero.'))
            : n === 2 && step.hint
              ? t('Tampoco. Te dejo una pista.')
              : t('No es la jugada que buscamos aquí. Piensa en la idea de la lección e inténtalo otra vez.'),
      })
      setTick((t) => t + 1)
      return
    }
    setWrongMove(null)
    c.move(step.solution[ply])
    let p = ply + 1
    let last = uci
    if (p < step.solution.length) {
      const r = c.move(step.solution[p])
      last = moveToUci(r)
      p++
    }
    setFen(c.fen())
    setLastMove(last)
    setPly(p)
    if (p >= step.solution.length) {
      setMsg({ ok: true, text: success })
      buzz()
      onResult(wrong === 0 && !hint)
      onDone()
    } else setMsg({ ok: true, text: coachLine('goOn') })
  }

  const expectedUci = !solved ? moveToUci(new Chess(fen).move(step.solution[ply])) : undefined
  const hintSquare = hint && expectedUci ? [expectedUci.slice(0, 2)] : undefined
  return (
    <Layout
      board={
        <Board
          fen={fen}
          orientation={step.orientation ?? user}
          movable={solved ? 'none' : user}
          lastMove={lastMove}
          arrows={revealed && expectedUci ? [expectedUci] : ply === 0 ? step.arrows : undefined}
          highlights={hintSquare ?? (ply === 0 ? step.highlights : undefined)}
          onMove={onMove}
        />
      }
    >
      <CoachText text={step.text} tone="question" />
      {!msg && !solved && <p className="text-center text-sm font-semibold text-gray-400"><RichIcon name="knight" color="var(--color-brand)" size={20} className="mr-1 -mt-0.5" />{t('Haz tu jugada en el tablero')}</p>}
      {msg && <Feedback key={`${ply}:${tick}:${msg.ok}`} ok={msg.ok} text={msg.text} />}
      {msg && !msg.ok && <WhyWrong move={wrongMove} showIdea={false} />}
      {!solved && step.hint && (
        <div>
          {hint ? (
            <p className="animate-rise rounded-[16px] bg-[#ffd25c]/15 p-3 text-gray-100"><RichIcon name="bulb" color="var(--color-gold)" size={20} className="mr-1 -mt-0.5" /><GlossText text={step.hint} /></p>
          ) : (
            <button className="btn btn-ghost" onClick={() => setHint(true)}>
              <RichIcon name="bulb" color="var(--color-gold)" size={20} /> {t('Pista')}
            </button>
          )}
        </div>
      )}
      {footer}
    </Layout>
  )
}
