import { db, getSetting, setSetting, type ImportedGame, type LinkedAccount } from '../../lib/db'
import { refreshGameStats } from '../../lib/gameStatsCache'
import {
  accountRating,
  chesscomAccount,
  chesscomGames,
  lichessAccount,
  lichessAuthUrl,
  lichessExchangeCode,
  lichessGames,
  lichessPublicAccount,
  pkceChallenge,
  randomToken,
} from '../../lib/external'
import { authReturnUrl } from '../../lib/native'
import { sameGame } from '../../lib/pgnImport'
import { celebrate } from '../../ui/celebrate'
import { loadStrength } from '../plan/level'
import { pendingGames, reclassifyOutdated, resumeAnalyzeAll, REVIEWS_EVENT, runAnalysis } from '../review/analysisQueue'
import { SYNCED_EVENT, syncNow } from './syncStore'
import { t } from '../../i18n'

/**
 * Cuentas de Lichess y Chess.com: conectar, importar partidas y mantenerlas al día.
 * Lo usan Inicio (conectar en un paso) y Cuenta.
 */

export const OAUTH_KEY = 'jaque-lichess-oauth'
export const lichessRedirectUri = () => `${authReturnUrl()}?lichess=callback`
export const isLichessCallback = () => new URLSearchParams(location.search).get('lichess') === 'callback'

/** Se emite cuando cambian las partidas importadas (Inicio y Partidas recargan). */
export const GAMES_EVENT = 'jaque:games'

const SITE: Record<LinkedAccount['id'], string> = { lichess: 'Lichess', chesscom: 'Chess.com' }
const RATE_NAMES: Record<string, string> = { rapid: t('Rápidas'), classical: t('Clásicas'), blitz: 'Blitz', bullet: 'Bullet', daily: t('Diarias'), correspondence: t('Correspondencia') }
/** Partidas recientes que se analizan solas tras importar (E-02: 20, para que plan y nivel tengan datos fiables). */
export const AUTO_ANALYZE = 20

/** Va a Lichess a autorizar (vuelve con `?lichess=callback`, que procesa Cuenta). */
export async function startLichessConnect() {
  const verifier = randomToken(48)
  const state = randomToken(16)
  sessionStorage.setItem(OAUTH_KEY, JSON.stringify({ verifier, state }))
  location.href = lichessAuthUrl({ redirectUri: lichessRedirectUri(), challenge: await pkceChallenge(verifier), state })
}

/** Termina la conexión con Lichess tras volver de autorizar. */
export async function finishLichessConnect(code: string, verifier: string) {
  const token = await lichessExchangeCode(code, verifier, lichessRedirectUri())
  await linkAccount(await lichessAccount(token))
}

/** Conecta Lichess solo con el usuario (las partidas son públicas): no hace falta iniciar sesión allí. */
export async function connectLichessUser(username: string) {
  await linkAccount(await lichessPublicAccount(username.trim()))
}

export async function connectChesscom(username: string) {
  await linkAccount(await chesscomAccount(username))
}

/** Guarda la cuenta, importa sus partidas, analiza las últimas y lo celebra con un resumen. */
async function linkAccount(acc: LinkedAccount) {
  await db.links.put(acc)
  const games = await fetchGames(acc)
  await db.games.bulkPut(games)
  await dropPastedTwins(games)
  await refreshGameStats()
  await setSetting('gamesRefreshedAt', Date.now())
  window.dispatchEvent(new Event(GAMES_EVENT))
  syncNow()
  autoAnalyze()

  const r = accountRating(acc)
  const strength = await loadStrength()
  celebrate({
    title: t('{site} conectado', { site: SITE[acc.id] }),
    subtitle: t('Hola, {name}. Ya tenemos tus partidas.', { name: acc.username }),
    icon: 'link',
    details: [
      { label: t('Usuario'), value: acc.username },
      ...(r ? [{ label: `Rating (${RATE_NAMES[r.key] ?? r.key})`, value: String(r.original) }] : []),
      { label: t('Partidas importadas'), value: String(games.length) },
      ...(strength ? [{ label: t('Nivel estimado (de momento)'), value: `≈${strength.rating} · ${strength.level.name}` }] : []),
    ],
    unlocks: [
      t('Tus últimas partidas aparecen en Inicio'),
      t('Estamos analizando las más recientes: el nivel se afinará con ellas'),
      t('Tu plan diario se adapta a tus errores reales'),
    ],
    action: { label: t('Ver mis partidas'), view: { name: 'review' } },
  })
}

/** Una partida pegada que ahora llega sola de la cuenta: se queda la de la cuenta. */
async function dropPastedTwins(games: ImportedGame[]) {
  const pasted = await db.games.where('source').equals('pgn').toArray()
  const twins = pasted.filter((p) => games.some((g) => sameGame(g, p)))
  if (!twins.length) return
  const { removePasted } = await import('../review/pasteStore')
  for (const p of twins) await removePasted(p.id)
}

function fetchGames(acc: LinkedAccount): Promise<ImportedGame[]> {
  return acc.id === 'lichess' ? lichessGames(acc.username) : chesscomGames(acc.username)
}

export async function unlinkAccount(id: LinkedAccount['id']) {
  await db.links.delete(id)
  await db.games.where('source').equals(id).delete()
  await refreshGameStats()
  window.dispatchEvent(new Event(GAMES_EVENT))
  syncNow()
}

/** Analiza en segundo plano las partidas más recientes sin analizar (si no hay ya un análisis en marcha). */
export async function autoAnalyze() {
  const pending = await pendingGames(AUTO_ANALYZE)
  if (pending.length) runAnalysis(pending.map((g) => g.id))
}

let started = false
/** Al abrir la app y al volver a ella: busca partidas nuevas (con el límite de 30 min). */
export function startGamesRefresh() {
  if (started) return
  started = true
  // «Analizar todas» sigue donde iba si se cerró la app con el análisis en marcha.
  resumeAnalyzeAll()
  reclassifyOutdated().catch((e: unknown) => console.warn('[jaque] reclasificar', e))
  // Las apuntadas y pegadas viajan con los ajustes: se ponen al día al abrir y cada vez que llega algo de otro dispositivo.
  const shared = () => void import('../review/pasteStore').then((m) => m.syncPasted()).catch((e: unknown) => console.warn('[jaque] partidas apuntadas', e))
  shared()
  window.addEventListener(SYNCED_EVENT, shared)
  refreshLinkedGames()
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && refreshLinkedGames())
  window.addEventListener('online', () => refreshLinkedGames())
}

const REFRESH_MS = 30 * 60_000
let refreshing: Promise<number> | null = null

/**
 * Trae las partidas nuevas y los ratings de las cuentas conectadas (como mucho cada 30 min, salvo `force`)
 * y analiza las más recientes. Devuelve cuántas partidas nuevas hay.
 */
export function refreshLinkedGames(force = false): Promise<number> {
  refreshing ??= doRefresh(force).finally(() => (refreshing = null))
  return refreshing
}

async function doRefresh(force: boolean): Promise<number> {
  const links = await db.links.toArray()
  if (!links.length || !navigator.onLine) return 0
  const last = await getSetting<number>('gamesRefreshedAt', 0)
  if (!force && Date.now() - last < REFRESH_MS) return 0
  let added = 0
  for (const l of links) {
    try {
      const fresh = l.id === 'lichess' ? await lichessPublicAccount(l.username) : await chesscomAccount(l.username)
      await db.links.put({ ...l, ratings: fresh.ratings, updatedAt: Date.now() })
    } catch {
      /* sin conexión o la API falla: se queda el rating anterior */
    }
    try {
      const games = await fetchGames(l)
      const known = new Set(await db.games.where('source').equals(l.id).primaryKeys())
      added += games.filter((g) => !known.has(g.id)).length
      await db.games.bulkPut(games)
      await dropPastedTwins(games)
      await refreshGameStats()
    } catch {
      /* se reintenta en el próximo refresco */
    }
  }
  await setSetting('gamesRefreshedAt', Date.now())
  window.dispatchEvent(new Event(GAMES_EVENT))
  window.dispatchEvent(new Event(REVIEWS_EVENT))
  autoAnalyze()
  return added
}
