/* Jaque — notificaciones en el service worker (lo importa el SW de Workbox: vite.config.ts → importScripts).
 * - push: muestra el aviso enviado por la función send-reminders de Supabase.
 * - periodicsync: muestra los recordatorios del plan guardado por la app (src/features/gamification/notify.ts)
 *   cuya hora ya pasó (máx. 3 h de retraso) y que no se mostraron.
 * - notificationclick: abre o enfoca la app en la pantalla del aviso.
 */
/* global self, clients, indexedDB */

function kv(mode, fn) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('jaque-notify', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('kv')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const req = fn(open.result.transaction('kv', mode).objectStore('kv'))
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    }
  })
}

function show(title, body, go, tag) {
  return self.registration.showNotification(title, { body, tag, icon: 'pwa-192.png', badge: 'pwa-192.png', data: { go: go || 'home' } })
}

self.addEventListener('push', (event) => {
  let d = {}
  try {
    d = event.data ? event.data.json() : {}
  } catch {
    d = { title: 'Jaque', body: event.data ? event.data.text() : '' }
  }
  // Misma etiqueta por tipo que la app (jaque-streak, jaque-daily, jaque-reviews). Las funciones desplegadas
  // antes de añadir `tag` solo mandan `go`: se traduce.
  const byGo = { home: 'jaque-streak', daily: 'jaque-daily', review: 'jaque-reviews' }
  event.waitUntil(show(d.title || 'Jaque', d.body || '', d.go, d.tag || byGo[d.go]))
})

self.addEventListener('periodicsync', (event) => {
  if (event.tag !== 'jaque-reminders') return
  event.waitUntil(
    (async () => {
      const plan = (await kv('readonly', (s) => s.get('plan'))) || []
      const shown = (await kv('readonly', (s) => s.get('shown'))) || []
      const now = Date.now()
      const due = plan.filter((r) => r.at <= now && now - r.at < 3 * 3600e3 && !shown.includes(r.id))
      for (const r of due) await show(r.title, r.body, r.go, `jaque-${r.kind}`)
      if (due.length) await kv('readwrite', (s) => s.put([...shown, ...due.map((r) => r.id)].slice(-60), 'shown'))
    })(),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const go = (event.notification.data && event.notification.data.go) || 'home'
  event.waitUntil(
    (async () => {
      const all = await clients.matchAll({ type: 'window', includeUncontrolled: true })
      for (const c of all) {
        if ('focus' in c) {
          c.postMessage({ type: 'jaque-go', go })
          return c.focus()
        }
      }
      return clients.openWindow(`./?go=${encodeURIComponent(go)}`)
    })(),
  )
})
