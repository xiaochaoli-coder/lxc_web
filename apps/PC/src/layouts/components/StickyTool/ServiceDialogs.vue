<script setup lang="ts">
import type { OpenTradeOptions, OpenValueClawOptions } from './floatingToolService'

const AIChatDialog = defineAsyncComponent(() => import('@/layouts/components/AIChatDialog'))
const MarketAnalysisDialog = defineAsyncComponent(() => import('@/layouts/components/MarketAnalysisDialogStream/index.vue'))
const ValueClawChatDialog = defineAsyncComponent(() => import('@/layouts/components/ValueClawChatDialog'))
const TradeDialog = defineAsyncComponent(() => import('@/views/user/tradeApi/components/TradeDialog/index.vue'))

const aiRef = useTemplateRef<InstanceType<typeof AIChatDialog>>('ai')
const marketRef = useTemplateRef<InstanceType<typeof MarketAnalysisDialog>>('market')
const valueClawRef = useTemplateRef<InstanceType<typeof ValueClawChatDialog>>('valueClaw')
const tradeRef = useTemplateRef<InstanceType<typeof TradeDialog>>('trade')

const pendingAi = ref(false)
const pendingMarket = ref(false)
const pendingValueClaw = ref<OpenValueClawOptions | true | null>(null)
const pendingTrade = ref<OpenTradeOptions | null>(null)

function flushAi() {
  nextTick(() => {
    if (!pendingAi.value)
      return
    pendingAi.value = false
    aiRef.value?.toggleVisible()
  })
}

function flushMarket() {
  nextTick(() => {
    if (!pendingMarket.value)
      return
    pendingMarket.value = false
    marketRef.value?.toggleVisible()
  })
}

function flushValueClaw() {
  nextTick(() => {
    if (!pendingValueClaw.value)
      return
    const options = pendingValueClaw.value === true ? undefined : pendingValueClaw.value
    pendingValueClaw.value = null
    valueClawRef.value?.toggleVisible(options)
  })
}

function flushTrade() {
  nextTick(() => {
    if (!pendingTrade.value)
      return
    const options = pendingTrade.value
    pendingTrade.value = null
    tradeRef.value?.open(options)
  })
}

defineExpose({
  openAiAssistant: () => {
    if (aiRef.value) {
      aiRef.value.toggleVisible()
      return
    }
    pendingAi.value = true
  },
  openMarketAnalysis: () => {
    if (marketRef.value) {
      marketRef.value.toggleVisible()
      return
    }
    pendingMarket.value = true
  },
  openValueClaw: (options?: OpenValueClawOptions) => {
    if (valueClawRef.value) {
      valueClawRef.value.toggleVisible(options)
      return
    }
    pendingValueClaw.value = options ?? true
  },
  openTrade: (options: OpenTradeOptions = {}) => {
    if (tradeRef.value) {
      tradeRef.value.open(options)
      return
    }
    pendingTrade.value = options
  }
})
</script>

<template>
  <teleport to="body">
    <AIChatDialog ref="ai" @load="flushAi" />
    <MarketAnalysisDialog ref="market" @load="flushMarket" />
    <ValueClawChatDialog ref="valueClaw" @load="flushValueClaw" />
    <TradeDialog ref="trade" @load="flushTrade" />
  </teleport>
</template>
