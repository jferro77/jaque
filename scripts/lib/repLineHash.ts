import { createHash } from 'node:crypto'

/** Huella corta de una línea de repertorio, para src/content/repertoireLines.json. */
export const repLineHash = (lineId: string) => createHash('sha1').update(lineId).digest('hex').slice(0, 10)
