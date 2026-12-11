import { useId } from 'react'
import { LOGO_SVG } from './logoArt'

const INNER = LOGO_SVG.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')

/**
 * Marca de Jaque (misma imagen que los iconos de la PWA y de Android). Cada copia lleva sus propios ids de
 * degradado: si dos logos comparten id y el primero está oculto (barra lateral en móvil), Chrome no pinta el fondo.
 */
export default function Logo({ size = 32 }: { size?: number }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const html = INNER.replace(/\b(jbg|jbadge|jclip)\b/g, `$1${id}`)
  return <svg width={size} height={size} viewBox="0 0 512 512" aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />
}
