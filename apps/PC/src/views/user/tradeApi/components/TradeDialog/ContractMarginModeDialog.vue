<script setup lang="ts">
import type { MarginMode } from './types'
import { setTradeDialogMarginModeHintDismissed, TRADE_DIALOG_QUOTE_SYMBOL } from './config'

const props = defineProps<{
  tradingPair: string
}>()

const emit = defineEmits<{ confirm: [value: MarginMode] }>()

const visible = ref(false)
const draftMarginMode = ref<MarginMode>('cross')
const dontShowAgain = ref(false)

const dialogTitle = computed(() => {
  const pair = props.tradingPair || `BTC${TRADE_DIALOG_QUOTE_SYMBOL}`
  return $t('user.tradeDialogMarginModeTitle', { symbol: pair })
})

const modeOptions = computed(() => [
  { value: 'isolated' as const, label: $t('user.tradeDialogMarginIsolated') },
  { value: 'cross' as const, label: $t('user.tradeDialogMarginCross') }
])

function open(currentMode: MarginMode) {
  draftMarginMode.value = currentMode
  dontShowAgain.value = false
  visible.value = true
}

function close() {
  visible.value = false
}

function handleSelect(mode: MarginMode) {
  draftMarginMode.value = mode
}

function handleConfirm() {
  if (dontShowAgain.value && props.tradingPair)
    setTradeDialogMarginModeHintDismissed(props.tradingPair, true)

  emit('confirm', draftMarginMode.value)
  close()
}

defineExpose({
  open,
  close
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    width="420px"
    placement="center"
    attach="body"
    :z-index="6000"
    :header="dialogTitle"
    :close-btn="true"
    :footer="false"
    :close-on-overlay-click="true"
    :close-on-esc-keydown="true"
    @close="close"
  >
    <div class="contract-margin-mode-dialog">
      <div class="contract-margin-mode-dialog__modes">
        <t-button
          v-for="option in modeOptions"
          :key="option.value"
          block
          class="contract-margin-mode-dialog__mode"
          :theme="draftMarginMode === option.value ? 'primary' : 'default'"
          :variant="draftMarginMode === option.value ? 'base' : 'outline'"
          @click="handleSelect(option.value)"
        >
          {{ option.label }}
        </t-button>
      </div>

      <t-divider class="contract-margin-mode-dialog__divider" />

      <p class="contract-margin-mode-dialog__desc">
        {{ $t('user.tradeDialogMarginCrossDesc') }}
      </p>
      <p class="contract-margin-mode-dialog__desc contract-margin-mode-dialog__desc--spaced">
        {{ $t('user.tradeDialogMarginIsolatedDesc') }}
      </p>

      <t-checkbox v-model="dontShowAgain" class="contract-margin-mode-dialog__checkbox">
        <span class="text-caption-1 color-text-500">{{ $t('user.tradeDialogMarginModeDontShowAgain') }}</span>
      </t-checkbox>

      <t-button
        class="contract-margin-mode-dialog__confirm"
        theme="primary"
        block
        @click="handleConfirm"
      >
        {{ $t('common.confirm') }}
      </t-button>
    </div>
  </t-dialog>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.contract-margin-mode-dialog__modes {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.contract-margin-mode-dialog__mode {
  :deep(.t-button) {
    height: 40px;
  }
}

.contract-margin-mode-dialog__divider {
  margin-top: 12px;
  margin-bottom: 0;
}

.contract-margin-mode-dialog__desc {
  margin: 12px 0 0;
  .text-caption-1();
  color: var(--v-text-500);

  &--spaced {
    margin-top: 8px;
  }
}

.contract-margin-mode-dialog__checkbox {
  margin-top: 16px;
}

.contract-margin-mode-dialog__confirm {
  margin-top: 16px;
}
</style>
