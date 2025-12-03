import { contextBridge, ipcRenderer } from 'electron'

const DEFAULT_TIMEOUT = 8000

const invokeWithTimeout = (channel, payload, timeout = DEFAULT_TIMEOUT) => {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`IPC timeout on ${ channel }`))
    }, timeout)

    ipcRenderer.invoke(channel, payload)
      .then(result => {
        clearTimeout(timer)
        resolve(result)
      })
      .catch(err => {
        clearTimeout(timer)
        reject(err)
      })
  })
}

contextBridge.exposeInMainWorld('api', {
  listPrinters: () => invokeWithTimeout('printer:list'),
  printSample: (payload) => invokeWithTimeout('printer:print', payload),
  fetchRemote: (url) => invokeWithTimeout('remote:fetch', { url }),
  dbTxn: (ops) => invokeWithTimeout('db:txn', ops),
  checkUpdate: () => invokeWithTimeout('update:check'),
  downloadUpdate: () => invokeWithTimeout('update:download')
})
