
import { preview } from 'vite'
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
try {
  process.env.TEXT_CHECK_URL = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/'
  await import('./check-gallery-clipboard.mjs')
  await import('./check-storage-pickers.mjs')
  await import('./check-system-and-calendar.mjs')
  await import('./check-titlebar-responsive.mjs')
} finally {
  await new Promise(resolve => server.httpServer.close(resolve))
}

