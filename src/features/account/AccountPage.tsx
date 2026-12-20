import SessionSection from './sections/SessionSection'
import AppearanceSection from './sections/AppearanceSection'
import StudySection from './sections/StudySection'
import LinksSection from './sections/LinksSection'
import DataSection from './sections/DataSection'
import AboutSection from './sections/AboutSection'
import { t } from '../../i18n'
import { GlyphTile } from '../../ui/kit'

/** Cuenta y ajustes: cada sección va en su fichero (sections/). */
export default function AccountPage({ onPrivacy }: { onPrivacy: () => void }) {
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center gap-3">
        <GlyphTile icon="account" color="var(--color-brand)" size={48} />
        <h1 className="page-title">{t('Cuenta y ajustes')}</h1>
      </div>
      <SessionSection onPrivacy={onPrivacy} />
      <StudySection />
      <AppearanceSection />
      <LinksSection />
      <DataSection />
      <AboutSection onPrivacy={onPrivacy} />
    </div>
  )
}
