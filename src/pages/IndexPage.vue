<template>
  <q-page class="q-pa-lg column q-gutter-md">
    <q-card class="hero-card panel-card reveal">
      <q-card-section class="row items-center justify-between">
        <div>
          <div class="text-h5">VectorBrigdge Control Center</div>
          <div class="text-subtitle2 text-grey-7">Cross-platform demo dashboard</div>
        </div>
        <div class="row q-gutter-sm items-center">
          <q-badge color="primary" outline :label="`v${ appVersion }`" />
          <q-badge v-for="chip in platformChips" :key="chip.label" :color="chip.color" outline :label="chip.label" />
        </div>
      </q-card-section>
    </q-card>

    <div class="row q-col-gutter-md">
      <div class="col-12 col-md-6">
        <q-card class="panel-card reveal">
          <q-card-section class="row items-center justify-between">
            <div>
              <div class="text-h6">Printing</div>
              <div class="text-subtitle2 text-grey-7">Driver-based print demo (desktop-only)</div>
            </div>
            <q-badge color="deep-orange" outline label="Desktop-only" />
          </q-card-section>

          <q-separator />

          <q-card-section class="column q-gutter-md">
            <div class="row items-end q-col-gutter-md">
              <div class="col-12 col-md-6">
                <q-select
                  v-model="selectedPrinter"
                  :options="printerOptions"
                  label="Available printers"
                  :loading="loadingPrinters"
                  option-label="label"
                  option-value="value"
                  emit-value
                  map-options
                  dense
                  outlined
                >
                  <template #option="scope">
                    <q-item v-bind="scope.itemProps">
                      <q-item-section>
                        <q-item-label>{{ scope.opt.label }}</q-item-label>
                        <q-item-label caption>{{ scope.opt.note || 'Ready' }}</q-item-label>
                      </q-item-section>
                    </q-item>
                  </template>
                </q-select>
              </div>
              <div class="col-auto">
                <q-btn
                  class="pressable"
                  color="primary"
                  label="Refresh printers"
                  :loading="loadingPrinters"
                  @click="loadPrinters"
                />
              </div>
            </div>

            <q-input
              v-model="printText"
              type="textarea"
              autogrow
              outlined
              label="Print payload"
              :rules="[val => !!val || 'Required']"
            />

            <div class="row items-center q-gutter-sm">
              <q-btn
                class="pressable"
                color="accent"
                label="Send sample job"
                :loading="printing"
                :disable="!selectedPrinter"
                @click="sendPrint"
              />
              <q-badge
                v-if="lastResult"
                :color="lastResult.ok ? 'green' : 'negative'"
                outline
                :label="lastResult.ok ? 'Success' : 'Error'"
              />
            </div>

            <div v-if="lastMessage" class="text-caption text-grey-7">
              {{ lastMessage }}
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-md-6">
        <q-card class="panel-card reveal">
          <q-card-section class="row items-center justify-between">
            <div>
              <div class="text-h6">Remote API</div>
              <div class="text-subtitle2 text-grey-7">Fetched in Electron main with retry/backoff</div>
            </div>
            <q-btn color="primary" label="Fetch sample data" :loading="loadingRemote" @click="fetchRemote" />
          </q-card-section>

          <q-separator />

          <q-card-section class="column q-gutter-sm">
            <div class="row items-center q-gutter-sm">
              <q-badge :color="remoteStatusColor" outline :label="remoteStatusLabel" />
              <div class="text-caption text-grey-7">{{ remoteMessage }}</div>
            </div>

            <q-card flat bordered class="panel-card">
              <q-card-section>
                <q-skeleton
                  v-if="loadingRemote"
                  type="rect"
                  height="140px"
                  animation="pulse"
                  class="bg-dark"
                />
                <pre v-else class="q-ma-none text-body2">{{ remoteJson }}</pre>
              </q-card-section>
            </q-card>

            <q-list bordered separator>
              <q-item v-for="entry in remoteLog" :key="entry.ts">
                <q-item-section>
                  <q-item-label>{{ entry.message }}</q-item-label>
                  <q-item-label caption>{{ new Date(entry.ts).toLocaleTimeString() }}</q-item-label>
                </q-item-section>
              </q-item>
              <q-item v-if="!remoteLog.length">
                <q-item-section>
                  <q-item-label caption>No remote events yet</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <div class="row q-col-gutter-md">
      <div class="col-12 col-md-6">
        <q-card class="panel-card reveal">
          <q-card-section class="row items-center justify-between">
            <div>
              <div class="text-h6">Local DB (IndexedDB)</div>
              <div class="text-subtitle2 text-grey-7">Renderer-side storage with rollback demo</div>
            </div>
            <q-badge color="secondary" outline :label="`Notes: ${ noteCount }`" />
          </q-card-section>

          <q-separator />

          <q-card-section class="column q-gutter-md">
            <div class="row q-col-gutter-md items-end">
              <div class="col-12 col-md-8">
                <q-input v-model="noteText" label="New note" outlined dense />
              </div>
              <div class="col-auto">
                <q-btn class="pressable" color="primary" label="Add" @click="addNewNote" />
                <q-btn class="q-ml-sm pressable" outline color="primary" label="Reload" @click="loadNotes" />
              </div>
            </div>

            <div class="text-caption text-grey-7">{{ dbStatus }}</div>

            <q-list bordered separator>
              <q-item v-for="note in notes" :key="note.id">
                <q-item-section>
                  <q-item-label>{{ note.title }}</q-item-label>
                  <q-item-label caption>{{ new Date(note.createdAt).toLocaleString() }}</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-btn flat round dense icon="delete" color="negative" @click="deleteNoteById(note.id)" />
                </q-item-section>
              </q-item>
              <q-item v-if="!notes.length">
                <q-item-section>
                  <q-item-label caption>No notes yet</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>

            <div class="row items-center q-gutter-sm">
              <q-btn class="pressable" color="accent" label="Run transaction demo (rollback)" @click="runTxnDemo" />
              <div class="text-caption text-grey-7">Adds two rows then rolls back to show atomicity</div>
            </div>

            <q-list bordered>
              <q-item v-for="entry in txnLog" :key="entry.ts">
                <q-item-section>
                  <q-item-label>{{ entry.message }}</q-item-label>
                  <q-item-label caption>{{ new Date(entry.ts).toLocaleString() }}</q-item-label>
                </q-item-section>
              </q-item>
              <q-item v-if="!txnLog.length">
                <q-item-section>
                  <q-item-label caption>No transaction events yet</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-md-6">
        <q-card class="panel-card reveal">
          <q-card-section class="row items-center justify-between">
            <div>
              <div class="text-h6">Updates</div>
              <div class="text-subtitle2 text-grey-7">Electron auto-update (simulated) & Cordova content swap</div>
            </div>
            <div class="row q-gutter-sm">
              <q-btn class="pressable" color="primary" outline label="Check updates" :loading="checkingUpdate" @click="checkForUpdates" />
              <q-btn class="pressable" color="accent" :disable="!updateAvailable" :loading="downloadingUpdate" label="Download" @click="downloadUpdate" />
            </div>
          </q-card-section>

          <q-separator />

          <q-card-section class="column q-gutter-sm">
            <div class="row items-center q-gutter-sm">
              <q-badge :color="updateAvailable ? 'green' : 'grey'" outline :label="updateAvailable ? 'Update available' : 'Up to date'" />
              <div class="text-caption text-grey-7">
                {{ updateStatus }}
              </div>
            </div>
            <div class="text-caption text-grey-8">
              Current: {{ currentVersion }} | Available: {{ availableVersion || 'n/a' }}
            </div>
            <q-linear-progress
              v-if="checkingUpdate || downloadingUpdate"
              indeterminate
              color="accent"
              class="q-mt-sm"
            />
            <q-linear-progress
              v-if="checkingUpdate || downloadingUpdate"
              indeterminate
              color="accent"
              class="q-mt-sm"
            />

            <q-separator />

            <div class="row items-center q-gutter-sm">
              <q-btn class="pressable" color="secondary" outline label="Simulate Cordova hot-update" :loading="cordovaUpdating" @click="simulateCordovaUpdate" />
              <div class="text-caption text-grey-7">Fetch zip → swap www → log steps (simulated)</div>
            </div>

            <q-list bordered separator>
              <q-item v-for="entry in updateLog" :key="entry.ts">
                <q-item-section>
                  <q-item-label>{{ entry.message }}</q-item-label>
                  <q-item-label caption>{{ new Date(entry.ts).toLocaleTimeString() }}</q-item-label>
                </q-item-section>
              </q-item>
              <q-item v-if="!updateLog.length">
                <q-item-section>
                  <q-item-label caption>No update events yet</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useQuasar } from 'quasar'
import { ipc } from 'src/boot/ipc'
import { addNote, listNotes, deleteNote, transactionDemo } from 'src/composables/useLocalDb'
import pkg from '../../package.json'

const $q = useQuasar()
const printers = ref([])
const loadingPrinters = ref(false)
const selectedPrinter = ref(null)
const printText = ref('VectorBrigdge sample job')
const printing = ref(false)
const lastResult = ref(null)
const lastMessage = ref('')
const loadingRemote = ref(false)
const remoteData = ref(null)
const remoteError = ref('')
const remoteLog = ref([])
const notes = ref([])
const noteText = ref('')
const dbStatus = ref('Idle')
const txnLog = ref([])
const checkingUpdate = ref(false)
const downloadingUpdate = ref(false)
const updateAvailable = ref(false)
const updateStatus = ref('Idle')
const currentVersion = ref(pkg.version || '0.0.0')
const availableVersion = ref('')
const updateLog = ref([])
const cordovaUpdating = ref(false)

const printerOptions = computed(() =>
  printers.value.map(p => ({
    label: `${ p.name }${ p.status ? ` (${ p.status })` : '' }`,
    value: p.name,
    note: p.note
  }))
)

const appVersion = pkg.version || '0.0.0'
const platformChips = computed(() => {
  const chips = []
  if ($q.platform.is.electron) chips.push({ label: 'Desktop', color: 'primary' })
  if ($q.platform.is.cordova) chips.push({ label: 'Android', color: 'secondary' })
  if (!chips.length) chips.push({ label: 'Web preview', color: 'grey' })
  return chips
})

const notify = (type, message) => {
  $q.notify({
    type,
    message,
    position: 'top',
    timeout: 2500
  })
}

const loadPrinters = async () => {
  loadingPrinters.value = true
  try {
    const list = await ipc.listPrinters()
    printers.value = Array.isArray(list) ? list : []
    if (!selectedPrinter.value && printers.value.length) {
      selectedPrinter.value = printers.value[0].name
    }
    notify('positive', `Found ${ printers.value.length } printer(s)`)
  }
  catch (err) {
    notify('negative', err?.message || 'Failed to load printers')
  }
  finally {
    loadingPrinters.value = false
  }
}

const sendPrint = async () => {
  printing.value = true
  lastResult.value = null
  lastMessage.value = ''
  try {
    const result = await ipc.printSample({
      printer: selectedPrinter.value,
      text: printText.value
    })
    lastResult.value = result
    lastMessage.value = result?.message || 'Print sent'
    notify('positive', lastMessage.value)
  }
  catch (err) {
    lastResult.value = { ok: false }
    lastMessage.value = err?.message || 'Print failed'
    notify('negative', lastMessage.value)
  }
  finally {
    printing.value = false
  }
}

const remoteStatusColor = computed(() => remoteError.value ? 'negative' : remoteData.value ? 'green' : 'grey')
const remoteStatusLabel = computed(() => remoteError.value ? 'Error' : remoteData.value ? 'Loaded' : 'Idle')
const remoteMessage = computed(() => remoteError.value || (remoteData.value ? 'Success' : 'Waiting'))
const remoteJson = computed(() => remoteData.value ? JSON.stringify(remoteData.value, null, 2) : 'No data yet')

const noteCount = computed(() => notes.value.length)

const fetchRemote = async () => {
  loadingRemote.value = true
  remoteError.value = ''
  remoteData.value = null
  try {
    const data = await ipc.fetchRemote()
    remoteData.value = data
    remoteLog.value.unshift({ ts: Date.now(), message: 'Fetch success' })
    if (remoteLog.value.length > 5) remoteLog.value.pop()
    notify('positive', 'Fetched remote data')
  }
  catch (err) {
    remoteError.value = err?.message || 'Fetch failed'
    remoteLog.value.unshift({ ts: Date.now(), message: `Error: ${ remoteError.value }` })
    if (remoteLog.value.length > 5) remoteLog.value.pop()
    notify('negative', remoteError.value)
  }
  finally {
    loadingRemote.value = false
  }
}

const loadNotes = async () => {
  try {
    notes.value = await listNotes()
    dbStatus.value = `Loaded ${ notes.value.length } notes`
  }
  catch (err) {
    dbStatus.value = err?.message || 'DB load failed'
    notify('negative', dbStatus.value)
  }
}

const addNewNote = async () => {
  if (!noteText.value) {
    notify('warning', 'Note text required')
    return
  }
  try {
    await addNote(noteText.value)
    noteText.value = ''
    await loadNotes()
    notify('positive', 'Note saved')
  }
  catch (err) {
    notify('negative', err?.message || 'Save failed')
  }
}

const deleteNoteById = async (id) => {
  try {
    await deleteNote(id)
    await loadNotes()
    notify('positive', 'Note deleted')
  }
  catch (err) {
    notify('negative', err?.message || 'Delete failed')
  }
}

const runTxnDemo = async () => {
  try {
    const result = await transactionDemo()
    txnLog.value.unshift({
      ts: Date.now(),
      message: `Rollback demo: before ${ result.before }, after ${ result.after }`
    })
    await loadNotes()
    if (result.rolledBack || result.ok === false) {
      notify('warning', result.message || 'Transaction rolled back (demo)')
      return
    }
  }
  catch (err) {
    txnLog.value.unshift({ ts: Date.now(), message: err?.message || 'Transaction rolled back' })
    if (txnLog.value.length > 5) {
      txnLog.value.pop()
    }
    await loadNotes()
    notify('warning', 'Transaction rolled back (demo)')
    return
  }
  txnLog.value.unshift({ ts: Date.now(), message: 'Transaction committed (unexpected)' })
}

const checkForUpdates = async () => {
  checkingUpdate.value = true
  try {
    const info = await ipc.checkUpdate()
    updateAvailable.value = !!info?.available
    availableVersion.value = info?.availableVersion || ''
    updateStatus.value = info?.info || 'Checked'
    updateLog.value.unshift({ ts: Date.now(), message: `Check: ${ info?.info || 'done' }` })
    notify('positive', updateStatus.value)
  }
  catch (err) {
    updateStatus.value = err?.message || 'Check failed'
    updateLog.value.unshift({ ts: Date.now(), message: updateStatus.value })
    notify('negative', updateStatus.value)
  }
  finally {
    checkingUpdate.value = false
  }
}

const downloadUpdate = async () => {
  downloadingUpdate.value = true
  try {
    const res = await ipc.downloadUpdate()
    const msg = res?.message || 'Download complete'
    updateLog.value.unshift({ ts: Date.now(), message: msg })
    notify('positive', msg)
  }
  catch (err) {
    const msg = err?.message || 'Download failed'
    updateLog.value.unshift({ ts: Date.now(), message: msg })
    notify('negative', msg)
  }
  finally {
    downloadingUpdate.value = false
  }
}

const simulateCordovaUpdate = async () => {
  cordovaUpdating.value = true
  const steps = [
    'Download update bundle (simulated)',
    'Validate checksum',
    'Replace www assets',
    'Restart webview'
  ]
  for (const step of steps) {
    await new Promise(r => setTimeout(r, 300))
    updateLog.value.unshift({ ts: Date.now(), message: `Cordova: ${ step }` })
  }
  notify('positive', 'Cordova hot-update simulated')
  cordovaUpdating.value = false
}

onMounted(() => {
  loadPrinters()
  loadNotes()
})

// Mark template-exposed bindings as used for eslint
const __bindings = { noteCount, addNewNote, deleteNoteById, runTxnDemo, remoteLog }
void __bindings
</script>
