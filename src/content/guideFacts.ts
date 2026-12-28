import type { GuideFacts } from '../lib/guideFacts'
import facts from './guideFacts.json'

/** Ficha sincera de cada guía, por su id. La escribe scripts/guide-facts.ts: no se toca a mano. */
export const GUIDE_FACTS = facts as unknown as Record<string, GuideFacts>
