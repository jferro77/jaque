// Tablero mínimo y rápido para seguir SAN y dar una clave por posición (piezas y turno).
const Z = new Float64Array(64 * 13 + 1)
let seed = 12345
const rnd = () => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) >>> 5)
const A = new Int32Array(64 * 13 + 1), B = new Int32Array(64 * 13 + 1)
let s2 = 0x9e3779b9
const r32 = () => { s2 = (s2 + 0x6d2b79f5) | 0; let t = Math.imul(s2 ^ (s2 >>> 15), 1 | s2); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return t ^ (t >>> 14) }
for (let i = 0; i < A.length; i++) { A[i] = r32(); B[i] = r32() }
const P = 'PNBRQK'
const N = [[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]], D = [[1,1],[1,-1],[-1,1],[-1,-1]], O = [[1,0],[-1,0],[0,1],[0,-1]]
export class Board {
  b = new Int8Array(64); w = true; a = 0; h = 0
  constructor() { this.reset() }
  reset() {
    this.b.fill(0); this.w = true; this.a = 0; this.h = 0
    const back = [4,2,3,5,6,3,2,4]
    for (let f = 0; f < 8; f++) { this.put(f, back[f]); this.put(8 + f, 1); this.put(48 + f, 7); this.put(56 + f, back[f] + 6) }
  }
  put(s: number, p: number) { const o = this.b[s]; if (o) { this.a ^= A[s * 13 + o]; this.h ^= B[s * 13 + o] } this.b[s] = p; if (p) { this.a ^= A[s * 13 + p]; this.h ^= B[s * 13 + p] } }
  key() { return ((this.a >>> 0) & 0x1fffff) * 4294967296 + (this.h >>> 0) * 1 + 0 + (this.w ? 0 : 0.0) }
  reach(from: number, to: number, t: number) {
    const df = (to & 7) - (from & 7), dr = (to >> 3) - (from >> 3)
    if (t === 2) return df * df + dr * dr === 5
    if (t === 6) return Math.abs(df) <= 1 && Math.abs(dr) <= 1
    const diag = Math.abs(df) === Math.abs(dr), orth = !df || !dr
    if (!((t === 3 && diag) || (t === 4 && orth) || (t === 5 && (diag || orth)))) return false
    const step = Math.sign(dr) * 8 + Math.sign(df)
    for (let s = from + step; s !== to; s += step) if (this.b[s]) return false
    return true
  }
  attacked(sq: number, byWhite: boolean) {
    for (let s = 0; s < 64; s++) {
      const p = this.b[s]; if (!p || p < 7 !== byWhite) continue
      const t = p < 7 ? p : p - 6
      if (t === 1) { const df = Math.abs((s & 7) - (sq & 7)), dr = (sq >> 3) - (s >> 3); if (df === 1 && dr === (byWhite ? 1 : -1)) return true }
      else if (s !== sq && this.reach(s, sq, t)) return true
    }
    return false
  }
  /** SAN sin + # ! ? */
  move(m: string): boolean {
    const o = this.w ? 0 : 6, home = this.w ? 0 : 56
    if (m[0] === 'O') {
      const long = m.length > 3
      this.put(home + 4, 0); this.put(home + (long ? 0 : 7), 0); this.put(home + (long ? 2 : 6), 6 + o); this.put(home + (long ? 3 : 5), 4 + o)
      this.w = !this.w; return true
    }
    let promo = 0; const eq = m.indexOf('=')
    if (eq > 0) { promo = P.indexOf(m[eq + 1]) + 1; m = m.slice(0, eq) }
    const to = m.charCodeAt(m.length - 2) - 97 + (m.charCodeAt(m.length - 1) - 49) * 8
    const t = P.indexOf(m[0]) + 1
    if (t < 2) {
      const dir = this.w ? -8 : 8
      if (m[1] === 'x') {
        const from = m.charCodeAt(0) - 97 + ((to + dir) & ~7)
        if (this.b[from] !== 1 + o) return false
        if (!this.b[to]) this.put(to + dir, 0)
        this.put(from, 0)
      } else {
        const from = this.b[to + dir] === 1 + o ? to + dir : to + 2 * dir
        if (this.b[from] !== 1 + o) return false
        this.put(from, 0)
      }
      this.put(to, promo ? promo + o : 1 + o); this.w = !this.w; return true
    }
    const dis = m.slice(1, -2).replace('x', '')
    const c: number[] = []
    for (let s = 0; s < 64; s++) {
      if (this.b[s] !== t + o || !this.reach(s, to, t)) continue
      let ok = true
      for (const ch of dis) if (ch >= 'a' ? (s & 7) !== ch.charCodeAt(0) - 97 : s >> 3 !== ch.charCodeAt(0) - 49) ok = false
      if (ok) c.push(s)
    }
    let from = c[0]
    if (c.length > 1) from = c.find((s) => {
      const cap = this.b[to]; this.b[s] = 0; this.b[to] = t + o
      const k = this.b.indexOf(6 + o), bad = this.attacked(k, !this.w)
      this.b[s] = t + o; this.b[to] = cap
      return !bad
    })!
    if (from === undefined) return false
    this.put(from, 0); this.put(to, t + o); this.w = !this.w; return true
  }
}
