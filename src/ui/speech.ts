import { useEffect, useState } from 'react'
import { getLang } from '../i18n'
import { speakable } from '../lib/speech'

/**
 * NEW-012 Voz del entrenador: Web Speech API con una voz del sistema en el idioma de la interfaz (sin TTS en la
 * nube). Si el navegador o la WebView no tienen `speechSynthesis`, o no hay ninguna voz del idioma, no hay voz y los
 * botones se ocultan. Las voces llegan tarde en Chrome (evento `voiceschanged`).
 */
const synth = (): SpeechSynthesis | null => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null)

function pickVoice(): SpeechSynthesisVoice | null {
  const s = synth()
  if (!s) return null
  const lang = getLang()
  const voices = s.getVoices().filter((v) => v.lang.toLowerCase().replace('_', '-').split('-')[0] === lang)
  const pref = lang === 'es' ? ['es-es', 'es-mx', 'es-us'] : ['en-gb', 'en-us']
  const rank = (v: SpeechSynthesisVoice) => {
    const i = pref.indexOf(v.lang.toLowerCase().replace('_', '-'))
    return (v.localService ? 0 : 10) + (i < 0 ? 5 : i)
  }
  return voices.sort((a, b) => rank(a) - rank(b))[0] ?? null
}

const listeners = new Set<() => void>()
let speakingId: string | null = null
const notify = () => listeners.forEach((f) => f())

/** ¿Hay voz del idioma? Se actualiza cuando el sistema termina de cargar las voces. */
export function useVoiceAvailable(): boolean {
  const [ok, setOk] = useState(() => !!pickVoice())
  useEffect(() => {
    const s = synth()
    if (!s) return
    const f = () => setOk(!!pickVoice())
    f()
    s.addEventListener('voiceschanged', f)
    return () => s.removeEventListener('voiceschanged', f)
  }, [])
  return ok
}

/** Lee el texto (corta lo que se estuviera leyendo). `id` identifica quién habla, para `useSpeaking`. */
export function speak(text: string, id: string | null = null) {
  const s = synth()
  const voice = pickVoice()
  const clean = speakable(text)
  if (!s || !voice || !clean) return
  s.cancel()
  const u = new SpeechSynthesisUtterance(clean)
  u.voice = voice
  u.lang = voice.lang
  u.rate = 1
  speakingId = id
  const end = () => {
    if (speakingId === id) {
      speakingId = null
      notify()
    }
  }
  u.onend = end
  u.onerror = end
  s.speak(u)
  notify()
}

export function stopSpeaking() {
  synth()?.cancel()
  speakingId = null
  notify()
}

/** ¿Está hablando ahora el botón `id`? */
export function useSpeaking(id: string): boolean {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const f = () => setOn(speakingId === id)
    listeners.add(f)
    return () => {
      listeners.delete(f)
      if (speakingId === id) stopSpeaking()
    }
  }, [id])
  return on
}

/** Ajuste por dispositivo: anunciar cada jugada del tablero en voz alta. */
const MOVES_KEY = 'jaque:speak-moves'
const MOVES_EVENT = 'jaque:speak-moves'
export const getSpeakMoves = (): boolean => typeof localStorage !== 'undefined' && localStorage.getItem(MOVES_KEY) === '1'

export function setSpeakMoves(on: boolean) {
  localStorage.setItem(MOVES_KEY, on ? '1' : '0')
  window.dispatchEvent(new CustomEvent(MOVES_EVENT))
}

export function useSpeakMoves(): boolean {
  const [on, setOn] = useState(getSpeakMoves)
  useEffect(() => {
    const f = () => setOn(getSpeakMoves())
    window.addEventListener(MOVES_EVENT, f)
    return () => window.removeEventListener(MOVES_EVENT, f)
  }, [])
  return on
}
