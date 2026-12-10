import { useEffect, useState } from 'react'
import { Chess } from 'chess.js'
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
export default function RepertoireChooser({ level: initialLevel, onDone }: { level: number; onDone: () => void }) {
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
      const idOf = (o: typeof prev) => (o ? lineId(color, sanLineToUci(new Chess().fen(), o.san.split(' '))) : '')
      if (prev && prev.id !== next?.id) await db.repertoire.delete(idOf(prev))
      if (next) {
        const uci = sanLineToUci(new Chess().fen(), next.san.split(' '))
        const id = lineId(color, uci)
        if (!(await db.repertoire.get(id))) await db.repertoire.put({ id, name: next.name, eco: next.eco, color, uci, addedAt: now })
      }
    }
    await setSetting('repertoireChoice', choice)
    setSaved(choice)
    setMsg('Repertorio guardado: ya lo tienes en Aperturas para aprenderlo y repasarlo.')
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-xl font-semibold">Tu repertorio</h2>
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
        <fieldset key={slot} className="rounded bg-gray-800 p-3">
          <legend className="px-1 font-semibold">{SLOT_NAMES[slot]}</legend>
          <div className="grid gap-2 md:grid-cols-2">
            {optionsFor(level, slot).map((o) => (
              <label key={o.id} className={`cursor-pointer rounded border p-2 ${choice[slot] === o.id ? 'border-blue-400 bg-gray-700' : 'border-gray-700'}`}>
                <input type="radio" className="mr-2" name={slot} checked={choice[slot] === o.id} onChange={() => setChoice({ ...choice, [slot]: o.id })} />
                <span className="font-semibold">{o.name}</span> <span className="text-xs text-gray-400">{o.eco}</span>
                <p className="mt-1 font-mono text-xs text-gray-300">{pretty(o.san)}</p>
                <p className="text-sm text-gray-300">{o.idea}</p>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="flex gap-2">
        <button className="btn btn-primary" onClick={save}>
          Guardar repertorio
        </button>
        <button className="btn" onClick={onDone}>
          Volver
        </button>
      </div>
      {msg && <p className="text-green-400">{msg}</p>}
    </div>
  )
}
