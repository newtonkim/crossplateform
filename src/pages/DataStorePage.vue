<template>
  <q-page class="q-pa-lg column q-gutter-md">
    <q-card class="panel-card reveal">
      <q-card-section class="row items-center justify-between">
        <div>
          <div class="text-h6">Local DB (IndexedDB)</div>
          <div class="text-subtitle2 text-grey-6">Renderer-side storage with rollback demo</div>
        </div>
        <q-badge color="secondary" outline :label="`Notes: ${ noteCount }`" />
      </q-card-section>

      <q-card-section class="text-body2 text-grey-6">
        This page uses IndexedDB (renderer) for cross-platform storage. Add/delete notes, then run the rollback demo:
        it writes two rows in a transaction and aborts to show atomicity (no net change). Use Reload to prove persistence.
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
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useQuasar } from 'quasar'
import { addNote, listNotes, deleteNote, transactionDemo } from 'src/composables/useLocalDb'

const $q = useQuasar()
const notes = ref([])
const noteText = ref('')
const dbStatus = ref('Idle')
const txnLog = ref([])

const noteCount = computed(() => notes.value.length)

const notify = (type, message) => {
  $q.notify({
    type,
    message,
    position: 'top',
    timeout: 2500
  })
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

onMounted(() => {
  loadNotes()
})
</script>
