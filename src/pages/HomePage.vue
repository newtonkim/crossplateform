<template>
  <q-page class="q-pa-lg column q-gutter-md">
    <q-card class="hero-card panel-card reveal">
      <q-card-section class="row items-center justify-between">
        <div>
          <div class="text-h5">VectorBrigdge Dashboard</div>
          <div class="text-subtitle2 text-grey-6">Cross-platform demo overview</div>
        </div>
        <div class="row q-gutter-sm">
          <q-badge color="primary" outline :label="platformLabel" />
          <q-badge color="accent" outline :label="`v${ appVersion }`" />
        </div>
      </q-card-section>
    </q-card>

    <q-card class="panel-card reveal">
      <q-card-section>
        <div class="text-h6">Demo checklist</div>
        <div class="text-caption text-grey-6 q-mt-xs">Quick proof points achieved</div>
      </q-card-section>
      <q-separator />
      <q-card-section>
        <q-list dense>
          <q-item v-for="item in checklist" :key="item.label">
            <q-item-section avatar>
              <q-icon name="check_circle" color="positive" />
            </q-item-section>
            <q-item-section>
              <q-item-label>{{ item.label }}</q-item-label>
            </q-item-section>
          </q-item>
        </q-list>
      </q-card-section>
    </q-card>

    <q-card class="panel-card reveal">
      <q-card-section>
        <div class="text-h6">Quick actions</div>
      </q-card-section>
      <q-separator />
      <q-card-section>
        <div class="row q-col-gutter-md">
          <div
            v-for="card in quickLinks"
            :key="card.to"
            class="col-12 col-md-6"
          >
            <q-card class="panel-card">
              <q-item clickable :to="card.to">
                <q-item-section avatar>
                  <q-icon :name="card.icon" color="accent" />
                </q-item-section>
                <q-item-section>
                  <q-item-label>{{ card.label }}</q-item-label>
                  <q-item-label caption>{{ card.caption }}</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-btn flat round dense icon="chevron_right" />
                </q-item-section>
              </q-item>
            </q-card>
          </div>
        </div>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup>
import { computed } from 'vue'
import { useQuasar } from 'quasar'
import pkg from '../../package.json'

const $q = useQuasar()
const appVersion = pkg.version || '0.0.0'
const platformLabel = computed(() => {
  if ($q.platform.is.electron) return 'Desktop'
  if ($q.platform.is.cordova) return 'Android'
  return 'Web'
})

const quickLinks = [
  { label: 'Print Demo', caption: 'Printers & sample jobs', to: '/print', icon: 'print' },
  { label: 'API Connectivity', caption: 'Remote fetch + logs', to: '/api', icon: 'cloud' },
  { label: 'Data & Transactions', caption: 'IndexedDB CRUD + rollback', to: '/data', icon: 'database' },
  { label: 'Update Center', caption: 'Hot-update simulation', to: '/updates', icon: 'system_update' }
]

const checklist = [
  { label: 'Cross-platform ready (Electron + Cordova targets)' },
  { label: 'Printer integration via Electron main process' },
  { label: 'Remote API calls from main with retry/backoff' },
  { label: 'IndexedDB CRUD + rollback transaction demo' },
  { label: 'Hot update flow simulation (Electron + Cordova)' }
]
</script>
