import { useEffect, useRef, useState } from 'react'
import { setSetting } from '../../lib/db'
import { LEVELS } from '../../lib/levels'
import { DEFAULT_GOAL, GOALS } from '../../lib/xp'
import LinksBox from '../account/sections/LinksSection'
import { PrivacyLink } from '../account/sections/AboutSection'
import { getGoal, setGoal } from '../gamification/store'
import { loadStrength } from '../plan/level'
import { GAMES_EVENT } from '../account/links'
import { REVIEWS_EVENT } from '../review/analysisQueue'
import type { Strength } from '../../lib/strength'
import Footer from './Footer'
import Board from '../board/Board'
import Icon from '../../ui/Icon'
import Logo from '../../ui/Logo'
import { historyStep, KEY, TEST_KEY } from './state'
import { getLang, LANGS, t } from '../../i18n'
import { setLang } from '../../i18n/prefs'

/** M-08: sin paso de repertorio (se elegía sin saber el nivel); lo propone el plan cuando toca. */
type Step = 'welcome' | 'level' | 'connect' | 'goal'
const STEPS: Step[] = ['welcome', 'level', 'connect', 'goal']

const savedStep = (): Step => {
  const s = localStorage.getItem(KEY) as Step | null
  // Quien se quedó en el antiguo paso de repertorio sigue en el objetivo.
  if ((s as string) === 'repertoire') return 'goal'
  return s && STEPS.includes(s) ? s : 'welcome'
}

const LEVEL_TEXT: Record<number, string> = {
  1: t('Sabes mover las piezas o estás aprendiendo. Empezamos por el jaque mate y la táctica básica.'),
  2: t('Juegas partidas completas pero aún se escapan piezas. Táctica, aperturas sanas y finales esenciales.'),
  3: t('Ganas a menudo en tu club. Planes, estructuras de peones y cálculo más profundo.'),
  4: t('Torneos con rating. Estrategia fina, finales técnicos y preparación de aperturas.'),
  5: t('Juego fuerte. Cálculo exigente, profilaxis y finales de nivel maestro.'),
}

const GOAL_TEXT: Record<number, string> = {
  30: t('unos {n} min al día', { n: 5 }),
  50: t('unos {n} min al día', { n: 10 }),
  100: t('unos {n} min al día', { n: 20 }),
  150: t('unos {n} min al día', { n: 30 }),
}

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

  const title = (text: string, sub: string) => (
    <div className="mb-6 space-y-2">
      <h1 ref={heading} tabIndex={-1} className="page-title outline-none">
        {text}
      </h1>
      <p className="max-w-prose text-gray-300">{sub}</p>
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
          <p className="max-w-md text-lg text-gray-300">
            {t('Lecciones por niveles, puzzles que se adaptan a ti y un plan diario que aprende de tus propias partidas. Gratis y sin anuncios.')}
          </p>
          <div className="flex flex-wrap gap-3">
            <button className="btn btn-primary min-h-12 px-6 text-base" onClick={() => setStep('level')}>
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
        {step === 'level' && (
          <>
            {title(t('¿Cuál es tu nivel?'), t('Elige el que más se parezca a ti. Puedes cambiarlo cuando quieras desde Inicio.'))}
            <div className="grid gap-2" role="radiogroup" aria-label={t('Nivel')}>
              {LEVELS.map((l) => (
                <OptionCard
                  key={l.id}
                  selected={chosenLevel === l.id}
                  onSelect={() => setChosenLevel(l.id)}
                  title={`${l.id}. ${l.name}`}
                  meta={l.max === Infinity ? `${l.min}+` : `${l.min}–${l.max}`}
                  text={LEVEL_TEXT[l.id]}
                />
              ))}
              <OptionCard
                selected={chosenLevel === 'test'}
                onSelect={() => setChosenLevel('test')}
                title={t('No lo sé: hacer una prueba')}
                meta="12 puzzles · 5 min"
                text={t('La prueba de nivel se adapta a tus respuestas. Se hace al terminar.')}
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
            {title(
              t('Conecta tus partidas'),
              t('Opcional: así tu nivel y tus ejercicios salen de tus partidas reales.'),
            )}
            <LinksBox />
            <Footer onNext={() => setStep('goal')} />
          </>
        )}

        {step === 'goal' && (
          <>
            {title(t('Tu objetivo diario'), t('Cuánta XP quieres ganar cada día. Lo importante es la constancia: mejor poco y a diario.'))}
            <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={t('Objetivo diario')}>
              {GOALS.map((g) => (
                <OptionCard
                  key={g.xp}
                  selected={goal === g.xp}
                  onSelect={() => setGoalState(g.xp)}
                  title={g.name}
                  meta={`${g.xp} XP`}
                  text={GOAL_TEXT[g.xp]}
                />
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

function OptionCard(p: { selected: boolean; onSelect: () => void; title: string; meta: string; text: string }) {
  return (
    <button
      role="radio"
      aria-checked={p.selected}
      aria-label={`${p.title}, ${p.meta}`}
      aria-description={p.text}
      onClick={p.onSelect}
      className={`flex w-full items-start gap-3 rounded-[14px] border-2 p-4 text-left transition-colors ${p.selected ? 'border-brand bg-brand-soft' : 'border-gray-700 bg-gray-800 hover:border-gray-600'}`}
    >
      <span
        className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${p.selected ? 'border-brand bg-brand text-on-brand' : 'border-gray-500'}`}
      >
        {p.selected && <Icon name="check" size={14} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="font-display text-lg font-bold">{p.title}</span>
          <span className="whitespace-nowrap text-sm font-semibold text-gray-400 tabular-nums">{p.meta}</span>
        </span>
        <span className="mt-0.5 block text-[15px] text-gray-300">{p.text}</span>
      </span>
    </button>
  )
}
