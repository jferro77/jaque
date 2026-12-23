import SessionSection from './sections/SessionSection'
import { ScreenTitle } from '../../ui/game'
import RichIcon from '../../ui/RichIcon'
import Icon from '../../ui/Icon'
import { openTour } from '../tour/state'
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
      <button className="card flex w-full items-center gap-3 !py-3 text-left transition-colors hover:bg-gray-700" onClick={openTour} data-tour="account-tour">
        <RichIcon name="map" color="var(--color-sky)" size={36} />
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg font-bold leading-tight">{t('Ver el tutorial')}</span>
          <span className="block text-sm text-gray-400">{t('Un paseo guiado por toda la app')}</span>
        </span>
        <Icon name="arrow" size={20} className="text-gray-400" />
      </button>
      <SessionSection onPrivacy={onPrivacy} />
      <StudySection />
      <AppearanceSection />
      <LinksSection />
      <DataSection />
      <AboutSection onPrivacy={onPrivacy} />
    </div>
  )
}
