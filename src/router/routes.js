const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      { path: '', name: 'home', component: () => import('pages/HomePage.vue'), meta: { title: 'Dashboard' } },
      { path: 'print', name: 'print', component: () => import('pages/PrintDemoPage.vue'), meta: { title: 'Print Demo' } },
      { path: 'api', name: 'api', component: () => import('pages/ApiDemoPage.vue'), meta: { title: 'API Connectivity' } },
      { path: 'data', name: 'data', component: () => import('pages/DataStorePage.vue'), meta: { title: 'Data & Transactions' } },
      { path: 'updates', name: 'updates', component: () => import('pages/UpdateCenterPage.vue'), meta: { title: 'Update Center' } }
    ]
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue')
  }
]

export default routes
