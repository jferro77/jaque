import { useEffect, useState } from 'react'
import AccountPage, { isLichessCallback } from './features/account/AccountPage'
import { startSync, useSyncState } from './features/account/syncStore'
import AnalysisPage from './features/engine/AnalysisPage'
import LessonViewer, { LessonList } from './features/lessons/LessonViewer'
import OpeningTrainer from './features/openings/OpeningTrainer'
import PuzzleTrainer from './features/puzzles/PuzzleTrainer'
import DailyPlan from './features/plan/DailyPlan'
import { currentLevel } from './features/plan/level'
import PlacementTest from './features/plan/PlacementTest'
import RepertoireChooser from './features/plan/RepertoireChooser'
import GameReviewView from './features/review/GameReviewView'
import MistakeTrainer from './features/review/MistakeTrainer'
import PlayVsEngine from './features/review/PlayVsEngine'
import ReviewPage, { type ReviewTab } from './features/review/ReviewPage'
import type { Color } from './lib/chess'
import type { PlanTask } from './lib/plan'

type View =
  | { name: 'home' }
  | { name: 'puzzles'; theme?: string; review?: boolean }
  | { name: 'openings' }
  | { name: 'lessons'; lessonId?: string }
  | { name: 'analysis' }
  | { name: 'account' }
  | { name: 'review'; tab?: ReviewTab; gameId?: string; ply?: number }
  | { name: 'mistakes'; gameId?: string }
  | { name: 'play'; fen: string; color: Color; back: View }
  | { name: 'placement' }
  | { name: 'repertoire' }

const TABS: { name: View['name']; label: string }[] = [
  { name: 'home', label: 'Inicio' },
  { name: 'lessons', label: 'Lecciones' },
  { name: 'puzzles', label: 'Puzzles' },
  { name: 'openings', label: 'Aperturas' },
  { name: 'review', label: 'Mis partidas' },
  { name: 'analysis', label: 'Análisis' },
  { name: 'account', label: 'Cuenta' },
]

startSync()

export default function App() {
  const [view, setView] = useState<View>(() => (isLichessCallback() ? { name: 'account' } : { name: 'home' }))
  const sync = useSyncState()
  const [level, setLevel] = useState(1)
  const [levelVersion, setLevelVersion] = useState(0)
  useEffect(() => {
    currentLevel().then((l) => setLevel(l.level.id))
  }, [view.name, levelVersion])

  const go = (v: View) => {
    setView(v)
    window.scrollTo(0, 0)
  }
  const openGame = (gameId: string, ply?: number) => go({ name: 'review', gameId, ply })
  const practice = (theme: string) => go({ name: 'puzzles', theme })
  const openLesson = (lessonId: string) => go({ name: 'lessons', lessonId })
  const onTask = (t: PlanTask) => {
    switch (t.kind) {
      case 'mistakes':
        return go({ name: 'mistakes' })
      case 'openings':
        return go({ name: 'openings' })
      case 'review':
        return go({ name: 'puzzles', review: true })
      case 'lesson':
        return t.lessonId ? openLesson(t.lessonId) : go({ name: 'lessons' })
      case 'puzzles':
        return practice(t.theme ?? '')
      case 'analyze':
        return go({ name: 'review' })
      case 'repertoire':
        return go({ name: 'repertoire' })
    }
  }

  return (
    <div className="min-h-dvh bg-gray-900 text-gray-100">
      <header className="sticky top-0 z-20 border-b border-gray-800 bg-gray-900/95">
        <nav className="mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-4 py-2">
          <span className="mr-3 text-lg font-bold">♞ Jaque</span>
          {TABS.map((t) => (
            <button
              key={t.name}
              className={`rounded px-3 py-1.5 text-sm ${view.name === t.name ? 'bg-gray-700' : 'hover:bg-gray-800'}`}
              onClick={() => go({ name: t.name } as View)}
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
        {view.name === 'home' && (
          <DailyPlan
            onLevelChange={() => setLevelVersion((v) => v + 1)}
            nav={{
              onTask,
              onLesson: openLesson,
              onPractice: practice,
              onPlacement: () => go({ name: 'placement' }),
              onRepertoire: () => go({ name: 'repertoire' }),
            }}
          />
        )}
        {view.name === 'puzzles' && (
          <PuzzleTrainer key={`${view.theme ?? ''}:${view.review ? 'r' : ''}`} initialTheme={view.theme} initialMode={view.review ? 'review' : 'rated'} />
        )}
        {view.name === 'review' &&
          (view.gameId ? (
            <GameReviewView
              key={view.gameId}
              gameId={view.gameId}
              initialPly={view.ply}
              onBack={() => go({ name: 'review' })}
              onRetry={(gameId) => go({ name: 'mistakes', gameId })}
              onPlay={(fen, color) => go({ name: 'play', fen, color, back: view })}
              onPractice={practice}
            />
          ) : (
            <ReviewPage
              tab={view.tab ?? 'games'}
              setTab={(tab) => setView({ name: 'review', tab })}
              level={level}
              nav={{
                onOpenGame: openGame,
                onPractice: practice,
                onLesson: openLesson,
                onRetry: () => go({ name: 'mistakes' }),
                onAccount: () => go({ name: 'account' }),
              }}
            />
          ))}
        {view.name === 'mistakes' && (
          <div className="space-y-3">
            <h2 className="text-xl font-semibold">{view.gameId ? 'Reintentar errores de la partida' : 'Tus errores para repasar'}</h2>
            <MistakeTrainer key={view.gameId ?? 'due'} gameId={view.gameId} onOpenGame={openGame} />
          </div>
        )}
        {view.name === 'play' && <PlayVsEngine fen={view.fen} color={view.color} level={level} onBack={() => go(view.back)} />}
        {view.name === 'placement' && (
          <PlacementTest
            onFinish={() => {
              setLevelVersion((v) => v + 1)
              go({ name: 'home' })
            }}
          />
        )}
        {view.name === 'repertoire' && <RepertoireChooser level={level} onDone={() => go({ name: 'home' })} />}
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
