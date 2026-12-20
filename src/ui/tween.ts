export const easeOutCubic = (x: number) => 1 - (1 - x) ** 3

/** Valor intermedio de una cuenta animada (entero), con `p` de 0 a 1. */
export const tweenValue = (from: number, to: number, p: number) => Math.round(from + (to - from) * easeOutCubic(Math.min(1, Math.max(0, p))))
