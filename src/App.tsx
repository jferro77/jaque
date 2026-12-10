import { useEffect, useState } from 'react'
import AccountPage, { isLichessCallback } from './features/account/AccountPage'
import { startSync, SYNCED_EVENT, useSyncState } from './features/account/syncStore'
import AnalysisPage from './features/engine/AnalysisPage'
import LessonViewer, { LessonList } from './features/lessons/LessonViewer'
import OpeningTrainer from './features/openings/OpeningTrainer'
import PuzzleTrainer from './features/puzzles/PuzzleTrainer'
import { db, dueCards, getProfile } from './lib/db'
import { suggestedLevel } from './lib/external'
import { levelForRating } from './lib/levels'

type View =
  | { name: 'home' }
  | { name: 'puzzles'; theme?: string }
  | { name: 'openings' }
  | { name: 'lessons'; lessonId?: string }
  | { name: 'analysis' }
  | { name: 'account' }

const TABS: { name: View['name']; label: string }[] = [
  { name: 'home', label: 'Inicio' },
  { name: 'lessons', label: 'Lecciones' },
  { name: 'puzzles', label: 'Puzzles' },
  { name: 'openings', label: 'Aperturas' },
  { name: 'analysis', label: 'Análisis' },
  { name: 'account', label: 'Cuenta' },
]

startSync()

export default function App() {
  const [view, setView] = useState<View>(() => (isLichessCallback() ? { name: 'account' } : { name: 'home' }))
  const sync = useSyncState()

  return (
    <div className="min-h-dvh bg-gray-900 text-gray-100">
      <header className="sticky top-0 z-20 border-b border-gray-800 bg-gray-900/95">
        <nav className="mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-4 py-2">
          <span className="mr-3 text-lg font-bold">♞ Jaque</span>
          {TABS.map((t) => (
            <button
              key={t.name}
              className={`rounded px-3 py-1.5 text-sm ${view.name === t.name ? 'bg-gray-700' : 'hover:bg-gray-800'}`}
              onClick={() => setView({ name: t.name } as View)}
            >
              {t.label}
            </button>
          ))}
          {sync.configured && (
            <span className="ml-auto shrink-0 text-xs text-gray-400" title={sync.error}>
              {!sync.user ? '' : sync.status === 'syncing' ? 'Sincronizando…' : sync.status === 'idle' ? '☁ Sincronizado' : sync.status === 'offline' ? 'Sin conexión' : '⚠ Sin sincronizar'}
            </span>
          )}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-4">
        {view.name === 'home' && <Home go={setView} />}
        {view.name === 'puzzles' && <PuzzleTrainer key={view.theme ?? ''} initialTheme={view.theme} />}
        {view.name === 'openings' && <OpeningTrainer />}
        {view.name === 'analysis' && <AnalysisPage />}
        {view.name === 'account' && <AccountPage />}
        {view.name === 'lessons' &&
          (view.lessonId ? (
            <LessonViewer
              lessonId={view.lessonId}
              onExit={() => setView({ name: 'lessons' })}
              onPractice={(theme) => setView({ name: 'puzzles', theme })}
            />
          ) : (
            <LessonList onOpen={(lessonId) => setView({ name: 'lessons', lessonId })} />
          ))}
      </main>
    </div>
  )
}

function Home({ go }: { go: (v: View) => void }) {
  const [stats, setStats] = useState<{ rating: number; puzzles: number; openings: number; level: string } | null>(null)
  useEffect(() => {
    const load = () =>
      Promise.all([getProfile(), dueCards('puzzle'), dueCards('opening'), db.links.toArray()]).then(([p, dp, dop, links]) =>
        setStats({
          rating: Math.round(p.puzzle.rating),
          puzzles: dp.length,
          openings: dop.length,
          level: (suggestedLevel(links)?.level ?? levelForRating(p.puzzle.rating)).name,
        }),
      )
    load()
    window.addEventListener(SYNCED_EVENT, load)
    return () => window.removeEventListener(SYNCED_EVENT, load)
  }, [])
  const cards = [
    { v: { name: 'lessons' } as View, title: 'Lecciones', text: 'Aprende paso a paso con explicaciones y ejercicios.' },
    {
      v: { name: 'puzzles' } as View,
      title: 'Puzzles',
      text: stats ? `Rating ${stats.rating} · ${stats.puzzles} para repasar` : 'Táctica a tu nivel.',
    },
    {
      v: { name: 'openings' } as View,
      title: 'Aperturas',
      text: stats ? `${stats.openings} jugadas para repasar` : 'Entrena tu repertorio.',
    },
    { v: { name: 'analysis' } as View, title: 'Análisis', text: 'Tablero libre con Stockfish.' },
  ]
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-3xl font-bold">Aprende ajedrez cada día</h1>
        {stats && <p className="text-gray-400">Nivel sugerido: {stats.level}</p>}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {cards.map((c) => (
          <button key={c.title} className="rounded bg-gray-800 p-5 text-left hover:bg-gray-700" onClick={() => go(c.v)}>
            <p className="text-xl font-semibold">{c.title}</p>
            <p className="text-gray-300">{c.text}</p>
          </button>
        ))}
      </div>
    </div>
  )
}
