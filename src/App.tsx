import { IconTabs, type TabItem } from './ui/kit'
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { isLichessCallback, startGamesRefresh } from './features/account/links'
import { startSync, useSyncState } from './features/account/syncStore'
import DailyPlan from './features/plan/DailyPlan'
import { currentLevel } from './features/plan/level'
import { GO_EVENT, startReminders } from './features/gamification/notify'
import Toasts from './features/gamification/Toasts'
import LevelUp from './features/collection/LevelUp'
import { startCollectionSync } from './features/collection/collectionStore'
import { startFriendsRefresh } from './features/friends/friendsStore'
import { HeaderBadge } from './features/gamification/TodayCard'
import { XP_EVENT } from './features/gamification/store'
import { celebrateIfPlanDone } from './features/plan/todayPlan'
import type { PlanTask } from './lib/plan'
import { clockId, readClock } from './lib/pace'
import { isRouteState, replaceRoute, tabOf, urlFor, viewFromSearch, viewToSearch, type RouteState, type View } from './lib/route'
import { exitApp, onBackButton } from './lib/native'
import { hasShared, SHARED_EVENT } from './lib/sharedText'
import Icon, { type IconName } from './ui/Icon'
import RichIcon, { type RichIconName } from './ui/RichIcon'
import Logo from './ui/Logo'
import type { LevelPathNav } from './features/home/LevelPath'
import HomeHero from './features/home/HomeHero'
import QuickPlay from './features/home/QuickPlay'
import SuccessDialog from './ui/SuccessDialog'
import ErrorBoundary from './ui/ErrorBoundary'
import { focusables, trapFocus } from './ui/focus'
import AnalyzedToast from './features/review/AnalyzedToast'
import UpdateToast from './ui/UpdateToast'
import ShortcutsHelp from './ui/ShortcutsHelp'
import { historyStep, isOnboarded } from './features/onboarding/state'
import { queueTour, tourPending, tourSeen } from './features/tour/state'
import type { TourId } from './features/tour/steps'
import { captureInvite, pendingInvite } from './features/friends/invite'
import { openedFromAuthRedirect } from './lib/supabase'
import { t } from './i18n'

// Pantallas menos usadas o pesadas (motor, informes): se descargan al abrirlas.
const PuzzleTrainer = lazy(() => import('./features/puzzles/PuzzleTrainer'))
const DailyPuzzle = lazy(() => import('./features/gamification/DailyPuzzle'))
const RepertoireChooser = lazy(() => import('./features/plan/RepertoireChooser'))
const RecordGame = lazy(() => import('./features/review/RecordGame'))
const AnalysisPage = lazy(() => import('./features/engine/AnalysisPage'))
const OpeningTrainer = lazy(() => import('./features/openings/OpeningTrainer'))
const PlacementTest = lazy(() => import('./features/plan/PlacementTest'))
const GameReviewView = lazy(() => import('./features/review/GameReviewView'))
const MistakeTrainer = lazy(() => import('./features/review/MistakeTrainer'))
const SafeMoveGame = lazy(() => import('./features/review/SafeMoveGame'))
const ConvertPage = lazy(() => import('./features/review/ConvertPage'))
const OpeningGuide = lazy(() => import('./features/openings/OpeningGuide'))
const RepSheet = lazy(() => import('./features/openings/RepSheet'))
const FindOpening = lazy(() => import('./features/openings/FindOpening'))
const LinePractice = lazy(() => import('./features/openings/LinePractice'))
const PlayVsEngine = lazy(() => import('./features/review/PlayVsEngine'))
const PlayPage = lazy(() => import('./features/play/PlayPage'))
const ReviewPage = lazy(() => import('./features/review/ReviewPage'))
const ProgressPage = lazy(() => import('./features/gamification/ProgressPage'))
const AchievementsPage = lazy(() => import('./features/gamification/AchievementsPage'))
const AccountPage = lazy(() => import('./features/account/AccountPage'))
const LessonViewer = lazy(() => import('./features/lessons/LessonViewer'))
const LessonList = lazy(() => import('./features/lessons/LessonList'))
const RecallRun = lazy(() => import('./features/recall/RecallRun'))
const DefendRun = lazy(() => import('./features/openings/DefendRun'))
const MemoryCard = lazy(() => import('./features/recall/MemoryCard'))
const PracticeRunner = lazy(() => import('./features/lessons/PracticeRunner'))
const UnitBoss = lazy(() => import('./features/lessons/UnitBoss'))
const MasterGameView = lazy(() => import('./features/masters/MastersPage').then((m) => ({ default: m.MasterGameView })))
const PuzzleRun = lazy(() => import('./features/gamification/PuzzleRun'))
const Onboarding = lazy(() => import('./features/onboarding/Onboarding'))
const Tour = lazy(() => import('./features/tour/Tour'))
const VisionPage = lazy(() => import('./features/vision/VisionPage'))
const BlindPage = lazy(() => import('./features/vision/BlindPage'))
const PrivacyPage = lazy(() => import('./features/account/PrivacyPage'))
const KitPage = lazy(() => import('./features/kit/KitPage'))
const FriendToast = lazy(() => import('./features/friends/FriendToast'))
const FriendGameView = lazy(() => import('./features/friends/FriendGameView'))
const FriendPage = lazy(() => import('./features/friends/FriendPage'))
const FriendsPage = lazy(() => import('./features/friends/FriendsPage'))
const Start960 = lazy(() => import('./features/play/Start960'))
const TournamentPage = lazy(() => import('./features/tournament/TournamentPage'))
const GuidePage = lazy(() => import('./features/tour/GuidePage'))
const CollectionPage = lazy(() => import('./features/collection/CollectionPage'))

/**
 * Navegación (Diversión F8, simplificada): cuatro pestañas principales con dibujo (Inicio, Lecciones, Puzzles y
 * Jugar, que incluye tus partidas) y el resto en «Más». Logros y Vitrina viven dentro de Progreso.
 */
const TABS: { name: View['name']; label: string; icon: IconName; rich?: RichIconName; color?: string; primary?: boolean; hint: string }[] = [
  { name: 'home', label: t('Inicio'), icon: 'home', rich: 'home', color: 'var(--color-brand)', primary: true, hint: t('Tu día y tus partidas') },
  { name: 'lessons', label: t('Lecciones'), icon: 'lessons', rich: 'map', color: 'var(--color-strategy)', primary: true, hint: t('El curso por niveles') },
  { name: 'puzzles', label: t('Puzzles'), icon: 'puzzles', rich: 'puzzle', color: 'var(--color-tactics)', primary: true, hint: t('Táctica a tu nivel') },
  { name: 'match', label: t('Jugar'), icon: 'play', rich: 'knight', color: 'var(--color-gold)', primary: true, hint: t('Partida contra el entrenador') },
  { name: 'openings', label: t('Aperturas'), icon: 'openings', rich: 'book', color: 'var(--color-openings)', hint: t('Tu repertorio') },
  { name: 'analysis', label: t('Análisis'), icon: 'analysis', rich: 'target', color: 'var(--color-analysis)', hint: t('Tablero con Stockfish') },
  { name: 'friends', label: t('Amigos'), icon: 'friends', rich: 'friends', color: 'var(--color-sky)', hint: t('Tablón y clasificación') },
  { name: 'tournament', label: t('Torneo'), icon: 'calendar', rich: 'medal', color: 'var(--color-gold)', hint: t('Prepárate con un plan') },
  { name: 'progress', label: t('Progreso'), icon: 'progress', rich: 'trophy', color: 'var(--color-gold)', hint: t('Racha, nivel, logros y vitrina') },
  { name: 'account', label: t('Cuenta'), icon: 'account', rich: 'user', color: 'var(--color-sky)', hint: t('Sesión, cuentas y ajustes') },
]

/** Pantallas sin pestaña propia (o que no son la de su pestaña) con título de pestaña del navegador propio (JQ-019). */
const OWN_TITLE: Partial<Record<View['name'], string>> = {
  placement: t('Prueba de nivel'),
  repertoire: t('Tu repertorio'),
  recall: t('Tanda de repaso'),
  start960: t('Salidas de 960'),
  record: t('Apuntar una partida'),
  defend: t('Defiende tu repertorio'),
  review: t('Partidas'),
  mistakes: t('Partidas'),
  achievements: t('Logros'),
  collection: t('Vitrina'),
  guide: t('Tutorial'),
}

startSync()
startReminders()
startGamesRefresh()
startCollectionSync()
startFriendsRefresh(XP_EVENT)

/** Pantalla pedida al abrir desde una notificación (`?go=`). */
function viewFor(go: string | null): View | null {
  if (go === 'daily') return { name: 'daily' }
  if (go === 'review') return { name: 'puzzles', review: true }
  if (go === 'recall') return { name: 'recall' }
  if (go === 'home') return { name: 'home' }
  if (go === 'collection') return { name: 'collection' }
  if (go?.startsWith('friend:')) return { name: 'friend', id: go.slice(7) }
  if (go === 'games') return { name: 'review' }
  if (go?.startsWith('game:')) return { name: 'review', gameId: go.slice(5) }
  return null
}

/**
 * Pantalla inicial: la de la notificación (`?go=`), la guardada en el historial (recarga) o la de la URL.
 * La vuelta de Lichess (`?lichess=callback&code=…`) la procesa Cuenta y deja ella la URL limpia.
 */
function initialView(): View {
  if (isLichessCallback()) return { name: 'account' }
  const params = new URLSearchParams(location.search)
  // Enlace de un amigo, o vuelta de iniciar sesión con la invitación a medias.
  const invited = captureInvite() || (openedFromAuthRedirect && !!pendingInvite())
  const v: View = invited
    ? { name: 'friends' }
    : params.has('go')
    ? (viewFor(params.get('go')) ?? { name: 'home' })
    : isRouteState(history.state)
      ? history.state.view
      : viewFromSearch(location.search)
  replaceRoute(v)
  return v
}

const routeIdx = () => (isRouteState(history.state) ? history.state.idx : 0)

const PUZZLE_MODES: TabItem<'puzzles' | 'daily' | 'run' | 'vision'>[] = [
  { id: 'puzzles', label: t('Entrenar'), icon: 'swords' },
  { id: 'daily', label: t('Del día'), icon: 'calendar' },
  { id: 'run', label: t('Retos'), icon: 'bolt' },
  { id: 'vision', label: t('Visión'), icon: 'eye' },
]

const PLAY_MODES: TabItem<'match' | 'review'>[] = [
  { id: 'match', label: t('Jugar'), icon: 'play' },
  { id: 'review', label: t('Tus partidas'), icon: 'games' },
]

const MISTAKE_MODES: TabItem<'retry' | 'safe'>[] = [
  { id: 'retry', label: t('Reintentar'), icon: 'refresh' },
  { id: 'safe', label: t('¿Cuál no pierde?'), icon: 'swords' },
]

function SyncStatus() {
  const sync = useSyncState()
  if (!sync.configured || !sync.user) return null
  const text = sync.status === 'syncing' ? t('Sincronizando…') : sync.status === 'idle' ? t('Sincronizado') : sync.status === 'offline' ? t('Sin conexión') : t('Sin sincronizar')
  const warn = sync.status !== 'idle' && sync.status !== 'syncing'
  return (
    <span className={`flex shrink-0 items-center gap-1.5 text-xs ${warn ? 'text-coral' : 'text-gray-400'}`} title={sync.error}>
      <Icon name="cloud" size={16} />
      <span className="sr-only sm:not-sr-only">{text}</span>
    </span>
  )
}

export default function App() {
  const [view, setViewState] = useState<View>(initialView)
  const [onboarded, setOnboarded] = useState(isOnboarded)
  const [moreOpen, setMoreOpen] = useState(false)
  const mainRef = useRef<HTMLElement>(null)
  /** Cambia de pantalla y crea una entrada en el historial (con `replace`, sustituye la actual). */
  const setView = (v: View, replace = false) => {
    const url = urlFor(v)
    if (replace || url === location.pathname + location.search + location.hash) replaceRoute(v)
    else history.pushState({ view: v, idx: routeIdx() + 1 } satisfies RouteState, '', url)
    setViewState(v)
    setMoreOpen(false)
    // Lectores de pantalla y teclado: el foco pasa al contenido nuevo.
    requestAnimationFrame(() => mainRef.current?.focus({ preventScroll: true }))
  }
  // Tutorial: solo tras la introducción, al llegar a Inicio (si hay prueba de nivel, después de ella); o a mano.
  const [tour, setTour] = useState<TourId | null>(null)
  const tourBack = useRef<(() => void) | null>(null)
  if (!tour && onboarded && view.name === 'home' && tourPending()) setTour('quick')
  /** El recorrido cambia de pantalla sin llenar el historial ni mover el foco. */
  const showInTour = (v: View) => {
    replaceRoute(v)
    setViewState(v)
    setMoreOpen(false)
  }
  const closeTour = useCallback((to: 'home' | 'guide') => {
    tourSeen()
    setTour(null)
    replaceRoute({ name: to })
    setViewState({ name: to } as View)
    window.scrollTo(0, 0)
    requestAnimationFrame(() => mainRef.current?.focus({ preventScroll: true }))
  }, [])
  const [level, setLevel] = useState(1)
  const [levelVersion, setLevelVersion] = useState(0)
  useEffect(() => {
    currentLevel().then((l) => setLevel(l.level.id))
  }, [view.name, levelVersion])

  const go = (v: View, replace = false) => {
    setView(v, replace)
    window.scrollTo(0, 0)
  }
  // Atrás/adelante del navegador.
  useEffect(() => {
    const on = (e: PopStateEvent) => {
      setViewState(isRouteState(e.state) ? e.state.view : viewFromSearch(location.search))
      if (tourBack.current) {
        tourSeen()
        setTour(null)
      }
      setMoreOpen(false)
      window.scrollTo(0, 0)
    }
    window.addEventListener('popstate', on)
    return () => window.removeEventListener('popstate', on)
  }, [])
  // Botón atrás de Android: cierra el menú, vuelve a la pantalla anterior, luego a Inicio y solo entonces sale.
  const backRef = useRef<() => void>(() => {})
  useEffect(() => {
    backRef.current = () => {
      // Introducción: atrás retrocede un paso (ver Onboarding.tsx) y solo sale en el primero.
      if (!onboarded && view.name !== 'privacy') {
        const s = historyStep()
        if (s && s !== 'welcome') history.back()
        else exitApp()
        return
      }
      if (tourBack.current) tourBack.current()
      else if (moreOpen) setMoreOpen(false)
      else if (routeIdx() > 0) history.back()
      else if (view.name !== 'home') go({ name: 'home' }, true)
      else exitApp()
    }
  })
  useEffect(() => onBackButton(() => backRef.current()), [])
  // M-11: al terminar la última tarea del plan de hoy, celebración (una vez al día), en cualquier pantalla.
  useEffect(() => {
    if (!onboarded) return
    const on = () => void celebrateIfPlanDone().catch(() => {})
    window.addEventListener(XP_EVENT, on)
    return () => window.removeEventListener(XP_EVENT, on)
  }, [onboarded])
  useEffect(() => {
    const on = (e: Event) => {
      const v = viewFor((e as CustomEvent<string>).detail)
      if (v) go(v)
    }
    window.addEventListener(GO_EVENT, on)
    return () => window.removeEventListener(GO_EVENT, on)
  }, [])
  // Algo compartido desde otra app (el PGN de una partida): lo recoge Partidas.
  useEffect(() => {
    if (!onboarded) return
    const on = () => hasShared() && go({ name: 'review' })
    on()
    window.addEventListener(SHARED_EVENT, on)
    return () => window.removeEventListener(SHARED_EVENT, on)
  }, [onboarded])
  const puzzleArea = view.name === 'puzzles' || view.name === 'daily' || view.name === 'run' || view.name === 'vision' || view.name === 'blind'
  const current = tabOf(view.name)
  const currentTab = TABS.find((tab) => tab.name === current)
  const ownTitle = OWN_TITLE[view.name]
  useEffect(() => {
    const label = ownTitle ?? (currentTab && current !== 'home' ? currentTab.label : null)
    document.title = label ? `${label} · Jaque` : t('Jaque — Aprende ajedrez')
  }, [current, currentTab, ownTitle])
  // Menú «Más»: modal; el foco entra en él, no sale con Tab y vuelve al botón «Más» al cerrar.
  const sheetRef = useRef<HTMLDivElement>(null)
  const moreBtnRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!moreOpen) return
    focusables(sheetRef.current)[0]?.focus()
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false)
      else if (e.key === 'Tab') trapFocus(e, sheetRef.current)
    }
    window.addEventListener('keydown', on)
    const btn = moreBtnRef.current
    return () => {
      window.removeEventListener('keydown', on)
      if (btn?.isConnected && btn.offsetParent) btn.focus()
    }
  }, [moreOpen])
  const openGame = (gameId: string, ply?: number) => go({ name: 'review', gameId, ply })
  const practice = (theme: string) => go({ name: 'puzzles', theme })
  const openLesson = (lessonId: string) => go({ name: 'lessons', lessonId })
  const pathNav: LevelPathNav = {
    onLessons: () => go({ name: 'lessons' }),
    onPractices: () => go({ name: 'lessons', tab: 'practices' }),
    onPuzzles: () => go({ name: 'puzzles' }),
    onGames: () => go({ name: 'review' }),
    onRepertoire: () => go({ name: 'openings' }),
    onPlacement: () => go({ name: 'placement' }),
  }
  const onTask = (t: PlanTask) => {
    switch (t.kind) {
      case 'mistakes':
        return go({ name: 'mistakes' })
      case 'convert':
        return go({ name: 'convert' })
      case 'openings':
      case 'learnLine':
        return go({ name: 'openings' })
      case 'review':
        return go({ name: 'puzzles', review: true, count: t.count })
      case 'lesson':
        return t.lessonId ? openLesson(t.lessonId) : go({ name: 'lessons' })
      case 'lessonReview':
        return go({ name: 'lessonReview' })
      case 'puzzles':
        return go({ name: 'puzzles', theme: t.theme || undefined, count: t.count })
      case 'analyze':
        return go({ name: 'review' })
      case 'repertoire':
        return go({ name: 'repertoire' })
      case 'vision':
        return go({ name: 'vision' })
      case 'game':
        return go(t.play?.opening ? { name: 'start960' } : { name: 'match', clock: t.play?.clock && clockId(t.play.clock), v960: t.play?.v960 })
    }
  }

  if (!onboarded)
    return (
      <>
        <ErrorBoundary key={view.name} onHome={() => go({ name: 'home' }, true)}>
          <Suspense fallback={null}>
            {view.name === 'privacy' ? (
              <div className="mx-auto max-w-3xl px-4 pb-16 pt-[max(1.5rem,env(safe-area-inset-top))] sm:px-6">
                <PrivacyPage onBack={() => (routeIdx() > 0 ? history.back() : go({ name: 'home' }, true))} />
              </div>
            ) : (
              <Onboarding
                onPrivacy={() => go({ name: 'privacy' })}
                onDone={(next) => {
                  queueTour()
                  setOnboarded(true)
                  setLevelVersion((v) => v + 1)
                  // Sustituye la entrada del paso: con la introducción hecha, atrás no vuelve a ella.
                  // La introducción ya explicó la prueba: empieza sin la pantalla previa (M-09).
                  if (next === 'placement') sessionStorage.setItem('jaque:placement-now', '1')
                  go({ name: next === 'placement' ? 'placement' : pendingInvite() ? 'friends' : 'home' }, true)
                }}
              />
            )}
          </Suspense>
        </ErrorBoundary>
        <Toasts />
        <LevelUp />
        <SuccessDialog />
        <UpdateToast />
      </>
    )

  const navButton = (t: (typeof TABS)[number], variant: 'side' | 'bottom' | 'sheet') => {
    // Con «Más» abierto, la barra inferior marca solo «Más».
    const active = current === t.name && !(variant === 'bottom' && moreOpen)
    const cls =
      variant === 'side'
        ? `g-nav-side ${active ? 'is-active' : ''}`
        : variant === 'bottom'
          ? `g-nav-tab ${active ? 'is-active' : ''}`
          : `g-nav-sheet ${active ? 'is-active' : ''}`
    return (
      <button key={t.name} data-tour={variant === 'sheet' ? undefined : `nav-${t.name}`} className={cls} style={{ ['--c' as string]: t.color }} aria-current={active ? 'page' : undefined} onClick={() => go({ name: t.name } as View)}>
        <span className={variant === 'bottom' ? 'g-nav-icon' : variant === 'sheet' ? 'g-nav-tile' : 'grid w-6 place-items-center'} aria-hidden="true">
          {t.rich ? (
            <RichIcon name={t.rich} color={t.color!} size={variant === 'side' ? 22 : variant === 'sheet' ? 28 : 26} />
          ) : (
            <Icon name={t.icon} size={22} />
          )}
        </span>
        {variant === 'sheet' ? (
          <span>
            <span className="block">{t.label}</span>
            <span className="block text-xs font-normal text-gray-400">{t.hint}</span>
          </span>
        ) : (
          t.label
        )}
      </button>
    )
  }
  const moreActive = moreOpen || TABS.some((t) => !t.primary && t.name === current)

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <a href="#main" className="sr-only z-50 rounded bg-brand px-3 py-2 text-on-brand focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        {t('Saltar al contenido')}
      </a>
      <aside className="sticky top-0 hidden h-dvh flex-col gap-1 border-r border-gray-700 bg-gray-800 px-3 py-5 lg:flex">
        <button className="mb-5 flex items-center gap-2.5 px-2" onClick={() => go({ name: 'home' })} aria-label={t('Jaque, ir a Inicio')}>
          <Logo size={34} />
          <span className="figure text-[22px]">Jaque</span>
        </button>
        <nav aria-label={t('Principal')} className="flex flex-col gap-1">
          {TABS.map((t) => navButton(t, 'side'))}
        </nav>
        <div className="mt-auto space-y-2 border-t border-gray-700 px-1 pt-4">
          <button className="btn btn-ghost w-full justify-start px-2 text-sm" onClick={() => go({ name: 'guide' })}>
            <Icon name="bulb" size={18} />
            {t('Ver el tutorial')}
          </button>
          <HeaderBadge onClick={() => go({ name: 'progress' })} />
          <SyncStatus />
        </div>
      </aside>

      <div className="min-w-0">
        <header data-tour="header" className="sticky top-0 z-20 flex items-center gap-2 border-b border-gray-700 bg-gray-900/90 px-4 py-2 backdrop-blur pt-[max(0.5rem,env(safe-area-inset-top))] lg:hidden">
          <button className="flex items-center gap-2" onClick={() => go({ name: 'home' })} aria-label={t('Jaque, ir a Inicio')}>
            <Logo size={28} />
            <span className="figure text-lg">Jaque</span>
          </button>
          <span className="ml-auto" />
          <SyncStatus />
          <HeaderBadge onClick={() => go({ name: 'progress' })} />
        </header>
        <main id="main" ref={mainRef} tabIndex={-1} className="mx-auto max-w-6xl px-4 pb-28 pt-4 outline-none sm:px-6 lg:px-10 lg:pb-12 lg:pt-8">
          <div key={current} className="view-enter" data-tour={current}>
          <ErrorBoundary key={viewToSearch(view)} onHome={() => go({ name: 'home' })}>
          <Suspense fallback={<p className="text-gray-400">{t('Cargando…')}</p>}>
        {view.name === 'home' && (
          <div className="space-y-5">
            <h1 className="sr-only">{t('Inicio')}</h1>
            {/* Diversión F8: un único «Continuar» grande arriba y menos tarjetas; nivel y gráfico, en Progreso. */}
            <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
              <div className="min-w-0 space-y-5">
                <HomeHero
                  level={level}
                  nav={{
                    onLesson: openLesson,
                    onTask,
                    onLessons: () => go({ name: 'lessons' }),
                    onDaily: () => go({ name: 'daily' }),
                    onRecall: () => go({ name: 'recall' }),
                    onProgress: () => go({ name: 'progress' }),
                    onCollection: () => go({ name: 'collection' }),
                  }}
                />
                <div data-tour="home-plan">
                <DailyPlan
                  onLevelChange={() => setLevelVersion((v) => v + 1)}
                  nav={{
                    onTask,
                    onLesson: openLesson,
                    onPractice: practice,
                    onPlacement: () => go({ name: 'placement' }),
                    onRepertoire: () => go({ name: 'repertoire' }),
                    onTournament: () => go({ name: 'tournament' }),
                    onWeekly: (m, theme) => {
                      if (m.kind === 'lesson') return m.lessonId ? openLesson(m.lessonId) : go({ name: 'lessons' })
                      if (m.kind === 'puzzles') return practice(theme)
                      if (m.kind === 'game') return go({ name: 'match' })
                      if (m.practiceId) return go({ name: 'lessons', tab: 'practices', practice: m.practiceId })
                      return go(m.convert ? { name: 'convert' } : { name: 'lessons', tab: 'practices' })
                    },
                    onDaily: (kind) => {
                      if (kind === 'lesson') return go({ name: 'lessons' })
                      if (kind === 'practice') return go({ name: 'lessons', tab: 'practices' })
                      if (kind === 'review') return go({ name: 'recall' })
                      if (kind === 'openings') return go({ name: 'openings' })
                      return go({ name: 'puzzles' })
                    },
                  }}
                />
                </div>
              </div>
              <div className="space-y-5 lg:sticky lg:top-8">
                <QuickPlay
                  nav={{
                    onDaily: () => go({ name: 'daily' }),
                    onRun: (mode) => go({ name: 'run', mode }),
                    onPlay: () => go({ name: 'match' }),
                    onGames: () => go({ name: 'review' }),
                  }}
                />
                <MemoryCard nav={{ onRecall: () => go({ name: 'recall' }), onDefend: () => go({ name: 'defend' }), onMistakes: () => go({ name: 'mistakes' }) }} />
              </div>
            </div>
          </div>
        )}
        {(view.name === 'match' || (view.name === 'review' && !view.gameId)) && (
          <div className="mb-4" data-tour="play-modes">
            <IconTabs
              items={PLAY_MODES}
              active={view.name}
              onPick={(name) => go(name === 'review' ? { name: 'review' } : { name: 'match' })}
              color="var(--color-gold-ink)"
              label={t('Jugar y tus partidas')}
            />
          </div>
        )}
        {puzzleArea && (
          <div className="mb-4" data-tour="puzzle-modes">
            <IconTabs
              items={PUZZLE_MODES}
              active={view.name === 'blind' ? 'run' : (view.name as 'puzzles' | 'daily' | 'run' | 'vision')}
              onPick={(name) => go({ name })}
              color="var(--color-tactics)"
              label={t('Modos de puzzles')}
            />
          </div>
        )}
        {view.name === 'daily' && <DailyPuzzle onMore={() => go({ name: 'puzzles' })} />}
        {view.name === 'lessonReview' && (
          <RecallRun key={view.lessonId ?? ''} only={view.lessonId} kinds={['lesson']} onExit={() => go(view.lessonId ? { name: 'lessons' } : { name: 'home' })} onLesson={openLesson} />
        )}
        {view.name === 'recall' && <RecallRun onExit={() => (routeIdx() > 0 ? history.back() : go({ name: 'home' }, true))} onLesson={openLesson} />}
        {view.name === 'defend' && <DefendRun onExit={() => go({ name: 'openings' })} onOpenings={() => go({ name: 'openings' })} />}
        {view.name === 'run' && <PuzzleRun key={view.mode ?? ''} initialMode={view.mode} level={level} onBlind={() => go({ name: 'blind' })} />}
        {view.name === 'vision' && <VisionPage />}
        {view.name === 'blind' && <BlindPage onBack={() => go({ name: 'run' })} />}
        {view.name === 'progress' && <ProgressPage onAchievements={() => go({ name: 'achievements' })} onCollection={() => go({ name: 'collection' })} onPlacement={() => go({ name: 'placement' })} onFriends={() => go({ name: 'friends' })} pathNav={pathNav} />}
        {view.name === 'friends' && <FriendsPage onPrivacy={() => go({ name: 'privacy' })} onFriend={(id, game, ply) => go({ name: 'friend', id, game, ply })} />}
        {view.name === 'tournament' && (
          <TournamentPage
            nav={{
              onTask,
              onGames: () => go({ name: 'review' }),
              onRecord: (v960) => go({ name: 'record', v960 }),
              onReport: () => go({ name: 'review', tab: 'report' }),
              onScout: () => go({ name: 'review', tab: 'scout' }),
            }}
          />
        )}
        {view.name === 'guide' && <GuidePage onStart={setTour} />}
        {view.name === 'friend' &&
          (view.game ? (
            <FriendGameView key={view.game} userId={view.id} gameKey={view.game} initialPly={view.ply} onBack={() => (routeIdx() > 0 ? history.back() : go({ name: 'friend', id: view.id }, true))} />
          ) : (
            <FriendPage
              key={view.id}
              id={view.id}
              onBack={() => (routeIdx() > 0 ? history.back() : go({ name: 'friends' }, true))}
              onGame={(game, ply) => go({ name: 'friend', id: view.id, game, ply })}
            />
          ))}
        {view.name === 'achievements' && <AchievementsPage />}
        {view.name === 'collection' && <CollectionPage />}
        {view.name === 'puzzles' && (
          <PuzzleTrainer key={`${view.theme ?? ''}:${view.review ? 'r' : ''}`} initialTheme={view.theme} initialMode={view.review ? 'review' : 'rated'} count={view.count} onLesson={openLesson} />
        )}
        {view.name === 'review' &&
          (view.gameId ? (
            <GameReviewView
              key={view.gameId}
              gameId={view.gameId}
              initialPly={view.ply}
              level={level}
              onBack={() => go({ name: 'review' })}
              onRetry={(gameId) => go({ name: 'mistakes', gameId })}
              onPlay={(fen, color, ply, title) => go({ name: 'play', fen, color, title, back: { ...view, ply } })}
              onLine={(line, ply) => go({ name: 'openings', line, back: { ...view, ply } })}
              onSlip={(repId, part, ply) => go({ name: 'openings', ...(repId.startsWith('g:') ? { guide: repId.slice(2) } : { rep: repId }), part, back: { ...view, ply } })}
              onPractice={practice}
              onScout={(rival, site) => go({ name: 'review', tab: 'scout', rival, site })}
            />
          ) : (
            <ReviewPage
              tab={view.tab ?? 'games'}
              rival={view.rival}
              site={view.site}
              setTab={(tab) => setView({ name: 'review', tab }, true)}
              level={level}
              nav={{
                onOpenGame: openGame,
                onRecord: () => go({ name: 'record' }),
                onPractice: practice,
                onLesson: openLesson,
                onRetry: () => go({ name: 'mistakes' }),
                onConvert: () => go({ name: 'convert' }),
                onAccount: () => go({ name: 'account' }),
              }}
            />
          ))}
        {view.name === 'mistakes' && (
          <div className="space-y-3">
            <h2 className="text-xl font-semibold">{view.gameId ? t('Reintentar errores de la partida') : t('Tus errores para repasar')}</h2>
            {!view.gameId && (
              <IconTabs
                items={MISTAKE_MODES}
                active={view.mode ?? 'retry'}
                onPick={(m) => setView(m === 'safe' ? { name: 'mistakes', mode: 'safe' } : { name: 'mistakes' }, true)}
                color="var(--color-tactics)"
                label={t('Modo')}
              />
            )}
            {view.mode === 'safe' && !view.gameId ? (
              <SafeMoveGame onOpenGame={openGame} />
            ) : (
              <MistakeTrainer key={view.gameId ?? 'due'} gameId={view.gameId} onOpenGame={openGame} onGames={() => go({ name: 'review' })} />
            )}
          </div>
        )}
        {view.name === 'convert' && (
          <ConvertPage
            spotId={view.spot}
            nav={{
              onOpen: (spot) => go({ name: 'convert', spot }),
              onExit: () => (view.spot ? go({ name: 'convert' }) : go({ name: 'review', tab: 'report' })),
              onOpenGame: openGame,
            }}
          />
        )}
        {view.name === 'match' && <PlayPage level={level} ask={{ clock: readClock(view.clock), v960: view.v960 }} onOpenGame={(id) => openGame(id)} />}
        {view.name === 'start960' && <Start960 level={level} onExit={() => (routeIdx() > 0 ? history.back() : go({ name: 'match' }, true))} onPlay={() => go({ name: 'match', v960: true })} />}
        {view.name === 'play' && <PlayVsEngine fen={view.fen} color={view.color} title={view.title} level={level} onBack={() => go(view.back)} />}
        {view.name === 'placement' && (
          <PlacementTest
            onLesson={(id) => {
              setLevelVersion((v) => v + 1)
              openLesson(id)
            }}
            onFinish={() => {
              setLevelVersion((v) => v + 1)
              go({ name: pendingInvite() ? 'friends' : 'home' }, true)
            }}
          />
        )}
        {view.name === 'repertoire' && <RepertoireChooser level={level} onDone={() => go({ name: 'home' })} />}
        {view.name === 'openings' && view.line && (
          <LinePractice
            key={view.line}
            lineId={view.line}
            onLesson={openLesson}
            onGuide={(guide) => go({ name: 'openings', guide })}
            onExit={() => go(view.back ?? { name: 'openings' })}
            onPlay={(fen, color, title) => go({ name: 'play', fen, color, title, back: view.back ?? { name: 'openings' } })}
          />
        )}
        {view.name === 'openings' && !view.line && view.guide && (
          <OpeningGuide
            key={view.guide}
            id={view.guide}
            part={view.part}
            level={level}
            onPart={(part) => go(!part && view.back ? view.back : { name: 'openings', guide: view.guide, part })}
            onExit={() => go({ name: 'openings' })}
            onGuide={(guide) => go({ name: 'openings', guide })}
            onPlay={(fen, color, title) => go({ name: 'play', fen, color, title, back: view })}
            onGame={openGame}
          />
        )}
        {view.name === 'openings' && !view.line && !view.guide && view.rep && (
          <RepSheet
            key={view.rep}
            id={view.rep}
            part={view.part}
            level={level}
            onPart={(part) => go(!part && view.back ? view.back : { name: 'openings', rep: view.rep, part })}
            onLine={(line) => go({ name: 'openings', line, back: { name: 'openings', rep: view.rep } })}
            onExit={() => go({ name: 'openings' })}
            onPlay={(fen, color, title) => go({ name: 'play', fen, color, title, back: view })}
            onGame={openGame}
            onGuide={(guide) => go({ name: 'openings', guide })}
          />
        )}
        {view.name === 'openings' && !view.line && !view.guide && !view.rep && view.find && (
          <FindOpening
            key={view.find}
            find={view.find}
            level={level}
            onGuide={(guide) => go({ name: 'openings', guide })}
            onLine={(line, rep) => go({ name: 'openings', line, back: { name: 'openings', rep } })}
            onTrap={(guide, part) => go({ name: 'openings', guide, part, back: view })}
            onExit={() => go({ name: 'openings' })}
          />
        )}
        {view.name === 'openings' && !view.line && !view.guide && !view.rep && !view.find && <OpeningTrainer onRep={(rep) => go({ name: 'openings', rep })} onFind={(find) => go({ name: 'openings', find })} onGuide={(guide) => go({ name: 'openings', guide })} onChooseRepertoire={() => go({ name: 'repertoire' })} onLesson={openLesson} onDefend={() => go({ name: 'defend' })} />}
        {view.name === 'record' && <RecordGame v960={!!view.v960} onSaved={(id) => go({ name: 'review', gameId: id }, true)} />}
        {view.name === 'analysis' && <AnalysisPage onSaved={openGame} onPlay={(fen, color) => go({ name: 'play', fen, color, back: { name: 'analysis' } })} />}
        {view.name === 'account' && <AccountPage onGuide={() => go({ name: 'guide' })} onPrivacy={() => go({ name: 'privacy' })} />}
        {view.name === 'privacy' && <PrivacyPage onBack={() => go({ name: 'account' })} />}
        {view.name === 'kit' && <KitPage />}
        {view.name === 'lessons' &&
          (view.master ? (
            <MasterGameView
              id={view.master}
              onExit={() => go({ name: 'lessons', tab: 'masters' })}
              onNext={(master) => go({ name: 'lessons', tab: 'masters', master }, true)}
            />
          ) : view.practice ? (
            <PracticeRunner
              id={view.practice}
              onExit={() => go({ name: 'lessons', tab: 'practices' })}
              onOpen={(practice) => go({ name: 'lessons', tab: 'practices', practice }, true)}
              onLesson={(lessonId) => go({ name: 'lessons', lessonId })}
            />
          ) : view.boss ? (
            <UnitBoss key={view.boss} unitId={view.boss} onExit={() => go({ name: 'lessons' })} />
          ) : view.lessonId ? (
            <LessonViewer
              lessonId={view.lessonId}
              onLesson={(lessonId) => go({ name: 'lessons', lessonId })}
              onExit={() => setView({ name: 'lessons' })}
              onPractice={(theme) => setView({ name: 'puzzles', theme })}
              onTask={onTask}
              onPlay={(fen, color) => go({ name: 'play', fen, color, back: view })}
            />
          ) : (
            <LessonList
              key={level}
              level={level}
              tab={view.tab ?? 'course'}
              onTab={(tab) => setView(tab === 'course' ? { name: 'lessons' } : { name: 'lessons', tab }, true)}
              onOpen={(lessonId) => setView({ name: 'lessons', lessonId })}
              onOpenPractice={(practice) => go({ name: 'lessons', tab: 'practices', practice })}
              onOpenMaster={(master) => go({ name: 'lessons', tab: 'masters', master })}
              list={view.list}
              onList={(list) => setView(list ? { name: 'lessons', list: true } : { name: 'lessons' }, true)}
              onBoss={(boss) => go({ name: 'lessons', boss })}
              onRepair={(lessonId) => go({ name: 'lessonReview', lessonId })}
              onReview={() => go({ name: 'recall' })}
            />
          ))}
          </Suspense>
          </ErrorBoundary>
          </div>
        </main>
      </div>

      <nav
        aria-label={t('Principal')}
        data-tour="navbar"
        className="g-navbar fixed inset-x-0 bottom-0 z-30 flex pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        {TABS.filter((t) => t.primary).map((t) => navButton(t, 'bottom'))}
        <button
          ref={moreBtnRef}
          data-tour="nav-more"
          className={`g-nav-tab ${moreActive ? 'is-active' : ''}`}
          style={{ ['--c' as string]: 'var(--color-brand)' }}
          aria-expanded={moreOpen}
          aria-controls="more-sheet"
          onClick={() => setMoreOpen(!moreOpen)}
        >
          <span className="g-nav-icon" aria-hidden="true">
            <Icon name="more" size={24} />
          </span>
          {t('Más')}
        </button>
      </nav>
      {moreOpen && (
        <div className="fixed inset-0 z-20 lg:hidden" onClick={() => setMoreOpen(false)}>
          <div className="absolute inset-0 bg-gray-950/60" />
          <div
            id="more-sheet"
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-label={t('Más secciones')}
            className="absolute inset-x-0 bottom-0 grid grid-cols-2 gap-2 rounded-t-[20px] bg-gray-800 px-4 pt-2 pb-[calc(5rem+env(safe-area-inset-bottom))] animate-rise"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative col-span-2 flex min-h-10 items-center justify-center">
              <span className="absolute top-0 h-1.5 w-11 rounded-full bg-gray-600" aria-hidden="true" />
              <span className="mr-auto pt-2 text-lg font-black">{t('Más')}</span>
              <button
                className="mt-2 grid h-9 w-9 place-items-center rounded-full bg-gray-700"
                onClick={() => setMoreOpen(false)}
                aria-label={t('Cerrar')}
              >
                <Icon name="close" size={18} />
              </button>
            </div>
            {TABS.filter((t) => !t.primary).map((t) => navButton(t, 'sheet'))}
            <button
              className="btn col-span-2"
              onClick={() => go({ name: 'guide' })}
            >
              <Icon name="bulb" size={20} />
              {t('Ver el tutorial')}
            </button>
          </div>
        </div>
      )}
      <Toasts onAchievements={() => go({ name: 'achievements' })} />
      <LevelUp />
      <SuccessDialog onNavigate={(v) => go(v)} />
      <UpdateToast />
      <AnalyzedToast onOpen={(gameId) => go(gameId ? { name: 'review', gameId } : { name: 'review' })} />
      <Suspense fallback={null}>
        <FriendToast onOpen={(id) => go(id ? { name: 'friend', id } : { name: 'friends' })} />
      </Suspense>
      <ShortcutsHelp />
      {tour && (
        <Suspense fallback={null}>
          <Tour key={tour} id={tour} onShow={showInTour} onClose={closeTour} backRef={tourBack} />
        </Suspense>
      )}
    </div>
  )
}
