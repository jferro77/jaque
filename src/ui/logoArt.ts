/**
 * Logotipo de Jaque: un caballo simpático con el «!!» de jugada brillante (aprender y analizar partidas),
 * sobre un degradado cobalto con casillas de tablero. Lo usan `Logo.tsx` y `scripts/make-icons.ts`.
 */
export const LOGO_DEFS = `<defs>
<linearGradient id="jbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a5cf0"/><stop offset="1" stop-color="#2a2fb0"/></linearGradient>
<linearGradient id="jbadge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a5c"/><stop offset="1" stop-color="#ff5a4a"/></linearGradient>
</defs>`
// Casillas del tablero, muy suaves, abajo a la izquierda.
const board = [0,1,2,3].flatMap(r=>[0,1,2,3].filter(c=>(r + c) % 2 === 0).map(c=>`<rect x="${c*64}" y="${256+r*64}" width="64" height="64"/>`)).join('')
export const LOGO_BG = `<rect width="512" height="512" fill="url(#jbg)"/><g fill="#fff" opacity="0.07">${board}</g>`
const KNIGHT = 'M340 388C352 300 350 196 300 136L312 86L268 116C222 116 182 146 160 188L136 232C128 250 142 266 162 264L206 256C222 254 236 248 248 238C226 286 190 322 182 388Z'
const MANE = 'M306 148C334 196 340 262 334 330'
export const LOGO_MARK = `
<path d="${KNIGHT}" fill="#fff"/>
<path d="${MANE}" fill="none" stroke="#dfe3ff" stroke-width="14" stroke-linecap="round"/>
<circle cx="236" cy="172" r="15" fill="#1f2470"/><circle cx="241" cy="166" r="5" fill="#fff"/>
<circle cx="154" cy="240" r="6" fill="#1f2470" opacity="0.5"/>
<path d="M172 252q16 6 30-4" fill="none" stroke="#1f2470" stroke-width="6" stroke-linecap="round" opacity="0.55"/>
<rect x="172" y="372" width="180" height="26" rx="12" fill="#fff"/>
<rect x="148" y="402" width="228" height="38" rx="16" fill="#fff"/>
<g transform="translate(22 -14) rotate(12 382 150) scale(0.92) translate(30 12)">
<path d="M382 82a68 68 0 1 1-46 118l-30 18 10-34a68 68 0 0 1 66-102z" fill="url(#jbadge)" stroke="#2f3ac0" stroke-width="10" stroke-linejoin="round"/>
<rect x="356" y="112" width="18" height="50" rx="9" fill="#fff"/><circle cx="365" cy="182" r="10" fill="#fff"/>
<rect x="390" y="112" width="18" height="50" rx="9" fill="#fff"/><circle cx="399" cy="182" r="10" fill="#fff"/>
</g>
<path d="M112 96l8 22 22 8-22 8-8 22-8-22-22-8 22-8z" fill="#ffd36a"/>
<path d="M440 312l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" fill="#ffd36a" opacity="0.9"/>`
/** Silueta del caballo con su base (icono de las notificaciones, en blanco). */
export const LOGO_SILHOUETTE = `<path d="${KNIGHT}"/><rect x="172" y="372" width="180" height="26" rx="12"/><rect x="148" y="402" width="228" height="38" rx="16"/>`

/** Icono completo con esquinas redondeadas (favicon, PWA, logo de la app). */
export const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${LOGO_DEFS}<clipPath id="jclip"><rect width="512" height="512" rx="120"/></clipPath><g clip-path="url(#jclip)">${LOGO_BG}${LOGO_MARK}</g></svg>`
