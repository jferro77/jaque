import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initTheme } from './ui/theme'
import { initNative, isNative } from './lib/native'

// Errores sin capturar: de momento solo a la consola (el registro remoto llega en la Fase 4 de la auditoría).
window.addEventListener('error', (e) => console.error('[jaque] Error sin capturar:', e.error ?? e.message))
window.addEventListener('unhandledrejection', (e) => console.error('[jaque] Promesa rechazada sin capturar:', e.reason))

initTheme()
void initNative()
if (!isNative()) void import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true }))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
