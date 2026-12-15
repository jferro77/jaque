import { PRIVACY_SECTIONS, PRIVACY_UPDATED } from '../../content/privacy'
import { PRIVACY_EN_SECTIONS, PRIVACY_EN_UPDATED } from '../../content/privacy-en'
import Icon from '../../ui/Icon'
import { getLang, t } from '../../i18n'

/**
 * Política de privacidad (`?v=privacy`). El texto en español está también en `public/privacidad.html`; en inglés,
 * `content/privacy-en.ts` (JQ-015).
 */
export default function PrivacyPage({ onBack }: { onBack: () => void }) {
  const en = getLang() === 'en'
  const sections = en ? PRIVACY_EN_SECTIONS : PRIVACY_SECTIONS
  const updated = en ? PRIVACY_EN_UPDATED : PRIVACY_UPDATED
  return (
    <article className="mx-auto max-w-2xl space-y-4">
      <button className="btn btn-ghost -ml-2 px-2" onClick={onBack}>
        <Icon name="back" size={20} />
        {t('Volver')}
      </button>
      <header className="space-y-1">
        <h1 className="page-title">{t('Privacidad')}</h1>
        <p className="text-sm text-gray-400">{t('Última actualización:')} {updated}</p>
      </header>
      {sections.map((s) => (
        <section key={s.title} className="card space-y-2">
          <h2 className="text-lg">{s.title}</h2>
          {s.paragraphs.slice(0, 1).map((p) => (
            <p key={p} className="text-sm text-gray-300">
              {p}
            </p>
          ))}
          {s.items && (
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-gray-300">
              {s.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          )}
          {s.paragraphs.slice(1).map((p) => (
            <p key={p} className="text-sm text-gray-300">
              {p}
            </p>
          ))}
        </section>
      ))}
    </article>
  )
}
