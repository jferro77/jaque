import type { Lesson } from './schema'

// Cada lección es un trozo aparte: solo se descarga al abrirla (el service worker la guarda al verla).
export const loaders = import.meta.glob<Lesson>('./lessons/*.json', { import: 'default' })

/** Traducciones (Fase 6d): `./lessons-<idioma>/<id>.json`; si falta, se usa la española. */
export const translations = import.meta.glob<Lesson>('./lessons-*/*.json', { import: 'default' })
