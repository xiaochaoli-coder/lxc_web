<script setup lang="ts">
import type { ContractOrderConfirmSnapshot, ContractSubmitDirection } from './types'
import { Tooltip } from 'tdesign-vue-next'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { TRADE_DIALOG_QUOTE_SYMBOL } from './config'

const appStore = useAppStore()
const visible = ref(false)
const snapshot = ref<ContractOrderConfirmSnapshot | null>(null)
const dialogHeader = ref('')

let resolveOpen: ((value: boolean) => void) | null = null

const directionLabelMap: Record<ContractSubmitDirection, string> = {
  long: 'user.tradeDialogOpenLong',
  short: 'user.tradeDialogOpenShort',
  closeLong: 'user.tradeDialogCloseLong',
  closeShort: 'user.tradeDialogCloseShort'
}

const directionIsLong = computed(() => {
  const direction = snapshot.value?.direction
  return direction === 'long' || direction === 'closeShort'
})

const summaryDirectionLabel = computed(() => {
  const direction = snapshot.value?.direction
  if (!direction)
    return ''

  return $t(directionLabelMap[direction])
})

const summaryMarginLabel = computed(() =>
  snapshot.value?.marginMode === 'cross'
    ? $t('user.tradeDialogMarginCross')
    : $t('user.tradeDialogMarginIsolated')
)

const summaryPrefix = computed(() => {
  if (!snapshot.value)
    return ''

  return `${snapshot.value.displaySymbol}/${TRADE_DIALOG_QUOTE_SYMBOL} · ${$t('user.tradeDialogConfirmSummaryContract')} · ${summaryMarginLabel.value} · `
})

const orderPriceDisplay = computed(() => {
  if (!snapshot.value)
    return '--'

  if (snapshot.value.orderPriceType === 'market')
    return $t('user.tradeDialogOrderTypeMarket')

  if (!snapshot.value.orderPrice)
    return '--'

  return `${$b(snapshot.value.orderPrice).toPrice()} ${TRADE_DIALOG_QUOTE_SYMBOL}`
})

const currentPriceDisplay = computed(() => {
  if (!snapshot.value?.currentPrice)
    return '--'

  return `${$b(snapshot.value.currentPrice).toPrice()} ${TRADE_DIALOG_QUOTE_SYMBOL}`
})

const estimatedMarginDisplay = computed(() => {
  if (!snapshot.value?.estimatedMargin || snapshot.value.estimatedMargin === '--')
    return '--'

  return `${snapshot.value.estimatedMargin} ${TRADE_DIALOG_QUOTE_SYMBOL}`
})

const alternateAmountRow = computed(() => {
  if (!snapshot.value)
    return null

  if (snapshot.value.amountInputMode === 'percent')
    return null

  if (snapshot.value.amountUnit === 'cost') {
    return {
      label: $t('user.tradeDialogContractUnitCostLabel'),
      value: `${formatTradeNumber(snapshot.value.inputCost)} ${TRADE_DIALOG_QUOTE_SYMBOL}`
    }
  }

  if (snapshot.value.amountUnit === 'value') {
    return {
      label: $t('user.tradeDialogContractUnitValueLabel'),
      value: `${formatTradeNumber(snapshot.value.inputValue)} ${TRADE_DIALOG_QUOTE_SYMBOL}`
    }
  }

  return null
})

const quantityDisplay = computed(() => {
  if (!snapshot.value?.submitQuantity)
    return '--'

  return `${formatTradeNumber(snapshot.value.submitQuantity)} ${snapshot.value.displaySymbol}`
})

function formatTradeNumber(value: string) {
  if (!value || value === '--')
    return '--'

  const normalized = $b(value).decimalPlaces(4, 1).toFixed(4).replace(/\.?0+$/, '')
  return $b(normalized).toFormat()
}

function open(nextSnapshot: ContractOrderConfirmSnapshot, options: { header?: string } = {}) {
  snapshot.value = nextSnapshot
  dialogHeader.value = options.header || $t('user.tradeDialogConfirmOrderTitle')
  visible.value = true

  return new Promise<boolean>(resolve => {
    resolveOpen = resolve
  })
}

function close(result: boolean) {
  visible.value = false
  resolveOpen?.(result)
  resolveOpen = null
}

function handleConfirm() {
  close(true)
}

defineExpose({
  open,
  close: () => close(false)
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="dialogHeader"
    :cancel-btn="null"
    :confirm-btn="null"
    width="420px"
    placement="center"
    attach="body"
    :z-index="6100"
    :close-on-overlay-click="false"
    destroy-on-close
    @close="close(false)"
  >
    <template #closeBtn>
      <SvgIcon icon="Delete1" size="24" :color="appStore.semanticColor.icon['950']" />
    </template>

    <p class="text-body-3 color-text-950">
      {{ summaryPrefix }}
      <span
        v-if="summaryDirectionLabel"
        :class="directionIsLong ? 'color-state-success-500' : 'color-state-error-500'"
      >
        {{ summaryDirectionLabel }}
      </span>
      <template v-if="snapshot">
        · {{ snapshot.leverage }}x
      </template>
    </p>

    <div class="mt-16px flex flex-col gap-8px">
      <div class="flex items-center justify-between text-body-3">
        <span class="color-text-500">{{ $t('user.tradeDialogConfirmOrderPrice') }}</span>
        <span class="color-text-950">{{ orderPriceDisplay }}</span>
      </div>
      <div class="flex items-center justify-between text-body-3">
        <span class="color-text-500">{{ $t('user.tradeDialogConfirmCurrentPrice') }}</span>
        <span class="color-text-950">{{ currentPriceDisplay }}</span>
      </div>
      <div
        v-if="alternateAmountRow"
        class="flex items-center justify-between text-body-3"
      >
        <span class="color-text-500">{{ alternateAmountRow.label }}</span>
        <span class="color-text-950">{{ alternateAmountRow.value }}</span>
      </div>
      <div class="flex items-center justify-between text-body-3">
        <span class="color-text-500">{{ $t('user.tradeDialogConfirmQuantity') }}</span>
        <span class="color-text-950">{{ quantityDisplay }}</span>
      </div>
      <div class="flex items-center justify-between text-body-3">
        <span class="color-text-500">{{ $t('user.tradeDialogMargin') }}</span>
        <span class="color-text-950">{{ estimatedMarginDisplay }}</span>
      </div>
      <div class="flex items-center justify-between text-body-3">
        <span class="color-text-500">{{ $t('user.tradeDialogConfirmEstimatedFee') }}</span>
        <span class="color-text-950">{{ snapshot?.estimatedFee ?? '--' }}</span>
      </div>
      <div
        v-if="snapshot?.takeProfitStopLossEnabled"
        class="flex items-center justify-between text-body-3"
      >
        <span class="color-text-500">{{ $t('user.tradeDialogConfirmTakeProfitPrice') }}</span>
        <span class="color-state-error-500">{{ snapshot.takeProfitTriggerPriceDisplay }}</span>
      </div>
      <div
        v-if="snapshot?.takeProfitStopLossEnabled"
        class="flex items-center justify-between text-body-3"
      >
        <span class="color-text-500">{{ $t('user.tradeDialogConfirmStopLossPrice') }}</span>
        <span class="color-state-error-500">{{ snapshot.stopLossTriggerPriceDisplay }}</span>
      </div>
      <div class="flex items-center justify-between text-body-3">
        <span class="color-text-500">{{ $t('user.tradeDialogConfirmLiquidationPrice') }}</span>
        <span class="flex items-center gap-4px color-text-950">
          <span>{{ snapshot?.liquidationPrice || '--' }}</span>
          <Tooltip
            v-if="snapshot?.liquidationPriceTooltip"
            :content="snapshot.liquidationPriceTooltip"
            placement="top"
            attach="body"
            :z-index="6300"
          >
            <span class="contract-order-confirm-dialog__hint">?</span>
          </Tooltip>
        </span>
      </div>
    </div>

    <template #footer>
      <div class="flex w-full justify-end gap-12px">
        <t-button variant="outline" theme="default" @click="close(false)">
          {{ $t('common.cancel') }}
        </t-button>
        <t-button theme="primary" @click="handleConfirm">
          {{ $t('common.confirm') }}
        </t-button>
      </div>
    </template>
  </t-dialog>
</template>

<style scoped lang="less">
.contract-order-confirm-dialog__hint {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border: 1px solid var(--v-border-300);
  border-radius: 9999px;
  color: var(--v-text-500);
  cursor: help;
  font-size: 12px;
  line-height: 1;
}
</style>
