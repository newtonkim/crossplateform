import { boot } from 'quasar/wrappers'

/**
 * Simple renderer-side IPC client that wraps the preload bridge with
 * basic guardrails and consistent error surfaces.
 */
const ensureChannel = (name) => {
  if (!window.api || typeof window.api[name] !== 'function') {
    throw new Error(`IPC bridge missing channel: ${ name }`)
  }
  return window.api[name]
}

export const ipc = {
  listPrinters: () => ensureChannel('listPrinters')(),
  printSample: (payload) => ensureChannel('printSample')(payload),
  fetchRemote: (url) => ensureChannel('fetchRemote')(url),
  dbTxn: (ops) => ensureChannel('dbTxn')(ops),
  checkUpdate: () => ensureChannel('checkUpdate')(),
  downloadUpdate: () => ensureChannel('downloadUpdate')()
}

export default boot(() => {
  // Expose as a global for composition API imports without DI friction.
  window.$ipc = ipc
})
