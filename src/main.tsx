import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initTheme } from './ui/theme'
import { initNative, isNative } from './lib/native'
import { reportError } from './lib/errorReport'

// Errores sin capturar: a la consola y, en producción, al registro (como mucho 5 por sesión, sin datos personales).
window.addEventListener('error', (e) => {
  console.error('[jaque] Error sin capturar:', e.error ?? e.message)
  reportError('error', e.error ?? e.message)
})
window.addEventListener('unhandledrejection', (e) => {
  console.error('[jaque] Promesa rechazada sin capturar:', e.reason)
  reportError('rejection', e.reason)
})

initTheme()
void initNative()
if (!isNative()) void import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true }))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
