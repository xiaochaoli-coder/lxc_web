import { initializeApi } from '@valulu/api'
// eslint-disable-next-line unused-imports/no-unused-imports
import TDesign from 'tdesign-vue-next'

import { createApp } from 'vue'
import { registerPlugins } from '@/plugins'
import alova from '@/utils/alova'
import App from './App.vue'
import 'tdesign-vue-next/esm/style/index.js'
import '@/styles/init.less'

initializeApi(alova)

const app = createApp(App)

registerPlugins(app)

app.mount('#app')
