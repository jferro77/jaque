import { LOGO_SVG } from './logoArt'

const INNER = LOGO_SVG.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')

/** Marca de Jaque (misma imagen que los iconos de la PWA y de Android). */
export default function Logo({ size = 32 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 512 512" aria-hidden="true" dangerouslySetInnerHTML={{ __html: INNER }} />
}
