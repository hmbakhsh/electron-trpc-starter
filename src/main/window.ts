import { BrowserWindow, shell } from 'electron'
import { join } from 'node:path'
import { is } from '@electron-toolkit/utils'

export async function createMainWindow(): Promise<BrowserWindow> {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 500,
    show: false,
    title: 'ElectronStarter',
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#0b0b0c',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true,
    },
  })

  win.on('ready-to-show', () => win.show())

  // Reject renderer-initiated navigation to non-app origins. The dev server
  // is the only allowed http(s) origin.
  win.webContents.on('will-navigate', (event, url) => {
    const target = new URL(url)
    const isDevServer =
      is.dev && (target.protocol === 'http:' || target.protocol === 'https:')
    if (target.protocol !== 'file:' && !isDevServer) event.preventDefault()
  })

  // window.open → external browser, never a new BrowserWindow.
  win.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const target = new URL(url)
      if (target.protocol === 'https:' || target.protocol === 'http:') {
        void shell.openExternal(url)
      }
    } catch {
      /* deny */
    }
    return { action: 'deny' }
  })

  if (is.dev && process.env.ELECTRON_RENDERER_URL) {
    void win.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    void win.loadFile(join(__dirname, '../renderer/index.html'))
  }

  return win
}
