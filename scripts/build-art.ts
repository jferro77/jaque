/**
 * Genera el arte de terceros de Jaque (rediseño de iconos, dic. 2026). Se ejecuta a mano: `node scripts/build-art.ts`.
 *
 * - Iconos a color: Fluent Emoji (Microsoft, licencia MIT) → `public/art/<nombre>.svg` (ficheros sueltos, se cargan
 *   bajo demanda y quedan en caché; no engordan el JavaScript).
 * - Piezas de ajedrez y cofres: game-icons.net (Delapouite, Lorc y otros; CC BY 3.0) → trazados en
 *   `src/ui/art/gameIcons.ts`; `RichIcon` les pone color, volumen y el acabado del tema.
 * - Entrenadores: Avataaars (Pablo Stanley, «free for personal and commercial use») con DiceBear (MIT) →
 *   `src/ui/coach/avatars.ts`, un retrato por entrenador y gesto.
 * Los créditos están en Ajustes › Acerca de (`AboutSection.tsx`) y en docs/iconos/referencias.md.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createAvatar } from '@dicebear/core'
import * as avataaars from '@dicebear/avataaars'

type IconSet = { width?: number; height?: number; icons: Record<string, { body: string; width?: number; height?: number }>; aliases?: Record<string, { parent: string }> }
const load = (name: string): IconSet => JSON.parse(readFileSync(`node_modules/@iconify-json/${name}/icons.json`, 'utf8'))

/** Nombre en Jaque → emoji de Fluent (estilo «Color», 3D suave). */
export const FLUENT: Record<string, string> = {
  star: 'star',
  sparkle: 'glowing-star',
  flame: 'fire',
  bolt: 'high-voltage',
  crown: 'crown',
  home: 'house',
  map: 'world-map',
  puzzle: 'puzzle-piece',
  trophy: 'trophy',
  user: 'bust-in-silhouette',
  friends: 'handshake',
  castle: 'castle',
  lock: 'locked',
  check: 'check-mark-button',
  book: 'open-book',
  books: 'books',
  repeat: 'repeat-button',
  bulb: 'light-bulb',
  target: 'bullseye',
  crack: 'warning',
  gift: 'wrapped-gift',
  buoy: 'ring-buoy',
  snow: 'ice',
  calendar: 'spiral-calendar',
  heart: 'red-heart',
  eye: 'eye',
  diamond: 'gem-stone',
  clock: 'stopwatch',
  chart: 'chart-increasing',
  medal: 'sports-medal',
  magnifier: 'magnifying-glass-tilted-left',
  swords: 'crossed-swords',
  brain: 'brain',
  muscle: 'flexed-biceps',
  party: 'party-popper',
  hourglass: 'hourglass-not-done',
  robot: 'robot',
  dice: 'game-die',
  scales: 'balance-scale',
  trap: 'mouse-trap',
}

/** Nombre en Jaque → icono de game-icons.net (silueta, se colorea con volumen). */
const GAME: Record<string, string> = {
  chest: 'locked-chest',
  chestOpen: 'open-treasure-chest',
}

function fluent() {
  const set = load('fluent-emoji')
  mkdirSync('public/art', { recursive: true })
  for (const [ours, theirs] of Object.entries(FLUENT)) {
    const name = set.icons[theirs] ? theirs : set.aliases?.[theirs]?.parent
    const icon = name && set.icons[name]
    if (!icon) throw new Error(`Fluent Emoji: falta ${theirs}`)
    const w = icon.width ?? set.width ?? 32
    const h = icon.height ?? set.height ?? 32
    // Menos decimales (2): mismo dibujo a la vista, ~30 % menos de peso.
    const body = icon.body.replace(/(\d+\.\d{2})\d+/g, '$1')
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><!-- Fluent Emoji «${theirs}» · © Microsoft Corporation · MIT --> ${body}</svg>\n`
    writeFileSync(`public/art/${ours}.svg`, svg)
  }
  writeFileSync(
    'src/ui/art/fluent.ts',
    `/* Generado por scripts/build-art.ts: iconos de Fluent Emoji (© Microsoft Corporation, MIT) en public/art/. */\nexport const FLUENT_NAMES = ${JSON.stringify(Object.keys(FLUENT))} as const\n\nexport type FluentName = (typeof FLUENT_NAMES)[number]\n`,
  )
}

function game() {
  const set = load('game-icons')
  const out: string[] = []
  for (const [ours, theirs] of Object.entries(GAME)) {
    const body = set.icons[theirs]?.body
    if (!body) throw new Error(`game-icons: falta ${theirs}`)
    const d = [...body.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join('')
    out.push(`  ${ours}: '${d}',`)
  }
  writeFileSync(
    'src/ui/art/gameIcons.ts',
    `/* Generado por scripts/build-art.ts. Siluetas de game-icons.net (Delapouite, Lorc y otros), CC BY 3.0:\n * https://game-icons.net · https://creativecommons.org/licenses/by/3.0/ — rejilla de 512. */\nexport const GAME_ICONS = {\n${out.join('\n')}\n} as const\n\nexport type GameIconName = keyof typeof GAME_ICONS\n`,
  )
}

/**
 * Piezas de ajedrez: las mismas del tablero («cburnett» de Colin M.L. Burnett, que trae chessground), en su versión
 * blanca. Se guardan con marcadores: __F__ relleno (degradado del color), __K__ tinta (currentColor), __W__ grosor.
 */
function chess() {
  const css = readFileSync('node_modules/chessground/assets/chessground.cburnett.css', 'utf8')
  const out: string[] = []
  for (const piece of ['pawn', 'knight', 'bishop', 'rook', 'queen', 'king']) {
    const m = css.match(new RegExp(`piece\\.${piece}\\.white\\s*\\{[^}]*base64,([^'")]+)`))
    if (!m) throw new Error(`cburnett: falta ${piece}`)
    const inner = Buffer.from(m[1], 'base64')
      .toString()
      .replace(/^<svg[^>]*>/, '')
      .replace(/<\/svg>\s*$/, '')
      .replace(/fill="#fff"/g, 'fill="__F__"')
      .replace(/(fill|stroke)="#000"/g, '$1="__K__"')
      .replace(/stroke-width="1\.5"/g, 'stroke-width="__W__"')
    out.push(`  ${piece}: ${JSON.stringify(inner)},`)
  }
  writeFileSync(
    'src/ui/art/chessPieces.ts',
    `/* Generado por scripts/build-art.ts. Piezas «cburnett» (Colin M.L. Burnett, GPLv2+), las mismas del tablero\n * (chessground). Rejilla de 45; marcadores __F__ (relleno), __K__ (tinta), __W__ (grosor). */\nexport const CHESS_PIECES = {\n${out.join('\n')}\n} as const\n\nexport type ChessPieceName = keyof typeof CHESS_PIECES\n`,
  )
}

/** Entrenadores: rasgos fijos de cada uno (Avataaars). */
const COACHES = {
  vera: {
    top: ['bob'],
    hairColor: ['2c1b18'],
    accessories: ['round'],
    accessoriesColor: ['0f8079'],
    accessoriesProbability: 100,
    clothing: ['blazerAndShirt'],
    clothesColor: ['0f8079'],
    skinColor: ['ffdbb4'],
    facialHairProbability: 0,
  },
  marco: {
    top: ['theCaesarAndSidePart'],
    hairColor: ['c3c8d4'],
    facialHair: ['beardMedium'],
    facialHairColor: ['b5b9c4'],
    facialHairProbability: 100,
    accessoriesProbability: 0,
    clothing: ['blazerAndSweater'],
    clothesColor: ['7d4b2a'],
    skinColor: ['d08b5b'],
  },
  alex: {
    top: ['fro'],
    hairColor: ['2c1b18'],
    accessories: ['prescription02'],
    accessoriesColor: ['262e33'],
    accessoriesProbability: 100,
    clothing: ['hoodie'],
    clothesColor: ['ee6418'],
    skinColor: ['ae5d29'],
    facialHairProbability: 0,
  },
} as const

/** Cara de cada gesto: ojos, cejas y boca de Avataaars. */
const MOODS = {
  explica: ['default', 'defaultNatural', 'smile'],
  piensa: ['side', 'raisedExcitedNatural', 'serious'],
  acierto: ['happy', 'raisedExcited', 'smile'],
  corrige: ['default', 'sadConcernedNatural', 'concerned'],
  pista: ['wink', 'raisedExcitedNatural', 'twinkle'],
  celebra: ['happy', 'raisedExcited', 'screamOpen'],
  anima: ['squint', 'upDownNatural', 'smile'],
} as const

function coaches() {
  const lines: string[] = []
  for (const [who, look] of Object.entries(COACHES)) {
    lines.push(`  ${who}: {`)
    for (const [mood, [eyes, eyebrows, mouth]] of Object.entries(MOODS)) {
      let svg = createAvatar(avataaars, { seed: who, ...(look as object), eyes: [eyes], eyebrows: [eyebrows], mouth: [mouth] } as never).toString()
      // Solo el dibujo: fuera la cabecera <svg> y los metadatos (el crédito está en Acerca de); ids únicos por retrato.
      svg = svg.replace(/<metadata[\s\S]*?<\/metadata>/, '').replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
      svg = svg.replace(/id="([^"]+)"/g, `id="${who}-${mood}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#${who}-${mood}-$1)`)
      lines.push(`    ${mood}: ${JSON.stringify(svg)},`)
    }
    lines.push('  },')
  }
  mkdirSync('src/ui/coach', { recursive: true })
  writeFileSync(
    'src/ui/coach/avatars.ts',
    `/* Generado por scripts/build-art.ts. Retratos «Avataaars» de Pablo Stanley (https://avataaars.com/, free for personal and\n * commercial use), montados con DiceBear (MIT). Rejilla de 280. */\nexport const AVATARS = {\n${lines.join('\n')}\n} as const\n`,
  )
}

fluent()
game()
chess()
coaches()
console.log('Arte generado: public/art/, src/ui/art/gameIcons.ts, src/ui/art/chessPieces.ts, src/ui/coach/avatars.ts')
