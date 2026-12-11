import { useEffect, useState } from 'react'
import { Chess } from 'chess.js'
import { LESSONS } from '../../content/lessons'
import { optionsFor, REPERTOIRES, SLOT_COLOR, SLOT_NAMES, type RepSlot } from '../../content/repertoires'
import { sanLineToUci } from '../../lib/chess'
import { db, getSetting, setSetting } from '../../lib/db'
import { LEVELS } from '../../lib/levels'
import { lineId, sanToSpanish } from '../../lib/openings'

type Choice = Partial<Record<RepSlot, string>>
const SLOTS: RepSlot[] = ['white', 'vsE4', 'vsD4']

function pretty(san: string) {
  return san
    .split(' ')
    .map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}.${sanToSpanish(m)}` : sanToSpanish(m)))
    .join(' ')
}

/** Elección de repertorio dentro de las opciones del nivel: añade las líneas al entrenador de aperturas. */
export default function RepertoireChooser({ level: initialLevel, onDone, onboarding }: { level: number; onDone: () => void; onboarding?: boolean }) {
  const [level, setLevel] = useState(initialLevel)
  const [choice, setChoice] = useState<Choice>({})
  const [saved, setSaved] = useState<Choice>({})
  const [msg, setMsg] = useState('')

  useEffect(() => {
    getSetting<Choice>('repertoireChoice', {}).then((c) => {
      setChoice(c)
      setSaved(c)
    })
  }, [])

  async function save() {
    const now = Date.now()
    for (const slot of SLOTS) {
      const prev = REPERTOIRES.find((o) => o.id === saved[slot])
      const next = REPERTOIRES.find((o) => o.id === choice[slot])
      const color = SLOT_COLOR[slot]
      const toUci = (san: string) => sanLineToUci(new Chess().fen(), san.split(' '))
      if (prev && prev.id !== next?.id) {
        // Quita las líneas de la opción anterior (y la línea suelta que guardaban versiones antiguas).
        const old = await db.repertoire.filter((l) => l.repId === prev.id).primaryKeys()
        await db.repertoire.bulkDelete([...old, lineId(color, toUci(prev.san))])
      }
      if (next) {
        for (const [i, line] of next.lines.entries()) {
          const uci = toUci(line.san)
          const id = lineId(color, uci)
          if (!(await db.repertoire.get(id)))
            await db.repertoire.put({ id, name: `${next.name} — ${line.name}`, eco: next.eco, color, uci, addedAt: now + i, repId: next.id })
        }
      }
    }
    await setSetting('repertoireChoice', choice)
    setSaved(choice)
    if (onboarding) return onDone()
    setMsg('Repertorio guardado: sus líneas ya están en Aperturas para aprenderlas y repasarlas, y sus lecciones en Lecciones › Aperturas.')
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {!onboarding && <h1 className="page-title">Tu repertorio</h1>}
        <select className="input" value={level} onChange={(e) => setLevel(Number(e.target.value))}>
          {LEVELS.map((l) => (
            <option key={l.id} value={l.id}>
              Opciones de nivel {l.id}: {l.name}
            </option>
          ))}
        </select>
      </div>
      <p className="text-sm text-gray-400">
        Elige una apertura por casilla. Todas son sanas para este nivel; lo que cambia es cuál estudias, no la calidad del curso.
      </p>
      {SLOTS.map((slot) => (
        <fieldset key={slot} className="card min-w-0">
          <legend className="mb-3 font-display text-lg font-bold">{SLOT_NAMES[slot]}</legend>
          <div className="grid gap-2 md:grid-cols-2">
            {optionsFor(level, slot).map((o) => (
              <label key={o.id} className={`block cursor-pointer rounded-[12px] border-2 p-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand ${choice[slot] === o.id ? 'border-brand bg-brand-soft' : 'border-gray-700 hover:border-gray-600'}`}>
                <input type="radio" className="mr-2 accent-[var(--color-brand)]" name={slot} checked={choice[slot] === o.id} onChange={() => setChoice({ ...choice, [slot]: o.id })} />
                <span className="font-semibold">{o.name}</span> <span className="text-xs text-gray-400">{o.eco}</span>
                <p className="mt-1 font-mono text-xs text-gray-300">{pretty(o.san)}</p>
                <p className="text-sm text-gray-300">{o.idea}</p>
                <p className="mt-1 text-xs text-gray-400">
                  {o.lines.length} líneas
                  {o.lessons?.length
                    ? ` · Lecciones: ${o.lessons.map((id) => LESSONS.find((l) => l.id === id)?.title ?? id).join(' · ')}`
                    : ''}
                </p>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" onClick={save}>
          {onboarding ? 'Guardar y seguir' : 'Guardar repertorio'}
        </button>
        <button className="btn" onClick={onDone}>
          {onboarding ? 'Elegir más tarde' : 'Volver'}
        </button>
      </div>
      {msg && <p className="text-green-400">{msg}</p>}
    </div>
  )
}
