<template>
  <q-page class="q-pa-lg column q-gutter-md">
    <q-card class="panel-card reveal">
      <q-card-section class="row items-center justify-between">
        <div>
          <div class="text-h6">Update Center</div>
          <div class="text-subtitle2 text-grey-6">Electron auto-update (simulated) & Cordova content swap</div>
        </div>
        <div class="row q-gutter-sm">
          <q-btn class="pressable" color="primary" outline label="Check updates" :loading="checkingUpdate" @click="checkForUpdates" />
          <q-btn class="pressable" color="accent" :disable="!updateAvailable" :loading="downloadingUpdate" label="Download" @click="downloadUpdate" />
        </div>
      </q-card-section>

      <q-separator />

      <q-card-section class="text-body2 text-grey-6">
        This simulates Electron auto-update (check/download) and a Cordova content hot-update flow.
        Use it to show update status, version comparison, progress, and logged steps for Android asset swaps.
      </q-card-section>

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
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import { ipc } from 'src/boot/ipc'
import pkg from '../../package.json'

const $q = useQuasar()
const checkingUpdate = ref(false)
const downloadingUpdate = ref(false)
const updateAvailable = ref(false)
const updateStatus = ref('Idle')
const currentVersion = ref(pkg.version || '0.0.0')
const availableVersion = ref('')
const updateLog = ref([])
const cordovaUpdating = ref(false)

const notify = (type, message) => {
  $q.notify({
    type,
    message,
    position: 'top',
    timeout: 2500
  })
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
</script>
