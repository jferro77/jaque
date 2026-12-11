import logo from './logo.png'

/** Marca de Jaque (la misma imagen que los iconos de la PWA y de Android). */
export default function Logo({ size = 32 }: { size?: number }) {
  return <img src={logo} width={size} height={size} alt="" aria-hidden="true" className="shrink-0 rounded-[22%]" />
}
