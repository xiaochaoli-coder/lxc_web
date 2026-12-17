<script setup lang="ts">
import Popup from '@/components/Popup'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

export type FuturesMarginMode = 'cross' | 'isolated'

const props = withDefaults(defineProps<{
  symbol?: string
  marginMode?: FuturesMarginMode
}>(), {
  symbol: '',
  marginMode: 'cross'
})

const emit = defineEmits<{
  confirm: [mode: FuturesMarginMode, dontShowAgain: boolean]
}>()

const visible = defineModel<boolean>({ required: true })
const appStore = useAppStore()
const draftMode = ref<FuturesMarginMode>('cross')
const dontShowAgain = ref(false)
const title = computed(() => $t('user.tradeDialogMarginModeTitle', { symbol: props.symbol || $t('common.futures') }))

watch(visible, open => {
  if (!open) return

  draftMode.value = props.marginMode
  dontShowAgain.value = false
})

function close() {
  visible.value = false
}

function handleConfirm() {
  emit('confirm', draftMode.value, dontShowAgain.value)
  close()
}
</script>

<template>
  <Popup
    v-model="visible"
    :header="false"
    position="bottom"
    :z-index="202"
    :safe-area-inset-bottom="true"
    :close-on-click-modal="true"
  >
    <view class="futures-margin-mode-popup">
      <view class="futures-margin-mode-popup__header">
        <text class="text-body-3b color-text-950">
          {{ title }}
        </text>
        <view class="futures-margin-mode-popup__close" @click="close">
          <SvgIcon icon="Delete1" size="48" :color="appStore.semanticColor.icon['950']" />
        </view>
      </view>

      <view class="futures-margin-mode-popup__modes mt-24rpx">
        <view
          class="futures-margin-mode-popup__mode text-caption-1"
          :class="draftMode === 'isolated' ? 'futures-margin-mode-popup__mode--active' : 'color-text-950'"
          @click="draftMode = 'isolated'"
        >
          {{ $t('user.tradeDialogMarginIsolated') }}
        </view>
        <view
          class="futures-margin-mode-popup__mode text-caption-1"
          :class="draftMode === 'cross' ? 'futures-margin-mode-popup__mode--active' : 'color-text-950'"
          @click="draftMode = 'cross'"
        >
          {{ $t('user.tradeDialogMarginCross') }}
        </view>
      </view>

      <view class="futures-margin-mode-popup__descriptions mt-24rpx text-caption-1 color-text-500">
        <text>{{ $t('user.tradeDialogMarginCrossDesc') }}</text>
        <text class="mt-16rpx">
          {{ $t('user.tradeDialogMarginIsolatedDesc') }}
        </text>
      </view>

      <wd-checkbox v-model="dontShowAgain" class="mt-24rpx" type="square">
        {{ $t('user.tradeDialogMarginModeDontShowAgain') }}
      </wd-checkbox>
      <wd-button class="futures-margin-mode-popup__confirm mt-32rpx" block @click="handleConfirm">
        {{ $t('common.confirm') }}
      </wd-button>
    </view>
  </Popup>
</template>

<style scoped lang="less">
.futures-margin-mode-popup {
  box-sizing: border-box;
  width: 100%;
  padding: 32rpx;
  background: var(--v-bg-dialog-000);
}

.futures-margin-mode-popup__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.futures-margin-mode-popup__close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
}

.futures-margin-mode-popup__modes {
  display: flex;
  gap: 16rpx;
}

.futures-margin-mode-popup__mode {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  height: 64rpx;
  box-sizing: border-box;
  border: 2rpx solid var(--v-border-200);
}

.futures-margin-mode-popup__mode--active {
  color: var(--v-text-000);
  background: var(--v-bg-brand-1);
  border-color: var(--v-bg-brand-1);
}

.futures-margin-mode-popup__descriptions {
  display: flex;
  flex-direction: column;
  padding-top: 24rpx;
  border-top: 2rpx solid var(--v-border-200);
  line-height: 32rpx;
}

.futures-margin-mode-popup__confirm {
  height: 72rpx;
}
</style>
