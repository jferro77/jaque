import app from './app.ts'
import review from './review.ts'
import gamification from './gamification.ts'
import plan from './plan.ts'
import screens from './screens.ts'
import analysis from './analysis.ts'
import look from './look.ts'
import play from './play.ts'
import variations from './variations.ts'

const en: Record<string, string> = { ...app, ...review, ...gamification, ...plan, ...screens, ...analysis, ...look, ...play, ...variations }
export default en
