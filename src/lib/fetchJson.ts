/**
 * Descarga un JSON de datos y comprueba que lo es: sin conexión, un 404 o la página HTML que sirve el
 * hosting para rutas que no existen fallan aquí con un error en español, en vez de un `SyntaxError`.
 */
export async function fetchJson<T>(url: string, what = 'los datos'): Promise<T> {
  let r: Response
  try {
    r = await fetch(url)
  } catch {
    throw new Error(`No se pudieron descargar ${what}: comprueba la conexión.`)
  }
  if (!r.ok) throw new Error(`No se pudieron descargar ${what} (error ${r.status}).`)
  if (!/json/i.test(r.headers.get('content-type') ?? '')) throw new Error(`No se encontraron ${what} (respuesta no válida).`)
  return r.json() as Promise<T>
}
