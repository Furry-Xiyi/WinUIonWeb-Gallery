let pending: Promise<ServiceWorkerRegistration> | undefined

export function getNotificationRegistration(): Promise<ServiceWorkerRegistration> {
  pending ??= activate().catch((error: unknown) => {
    pending = undefined
    throw error
  })
  return pending
}

async function activate(): Promise<ServiceWorkerRegistration> {
  const scope = new URL(import.meta.env.BASE_URL, location.href)
  const script = new URL('gallery-notifications-sw.js', scope)
  const registration = await navigator.serviceWorker.register(script, { scope: scope.href })
  if (registration.active?.state === 'activated') return registration
  const worker = registration.installing ?? registration.waiting ?? registration.active
  if (!worker) throw new Error('No notification worker is available.')
  await new Promise<void>((resolve, reject) => {
    const finish = (error?: Error) => {
      clearTimeout(timeout)
      worker.removeEventListener('statechange', check)
      if (error) reject(error)
      else resolve()
    }
    const check = () => {
      if (worker.state === 'activated') finish()
      if (worker.state === 'redundant') finish(new Error('Notification worker installation failed.'))
    }
    const timeout = setTimeout(() => finish(new Error('Notification worker activation timed out.')), 10000)
    worker.addEventListener('statechange', check)
    check()
  })
  return registration
}
