import type { Lesson } from './schema'

// Cada lección es un trozo aparte: solo se descarga al abrirla (el service worker la guarda al verla).
export const loaders = import.meta.glob<Lesson>('./lessons/*.json', { import: 'default' })
