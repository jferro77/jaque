import { db } from '../../lib/db'
import { emptyCollection, equippedOf, KINDS, reviveCollection, type ItemKind } from '../../lib/collection'
import { EQUIPPED_AT_KEY, getEquipped, wear } from '../../ui/cosmetics'
import { SYNCED_EVENT } from '../account/syncStore'
import { COLLECTION_KEY, initCollection, XP_EVENT } from '../gamification/store'

/**
 * Diversión F7: equipar desde la vitrina (se guarda en el ajuste sincronizado `collection`) y aplicar lo equipado
 * que llega de otro dispositivo.
 */

export async function equip(kind: ItemKind, value: string, now = Date.now()) {
  wear(kind, value)
  localStorage.setItem(EQUIPPED_AT_KEY, String(now))
  await db.transaction('rw', db.settings, async () => {
    const cur = await db.settings.get(COLLECTION_KEY)
    const col = cur ? reviveCollection(cur.value) : emptyCollection()
    // Lo local es lo que se ve: se guarda entero (incluye lo elegido antes de existir la vitrina).
    for (const k of KINDS) col.equipped[k] = getEquipped(k)
    col.equippedAt = now
    await db.settings.put({ key: COLLECTION_KEY, value: col, updatedAt: now })
  })
  // La vitrina y las tarjetas se recargan con el estado de gamificación.
  window.dispatchEvent(new CustomEvent(XP_EVENT))
}

/** Si la vitrina sincronizada tiene algo equipado más reciente que lo local, se aplica aquí. */
export async function applySyncedEquipped() {
  const cur = await db.settings.get(COLLECTION_KEY)
  if (!cur) return
  const col = reviveCollection(cur.value)
  const local = Number(localStorage.getItem(EQUIPPED_AT_KEY) ?? 0)
  if (col.equippedAt <= local) return
  for (const k of KINDS) if (getEquipped(k) !== equippedOf(col, k)) wear(k, equippedOf(col, k))
  localStorage.setItem(EQUIPPED_AT_KEY, String(col.equippedAt))
}

let started = false
export function startCollectionSync() {
  if (started) return
  started = true
  const run = () => void applySyncedEquipped().catch(() => {})
  window.addEventListener(SYNCED_EVENT, run)
  void initCollection()
    .catch(() => {})
    .then(run)
}
