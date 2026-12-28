import { getLang } from '../i18n'
import { localizeGuide, type Guide, type GuideStats } from '../lib/guide'

/** Guías de apertura: cada una va en su fichero y solo se descarga al abrirla (índice ligero en guideIndex.ts). */
type Load<T> = Record<string, () => Promise<T>>
const guides = import.meta.glob('./guides/*.json', { import: 'default' }) as Load<Guide>
const stats = import.meta.glob('./guide-stats/*.json', { import: 'default' }) as Load<GuideStats>
const english = import.meta.glob('./guides-en/*.json', { import: 'default' }) as Load<Record<string, string>>

export interface LoadedGuide {
  guide: Guide
  stats: GuideStats
}

/** Todas las guías en el idioma de la app («Descargar todo para usar sin conexión»). */
export const guideDownloads = () => Object.keys(guides).map((k) => () => loadGuide(k.slice('./guides/'.length, -'.json'.length)))

const saved = new Map<string, Promise<LoadedGuide | null>>()

/** La guía en el idioma de la app, con sus frecuencias; null si no existe. Si falla la descarga, se puede reintentar. */
export function loadGuide(id: string): Promise<LoadedGuide | null> {
  const had = saved.get(id)
  if (had) return had
  const file = `/${id}.json`
  const get = guides[`./guides${file}`]
  if (!get) return Promise.resolve(null)
  const p = Promise.all([get(), stats[`./guide-stats${file}`](), getLang() === 'en' ? english[`./guides-en${file}`]() : undefined]).then(([g, s, dict]) => ({
    guide: localizeGuide(g, dict),
    stats: s,
  }))
  saved.set(id, p)
  p.catch(() => saved.delete(id))
  return p
}
