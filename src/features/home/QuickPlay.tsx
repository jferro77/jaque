import { t } from '../../i18n'
import RichIcon, { type RichIconName } from '../../ui/RichIcon'
import { useGami } from '../gamification/store'

/*
 * Diversión F8 · Accesos rápidos de Inicio: cuatro fichas grandes con dibujo (puzzle del día, Contrarreloj, Sin fallos
 * y jugar contra el entrenador). Sustituye a la tarjeta de «Hoy» y a la lista de partidas recientes.
 */

export interface QuickNav {
  onDaily: () => void
  onRun: (mode: 'rush3' | 'streak') => void
  onPlay: () => void
  onGames: () => void
}

export default function QuickPlay({ nav }: { nav: QuickNav }) {
  const g = useGami()
  const best = g?.best
  const tiles: { id: string; icon: RichIconName; color: string; title: string; sub: string; done?: boolean; go: () => void }[] = [
    { id: 'daily', icon: 'puzzle', color: 'var(--color-tactics)', title: t('Puzzle del día'), sub: g?.dailyDone ? t('¡Hecho!') : '+20 XP', done: g?.dailyDone, go: nav.onDaily },
    { id: 'rush', icon: 'bolt', color: 'var(--color-gold)', title: t('Contrarreloj'), sub: best?.rush3 ? t('Récord: {n}', { n: best.rush3 }) : t('3 minutos'), go: () => nav.onRun('rush3') },
    { id: 'streak', icon: 'target', color: 'var(--color-calc)', title: t('Sin fallos'), sub: best?.streak ? t('Récord: {n}', { n: best.streak }) : t('Hasta el primer fallo'), go: () => nav.onRun('streak') },
    { id: 'play', icon: 'knight', color: 'var(--color-brand)', title: t('Jugar'), sub: t('Contra el entrenador'), go: nav.onPlay },
  ]
  return (
    <section aria-label={t('Juega ya')} data-tour="home-quick" className="space-y-2">
      <div className="grid grid-cols-2 gap-3">
        {tiles.map((x) => (
          <button key={x.id} className="g-quick relative" style={{ ['--c' as string]: x.color }} onClick={x.go} data-testid={`quick-${x.id}`}>
            <RichIcon name={x.icon} color={x.color} size={36} />
            <span className="min-w-0">
              <span className="block font-display text-base font-extrabold leading-tight">{x.title}</span>
              <span className="block truncate text-xs font-bold text-gray-400">{x.sub}</span>
            </span>
            {x.done && (
              <span className="g-quick-done" aria-hidden="true">
                <RichIcon name="check" color="var(--color-ok)" size={22} />
              </span>
            )}
          </button>
        ))}
      </div>
      <button className="w-full py-1 text-center text-sm font-bold text-brand" onClick={nav.onGames}>
        {t('Ver tus partidas')}
      </button>
    </section>
  )
}
