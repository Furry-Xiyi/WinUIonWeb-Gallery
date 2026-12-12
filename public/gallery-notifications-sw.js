/* The Gallery does not intercept requests or cache site assets. */
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil((async () => {
    const scope = new URL(self.registration.scope)
    let target
    try {
      target = new URL(event.notification.data?.LaunchUrl || scope.href, scope)
    } catch {
      return
    }
    if (target.origin !== scope.origin || !target.pathname.startsWith(scope.pathname)) return
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    const existing = windows.find((client) => client.url === target.href)
    if (existing) await existing.focus()
    else await self.clients.openWindow(target.href)
  })())
})
