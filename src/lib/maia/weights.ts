/**
 * Lector de redes de Leela Chess Zero (`.pb.gz`, formato `net.proto` de lczero-common, GPL-3) para los
 * modelos de Maia-1 (CSSLab/maia-chess, GPL-3). Solo lo que usan esas redes: torre residual con SE,
 * política convolucional y valor WDL. Sin dependencias: un lector de protobuf mínimo.
 */

/** Bloque de convolución con la normalización ya plegada en pesos y sesgos. */
export interface Conv {
  /** [salida][entrada][k][k] */
  w: Float32Array
  b: Float32Array
  out: number
  in: number
  k: number
}

export interface Residual {
  conv1: Conv
  conv2: Conv
  se: { w1: Float32Array; b1: Float32Array; w2: Float32Array; b2: Float32Array; hidden: number } | null
}

export interface MaiaWeights {
  channels: number
  input: Conv
  residual: Residual[]
  policy1: Conv
  policy: Conv
  value: Conv
  /** Valor: capa oculta ([oculta][32·64]) y WDL ([3][oculta]). */
  ip1ValW: Float32Array
  ip1ValB: Float32Array
  ip2ValW: Float32Array
  ip2ValB: Float32Array
}

type Fields = Map<number, (Uint8Array | number)[]>

class Reader {
  pos = 0
  readonly buf: Uint8Array
  constructor(buf: Uint8Array) {
    this.buf = buf
  }
  varint(): number {
    let r = 0
    let mul = 1
    for (;;) {
      const b = this.buf[this.pos++]
      if (b === undefined) throw new Error('maia: protobuf truncado')
      r += (b & 0x7f) * mul
      if (b < 0x80) return r
      mul *= 128
    }
  }
}

/** Campos de un mensaje: número → valores (varint/32 bits como número, el resto como bytes). */
function fields(buf: Uint8Array): Fields {
  const r = new Reader(buf)
  const out: Fields = new Map()
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength)
  while (r.pos < buf.length) {
    const key = r.varint()
    const field = Math.floor(key / 8)
    const wire = key & 7
    let v: Uint8Array | number
    if (wire === 0) v = r.varint()
    else if (wire === 1) {
      v = view.getFloat64(r.pos, true)
      r.pos += 8
    } else if (wire === 2) {
      const len = r.varint()
      v = buf.subarray(r.pos, r.pos + len)
      r.pos += len
    } else if (wire === 5) {
      v = view.getFloat32(r.pos, true)
      r.pos += 4
    } else throw new Error(`maia: tipo de campo ${wire} no soportado`)
    const list = out.get(field)
    if (list) list.push(v)
    else out.set(field, [v])
  }
  return out
}

const msg = (f: Fields, n: number): Fields | null => {
  const v = f.get(n)?.[0]
  return v instanceof Uint8Array ? fields(v) : null
}
const num = (f: Fields, n: number, d = 0): number => {
  const v = f.get(n)?.[0]
  return typeof v === 'number' ? v : d
}

/** Capa codificada (LINEAR16: uint16 escalado entre min y max). */
function layer(f: Fields | null): Float32Array {
  if (!f) return new Float32Array(0)
  const params = f.get(3)?.[0]
  if (!(params instanceof Uint8Array) || !params.length) return new Float32Array(0)
  const encoding = num(f, 4, 1)
  if (encoding !== 1) throw new Error(`maia: codificación ${encoding} no soportada`)
  const min = num(f, 1)
  const range = num(f, 2) - min
  const n = params.length >> 1
  const out = new Float32Array(n)
  const view = new DataView(params.buffer, params.byteOffset, params.byteLength)
  for (let i = 0; i < n; i++) out[i] = min + (view.getUint16(i * 2, true) / 0xffff) * range
  return out
}

/** ConvBlock con la normalización por lotes plegada (como `network_legacy.cc` de lc0). */
function conv(f: Fields | null, inputs: number): Conv {
  if (!f) throw new Error('maia: falta un bloque de convolución')
  const w = layer(msg(f, 1))
  let b = layer(msg(f, 2))
  const means = layer(msg(f, 3))
  const vars = layer(msg(f, 4))
  let gammas = layer(msg(f, 5))
  let betas = layer(msg(f, 6))
  const out = Math.max(b.length, means.length)
  if (!out) throw new Error('maia: bloque sin salidas')
  if (!b.length) b = new Float32Array(out)
  if (means.length) {
    if (!gammas.length) gammas = new Float32Array(out).fill(1)
    if (!betas.length) betas = new Float32Array(out)
    const per = w.length / out
    const nb = new Float32Array(out)
    for (let o = 0; o < out; o++) {
      const g = gammas[o] / Math.sqrt(vars[o] + 1e-5)
      for (let i = 0; i < per; i++) w[o * per + i] *= g
      nb[o] = -g * (means[o] - b[o]) + betas[o]
    }
    b = nb
  }
  const k = Math.round(Math.sqrt(w.length / out / inputs))
  if (k * k * out * inputs !== w.length) throw new Error('maia: dimensiones de convolución incoherentes')
  return { w, b, out, in: inputs, k }
}

/** Formato que entendemos (entrada clásica de 112 planos, SE, política convolucional, valor WDL). */
function checkFormat(net: Fields) {
  const nf = msg(msg(net, 4) ?? new Map(), 2)
  if (!nf) return
  const input = num(nf, 1, 1)
  const network = num(nf, 3, 1)
  const policy = num(nf, 4, 1)
  if (input !== 1 || policy !== 2 || ![2, 4].includes(network)) {
    throw new Error(`maia: formato de red no soportado (${input}/${network}/${policy})`)
  }
}

/** Lee una red desde los bytes del protobuf ya descomprimido. */
export function parseWeights(bytes: Uint8Array): MaiaWeights {
  // Número mágico (campo 1, fixed32 = 0x1c0) al principio del fichero.
  const magic = bytes.length > 5 ? new DataView(bytes.buffer, bytes.byteOffset + 1, 4).getUint32(0, true) : 0
  if (bytes[0] !== 0x0d || magic !== 0x1c0) throw new Error('maia: no es una red de lc0')
  const net = fields(bytes)
  checkFormat(net)
  const w = msg(net, 10)
  if (!w) throw new Error('maia: red sin pesos')
  const input = conv(msg(w, 1), 112)
  const C = input.out
  const residual: Residual[] = (w.get(2) ?? []).map((r) => {
    const rf = fields(r as Uint8Array)
    const sef = msg(rf, 3)
    const se = sef
      ? (() => {
          const b1 = layer(msg(sef, 2))
          return { w1: layer(msg(sef, 1)), b1, w2: layer(msg(sef, 3)), b2: layer(msg(sef, 4)), hidden: b1.length }
        })()
      : null
    return { conv1: conv(msg(rf, 1), C), conv2: conv(msg(rf, 2), C), se }
  })
  const policy1 = conv(msg(w, 11), C)
  const policy = conv(msg(w, 3), C)
  const value = conv(msg(w, 6), C)
  return {
    channels: C,
    input,
    residual,
    policy1,
    policy,
    value,
    ip1ValW: layer(msg(w, 7)),
    ip1ValB: layer(msg(w, 8)),
    ip2ValW: layer(msg(w, 9)),
    ip2ValB: layer(msg(w, 10)),
  }
}

/** Bytes de red, comprimidos con gzip o no (el servidor puede haberlos descomprimido ya). */
export async function gunzipIfNeeded(bytes: Uint8Array): Promise<Uint8Array> {
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return bytes
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}
