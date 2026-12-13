import SessionSection from './sections/SessionSection'
import AppearanceSection from './sections/AppearanceSection'
import LinksSection from './sections/LinksSection'
import DataSection from './sections/DataSection'
import AboutSection from './sections/AboutSection'

/** Cuenta y ajustes: cada sección va en su fichero (sections/). */
export default function AccountPage({ onPrivacy }: { onPrivacy: () => void }) {
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="page-title">Cuenta y ajustes</h1>
      <SessionSection onPrivacy={onPrivacy} />
      <AppearanceSection />
      <LinksSection />
      <DataSection />
      <AboutSection onPrivacy={onPrivacy} />
    </div>
  )
}
