import { app, BrowserWindow } from 'electron'
import { electronApp, optimizer } from '@electron-toolkit/utils'
import { createIPCHandler } from 'trpc-electron/main'
import { createMainWindow } from './window.js'
import { installContentSecurityPolicy, installWebContentsGuards } from './security.js'
import { appRouter } from './trpc/router.js'
import { createContext } from './trpc/context.js'

app.setName('ElectronStarter')
app.setAppUserModelId('com.example.electronstarter')

let mainWindow: BrowserWindow | null = null

app.whenReady().then(async () => {
  // CSP must install AFTER ready — onHeadersReceived crashes silently if
  // registered pre-ready (electron/electron#42000).
  installContentSecurityPolicy()
  installWebContentsGuards()

  electronApp.setAppUserModelId('com.example.electronstarter')

  app.on('browser-window-created', (_, win) => {
    optimizer.watchWindowShortcuts(win)
  })

  mainWindow = await createMainWindow()

  createIPCHandler({
    router: appRouter,
    createContext,
    windows: [mainWindow],
  })

  app.on('activate', async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      mainWindow = await createMainWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
