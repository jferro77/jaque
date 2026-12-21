import SessionSection from './sections/SessionSection'
import { ScreenTitle } from '../../ui/game'
import AppearanceSection from './sections/AppearanceSection'
import StudySection from './sections/StudySection'
import LinksSection from './sections/LinksSection'
import DataSection from './sections/DataSection'
import AboutSection from './sections/AboutSection'
import { t } from '../../i18n'

/** Cuenta y ajustes: cada sección va en su fichero (sections/). */
export default function AccountPage({ onPrivacy }: { onPrivacy: () => void }) {
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <ScreenTitle icon="user" color="var(--color-sky)" title={t('Cuenta y ajustes')} />
      <SessionSection onPrivacy={onPrivacy} />
      <StudySection />
      <AppearanceSection />
      <LinksSection />
      <DataSection />
      <AboutSection onPrivacy={onPrivacy} />
    </div>
  )
}
