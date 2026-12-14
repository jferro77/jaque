import { setSetting, getSetting } from '../lib/db'
import { isLang, LANG_KEY, LANG_SETTING, stored, type Lang } from '.'

/** Cambia el idioma: lo guarda (y lo sincroniza con la cuenta, en `settings`) y recarga la app. */
export async function setLang(lang: Lang, reload = true) {
  localStorage.setItem(LANG_KEY, lang)
  await setSetting(LANG_SETTING, lang)
  if (reload) location.reload()
}

/**
 * Tras sincronizar: si la cuenta trae otro idioma (elegido en otro dispositivo), se guarda para el próximo
 * arranque sin recargar en mitad de lo que se esté haciendo.
 */
export async function adoptSyncedLang() {
  const v = await getSetting<unknown>(LANG_SETTING, null)
  if (isLang(v) && v !== stored()) localStorage.setItem(LANG_KEY, v)
}
