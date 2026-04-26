import { session } from 'electron'

/**
 * Install CSP via onHeadersReceived. Must be called after `app.whenReady()`.
 *
 * The dev relaxation is gated on ELECTRON_RENDERER_URL (set by electron-vite
 * dev server), NOT on `is.dev` — running an unpackaged production bundle
 * locally still gets the strict CSP.
 */
export function installContentSecurityPolicy(): void {
  const directives: Record<string, string[]> = {
    'default-src': ["'none'"],
    'script-src': ["'self'"],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'data:'],
    'connect-src': ["'self'"],
    'font-src': ["'self'"],
    'object-src': ["'none'"],
    'base-uri': ["'none'"],
    'frame-ancestors': ["'none'"],
    'form-action': ["'none'"],
    'worker-src': ["'self'", 'blob:'],
  }

  if (process.env.ELECTRON_RENDERER_URL) {
    directives['script-src']!.push("'unsafe-eval'", "'unsafe-inline'")
    directives['connect-src']!.push('ws:', 'http://localhost:*', 'ws://localhost:*')
    directives['style-src']!.push('http://localhost:*')
  }

  const policy = Object.entries(directives)
    .map(([k, v]) => `${k} ${v.join(' ')}`)
    .join('; ')

  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [policy],
      },
    })
  })
}

export function installWebContentsGuards(): void {
  session.defaultSession.setPermissionRequestHandler((_wc, _perm, cb) => cb(false))
  session.defaultSession.setPermissionCheckHandler(() => false)
}
