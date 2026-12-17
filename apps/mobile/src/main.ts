import { initializeApi } from '@valulu/api'
import * as Pinia from 'pinia'
import { createSSRApp } from 'vue'
import { registerPlugins } from '@/plugins'
import alova from '@/utils/alova'
import App from './App.vue'
import '@/styles/init.less'

export function createApp() {
  const app = createSSRApp(App)

  initializeApi(alova)

  registerPlugins(app)

  return {
    app,
    Pinia // 此处必须将 Pinia 返回 https://uniapp.dcloud.net.cn/tutorial/vue3-pinia.html#%E7%8A%B6%E6%80%81%E7%AE%A1%E7%90%86-pinia
  }
}
