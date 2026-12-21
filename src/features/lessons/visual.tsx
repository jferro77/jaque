import { useEffect, useState } from 'react'
import Icon from '../../ui/Icon'
import Coach from '../../ui/Coach'
import RichIcon from '../../ui/RichIcon'
import { chunkText, PILLAR_LOOK, pillarSoft } from './look'
import { t } from '../../i18n'
import SpeakButton from '../../ui/SpeakButton'
import { GlossText } from '../glossary/Glossary'

export function PillarTile({ pillar, size = 48 }: { pillar: string; size?: number }) {
  const look = PILLAR_LOOK[pillar] ?? PILLAR_LOOK.TAC
  return (
    <span
      className="grid shrink-0 place-items-center rounded-[30%]"
      style={{ width: size, height: size, color: look.color, background: pillarSoft(look.color), boxShadow: `inset 0 0 0 1.5px ${pillarSoft(look.color, 40)}` }}
      aria-hidden="true"
    >
      <RichIcon name={look.rich} color={look.color} size={Math.round(size * 0.66)} />
    </span>
  )
}

/**
 * Resalta las palabras en MAYÚSCULAS (énfasis del autor) y marca los términos del glosario (NEW-011: solo la primera
 * vez en la pantalla).
 */
function Rich({ text }: { text: string }) {
  const parts = text.split(/(\b[A-ZÁÉÍÓÚÑ]{3,}(?:\s+[A-ZÁÉÍÓÚÑ]{2,})*\b)/)
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <mark key={i} className="rounded bg-[#ffd25c]/25 px-1 font-bold text-gray-50">
            <GlossText text={p.charAt(0) + p.slice(1).toLowerCase()} />
          </mark>
        ) : (
          <GlossText key={i} text={p} />
        ),
      )}
    </>
  )
}

/**
 * El entrenador habla en bocadillos: el texto sale a trozos y se avanza con «Sigue».
 * Cuando ya se ve todo, llama a `onAllShown` (una vez).
 */
export function CoachText({ text, onAllShown, tone = 'normal' }: { text: string; onAllShown?: () => void; tone?: 'normal' | 'question' }) {
  const chunks = chunkText(text)
  const [n, setN] = useState(1)
  const all = n >= chunks.length
  useEffect(() => {
    if (all) onAllShown?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all])
  return (
    <div className="flex items-start gap-3">
      <div className="flex shrink-0 flex-col items-center gap-2">
        <Coach size={52} mood={tone === 'question' ? 'piensa' : 'explica'} />
        <SpeakButton text={() => chunks.slice(0, n).join(' ')} />
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        {chunks.slice(0, n).map((c, i) => (
          <p
            key={i}
            className={`animate-rise rounded-[18px] rounded-tl-[6px] px-4 py-3 text-[17px] leading-relaxed shadow-[var(--shadow-card)] ${
              tone === 'question' && i === chunks.length - 1 ? 'bg-brand-soft font-semibold text-gray-50' : 'bg-gray-800'
            }`}
          >
            <Rich text={c} />
          </p>
        ))}
        {!all && (
          <button className="btn btn-primary min-h-11 animate-pop gap-1.5 rounded-full px-5" onClick={() => setN(n + 1)}>
            {t('Sigue')} <Icon name="arrow" size={16} />
            <span className="text-xs font-normal opacity-75 tabular-nums">
              {n}/{chunks.length}
            </span>
          </button>
        )}
      </div>
    </div>
  )
}

/** Mensaje de acierto o fallo bien visible. */
export function Feedback({ ok, text }: { ok: boolean; text: string }) {
  return (
    <div
      role="status"
      className={`flex items-start gap-3 rounded-[16px] p-3.5 font-semibold ${ok ? 'animate-pop bg-ok-soft text-ok' : 'shake bg-coral-soft text-coral'}`}
    >
      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${ok ? 'bg-ok' : 'bg-coral'} text-gray-900`}>
        <Icon name={ok ? 'check' : 'close'} size={18} />
      </span>
      <span className="pt-1 text-gray-100">
        <GlossText text={text} />
      </span>
    </div>
  )
}
