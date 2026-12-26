import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { t } from '../../i18n'
import { Chess } from '../../lib/chessjs'
import type { ImportedGame } from '../../lib/db'
import { isNative } from '../../lib/native'
import { guessColor, parsePgn, type PasteProblem } from '../../lib/pgnImport'
import { trapFocus } from '../../ui/focus'
import { GameButton } from '../../ui/game'
import Icon, { type IconName } from '../../ui/Icon'
import RichIcon from '../../ui/RichIcon'
import MiniBoard from '../board/MiniBoard'
import KindChips from './KindChips'
import { alreadyImported, myNames, savePasted } from './pasteStore'

const PROBLEM: Record<Exclude<PasteProblem, 'empty'>, string> = {
  link: isNative()
    ? t('Eso es solo un enlace. En la partida de Chess.com toca Opciones, Exportar PGN y elige Jaque.')
    : t('Eso es un enlace. En Chess.com toca Compartir, elige PGN y copia el texto.'),
  many: t('Hay varias partidas. Pégalas de una en una.'),
  variant: t('Esta variante tiene otras reglas y el motor no la puede analizar.'),
  position: t('La posición inicial no se puede analizar.'),
  invalid: t('No parece una partida. Copia el PGN entero.'),
}

/** En el móvil, el botón «Compartir» de Chess.com solo manda un enlace: la partida sale de «Exportar PGN». */
const STEPS: { icon: IconName; label: string }[] = isNative() ? [
  { icon: 'more', label: t('En Chess.com, Opciones') },
  { icon: 'share', label: t('Exportar PGN') },
  { icon: 'rook', label: t('Elige Jaque') },
] : [
  { icon: 'share', label: t('Comparte en Chess.com') },
  { icon: 'copy', label: t('Copia el PGN') },
  { icon: 'download', label: t('Pégalo aquí') },
]

const lastFen = (g: Pick<ImportedGame, 'startFen' | 'moves'>) => {
  const c = new Chess(g.startFen)
  for (const m of g.moves) c.move(m)
  return c.fen()
}

/** Añadir una partida pegando su PGN (las de bots de Chess.com no llegan solas). */
export default function PasteGame({ initial = '', onClose, onSaved }: { initial?: string; onClose: () => void; onSaved: (id: string) => void }) {
  const [text, setText] = useState(initial)
  const [names, setNames] = useState<string[]>([])
  const [picked, setPicked] = useState<'white' | 'black' | null>(null)
  const [pickedBot, setPickedBot] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const area = useRef<HTMLTextAreaElement>(null)
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })
  useEffect(() => {
    myNames().then(setNames, () => {})
    const opener = document.activeElement as HTMLElement | null
    box.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current()
      else if (e.key === 'Tab') trapFocus(e, box.current)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (opener?.isConnected) opener.focus()
    }
  }, [])

  const read = useMemo(() => parsePgn(text), [text])
  const game = 'game' in read ? read.game : null
  const problem = 'problem' in read && read.problem !== 'empty' ? PROBLEM[read.problem] : null
  const board = useMemo(() => (game ? lastFen(game) : ''), [game])
  const color = picked ?? (game && guessColor(game, names))
  const bot = pickedBot ?? !!game?.bot

  const change = (next: string) => {
    setText(next)
    setPicked(null)
    setPickedBot(null)
    setFailed(false)
  }
  const paste = async () => {
    try {
      change(await navigator.clipboard.readText())
    } catch {
      area.current?.focus() // sin permiso para leer el portapapeles: se pega a mano
    }
  }
  const save = async () => {
    if (!game || !color || busy) return
    setBusy(true)
    try {
      onSaved((await alreadyImported(game))?.id ?? (await savePasted(game, color, bot)))
    } catch (e) {
      console.warn('[jaque] guardar partida pegada', e)
      setFailed(true)
      setBusy(false)
    }
  }
  const choice = (on: boolean) => `flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-[12px] border-2 px-2 text-sm font-bold ${on ? 'border-brand bg-brand-soft' : 'border-gray-700 bg-gray-800'}`

  return createPortal(
    <div className="fixed inset-0 z-[70] grid place-items-center p-3" onClick={onClose}>
      <div className="absolute inset-0 animate-fade bg-gray-950/70 backdrop-blur-sm" aria-hidden="true" />
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-labelledby="paste-title"
        tabIndex={-1}
        className="relative max-h-[calc(100dvh-1.5rem)] w-full max-w-md space-y-3 overflow-y-auto rounded-[22px] bg-gray-800 p-4 shadow-2xl outline-none sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5">
          <RichIcon name="robot" size={32} />
          <h2 id="paste-title" className="min-w-0 flex-1 text-xl leading-tight">{t('Añadir una partida')}</h2>
          <button className="btn btn-ghost min-h-11 min-w-11 px-2" aria-label={t('Cerrar')} onClick={onClose}>
            <Icon name="close" size={20} />
          </button>
        </div>

        {!game && (
          <>
            <ol className="grid grid-cols-3 gap-1.5" aria-label={t('Cómo se hace')}>
              {STEPS.map((s, i) => (
                <li key={s.icon} className="flex flex-col items-center gap-1.5 rounded-[12px] bg-gray-900 p-2 text-center text-xs font-bold">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-soft text-brand"><Icon name={s.icon} size={20} /></span>
                  <span>{i + 1}. {s.label}</span>
                </li>
              ))}
            </ol>
            <button className="btn min-h-12 w-full" onClick={() => void paste()}>
              <Icon name="copy" size={18} /> {t('Pegar')}
            </button>
            <textarea
              ref={area}
              className="input h-24 w-full resize-none font-mono text-xs"
              aria-label={t('PGN de la partida')}
              aria-invalid={!!problem}
              aria-describedby={problem ? 'paste-problem' : undefined}
              placeholder={'[Event "Vs. Computer"]\n1. e4 e5 2. Nf3 …'}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              value={text}
              onChange={(e) => change(e.target.value)}
            />
            {problem && <p id="paste-problem" role="alert" className="text-sm font-semibold text-coral">{problem}</p>}
          </>
        )}

        {game && (
          <>
            <div className="flex items-center gap-3 rounded-[14px] bg-gray-900 p-3">
              <MiniBoard fen={board} orientation={color ?? 'white'} size={104} />
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-sm font-bold [overflow-wrap:anywhere]">{game.white} – {game.black}</p>
                <p className="text-xs text-gray-400">
                  {game.result === '*' ? '' : `${game.result.replace(/1\/2/g, '½')} · `}
                  {t('{n} jugadas', { n: Math.ceil(game.moves.length / 2) })}
                </p>
                <div className="flex flex-wrap gap-1"><KindChips game={{ ...game, bot, userColor: 'white' }} /></div>
              </div>
            </div>
            <div role="radiogroup" aria-labelledby="paste-color" className="space-y-1.5">
              <p id="paste-color" className="text-sm font-bold">{t('¿Con cuál jugabas?')}</p>
              <div className="grid grid-cols-2 gap-2">
                {(['white', 'black'] as const).map((c) => (
                  <button key={c} role="radio" aria-checked={color === c} className={choice(color === c)} onClick={() => setPicked(c)}>
                    <span className={`h-4 w-4 shrink-0 rounded-full border border-gray-500 ${c === 'white' ? 'bg-white' : 'bg-black'}`} aria-hidden="true" />
                    <span className="truncate">{game[c] === '?' ? (c === 'white' ? t('Blancas') : t('Negras')) : game[c]}</span>
                  </button>
                ))}
              </div>
            </div>
            <div role="radiogroup" aria-labelledby="paste-rival" className="space-y-1.5">
              <p id="paste-rival" className="text-sm font-bold">{t('Rival')}</p>
              <div className="grid grid-cols-2 gap-2">
                {([true, false] as const).map((b) => (
                  <button key={String(b)} role="radio" aria-checked={bot === b} className={choice(bot === b)} onClick={() => setPickedBot(b)}>
                    <RichIcon name={b ? 'robot' : 'friends'} size={22} /> {b ? t('Bot') : t('Persona')}
                  </button>
                ))}
              </div>
            </div>
            {failed && <p role="alert" className="text-sm font-semibold text-coral">{t('No se pudo guardar. Inténtalo otra vez.')}</p>}
            <GameButton icon="target" className="w-full" disabled={!color || busy} onClick={() => void save()}>{t('Guardar y analizar')}</GameButton>
            <button className="btn btn-ghost min-h-11 w-full" onClick={() => change('')}>{t('Pegar otra')}</button>
          </>
        )}
      </div>
    </div>,
    document.body,
  )
}
