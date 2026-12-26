import { useEffect, useMemo, useState } from 'react'
import { Chess } from '../../lib/chessjs'
import { SLOT_COLOR, SLOT_NAMES, type RepSlot } from '../../content/repertoires'
import { optionsFor, REPERTOIRES } from '../../content/repertoireData'
import { sanLineToUci } from '../../lib/chess'
import { db, getSetting, setSetting } from '../../lib/db'
import { LEVELS } from '../../lib/levels'
import { lineId, localSan } from '../../lib/openings'
import MiniBoard from '../board/MiniBoard'
import Footer from '../onboarding/Footer'
import Icon from '../../ui/Icon'
import KingChip from '../../ui/KingChip'
import { CoachSays, GlyphTile, IconTabs } from '../../ui/kit'
import { LEVEL_LOOK } from './levelLook'
import { ecoForLine, loadOpenings } from '../openings/openingsData'
import { t } from '../../i18n'

type Choice = Partial<Record<RepSlot, string>>
const SLOTS: RepSlot[] = ['white', 'vsE4', 'vsD4']

function pretty(san: string) {
  return san
    .split(' ')
    .slice(0, 6)
    .map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}.${localSan(m)}` : localSan(m)))
    .join(' ')
}

/** Posición tras las primeras jugadas de la línea principal, para la miniatura. */
function preview(san: string) {
  const chess = new Chess()
  for (const m of san.split(' ').slice(0, 8)) chess.move(m)
  return chess.fen()
}

/** Elección de repertorio dentro de las opciones del nivel: añade las líneas al entrenador de aperturas. */
export default function RepertoireChooser({ level: initialLevel, onDone, onboarding }: { level: number; onDone: () => void; onboarding?: boolean }) {
  const [level, setLevel] = useState(initialLevel)
  const [choice, setChoice] = useState<Choice>({})
  const [saved, setSaved] = useState<Choice>({})
  const [msg, setMsg] = useState('')
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    getSetting<Choice>('repertoireChoice', {}).then((c) => {
      setChoice(c)
      setSaved(c)
      setLoaded(true)
    })
  }, [])

  /** Sin elegir nada, queda marcada la primera opción de cada casilla (no se guarda un repertorio vacío). */
  const picked = useMemo(() => {
    const out: Choice = { ...choice }
    for (const slot of SLOTS) {
      const options = optionsFor(level, slot)
      const keep = options.some((o) => o.id === choice[slot]) || (choice[slot] !== undefined && choice[slot] === saved[slot])
      if (!keep || (onboarding && !options.some((o) => o.id === choice[slot]))) out[slot] = options[0]?.id
    }
    return out
  }, [choice, saved, level, onboarding])

  async function save() {
    const now = Date.now()
    // ECO de cada línea (no el de la opción): sin conexión se guarda el de la opción.
    const book = await loadOpenings().catch(() => [])
    for (const slot of SLOTS) {
      const prev = REPERTOIRES.find((o) => o.id === saved[slot])
      const next = REPERTOIRES.find((o) => o.id === picked[slot])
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
            await db.repertoire.put({ id, name: `${next.name} — ${line.name}`, eco: ecoForLine(book, uci, next.eco), color, uci, addedAt: now + i, repId: next.id })
        }
      }
    }
    await setSetting('repertoireChoice', picked)
    setChoice(picked)
    setSaved(picked)
    if (onboarding) return onDone()
    setMsg(t('Repertorio guardado: sus líneas ya están en Aperturas para aprenderlas y repasarlas, y sus lecciones en Lecciones › Aperturas.'))
  }

  return (
    <div className="space-y-4">
      {!onboarding && (
        <div className="flex items-center gap-3">
          <GlyphTile icon="openings" color="var(--color-openings)" size={48} />
          <h1 className="page-title">{t('Tu repertorio')}</h1>
        </div>
      )}
      <IconTabs
        label={t('Nivel de las opciones')}
        color="var(--color-openings)"
        active={String(level)}
        onPick={(id) => setLevel(Number(id))}
        items={LEVELS.map((l) => ({ id: String(l.id), label: l.name, icon: LEVEL_LOOK[l.id]?.icon ?? 'openings' }))}
      />
      {loaded &&
        SLOTS.map((slot) => (
          <section key={slot} className="card min-w-0">
            <h2 className="mb-3 flex items-center gap-2 text-lg">
              <KingChip color={SLOT_COLOR[slot]} /> {SLOT_NAMES[slot]}
            </h2>
            <div className="grid gap-2 md:grid-cols-2" role="radiogroup" aria-label={SLOT_NAMES[slot]}>
              {optionsFor(level, slot).map((o) => {
                const on = picked[slot] === o.id
                return (
                  <button
                    key={o.id}
                    role="radio"
                    aria-checked={on}
                    onClick={() => setChoice({ ...choice, [slot]: o.id })}
                    className={`relative flex items-center gap-3 rounded-[14px] border-2 p-3 text-left transition-colors ${on ? 'border-brand bg-brand-soft' : 'border-gray-700 hover:border-gray-600'}`}
                  >
                    <MiniBoard fen={preview(o.san)} orientation={SLOT_COLOR[slot]} size={104} />
                    <span className="min-w-0 flex-1">
                      <span className="block pr-7 font-display font-bold leading-tight">{o.name}</span>
                      <span className="mt-1 block font-mono text-xs text-gray-300">{pretty(o.san)}</span>
                      <span className="mt-1 line-clamp-2 block text-sm text-gray-300">{o.idea}</span>
                    </span>
                    <span className={`absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full border-2 ${on ? 'border-brand bg-brand text-on-brand' : 'border-gray-500'}`} aria-hidden="true">
                      {on && <Icon name="check" size={14} />}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>
        ))}
      {onboarding ? (
        <Footer onNext={save} disabled={!loaded} secondary={{ label: t('Elegir más tarde'), onClick: onDone }} />
      ) : (
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" onClick={save} disabled={!loaded}>
            {t('Guardar repertorio')}
          </button>
          <button className="btn" onClick={onDone}>
            {t('Volver')}
          </button>
        </div>
      )}
      {msg && (
        <CoachSays mood="acierto" tone="ok" size={48}>
          <p>{msg}</p>
        </CoachSays>
      )}
    </div>
  )
}
