const DB_NAME = 'vector-bridge-db'
const STORE = 'notes'
const VERSION = 1

const wrapRequest = (request) => new Promise((resolve, reject) => {
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error || new Error('IndexedDB request failed'))
})

const waitTx = (tx) => new Promise((resolve, reject) => {
  tx.oncomplete = () => resolve()
  tx.onabort = () => reject(tx.error || new Error('Transaction aborted'))
  tx.onerror = () => reject(tx.error || new Error('Transaction failed'))
})

const openDb = () => new Promise((resolve, reject) => {
  const req = indexedDB.open(DB_NAME, VERSION)
  req.onupgradeneeded = () => {
    const db = req.result
    if (!db.objectStoreNames.contains(STORE)) {
      db.createObjectStore(STORE, { keyPath: 'id', autoIncrement: true })
    }
  }
  req.onsuccess = () => resolve(req.result)
  req.onerror = () => reject(req.error || new Error('IndexedDB open failed'))
})

export async function addNote (title) {
  if (!title) throw new Error('Title is required')
  const db = await openDb()
  const tx = db.transaction(STORE, 'readwrite')
  const store = tx.objectStore(STORE)
  const id = await wrapRequest(store.add({ title, createdAt: Date.now() }))
  await waitTx(tx)
  return id
}

export async function listNotes () {
  const db = await openDb()
  const tx = db.transaction(STORE, 'readonly')
  const store = tx.objectStore(STORE)
  const all = await wrapRequest(store.getAll())
  await waitTx(tx)
  return all
}

export async function countNotes () {
  const db = await openDb()
  const tx = db.transaction(STORE, 'readonly')
  const store = tx.objectStore(STORE)
  const count = await wrapRequest(store.count())
  await waitTx(tx)
  return count
}

export async function deleteNote (id) {
  const db = await openDb()
  const tx = db.transaction(STORE, 'readwrite')
  const store = tx.objectStore(STORE)
  await wrapRequest(store.delete(id))
  await waitTx(tx)
}

export async function transactionDemo () {
  const db = await openDb()
  const before = await countNotes()
  const tx = db.transaction(STORE, 'readwrite')
  const store = tx.objectStore(STORE)
  try {
    await wrapRequest(store.add({ title: 'Txn A', createdAt: Date.now() }))
    await wrapRequest(store.add({ title: 'Txn B', createdAt: Date.now() }))
    // force rollback
    tx.abort()
    await waitTx(tx)
  }
  catch (err) {
    const after = await countNotes()
    return { ok: false, rolledBack: true, before, after, message: err?.message || 'Transaction rolled back (demo)' }
  }
  const after = await countNotes()
  return { ok: true, rolledBack: false, before, after }
}
