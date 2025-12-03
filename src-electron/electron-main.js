import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import crypto from 'node:crypto'

// needed in case process is undefined under Linux
const platform = process.platform || os.platform()

const currentDir = fileURLToPath(new URL('.', import.meta.url))

let mainWindow
let printerLibPromise

const loadPrinterLib = async () => {
  if (!printerLibPromise) {
    printerLibPromise = import('printer').then(mod => mod.default || mod).catch(() => null)
  }
  return printerLibPromise
}

const inMemoryDb = {
  notes: []
}

const printerModule = {
  async list () {
    const lib = await loadPrinterLib()
    if (lib?.getPrinters) {
      return lib.getPrinters()
    }
    return [
      { name: 'VectorBrigdge Mock Printer', status: 'online', note: 'Printer module unavailable, mock list' }
    ]
  },
  async print ({ printer, text }) {
    if (!printer) throw new Error('Printer is required')
    if (!text) throw new Error('Print payload is empty')
    const lib = await loadPrinterLib()
    if (lib?.printDirect) {
      return new Promise((resolve, reject) => {
        lib.printDirect({
          data: text,
          printer,
          success: () => resolve({ ok: true, message: `Sent to ${ printer }` }),
          error: (err) => reject(new Error(err?.message || 'Print failed'))
        })
      })
    }
    return { ok: true, simulated: true, message: `Simulated print to ${ printer }` }
  }
}

const remoteApiModule = {
  async fetch (url, attempt = 1) {
    const target = typeof url === 'string' && url.startsWith('http')
      ? url
      : 'https://jsonplaceholder.typicode.com/todos/1'

    const response = await fetch(target)
    if (!response.ok) {
      if (attempt < 3) {
        await new Promise(r => setTimeout(r, attempt * 300))
        return this.fetch(target, attempt + 1)
      }
      throw new Error(`HTTP ${ response.status }`)
    }
    return response.json()
  }
}

const dbModule = {
  transaction (ops = []) {
    if (!Array.isArray(ops)) throw new Error('Transaction payload must be an array')
    const backup = [ ...inMemoryDb.notes ]
    try {
      ops.forEach((op) => {
        const title = typeof op === 'string' ? op : op?.title
        if (!title) throw new Error('Note title missing')
        inMemoryDb.notes.push({
          id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
          title,
          createdAt: Date.now()
        })
      })
      return { ok: true, total: inMemoryDb.notes.length }
    }
    catch (err) {
      inMemoryDb.notes = backup
      return { ok: false, error: err.message }
    }
  }
}

const updaterModule = {
  check: () => {
    const current = app.getVersion()
    const availableVersion = '1.0.1'
    const available = availableVersion !== current
    return {
      available,
      current,
      availableVersion,
      info: available ? 'Update available (simulated)' : 'Already on latest'
    }
  },
  download: async () => {
    await new Promise(resolve => setTimeout(resolve, 800))
    return { ok: true, message: 'Simulated download complete' }
  }
}

function registerIpcHandlers () {
  ipcMain.handle('printer:list', () => printerModule.list())
  ipcMain.handle('printer:print', (_evt, payload) => printerModule.print(payload || {}))

  ipcMain.handle('remote:fetch', async (_evt, { url } = {}) => {
    return remoteApiModule.fetch(url)
  })

  ipcMain.handle('db:txn', (_evt, ops) => dbModule.transaction(ops))

  ipcMain.handle('update:check', () => updaterModule.check())
  ipcMain.handle('update:download', () => updaterModule.download())
}

async function createWindow () {
  /**
   * Initial window options
   */
  mainWindow = new BrowserWindow({
    icon: path.resolve(currentDir, 'icons/icon.png'), // tray icon
    width: 1000,
    height: 600,
    useContentSize: true,
    webPreferences: {
      contextIsolation: true,
      // More info: https://v2.quasar.dev/quasar-cli-vite/developing-electron-apps/electron-preload-script
      preload: path.resolve(
        currentDir,
        path.join(process.env.QUASAR_ELECTRON_PRELOAD_FOLDER, 'electron-preload' + process.env.QUASAR_ELECTRON_PRELOAD_EXTENSION)
      )
    }
  })

  if (process.env.DEV) {
    await mainWindow.loadURL(process.env.APP_URL)
  } else {
    await mainWindow.loadFile('index.html')
  }

  if (process.env.DEBUGGING) {
    // if on DEV or Production with debug enabled
    mainWindow.webContents.openDevTools()
  } else {
    // we're on production; no access to devtools pls
    mainWindow.webContents.on('devtools-opened', () => {
      mainWindow.webContents.closeDevTools()
    })
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

registerIpcHandlers()

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow()
  }
})
