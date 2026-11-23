import { contextBridge } from 'electron'

contextBridge.exposeInMainWorld('nexspace', {
  platform: process.platform,
  versions: {
    electron: process.versions.electron,
    chrome: process.versions.chrome,
  },
})
