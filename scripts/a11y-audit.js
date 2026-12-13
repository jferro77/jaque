/*
 * Auditoría de contraste y tamaño de letra para pegar en la consola del navegador (o con Playwright:
 * `page.evaluate(src)`). Recorre los textos visibles de la página y devuelve los que tienen
 *   - contraste < 4,5:1 (o < 3:1 si son grandes: ≥ 24 px, o ≥ 18,66 px en negrita), según WCAG 2.x;
 *   - letra de menos de 12 px.
 * El fondo se calcula componiendo los colores de fondo de los antepasados. Los textos sobre degradados o
 * imágenes no se pueden medir así: salen aparte en `sinMedir` para revisarlos a ojo.
 * Se saltan los textos ocultos, los de lectores de pantalla (sr-only), los controles desactivados (WCAG los
 * exime) y los que van dentro de role="img" o de un SVG (el tablero se describe con su aria-label).
 *
 * Uso: pega el fichero en la consola y mira la tabla; `window.__a11y` guarda el resultado.
 */
;(() => {
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  /** Cualquier color CSS (oklch, color(), light-dark ya resuelto…) → [r, g, b, a] con a en 0–1. */
  const rgba = (css) => {
    ctx.clearRect(0, 0, 1, 1)
    ctx.fillStyle = '#000'
    ctx.fillStyle = css
    ctx.fillRect(0, 0, 1, 1)
    const d = ctx.getImageData(0, 0, 1, 1).data
    return [d[0], d[1], d[2], d[3] / 255]
  }
  const over = (top, bottom) => {
    const a = top[3] + bottom[3] * (1 - top[3])
    if (!a) return [0, 0, 0, 0]
    return [0, 1, 2].map((i) => (top[i] * top[3] + bottom[i] * bottom[3] * (1 - top[3])) / a).concat(a)
  }
  const lum = ([r, g, b]) => {
    const f = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
  }
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
    return (x + 0.05) / (y + 0.05)
  }

  /** Fondo efectivo del elemento, o null si hay un degradado o una imagen por medio. */
  const background = (el) => {
    const layers = []
    for (let n = el; n; n = n.parentElement) {
      const s = getComputedStyle(n)
      if (s.backgroundImage && s.backgroundImage !== 'none') return null
      const c = rgba(s.backgroundColor)
      if (c[3] > 0) layers.push(c)
      if (c[3] >= 1) break
    }
    let bg = rgba(getComputedStyle(document.documentElement).backgroundColor)
    if (bg[3] < 1) bg = over(bg, [255, 255, 255, 1])
    for (let i = layers.length - 1; i >= 0; i--) bg = over(layers[i], bg)
    return bg
  }
  const opacity = (el) => {
    let o = 1
    for (let n = el; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity)
    return o
  }
  const skip = (el) =>
    el.closest('[role="img"], svg, [aria-hidden="true"] [aria-hidden="true"]') ||
    el.closest('button:disabled, input:disabled, select:disabled, [aria-disabled="true"]') ||
    el.closest('label')?.querySelector(':disabled')
  const hidden = (el) => {
    const s = getComputedStyle(el)
    if (s.visibility === 'hidden' || s.display === 'none') return true
    if (s.position === 'absolute' && (s.clip === 'rect(0px, 0px, 0px, 0px)' || s.clipPath === 'inset(50%)')) return true
    const r = el.getBoundingClientRect()
    return r.width < 2 || r.height < 2
  }
  /** Solo emojis, flechas y símbolos: no es texto que haya que leer. */
  const decorative = (t) => !/[\p{L}\p{N}]/u.test(t)

  const lowContrast = []
  const small = []
  const unmeasured = []
  const seen = new Set()
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent.replace(/\s+/g, ' ').trim()
    const el = node.parentElement
    if (!text || !el || seen.has(el) || decorative(text) || skip(el) || hidden(el)) continue
    seen.add(el)
    if (opacity(el) < 0.05) continue
    const s = getComputedStyle(el)
    const size = parseFloat(s.fontSize)
    const bold = Number(s.fontWeight) >= 700
    const where = `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 4).join('.') : ''}`
    const row = { texto: text.slice(0, 50), px: Math.round(size * 10) / 10, donde: where, el }
    if (size < 12 - 0.01) small.push(row)
    const bg = background(el)
    if (!bg) {
      unmeasured.push(row)
      continue
    }
    const fg0 = rgba(s.color)
    const fg = over([fg0[0], fg0[1], fg0[2], fg0[3] * opacity(el)], bg)
    const r = ratio(fg, bg)
    const large = size >= 24 || (size >= 18.66 && bold)
    const need = large ? 3 : 4.5
    if (r < need - 0.005) lowContrast.push({ ...row, contraste: Math.round(r * 100) / 100, minimo: need })
  }
  const result = { lowContrast, small, unmeasured }
  window.__a11y = result
  const strip = (rows) => rows.map((r) => Object.fromEntries(Object.entries(r).filter(([k]) => k !== 'el')))
  console.log(`[a11y] ${location.hash || location.pathname} · tema ${document.documentElement.dataset.theme ?? 'sistema'}`)
  console.log(`[a11y] Contraste bajo: ${lowContrast.length}`)
  if (lowContrast.length) console.table(strip(lowContrast))
  console.log(`[a11y] Menos de 12 px: ${small.length}`)
  if (small.length) console.table(strip(small))
  console.log(`[a11y] Sin medir (degradado o imagen de fondo): ${unmeasured.length}`)
  return { lowContrast: strip(lowContrast), small: strip(small), unmeasured: unmeasured.length }
})()
