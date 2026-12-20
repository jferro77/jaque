import { useId } from 'react'
import Icon from './Icon'
import { speak, stopSpeaking, useSpeaking, useVoiceAvailable } from './speech'
import { t } from '../i18n'

/**
 * NEW-012: altavoz para que el entrenador lea su mensaje. Sin voz del idioma en el sistema no se pinta.
 * `text` puede ser una función (p. ej. leer el texto visible de un bocadillo en el momento de tocar).
 */
export default function SpeakButton({ text, size = 36, className = '' }: { text: string | (() => string); size?: number; className?: string }) {
  const id = useId()
  const voice = useVoiceAvailable()
  const speaking = useSpeaking(id)
  if (!voice) return null
  return (
    <button
      type="button"
      className={`grid shrink-0 place-items-center rounded-full transition-[background-color,transform] active:scale-90 ${speaking ? 'bg-brand text-on-brand' : 'bg-gray-700/70 text-gray-200 hover:bg-gray-700'} ${className}`}
      style={{ width: size, height: size }}
      aria-label={speaking ? t('Parar la voz') : t('Escuchar')}
      aria-pressed={speaking}
      onClick={() => (speaking ? stopSpeaking() : speak(typeof text === 'function' ? text() : text, id))}
    >
      <Icon name="speaker" size={Math.round(size * 0.55)} className={speaking ? 'animate-pulse' : ''} />
    </button>
  )
}
