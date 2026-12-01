import { createApp } from 'vue'
import { pinia } from './app/plugins/pinia'
import { router } from './app/router'
import { vuetify } from './app/plugins/vuetify'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import './shared/styles/tokens.css'
import './shared/styles/global.css'
import App from './app/App.vue'

createApp(App).use(pinia).use(router).use(vuetify).mount('#app')
