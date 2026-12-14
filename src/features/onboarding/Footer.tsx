import Icon from '../../ui/Icon'
import { t } from '../../i18n'

/** Pie común de los pasos de la introducción: siempre a la vista, con «Continuar» a la derecha. */
export default function Footer({
  onNext,
  disabled,
  label = t('Continuar'),
  secondary,
}: {
  onNext: () => void
  disabled?: boolean
  label?: string
  secondary?: { label: string; onClick: () => void }
}) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 mt-6 flex flex-col-reverse gap-2 border-t border-gray-700 bg-gray-900/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:-mx-6 sm:flex-row sm:justify-end sm:px-6">
      {secondary && (
        <button className="btn btn-ghost min-h-12 text-base" onClick={secondary.onClick}>
          {secondary.label}
        </button>
      )}
      <button className="btn btn-primary min-h-12 w-full px-6 text-base sm:w-auto" disabled={disabled} onClick={onNext}>
        {label}
        <Icon name="arrow" size={20} />
      </button>
    </div>
  )
}
