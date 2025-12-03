<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated class="bg-transparent">
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Menu"
          @click="toggleLeftDrawer"
        />

        <q-toolbar-title class="text-weight-semibold">{{ currentTitle }}</q-toolbar-title>

        <div class="row q-gutter-sm items-center">
          <q-badge color="primary" outline :label="platformLabel" />
          <q-badge color="accent" outline :label="`v${ appVersion }`" />
        </div>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      bordered
      content-class="nav-drawer"
    >
      <q-list>
        <q-item-label header class="text-grey-4 q-pl-md q-pt-md text-weight-medium">
          Navigation
        </q-item-label>

        <q-item
          v-for="item in navItems"
          :key="item.to"
          clickable
          :active="isActive(item.to)"
          active-class="bg-primary text-white nav-active"
          @click="go(item.to)"
        >
          <q-item-section avatar>
            <q-icon :name="item.icon" :color="isActive(item.to) ? 'white' : 'primary'" />
          </q-item-section>
          <q-item-section>
            <q-item-label :class="isActive(item.to) ? 'text-white' : 'text-dark'">
              {{ item.label }}
            </q-item-label>
            <q-item-label caption :class="isActive(item.to) ? 'text-white' : 'text-grey-7'">
              {{ item.caption }}
            </q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useRoute, useRouter } from 'vue-router'
import pkg from '../../package.json'

const $q = useQuasar()
const route = useRoute()
const router = useRouter()
const leftDrawerOpen = ref(false)

const navItems = [
  { label: 'Dashboard', caption: 'Overview', icon: 'dashboard', to: '/' },
  { label: 'Print Demo', caption: 'Printers & jobs', icon: 'print', to: '/print' },
  { label: 'API Connectivity', caption: 'Remote fetch & logs', icon: 'cloud', to: '/api' },
  { label: 'Data & Transactions', caption: 'IndexedDB demo', icon: 'database', to: '/data' },
  { label: 'Update Center', caption: 'Hot-update flows', icon: 'system_update', to: '/updates' }
]

const currentTitle = computed(() => route.meta?.title || 'VectorBrigdge')
const platformLabel = computed(() => {
  if ($q.platform.is.electron) return 'Platform: Desktop'
  if ($q.platform.is.cordova) return 'Platform: Android'
  return 'Platform: Web'
})

const appVersion = pkg.version || '0.0.0'

function toggleLeftDrawer () {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

function go (to) {
  router.push(to)
  leftDrawerOpen.value = false
}

function isActive (to) {
  return route.path === to
}
</script>
