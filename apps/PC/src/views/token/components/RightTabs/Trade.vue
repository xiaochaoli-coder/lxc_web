<script setup lang="ts">
import type { TradeMode } from '@/views/user/tradeApi/components/TradeDialog/types'
import { api_getTradeApiList } from '@valulu/api/tradeApi'
import { useRequest } from 'alova/client'
import { TRADE_DIALOG_EXCHANGE } from '@/views/user/tradeApi/components/TradeDialog/config'
import TradeDialog from '@/views/user/tradeApi/components/TradeDialog/index.vue'
import * as InjectionKeys from '../../injectionKeys'
import TradeGuide from './TradeGuide.vue'

const tradeDialogRef = useTemplateRef<InstanceType<typeof TradeDialog>>('tradeDialogRef')
const route = useRoute()
const coinInfo = inject(InjectionKeys.coinInfo)

const { data: apiKeyResponse, loading: apiKeysLoading, send: reloadApiKeys } = useRequest(
  () => api_getTradeApiList({ exchange: TRADE_DIALOG_EXCHANGE }),
  {
    initialData: () => ({
      list: [],
      total: 0,
      extend: ''
    })
  }
)
const apiKeys = computed(() => apiKeyResponse.value.list ?? [])

const keyword = computed<number | undefined>(() => {
  const fromCoin = coinInfo?.value?.keyword
  if (fromCoin != null && Number(fromCoin) > 0)
    return Number(fromCoin)

  const fromQuery = route.query.keyword
  if (fromQuery != null && fromQuery !== '') {
    const n = Number(fromQuery)
    if (Number.isFinite(n) && n > 0)
      return n
  }

  return 1027
})

let openSeq = 0

async function openTradeDialog() {
  const seq = ++openSeq
  const vsTokenId = keyword.value
  if (!vsTokenId)
    return

  // 等 TradeDialog 挂载完成；避免 :key 重建或首屏 ref 未就绪
  await nextTick()
  if (seq !== openSeq)
    return

  tradeDialogRef.value?.open({
    defaultMode: 'contract' as TradeMode,
    vsTokenId,
    isDialog: false
  })
}

watch(
  [keyword, apiKeysLoading, () => apiKeys.value.length],
  () => {
    if (!apiKeysLoading.value && apiKeys.value.length)
      void openTradeDialog()
  },
  { immediate: true }
)
</script>

<template>
  <div class="trade-tab-panel">
    <template v-if="!apiKeysLoading">
      <TradeDialog v-if="apiKeys.length" ref="tradeDialogRef" />
      <TradeGuide v-else @success="reloadApiKeys()" />
    </template>
  </div>
</template>

<style scoped lang="less">
.trade-tab-panel {
  min-height: 100%;
}
</style>
