import { GAME_ICONS, type GameIconName } from './gameIcons'
import { FLUENT_NAMES, type FluentName } from './fluent'

export type RichIconName = FluentName | GameIconName
/** Todos los iconos ricos (muestra del kit). */
export const RICH_NAMES = [...FLUENT_NAMES, ...(Object.keys(GAME_ICONS) as GameIconName[])] as RichIconName[]
