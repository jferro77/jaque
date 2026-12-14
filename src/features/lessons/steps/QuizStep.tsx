import { useState } from 'react'
import Board from '../../board/Board'
import type { QuizStep } from '../../../content/schema'
import { CoachText, Feedback } from '../visual'
import { buzz } from '../../../lib/haptics'
import Layout from './Layout'
import { t } from '../../../i18n'

/** Paso «quiz»: pregunta con opciones; al fallar se explica por qué (`why`). */
export default function Quiz({
  step,
  onDone,
  onResult,
  footer,
}: {
  step: QuizStep
  onDone: () => void
  onResult: (firstTry: boolean) => void
  footer: React.ReactNode
}) {
  const [picked, setPicked] = useState<number | null>(null)
  const [missed, setMissed] = useState(false)
  const right = picked === step.answer
  return (
    <Layout
      board={
        step.fen ? (
          <Board fen={step.fen} orientation={step.orientation} arrows={step.arrows} highlights={step.highlights} />
        ) : undefined
      }
    >
      <CoachText text={step.text} tone="question" />
      <div className="space-y-2">
        {step.options.map((o, k) => {
          const state = picked === k ? (right ? 'ok' : 'bad') : right && k === step.answer ? 'ok' : 'idle'
          return (
            <button
              key={k}
              disabled={right}
              className={`flex w-full items-center gap-3 rounded-[16px] border-2 p-3 text-left font-medium transition-[background-color,border-color,transform] active:scale-[0.98] ${
                state === 'ok'
                  ? 'animate-pop border-ok bg-ok-soft'
                  : state === 'bad'
                    ? 'shake border-coral bg-coral-soft'
                    : 'border-gray-700 bg-gray-800 hover:border-brand'
              }`}
              onClick={() => {
                setPicked(k)
                if (k === step.answer) {
                  buzz()
                  onResult(!missed)
                  onDone()
                } else setMissed(true)
              }}
            >
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-[10px] text-sm font-black ${
                  state === 'ok' ? 'bg-ok text-gray-900' : state === 'bad' ? 'bg-coral text-gray-900' : 'bg-gray-900 text-gray-300'
                }`}
              >
                {state === 'ok' ? '✓' : state === 'bad' ? '✕' : 'ABCDEF'[k]}
              </span>
              {o}
            </button>
          )
        })}
      </div>
      {picked !== null && (
        <Feedback key={picked} ok={right} text={right ? step.explanation : step.why?.[picked]?.trim() || t('No es correcto. Piénsalo otra vez.')} />
      )}
      {footer}
    </Layout>
  )
}
