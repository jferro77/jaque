/** Estado del onboarding en localStorage: el paso actual o 'done'. */
export const KEY = 'jaque:onboarding'
/** El usuario eligió «hacer el test» en el paso de nivel. */
export const TEST_KEY = 'jaque:onboarding:test'

export const isOnboarded = () => localStorage.getItem(KEY) === 'done'
