<script setup lang="ts">
import Popup from '@/components/Popup'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import { TRADE_POPUP_SELECT_Z_INDEX } from '../utils/config'
import {
  clampFuturesLeverage,
  resolveFuturesLeverageRange
} from '../utils/futuresLeverage'
import PercentScale from './PercentScale.vue'

const props = withDefaults(defineProps<{
  leverage: number
  minLever?: number
  maxLever?: number
  marks?: number[]
  onConfirm: (leverage: number) => Promise<boolean>
}>(), {
  minLever: 1,
  maxLever: 1,
  marks: () => []
})

const visible = defineModel<boolean>({ required: true })
const appStore = useAppStore()
const draftLeverage = ref(1)
const confirming = ref(false)
const leverageRange = computed(() => resolveFuturesLeverageRange(props.minLever, props.maxLever))
const normalizedMarks = computed(() => {
  const marks = props.marks.length
    ? props.marks
    : [
        leverageRange.value.minLever,
        leverageRange.value.maxLever
      ]

  return [...new Set(marks.map(mark => clampFuturesLeverage(mark, leverageRange.value)))].sort((left, right) => left - right)
})
const showRiskAlert = computed(() => draftLeverage.value > 10)

watch(visible, open => {
  if (!open) return

  draftLeverage.value = clampFuturesLeverage(props.leverage, leverageRange.value)
})

function close() {
  if (confirming.value) return

  visible.value = false
}

async function handleConfirm() {
  if (confirming.value) return

  confirming.value = true
  try {
    const confirmed = await props.onConfirm(clampFuturesLeverage(draftLeverage.value, leverageRange.value))
    if (confirmed) visible.value = false
  } finally {
    confirming.value = false
  }
}
</script>

<template>
  <Popup
    v-model="visible"
    :header="false"
    position="bottom"
    :z-index="TRADE_POPUP_SELECT_Z_INDEX"
    :safe-area-inset-bottom="true"
    :close-on-click-modal="!confirming"
  >
    <view class="futures-leverage-popup">
      <view class="futures-leverage-popup__header">
        <text class="text-body-3b color-text-950">
          {{ $t('user.tradeDialogLeverage') }}
        </text>
        <view class="futures-leverage-popup__close" @click="close">
          <SvgIcon icon="Delete1" size="48" :color="appStore.semanticColor.icon['950']" />
        </view>
      </view>

      <view class="futures-leverage-popup__input mt-24rpx">
        <wd-input-number
          v-model="draftLeverage"
          class="futures-leverage-popup__control"
          theme="outline-split"
          :min="leverageRange.minLever"
          :max="leverageRange.maxLever"
          :step="1"
          :precision="0"
          step-strictly
          input-type="digit"
          :disabled="confirming"
        />
        <text class="futures-leverage-popup__suffix text-caption-1 color-text-950">
          X
        </text>
      </view>

      <view v-if="showRiskAlert" class="futures-leverage-popup__risk mt-24rpx text-caption-2">
        <text>{{ $t('user.tradeDialogLeverageRiskWarning') }}</text>
      </view>

      <PercentScale
        v-model="draftLeverage"
        class="mt-24rpx"
        :marks="normalizedMarks"
        suffix="X"
        :step="1"
        mark-placement="even"
        show-mark-labels
        :disabled="confirming"
      />

      <text class="mt-24rpx text-caption-2 color-text-500">
        {{ $t('user.tradeDialogLeverageSymbolOnlyTip') }}
      </text>
      <wd-button class="futures-leverage-popup__confirm mt-32rpx" block :loading="confirming" :disabled="confirming" @click="handleConfirm">
        {{ $t('common.confirm') }}
      </wd-button>
    </view>
  </Popup>
</template>

<style scoped lang="less">
.futures-leverage-popup {
  box-sizing: border-box;
  width: 100%;
  padding: 32rpx;
  background: var(--v-bg-dialog-000);
}
.futures-leverage-popup__header {
  display: flex;
  align-items: center;
}
.futures-leverage-popup__header {
  justify-content: space-between;
}
.futures-leverage-popup__close {
  display: flex;
  align-items: center;
  justify-content: center;
}
.futures-leverage-popup__close {
  width: 48rpx;
  height: 48rpx;
}
.futures-leverage-popup__input {
  position: relative;
}
.futures-leverage-popup__control {
  width: 100%;
  box-sizing: border-box;
  border: 2rpx solid var(--wot-input-number-action-divider-split-bg);
  --wot-input-number-action-size: 72rpx;
  --wot-input-number-input-height: 72rpx;
  --wot-input-number-input-padding: 0 56rpx 0 16rpx;
  --wot-input-number-input-bg: var(--v-bg-dialog-000);
  --wot-input-number-input-color: var(--v-text-950);
  --wot-input-number-action-bg: var(--v-bg-dialog-000);
  --wot-input-number-action-color: var(--v-text-950);
  --wot-input-number-action-divider-split-bg: var(--v-border-200);
}
.futures-leverage-popup__control :deep(.wd-input-number__inner) {
  flex: 1;
}
.futures-leverage-popup__control :deep(.wd-input-number__input) {
  width: 100% !important;
}
.futures-leverage-popup__suffix {
  position: absolute;
  top: 50%;
  right: 104rpx;
  transform: translateY(-50%);
  pointer-events: none;
}
.futures-leverage-popup__risk {
  padding: 16rpx;
  color: var(--v-state-warning-500);
  background: var(--v-state-warning-100);
  line-height: 32rpx;
}
.futures-leverage-popup__confirm {
  height: 72rpx;
}
</style>
