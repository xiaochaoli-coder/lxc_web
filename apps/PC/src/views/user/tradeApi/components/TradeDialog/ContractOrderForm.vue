<script setup lang="ts">
import type { ContractOrderConfirmSnapshot, SelectOption, TradeDialogFormExpose, TradeDialogSuccessPayload } from './types'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import AvailableBalanceRow from './components/AvailableBalanceRow.vue'
import ContractBidAskEstimateRows from './components/ContractBidAskEstimateRows.vue'
import MarginLeverageChips from './components/MarginLeverageChips.vue'
import PositionModeToggle from './components/PositionModeToggle.vue'
import SymbolCredentialRow from './components/SymbolCredentialRow.vue'
import TradeDialogLabeledNumberInput from './components/TradeDialogLabeledNumberInput.vue'
import TradeSlantedDualSubmit from './components/TradeSlantedDualSubmit.vue'
import { TRADE_DIALOG_QUOTE_SYMBOL } from './config'
import ContractOrderConfirmDialog from './ContractOrderConfirmDialog.vue'
import ContractUnitSettingDialog from './ContractUnitSettingDialog.vue'
import OrderPriceTypeTabs from './OrderPriceTypeTabs.vue'
import PercentScale from './PercentScale.vue'
import TakeProfitStopLossFields from './TakeProfitStopLossFields.vue'
import { useContractTradeForm } from './useContractTradeForm'
import { useTradeDialogFuturesSymbolSelect } from './useTradeDialogFuturesSymbolSelect'

const props = defineProps<{
  active: boolean
  apiOptions: SelectOption[]
  getTradePasswordToken: () => Promise<string>
  requiresTradePassword: boolean
  selectorsLoading: boolean
  submitDisabled?: boolean
}>()

const emit = defineEmits<{
  accountInfoChange: []
  success: [payload: TradeDialogSuccessPayload]
  transfer: [payload: { coin: string }]
  bindApi: []
}>()
const symbol = defineModel<string>('symbol', { default: '' })
const credentialId = defineModel<string>('credentialId', { default: '' })
const initVsTokenId = defineModel<number | string>('initVsTokenId', { default: '' })

const {
  canFetchPreOrder,
  coinOptions,
  displaySymbol,
  handleSymbolBlur,
  handleSymbolChange,
  handleSymbolSearch,
  minTradeNum,
  pricePrecision,
  priceStep,
  quantityPrecision,
  selectedSymbolMeta,
  symbolLoading
} = useTradeDialogFuturesSymbolSelect({
  symbol,
  isActive: () => props.active,
  getInitVsTokenId: () => initVsTokenId.value,
  clearInitVsTokenId: () => {
    initVsTokenId.value = ''
  }
})

const {
  actionTexts,
  amountDisplayUnit,
  amountInputRenderKey,
  amountInputLabel,
  amountInputPrecision,
  amountInputStep,
  amountPercentDisplayValue,
  availableMarginDisplay,
  availableMarginUnit,
  accountLongLeverage,
  accountLongLeveragePercent,
  accountShortLeverage,
  accountShortLeveragePercent,
  bidAskEstimateRows,
  clear,
  contractAccountInfoPanelData,
  contractLeverageMarks,
  confirmLeverageSetting,
  displayAmount,
  form,
  getSpotAccountInfo,
  getContractAccountInfo,
  getContractAccountAssetContext,
  getAccountInfoLoading,
  marginModeEditable,
  marginModeLoading,
  isIsolatedHedgeLeverage,
  preOrderLoading,
  primaryActionAmount,
  secondaryActionAmount,
  submit,
  submitLoading,
  handlePercentDisplayClick,
  handlePercentScaleChange,
  handleAmountUnitChange,
  handlePriceBlur,
  maxOpenActionDisplayUnit,
  refreshContractMarginMode,
  syncPercentFromAmountOnBlur,
  refreshPreOrder,
  setActiveTradeSide
} = useContractTradeForm({
  getCanFetchPreOrder: () => canFetchPreOrder.value,
  getCredentialId: () => credentialId.value,
  getDisplaySymbol: () => displaySymbol.value,
  getSelectedSymbolMeta: () => selectedSymbolMeta.value,
  getMinTradeNum: () => minTradeNum.value,
  getMinTradeUsdt: () => selectedSymbolMeta.value?.minTradeUsdt ?? '',
  getPriceStep: () => priceStep.value,
  getPricePrecision: () => pricePrecision.value,
  getQuantityPrecision: () => quantityPrecision.value,
  getTradePasswordToken: props.getTradePasswordToken,
  getRequiresTradePassword: () => props.requiresTradePassword,
  getSymbol: () => symbol.value,
  isActive: () => props.active,
  onSuccess: payload => emit('success', payload),
  openOrderConfirm
})

function formatSymbolOptionLabel(option: SelectOption) {
  const quoteCoin = option.quoteCoin || TRADE_DIALOG_QUOTE_SYMBOL
  return `${option.label}/${quoteCoin}`
}

watch(
  () => [contractAccountInfoPanelData.value, getAccountInfoLoading()] as const,
  () => emit('accountInfoChange'),
  { deep: true, immediate: true }
)

const takeProfitStopLossDisabled = computed(() => form.value.positionMode === 'close')

const appStore = useAppStore()
const contractUnitSettingDialogRef = useTemplateRef<InstanceType<typeof ContractUnitSettingDialog>>('contractUnitSettingDialog')
const contractOrderConfirmDialogRef = useTemplateRef<InstanceType<typeof ContractOrderConfirmDialog>>('contractOrderConfirmDialog')

function openOrderConfirm(snapshot: ContractOrderConfirmSnapshot) {
  return contractOrderConfirmDialogRef.value?.open(snapshot) ?? Promise.resolve(false)
}

function openContractUnitSettingDialog() {
  contractUnitSettingDialogRef.value?.open(form.value.amountUnit)
}

defineExpose<TradeDialogFormExpose>({
  clear,
  getSpotAccountInfo,
  getContractAccountInfo,
  getContractAccountAssetContext,
  getAccountInfoLoading,
  refreshPreOrder,
  refreshContractMarginMode
})
</script>

<template>
  <div class="contract-order-form flex-1">
    <SymbolCredentialRow
      v-model:symbol="symbol"
      v-model:credential-id="credentialId"
      :coin-options="coinOptions"
      :api-options="apiOptions"
      :selectors-loading="selectorsLoading"
      :symbol-loading="symbolLoading"
      :symbol-label-formatter="formatSymbolOptionLabel"
      @symbol-search="handleSymbolSearch"
      @symbol-change="handleSymbolChange"
      @symbol-blur="handleSymbolBlur"
      @bind-api="emit('bindApi')"
    />
    <MarginLeverageChips
      v-model:margin-mode="form.marginMode"
      v-model:leverage="form.leverage"
      v-model:leverage-percent="form.leveragePercent"
      v-model:long-leverage="accountLongLeverage"
      v-model:long-leverage-percent="accountLongLeveragePercent"
      v-model:short-leverage="accountShortLeverage"
      v-model:short-leverage-percent="accountShortLeveragePercent"
      class="mt-16px"
      :trading-pair="symbol"
      :margin-mode-editable="marginModeEditable"
      :margin-mode-loading="marginModeLoading || symbolLoading"
      :leverage-editable="!!symbol"
      :min-lever="selectedSymbolMeta?.minLever"
      :max-lever="selectedSymbolMeta?.maxLever"
      :leverage-marks="contractLeverageMarks"
      :isolated-hedge="isIsolatedHedgeLeverage"
      :confirm-leverage="confirmLeverageSetting"
    />
    <PositionModeToggle v-model="form.positionMode" class="mt-16px" />
    <OrderPriceTypeTabs v-model="form.orderPriceType" class="mt-16px" />
    <div class="mt-16px">
      <TradeDialogLabeledNumberInput
        :key="symbol"
        v-model="form.price"
        :label="$t('mock.price')"
        :suffix="TRADE_DIALOG_QUOTE_SYMBOL"
        :step="priceStep"
        :precision="pricePrecision"
        :market-mode="form.orderPriceType === 'market'"
        @blur="handlePriceBlur"
      />
      <TradeDialogLabeledNumberInput
        :key="`${form.amountUnit}-${amountInputRenderKey}`"
        v-model="displayAmount"
        class="mt-16px"
        :label="amountInputLabel"
        :step="amountInputStep"
        :precision="amountInputPrecision"
        :display-text="amountPercentDisplayValue"
        @blur="syncPercentFromAmountOnBlur"
        @display-click="handlePercentDisplayClick"
      >
        <template #suffix>
          <span
            class="contract-unit-suffix cursor-pointer gap-4px text-caption-1 color-text-500"
            style="padding: 0 8px"
            @click.stop="openContractUnitSettingDialog"
          >
            {{ amountDisplayUnit }}
            <SvgIcon
              icon="TaillessLineArrowDown1"
              size="12"
              :color="appStore.semanticColor.icon['500']"
            />
          </span>
        </template>
      </TradeDialogLabeledNumberInput>
      <PercentScale v-model="form.percent" class="mt-16px" :marks="[0, 25, 50, 75, 100]" @change="handlePercentScaleChange" />
      <AvailableBalanceRow
        class="mt-16px"
        :amount="availableMarginDisplay"
        :unit="availableMarginUnit"
        :show-swap="false"
      />
      <ContractBidAskEstimateRows
        class="mt-16px"
        :rows="bidAskEstimateRows"
      />
      <t-checkbox
        v-model="form.takeProfitStopLoss.enabled"
        style="margin-top: 16px;"
        :disabled="takeProfitStopLossDisabled"
      >
        <span class="text-caption-1 color-text-950">{{ $t('user.tradeDialogTpsl') }}</span>
      </t-checkbox>
      <TakeProfitStopLossFields
        v-show="form.takeProfitStopLoss.enabled"
        v-model="form.takeProfitStopLoss"
        class="mt-16px"
        :disabled="takeProfitStopLossDisabled"
        :quote-symbol="TRADE_DIALOG_QUOTE_SYMBOL"
        :price-step="priceStep"
        :price-precision="pricePrecision"
      />
    </div>
    <div class="mt-16px">
      <div class="grid grid-cols-2 gap-12px">
        <div class="flex min-w-0 flex-col gap-8px" @mouseenter="setActiveTradeSide('long')">
          <div class="flex items-center justify-between gap-8px text-caption-2 color-text-500">
            <span class="trade-action-tip">{{ actionTexts.primaryTip }}</span>
            <span class="trade-action-amount">{{ primaryActionAmount }} {{ form.positionMode === 'open' ? maxOpenActionDisplayUnit : displaySymbol }}</span>
          </div>
        </div>
        <div class="flex min-w-0 flex-col gap-8px" @mouseenter="setActiveTradeSide('short')">
          <div class="flex items-center justify-between gap-8px text-caption-2 color-text-500">
            <span class="trade-action-tip">{{ actionTexts.secondaryTip }}</span>
            <span class="trade-action-amount">{{ secondaryActionAmount }} {{ form.positionMode === 'open' ? maxOpenActionDisplayUnit : displaySymbol }}</span>
          </div>
        </div>
      </div>
      <TradeSlantedDualSubmit
        class="mt-16px"
        :primary-label="actionTexts.primary"
        :secondary-label="actionTexts.secondary"
        :primary-loading="submitLoading"
        :secondary-loading="submitLoading"
        :disabled="submitDisabled"
        @primary="submit(actionTexts.primaryDirection)"
        @secondary="submit(actionTexts.secondaryDirection)"
        @primary-hover="setActiveTradeSide('long')"
        @secondary-hover="setActiveTradeSide('short')"
      />
    </div>
    <ContractUnitSettingDialog
      ref="contractUnitSettingDialog"
      :display-symbol="displaySymbol"
      @confirm="handleAmountUnitChange"
    />
    <ContractOrderConfirmDialog ref="contractOrderConfirmDialog" />
  </div>
</template>

<style scoped lang="less">
.contract-order-form {
  :deep(.t-input__inner) {
    font-size: 14px;
  }
  :deep(.t-input__suffix) {
    font-size: 14px;
  }
}
.trade-action-tip {
  border: 0;
  border-bottom: 1px dashed var(--v-text-500);
}

.trade-action-amount {
  flex-shrink: 0;
  white-space: nowrap;
  text-align: right;
}
</style>
