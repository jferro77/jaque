import { GAME_ICONS, type GameIconName } from './gameIcons'
import { CHESS_PIECES, type ChessPieceName } from './chessPieces'
import { FLUENT_NAMES, type FluentName } from './fluent'

export type RichIconName = FluentName | GameIconName | ChessPieceName
/** Todos los iconos ricos (muestra del kit). */
export const RICH_NAMES = [
  ...FLUENT_NAMES,
  ...(Object.keys(CHESS_PIECES) as ChessPieceName[]),
  ...(Object.keys(GAME_ICONS) as GameIconName[]),
] as RichIconName[]
