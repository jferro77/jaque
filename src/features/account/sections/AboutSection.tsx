import Icon from '../../../ui/Icon'
import { box } from './styles'
import PerfDetails from './PerfDetails'
import { t } from '../../../i18n'
import { SectionHead } from '../../../ui/kit'

/**
 * Dirección pública del código fuente (`VITE_SOURCE_URL`). Chessground y Stockfish son GPL-3.0: al distribuir
 * la app hay que ofrecer su código. Basta con poner la URL del repositorio público en la variable de entorno.
 */
const SOURCE_URL = import.meta.env.VITE_SOURCE_URL?.trim() || null

/** Enlace a la pantalla Privacidad con aspecto de enlace (va por el historial de la app). */
export function PrivacyLink({ onClick, label = t('Política de privacidad') }: { onClick: () => void; label?: string }) {
  return (
    <a
      className="underline"
      href="?v=privacy"
      onClick={(e) => {
        e.preventDefault()
        onClick()
      }}
    >
      {label}
    </a>
  )
}

/** «1.0.0+2026-12-13» (vite.config.ts): la misma que llevan los informes de errores. */
const [VERSION, BUILT] = __APP_VERSION__.split('+')

const CREDITS: { name: string; what: string; license: string; url: string }[] = [
  { name: 'Stockfish', what: t('motor de análisis'), license: 'GPL-3.0', url: 'https://github.com/official-stockfish/Stockfish' },
  { name: 'Maia Chess (Maia-1)', what: t('rival humano'), license: 'GPL-3.0', url: 'https://github.com/CSSLab/maia-chess' },
  { name: 'Chessground', what: t('tablero'), license: 'GPL-3.0', url: 'https://github.com/lichess-org/chessground' },
  { name: 'chess.js', what: t('reglas del ajedrez'), license: 'BSD-2-Clause', url: 'https://github.com/jhlywa/chess.js' },
  { name: 'ts-fsrs', what: t('repaso espaciado'), license: 'MIT', url: 'https://github.com/open-spaced-repetition/ts-fsrs' },
  { name: 'Dexie', what: t('base de datos local'), license: 'Apache-2.0', url: 'https://github.com/dexie/Dexie.js' },
  { name: 'React, Supabase JS, Capacitor', what: t('interfaz, cuenta y app'), license: 'MIT', url: 'https://github.com/facebook/react' },
  { name: 'Chakra Petch', what: t('tipografía'), license: 'OFL-1.1', url: 'https://github.com/cadsondemak/Chakra-Petch' },
  { name: 'Fraunces', what: t('tipografía'), license: 'OFL-1.1', url: 'https://github.com/undercasetype/Fraunces' },
  { name: 'Nunito', what: t('tipografía'), license: 'OFL-1.1', url: 'https://github.com/googlefonts/nunito' },
  { name: 'Fluent Emoji (Microsoft)', what: t('iconos a color'), license: 'MIT', url: 'https://github.com/microsoft/fluentui-emoji' },
  { name: 'cburnett (Colin M.L. Burnett)', what: t('piezas de ajedrez'), license: 'GPLv2+', url: 'https://github.com/lichess-org/lila/tree/master/public/piece/cburnett' },
  { name: 'game-icons.net (Delapouite, Lorc…)', what: t('cofres'), license: 'CC BY 3.0', url: 'https://game-icons.net' },
  { name: 'Avataaars (Pablo Stanley)', what: t('retratos de los entrenadores'), license: t('libre, también uso comercial'), url: 'https://avataaars.com/' },
  { name: 'DiceBear', what: t('generador de avatares'), license: 'MIT', url: 'https://github.com/dicebear/dicebear' },
  { name: 'canvas-confetti', what: t('confeti'), license: 'ISC', url: 'https://github.com/catdad/canvas-confetti' },
  { name: 'Inter', what: t('tipografía'), license: 'OFL-1.1', url: 'https://github.com/rsms/inter' },
  { name: t('Puzzles de Lichess'), what: t('base de puzzles'), license: 'CC0', url: 'https://database.lichess.org/#puzzles' },
  { name: 'lichess-org/chess-openings', what: t('nombres de aperturas'), license: 'CC0', url: 'https://github.com/lichess-org/chess-openings' },
  { name: t('Partidas de Lichess'), what: t('estadísticas de apertura'), license: 'CC0', url: 'https://database.lichess.org/' },
]

/** Acerca de: licencias, código fuente y enlace a Privacidad. */
export default function AboutSection({ onPrivacy }: { onPrivacy: () => void }) {
  return (
    <section className={box}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <SectionHead icon="bulb" color="var(--color-analysis)">{t('Acerca de y licencias')}</SectionHead>
        <button className="btn btn-ghost min-h-9 px-2 text-sm" onClick={onPrivacy}>
          <Icon name="lock" size={16} />
          {t('Privacidad')}
        </button>
      </div>
      <p className="text-sm text-gray-300">
        {t('Jaque usa software libre y datos abiertos. Stockfish, Chessground y las redes de Maia se distribuyen bajo la licencia GNU GPL v3, que te da derecho a obtener, estudiar y modificar su código.')}
        {SOURCE_URL ? (
          <>
            {' '}
            <a className="underline" href={SOURCE_URL} target="_blank" rel="noreferrer">
              {t('Código fuente de Jaque')}
            </a>
            .
          </>
        ) : (
          // TODO(legal): definir VITE_SOURCE_URL al publicar el repositorio. Mientras tanto, el código se ofrece a
          // petición por el correo de contacto de la ficha de la tienda (no hay correo propio en la app todavía).
          ' ' + t('Puedes pedirnos el código fuente completo de Jaque escribiendo al correo de contacto que aparece en la ficha de la app en la tienda.')
        )}
      </p>
      <ul className="space-y-1 text-sm">
        {CREDITS.map((c) => (
          <li key={c.name}>
            <a className="underline" href={c.url} target="_blank" rel="noreferrer">
              {c.name}
            </a>{' '}
            <span className="text-gray-400">
              — {c.what} · {c.license}
            </span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-gray-400">
        Jaque {VERSION}
        {BUILT && ` · ${t('compilada el {date}', { date: BUILT })}`}
      </p>
      <PerfDetails />
    </section>
  )
}
