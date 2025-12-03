<template>
  <q-page class="q-pa-lg column q-gutter-md">
    <q-card class="panel-card reveal">
      <q-card-section class="row items-center justify-between">
        <div>
          <div class="text-h6">Remote API</div>
          <div class="text-subtitle2 text-grey-6">Fetched in Electron main with retry/backoff</div>
        </div>
        <q-btn color="primary" label="Fetch sample data" :loading="loadingRemote" @click="fetchRemote" />
      </q-card-section>

      <q-card-section class="text-body2 text-grey-6">
        This demonstrates a main-process fetch to a public API with retry/backoff, then returns the payload to the renderer via IPC.
        Use it to show safe IPC boundaries and error surfacing from the main process.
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
  </q-page>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useQuasar } from 'quasar'
import { ipc } from 'src/boot/ipc'

const $q = useQuasar()
const loadingRemote = ref(false)
const remoteData = ref(null)
const remoteError = ref('')
const remoteLog = ref([])

const remoteStatusColor = computed(() => remoteError.value ? 'negative' : remoteData.value ? 'green' : 'grey')
const remoteStatusLabel = computed(() => remoteError.value ? 'Error' : remoteData.value ? 'Loaded' : 'Idle')
const remoteMessage = computed(() => remoteError.value || (remoteData.value ? 'Success' : 'Waiting'))
const remoteJson = computed(() => remoteData.value ? JSON.stringify(remoteData.value, null, 2) : 'No data yet')

const notify = (type, message) => {
  $q.notify({
    type,
    message,
    position: 'top',
    timeout: 2500
  })
}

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
</script>
