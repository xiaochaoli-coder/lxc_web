import { createAlova } from 'alova'
import adapterFetch from 'alova/fetch'
import VueHook from 'alova/vue'

const alovaInstance = createAlova({
  baseURL: import.meta.env.VITE_BASE_URL,
  requestAdapter: adapterFetch(),
  statesHook: VueHook,
  cacheFor: null
})

export default alovaInstance
