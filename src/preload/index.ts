import { contextBridge } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import { exposeElectronTRPC } from 'trpc-electron/main'

// The typed tRPC bridge is the ONLY IPC surface the renderer sees.
process.once('loaded', () => {
  exposeElectronTRPC()
})

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
  } catch (error) {
    console.error('[preload] contextBridge expose failed', error)
  }
}
