import { useEffect, useRef, useState } from 'react'
import { setSetting } from '../../lib/db'
import { LEVELS } from '../../lib/levels'
import { DEFAULT_GOAL, GOALS } from '../../lib/xp'
import LinksBox from '../account/sections/LinksSection'
import { PrivacyLink } from '../account/sections/AboutSection'
import { getGoal, setGoal } from '../gamification/store'
import { loadStrength } from '../plan/level'
import { LEVEL_LOOK } from '../plan/levelLook'
import { GAMES_EVENT } from '../account/links'
import { REVIEWS_EVENT } from '../review/analysisQueue'
import type { Strength } from '../../lib/strength'
import Footer from './Footer'
import FirstWin from './FirstWin'
import Board from '../board/Board'
import Icon, { type IconName } from '../../ui/Icon'
import Coach from '../../ui/Coach'
import type { CoachMood } from '../../ui/coachPrefs'
import Flame from '../../ui/Flame'
import { pillarSoft } from '../lessons/look'
import Logo from '../../ui/Logo'
import ThemePicker from '../../ui/ThemePicker'
import { historyStep, KEY, TEST_KEY } from './state'
import { getLang, LANGS, t } from '../../i18n'
import { setLang } from '../../i18n/prefs'

/** M-08: sin paso de repertorio (se elegía sin saber el nivel); lo propone el plan cuando toca. */
/** Diversión F8: tras la bienvenida, la primera victoria (mate en 1) y elegir entrenador, antes de nada más. */
type Step = 'welcome' | 'win' | 'level' | 'connect' | 'goal'
const STEPS: Step[] = ['welcome', 'win', 'level', 'connect', 'goal']

const savedStep = (): Step => {
  const s = localStorage.getItem(KEY) as Step | null
  // Quien se quedó en el antiguo paso de repertorio sigue en el objetivo.
  if ((s as string) === 'repertoire') return 'goal'
  return s && STEPS.includes(s) ? s : 'welcome'
}

const WELCOME_PERKS: { icon: IconName; color: string; label: string }[] = [
  { icon: 'lessons', color: 'var(--color-endgames)', label: t('Lecciones') },
  { icon: 'puzzles', color: 'var(--color-tactics)', label: t('Puzzles') },
  { icon: 'calendar', color: 'var(--color-strategy)', label: t('Plan diario') },
]

/** Minutos al día de cada objetivo: tantas llamas como escalón. */
const GOAL_MIN: Record<number, number> = { 30: 5, 50: 10, 100: 20, 150: 30 }

/** Primer arranque: nivel (o test), cuentas de Lichess/Chess.com, repertorio y objetivo diario. */
export default function Onboarding({ onDone, onPrivacy }: { onDone: (next: 'home' | 'placement') => void; onPrivacy: () => void }) {
  const [step, setStepState] = useState<Step>(savedStep)
  const [chosenLevel, setChosenLevelState] = useState<number | 'test' | null>(() => (localStorage.getItem(TEST_KEY) ? 'test' : null))
  const setChosenLevel = (l: number | 'test') => {
    if (l === 'test') localStorage.setItem(TEST_KEY, '1')
    else localStorage.removeItem(TEST_KEY)
    setChosenLevelState(l)
  }
  const [goal, setGoalState] = useState(DEFAULT_GOAL)
  const [strength, setStrength] = useState<Strength | null>(null)
  /** Nivel con el que abre el repertorio: el elegido o, si no, el de las partidas conectadas. */
  const heading = useRef<HTMLHeadingElement>(null)
  const index = STEPS.indexOf(step)

  const showStep = (s: Step) => {
    localStorage.setItem(KEY, s)
    setStepState(s)
    window.scrollTo(0, 0)
  }
  /**
   * Cada paso es una entrada del historial: el botón atrás (navegador o Android) vuelve al paso anterior
   * en vez de salir. Se conserva el estado de ruta de App (`view`, `idx`) en cada entrada.
   */
  const stepState = (s: Step) => ({ ...(history.state ?? {}), onboardingStep: s })
  const setStep = (s: Step) => {
    if (STEPS.indexOf(s) > STEPS.indexOf(step)) history.pushState(stepState(s), '', location.href)
    else history.replaceState(stepState(s), '', location.href)
    showStep(s)
  }
  const back = () => (historyStep() && index > 0 ? history.back() : setStep(STEPS[index - 1]))
  // Al abrir (o recargar, o volver de Lichess a mitad) se rehace la pila de pasos hasta el guardado.
  useEffect(() => {
    if (historyStep() === step) return
    history.replaceState(stepState('welcome'), '', location.href)
    for (const s of STEPS.slice(1, STEPS.indexOf(step) + 1)) history.pushState(stepState(s), '', location.href)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    const on = (e: PopStateEvent) => {
      const s = (e.state as { onboardingStep?: Step } | null)?.onboardingStep
      if (s && STEPS.includes(s)) showStep(s)
    }
    window.addEventListener('popstate', on)
    return () => window.removeEventListener('popstate', on)
  }, [])
  useEffect(() => {
    getGoal().then(setGoalState)
  }, [])
  useEffect(() => {
    if (step !== 'welcome') heading.current?.focus()
  }, [step])
  useEffect(() => {
    const load = () => loadStrength().then(setStrength)
    load()
    window.addEventListener(GAMES_EVENT, load)
    window.addEventListener(REVIEWS_EVENT, load)
    return () => {
      window.removeEventListener(GAMES_EVENT, load)
      window.removeEventListener(REVIEWS_EVENT, load)
    }
  }, [])
  /** Sin partidas que digan el nivel, la prueba es el siguiente paso; con ellas, es opcional. */
  const needsTest = chosenLevel === 'test' && !strength?.fromGames

  const finish = async (next: 'home' | 'placement') => {
    await setGoal(goal)
    localStorage.setItem(KEY, 'done')
    localStorage.removeItem(TEST_KEY)
    onDone(next)
  }
  const skipAll = () => {
    localStorage.setItem(KEY, 'done')
    onDone('home')
  }

  const title = (text: string, sub: string, mood: CoachMood) => (
    <div className="mb-6 flex items-center gap-4">
      <Coach mood={mood} size={72} key={mood} className="animate-pop" />
      <div className="min-w-0 space-y-1">
        <h1 ref={heading} tabIndex={-1} className="page-title outline-none">
          {text}
        </h1>
        <p className="text-gray-300">{sub}</p>
      </div>
    </div>
  )

  if (step === 'welcome')
    return (
      <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="flex items-center justify-center bg-brand-field px-6 pb-5 pt-[max(1.5rem,env(safe-area-inset-top))] sm:p-12">
          <figure className="w-full max-w-[min(300px,34dvh)] animate-fade lg:max-w-[min(460px,62dvh)]">
            <div className="rounded-[8px] shadow-[0_24px_60px_-20px_rgb(5_10_50/0.7)]" aria-hidden="true">
              <Board fen="6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1" arrows={['a1a8']} />
            </div>
            <figcaption className="mt-3 text-center text-sm font-medium text-white/85">{t('Mate del pasillo: la torre sube a a8 y el rey no tiene escapatoria.')}</figcaption>
          </figure>
        </div>
        <main className="flex flex-col justify-center gap-5 px-6 py-7 sm:gap-6 sm:px-12 sm:py-10">
          <div className="flex items-center gap-3">
            <Logo size={44} />
            <span className="figure text-3xl">Jaque</span>
          </div>
          <h1 className="text-[34px] leading-[1.05] sm:text-[52px]">{t('Mejora en ajedrez un poco cada día')}</h1>
          <ul className="flex flex-wrap gap-2" aria-label={t('Gratis y sin anuncios')}>
            {WELCOME_PERKS.map((x) => (
              <li key={x.label} className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3.5 text-[15px] font-bold" style={{ background: pillarSoft(x.color, 14), boxShadow: `inset 0 0 0 1.5px ${pillarSoft(x.color, 35)}` }}>
                <span className="grid h-8 w-8 place-items-center rounded-full" style={{ color: x.color, background: pillarSoft(x.color, 22) }} aria-hidden="true">
                  <Icon name={x.icon} size={18} />
                </span>
                {x.label}
              </li>
            ))}
          </ul>
          <p className="text-sm font-semibold text-gray-300">{t('Gratis y sin anuncios')}</p>
          <div className="space-y-2">
            <p className="font-display text-lg font-bold">{t('Elige tu estilo')}</p>
            <ThemePicker compact />
            <p className="text-xs text-gray-400">{t('Puedes cambiarlo cuando quieras en Ajustes.')}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="btn btn-primary min-h-12 px-6 text-base" onClick={() => setStep('win')}>
              {t('Empezar')}
              <Icon name="arrow" size={20} />
            </button>
            <button className="btn btn-ghost min-h-12 text-base" onClick={skipAll}>
              {t('Saltar la introducción')}
            </button>
          </div>
          <p className="text-sm text-gray-400">
            {t('Tu progreso se guarda en tu dispositivo.')} <PrivacyLink onClick={onPrivacy} />
          </p>
          <div className="flex gap-2" role="radiogroup" aria-label={t('Idioma')}>
            {LANGS.map((l) => (
              <button key={l.id} role="radio" aria-checked={getLang() === l.id} lang={l.id} className="chip min-h-9 text-sm" onClick={() => l.id !== getLang() && void setLang(l.id)}>
                {l.label}
              </button>
            ))}
          </div>
        </main>
      </div>
    )

  return (
    <div className="mx-auto min-h-dvh max-w-3xl px-4 pb-16 pt-6 sm:px-6">
      <div className="mb-8 flex items-center gap-3">
        <button className="btn btn-ghost px-2" onClick={back} aria-label={t('Paso anterior')}>
          <Icon name="back" />
        </button>
        <div
          className="flex flex-1 gap-1.5"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={STEPS.length - 1}
          aria-valuenow={index}
          aria-label={t('Paso {n} de {total}', { n: index, total: STEPS.length - 1 })}
        >
          {STEPS.slice(1).map((s, i) => (
            <span key={s} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i < index ? 'bg-brand' : 'bg-gray-700'}`} />
          ))}
        </div>
        <span className="w-12 text-right text-sm text-gray-400">
          {index}/{STEPS.length - 1}
        </span>
      </div>

      <div key={step} className="view-enter">
        {step === 'win' && <FirstWin onNext={() => setStep('level')} />}
        {step === 'level' && (
          <>
            {title(t('¿Cuál es tu nivel?'), t('Puedes cambiarlo luego.'), 'piensa')}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3" role="radiogroup" aria-label={t('Nivel')}>
              {LEVELS.map((l) => (
                <LevelTile
                  key={l.id}
                  selected={chosenLevel === l.id}
                  onSelect={() => setChosenLevel(l.id)}
                  icon={LEVEL_LOOK[l.id].icon}
                  color={LEVEL_LOOK[l.id].color}
                  title={l.name}
                  tag={LEVEL_LOOK[l.id].tag}
                  meta={l.max === Infinity ? `${l.min}+` : `${l.min}–${l.max}`}
                />
              ))}
              <LevelTile
                selected={chosenLevel === 'test'}
                onSelect={() => setChosenLevel('test')}
                icon="target"
                color="var(--color-brand)"
                title={t('No lo sé')}
                tag={t('Prueba de 5 min')}
                meta="12 puzzles"
              />
            </div>
            <Footer
              disabled={chosenLevel === null}
              onNext={async () => {
                await setSetting('level', typeof chosenLevel === 'number' ? chosenLevel : null)
                setStep('connect')
              }}
            />
          </>
        )}

        {step === 'connect' && (
          <>
            {title(t('Conecta tus partidas'), t('Opcional: tu plan saldrá de tus partidas.'), 'explica')}
            <LinksBox />
            <Footer onNext={() => setStep('goal')} />
          </>
        )}

        {step === 'goal' && (
          <>
            {title(t('Tu objetivo diario'), t('Mejor poco y a diario.'), 'anima')}
            <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label={t('Objetivo diario')}>
              {GOALS.map((g, i) => (
                <button
                  key={g.xp}
                  role="radio"
                  aria-checked={goal === g.xp}
                  aria-label={t('{name}, {xp} XP al día', { name: g.name, xp: g.xp })}
                  onClick={() => setGoalState(g.xp)}
                  className={`flex flex-col items-center gap-1 rounded-[var(--radius-card)] border-2 px-3 py-4 text-center transition-[border-color,background-color,transform] active:scale-[0.97] ${goal === g.xp ? 'border-brand bg-brand-soft' : 'border-gray-700 bg-gray-800 hover:border-gray-600'}`}
                >
                  <span className="flex h-9 items-end" aria-hidden="true">
                    {Array.from({ length: i + 1 }, (_, k) => (
                      <Flame key={k} size={22 + k * 4} lit={goal === g.xp} className="-mx-0.5" />
                    ))}
                  </span>
                  <span className="font-display text-lg font-bold">{g.name}</span>
                  <span className="figure text-2xl leading-none text-brand">{g.xp} XP</span>
                  <span className={`text-sm ${goal === g.xp ? 'text-gray-300' : 'text-gray-400'}`}>{t('~{n} min', { n: GOAL_MIN[g.xp] ?? 10 })}</span>
                </button>
              ))}
            </div>
            <Footer
              onNext={() => finish(needsTest ? 'placement' : 'home')}
              label={needsTest ? t('Hacer la prueba de nivel') : t('Empezar a entrenar')}
              secondary={chosenLevel === 'test' && !needsTest ? { label: t('Hacer la prueba de nivel (opcional)'), onClick: () => finish('placement') } : undefined}
            />
          </>
        )}
      </div>
      <p className="mt-6 text-center text-xs text-gray-400">
        <PrivacyLink onClick={onPrivacy} label={t('Privacidad')} />
      </p>
    </div>
  )
}

function LevelTile(p: { selected: boolean; onSelect: () => void; icon: IconName; color: string; title: string; tag: string; meta: string }) {
  return (
    <button
      role="radio"
      aria-checked={p.selected}
      aria-label={`${p.title}, ${p.meta}`}
      aria-description={p.tag}
      onClick={p.onSelect}
      className="relative flex flex-col items-center gap-1.5 rounded-[var(--radius-card)] border-2 px-3 py-4 text-center transition-[border-color,background-color,transform] active:scale-[0.97]"
      style={p.selected ? { borderColor: p.color, background: pillarSoft(p.color, 16) } : { borderColor: 'var(--color-gray-700)', background: 'var(--color-gray-800)' }}
    >
      {p.selected && (
        <span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full text-gray-900" style={{ background: p.color }} aria-hidden="true">
          <Icon name="check" size={14} />
        </span>
      )}
      <span
        className="grid h-14 w-14 place-items-center rounded-full"
        style={{ color: p.selected ? 'var(--color-gray-900)' : p.color, background: p.selected ? p.color : pillarSoft(p.color), boxShadow: `inset 0 0 0 2px ${pillarSoft(p.color, 45)}` }}
        aria-hidden="true"
      >
        <Icon name={p.icon} size={30} />
      </span>
      <span className="font-display text-lg font-bold leading-tight">{p.title}</span>
      <span className="text-sm leading-tight text-gray-300">{p.tag}</span>
      <span className="text-xs font-semibold text-gray-400 tabular-nums">{p.meta}</span>
    </button>
  )
}
