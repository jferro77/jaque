import type { OpeningFacts } from '../lib/openingFacts'
import facts from './openingFacts.json'

/** Cómo es cada apertura, medido, por su id. Lo escribe scripts/opening-facts.ts: no se toca a mano. */
export const OPENING_FACTS = facts as unknown as Record<string, OpeningFacts>
