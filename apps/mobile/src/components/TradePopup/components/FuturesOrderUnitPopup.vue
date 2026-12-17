<script setup lang="ts">
import type { FuturesOrderUnitMode } from '../utils/futuresOrderUnit'
import Popup from '@/components/Popup'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import { getFuturesOrderUnitOptions } from '../utils/futuresOrderUnit'

const props = defineProps<{
  mode: FuturesOrderUnitMode
  baseCoin: string
  quoteCoin: string
}>()

const emit = defineEmits<{
  confirm: [mode: FuturesOrderUnitMode]
}>()

const visible = defineModel<boolean>({ required: true })
const appStore = useAppStore()
const draftMode = ref<FuturesOrderUnitMode>('quantity')
const unitOptions = computed(() => getFuturesOrderUnitOptions(props.baseCoin, props.quoteCoin))

watch(visible, open => {
  if (open) {
    draftMode.value = props.mode
  }
})

function close() {
  visible.value = false
}

function confirm() {
  emit('confirm', draftMode.value)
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
    <view class="futures-order-unit-popup">
      <view class="futures-order-unit-popup__header">
        <text class="text-body-3b color-text-950">
          {{ $t('user.tradeDialogContractUnitSetting') }}
        </text>
        <view class="futures-order-unit-popup__close" @click="close">
          <SvgIcon icon="Delete1" size="48" :color="appStore.semanticColor.icon['950']" />
        </view>
      </view>

      <view
        v-for="option in unitOptions"
        :key="option.mode"
        class="futures-order-unit-popup__option mt-16rpx"
        :class="option.mode === draftMode && 'futures-order-unit-popup__option--active'"
        @click="draftMode = option.mode"
      >
        <view class="futures-order-unit-popup__option-content">
          <text class="text-body-2b" :class="option.mode === draftMode ? 'color-text-brand-1' : 'color-text-950'">
            {{ option.title }}
          </text>
          <text class="futures-order-unit-popup__description mt-12rpx text-caption-2 color-text-500">
            {{ option.description }}
          </text>
        </view>
        <wd-checkbox v-if="option.mode === draftMode" :model-value="true" />
      </view>

      <wd-button class="futures-order-unit-popup__confirm mt-32rpx" block @click="confirm">
        {{ $t('common.confirm') }}
      </wd-button>
    </view>
  </Popup>
</template>

<style scoped lang="less">
.futures-order-unit-popup {
  box-sizing: border-box;
  width: 100%;
  padding: 32rpx;
  background: var(--v-bg-000);
}
.futures-order-unit-popup__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.futures-order-unit-popup__close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
}
.futures-order-unit-popup__option {
  display: flex;
  align-items: center;
  min-height: 144rpx;
  box-sizing: border-box;
  padding: 24rpx;
  border: 2rpx solid var(--v-border-200);
}
.futures-order-unit-popup__option--active {
  border-color: var(--v-bg-brand-1);
}
.futures-order-unit-popup__option-content {
  flex: 1;
  min-width: 0;
}
.futures-order-unit-popup__description {
  display: block;
  line-height: 32rpx;
}
.futures-order-unit-popup__confirm {
  height: 72rpx;
}
</style>
