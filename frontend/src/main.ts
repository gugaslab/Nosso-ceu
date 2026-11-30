import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import { createVuetify } from 'vuetify'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import App from './App.vue'

const vuetify = createVuetify({ components, directives, theme: { defaultTheme: 'dark' } })
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: () => import('./views/UniverseView.vue') },
    { path: '/admin', component: () => import('./views/AdminView.vue') }
  ]
})
createApp(App).use(createPinia()).use(router).use(vuetify).mount('#app')
