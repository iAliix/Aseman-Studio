import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('studio', {
  platform: process.platform,
  setAppearance: (appearance: 'light' | 'dark') => ipcRenderer.send('studio:appearance', appearance)
})
