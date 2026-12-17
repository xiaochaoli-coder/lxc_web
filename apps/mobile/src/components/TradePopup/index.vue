<script setup lang="ts">
import Popup from '@/components/Popup'
import SvgIcon from '@/components/SvgIcon'
import { FadeTransition } from '@/components/Transition'
import { useAppStore } from '@/stores/app'
import FuturesPanel from './components/FuturesPanel.vue'
import SpotPanel from './components/SpotPanel.vue'
import {
  loadTradeCredentials,
  resetTradeState,
  setMode,
  tradeState
} from './tradeState'

type TradeTab = 'spot' | 'futures'
type NavigateToToken = (vsTokenId: number) => void | Promise<void>
type TradePopupTarget
  = | { vsTokenId?: number | string | null, symbol?: never }
    | { vsTokenId?: never, symbol?: string | null }

export type TradePopupOpenOptions = TradePopupTarget & {
  mode?: TradeTab
}

interface TradePopupSessionOptions {
  vsTokenId: number | string | null
  symbol: string | null
  mode: TradeTab
}

interface TokenSwitchTarget {
  mode: TradeTab
  vsTokenId: number
}

defineOptions({
  name: 'TradePopup'
})

const props = defineProps<{
  onNavigateToToken?: NavigateToToken
}>()

const TOP_SAFE_AREA_GAP_PX = 56

const visible = ref(false)
const currentTab = ref<TradeTab>('spot')
const sessionVisible = ref(false)
const openOptions = ref<TradePopupSessionOptions>({
  vsTokenId: null,
  symbol: null,
  mode: 'spot'
})
const tokenSwitchTarget = ref<TokenSwitchTarget | null>(null)
const router = useRouter()
const { statusBarHeight = 0 } = uni.getSystemInfoSync()
const popupHeight = `calc(100vh - ${statusBarHeight + TOP_SAFE_AREA_GAP_PX}px)`

function handleNavigateToToken(vsTokenId: number) {
  close()

  if (props.onNavigateToToken) {
    return props.onNavigateToToken(vsTokenId)
  }

  return router.push({
    path: '/pages/token/index',
    query: { keyword: String(vsTokenId) }
  })
}

function resetTradeSession() {
  tokenSwitchTarget.value = null
  currentTab.value = 'spot'
  openOptions.value = { vsTokenId: null, symbol: null, mode: 'spot' }
  resetTradeState()
}

async function open(options: TradePopupOpenOptions = {}) {
  resetTradeSession()
  sessionVisible.value = true
  openOptions.value = {
    vsTokenId: options.vsTokenId ?? null,
    symbol: options.symbol ?? null,
    mode: options.mode ?? 'spot'
  }
  currentTab.value = openOptions.value.mode
  await loadTradeCredentials()
  visible.value = true
}

function close() {
  visible.value = false
}

function handleAfterLeave() {
  sessionVisible.value = false
  resetTradeSession()
}

onBeforeUnmount(resetTradeSession)

watch(currentTab, (tab, previousTab) => {
  if (sessionVisible.value && tab !== previousTab) {
    const currentVsTokenId = previousTab === 'spot'
      ? tradeState.spotSymbol?.baseVsTokenId
      : tradeState.futuresSymbol?.baseVsTokenId
    tokenSwitchTarget.value = currentVsTokenId === null || currentVsTokenId === undefined
      ? null
      : { mode: tab, vsTokenId: currentVsTokenId }
  }

  setMode(tab)
})

const appStore = useAppStore()

defineExpose({
  open,
  close
})
</script>

<template>
  <Popup
    v-model="visible"
    :header="false"
    :safe-area-inset-bottom="true"
    :close-on-click-modal="true"
    @after-leave="handleAfterLeave"
  >
    <view v-if="sessionVisible" class="trade-popup" :style="{ height: popupHeight, maxHeight: popupHeight }">
      <view class="trade-popup__header">
        <view class="trade-popup__title text-body-3b color-text-950">
          {{ $t('user.tradeApiTrade') }}
        </view>
        <SvgIcon
          class="trade-popup__close"
          icon="Delete1"
          size="48"
          :color="appStore.semanticColor.icon['950']"
          @click="close"
        />
      </view>
      <wd-tabs
        v-model="currentTab"
        custom-class="trade-popup__tabs"
        animated
        slidable="always"
      >
        <wd-tab :title="$t('common.spot')" name="spot" />
        <wd-tab :title="$t('common.contract')" name="futures" />
      </wd-tabs>
      <FadeTransition>
        <SpotPanel
          v-if="currentTab === 'spot'"
          :preferred-vs-token-id="tokenSwitchTarget?.mode === 'spot' ? tokenSwitchTarget.vsTokenId : openOptions.vsTokenId"
          :preferred-symbol="tokenSwitchTarget?.mode === 'spot' ? null : openOptions.symbol"
          :on-navigate-to-token="handleNavigateToToken"
        />
        <FuturesPanel
          v-else
          :preferred-vs-token-id="tokenSwitchTarget?.mode === 'futures' ? tokenSwitchTarget.vsTokenId : openOptions.vsTokenId"
          :preferred-symbol="tokenSwitchTarget?.mode === 'futures' ? null : openOptions.symbol"
          :on-navigate-to-token="handleNavigateToToken"
        />
      </FadeTransition>
    </view>
  </Popup>
</template>

<style scoped lang="less">
.trade-popup {
  box-sizing: border-box;
  background: var(--v-bg-dialog-000);
  display: flex;
  flex-direction: column;

  &__header {
    position: relative;
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 96rpx;
    padding: 0 32rpx;
  }

  &__close {
    position: absolute;
    right: 32rpx;
  }

  :deep(.trade-popup__tabs) {
    width: 100%;

    :deep(.wd-tabs__nav) {
      border-bottom: none;
    }

    :deep(.wd-tabs__container) {
      display: none;
    }
  }
}
</style>
