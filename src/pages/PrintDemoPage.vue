<template>
  <q-page class="q-pa-lg column q-gutter-md">
    <q-card class="panel-card reveal">
      <q-card-section class="row items-center justify-between">
        <div>
          <div class="text-h6">Printing</div>
          <div class="text-subtitle2 text-grey-6">Driver-based print demo (desktop-only)</div>
        </div>
        <q-badge color="deep-orange" outline label="Desktop-only" />
      </q-card-section>

      <q-card-section class="text-body2 text-grey-6">
        This page shows IPC from the renderer to Electron main to list printers and send a sample job.
        If the native printer driver isn’t available, it falls back to a simulated printer and surfaces errors cleanly.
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
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useQuasar } from 'quasar'
import { ipc } from 'src/boot/ipc'

const $q = useQuasar()
const printers = ref([])
const loadingPrinters = ref(false)
const selectedPrinter = ref(null)
const printText = ref('VectorBrigdge sample job')
const printing = ref(false)
const lastResult = ref(null)
const lastMessage = ref('')

const printerOptions = computed(() =>
  printers.value.map(p => ({
    label: `${ p.name }${ p.status ? ` (${ p.status })` : '' }`,
    value: p.name,
    note: p.note
  }))
)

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

onMounted(() => {
  loadPrinters()
})
</script>
