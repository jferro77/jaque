/**
 * Lee un JSON guardado en localStorage/sessionStorage. Devuelve null si no hay nada, si está corrupto (lo
 * editó alguien, se cortó al escribir…) o si el almacenamiento no está disponible (modo privado, cookies
 * bloqueadas). No comprueba la forma: quien lo use valida los campos que necesite.
 */
export function readJson<T = unknown>(storage: Pick<Storage, 'getItem'>, key: string): T | null {
  try {
    const raw = storage.getItem(key)
    return raw === null ? null : (JSON.parse(raw) as T)
  } catch {
    return null
  }
}
