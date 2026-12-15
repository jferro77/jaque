// Genera las imágenes maestras del logo «Nocturno» (rey lima con el «+» magenta del jaque sobre noche violácea)
// en assets/logo/. Después: node scripts/make-icons.ts && npx capacitor-assets generate --android
// El logo anterior (lupa naranja) está en assets/logo/original-naranja/ y en el historial de git.
import { writeFileSync } from 'node:fs'
import { Resvg } from '@resvg/resvg-js'

/** Rey y «+» en un lienzo de 1024; `k` escala el dibujo alrededor del centro. */
const mark = (k: number) => `<g transform="translate(512 512) scale(${k}) translate(-512 -512)">
  <g fill="#c6f432">
    <rect x="452" y="150" width="56" height="170" rx="14"/>
    <rect x="400" y="200" width="160" height="54" rx="14"/>
    <path d="M330 352C330 300 630 300 630 352L588 590H372Z"/>
    <rect x="352" y="606" width="256" height="50" rx="25"/>
    <path d="M392 672H568L618 800H342Z"/>
    <rect x="282" y="812" width="396" height="78" rx="34"/>
  </g>
  <g fill="#ff4d94">
    <rect x="723" y="222" width="46" height="170" rx="23"/>
    <rect x="661" y="284" width="170" height="46" rx="23"/>
  </g>
</g>`

const bg = (size: number, rx: number) => `<defs>
  <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2e2660"/><stop offset="1" stop-color="#14121f"/></linearGradient>
  <radialGradient id="r" cx="0.45" cy="0.55" r="0.5"><stop offset="0" stop-color="#c6f432" stop-opacity="0.16"/><stop offset="1" stop-color="#c6f432" stop-opacity="0"/></radialGradient>
</defs><rect width="${size}" height="${size}" rx="${rx}" fill="url(#g)"/><rect width="${size}" height="${size}" rx="${rx}" fill="url(#r)"/>`

const svg = (body: string, size = 1024) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${body}</svg>`
const png = (s: string, w: number) => new Resvg(s, { fitTo: { mode: 'width', value: w } }).render().asPng()

const L = 'assets/logo'
writeFileSync(`${L}/icon.png`, png(svg(bg(1024, 0) + mark(0.92)), 1024))
writeFileSync(`${L}/icon-padded.png`, png(svg(bg(1024, 0) + mark(0.66)), 1024))
// Logo de la interfaz y favicon: el mismo dibujo, algo más grande (a 16–34 px se lee igual, es una silueta).
writeFileSync(`${L}/icon-small.svg`, svg(bg(1024, 225) + mark(1.02)))
// Pantalla de carga: fondo liso de la app y el dibujo en el centro.
writeFileSync(`${L}/splash.png`, png(svg(`<rect width="1024" height="1024" fill="#14121f"/>` + mark(0.34)), 2732))
console.log('assets/logo: icon.png, icon-padded.png, icon-small.svg, splash.png')
