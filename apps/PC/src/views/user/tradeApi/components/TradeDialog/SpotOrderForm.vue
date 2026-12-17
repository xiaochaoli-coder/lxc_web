<script setup lang="ts">
import type { DropdownOption } from 'tdesign-vue-next'
import type { SelectOption, SpotMarketAmountUnit, SpotSubmitDirection, TradeDialogFormExpose, TradeDialogSuccessPayload } from './types'
import SvgIcon from '@/components/SvgIcon'
import Tag from '@/components/Tag'
import { useAppStore } from '@/stores/app.ts'
import AvailableBalanceRow from './components/AvailableBalanceRow.vue'
import SymbolCredentialRow from './components/SymbolCredentialRow.vue'
import TradeDialogLabeledNumberInput from './components/TradeDialogLabeledNumberInput.vue'
import { TRADE_DIALOG_QUOTE_SYMBOL } from './config'
import OrderPriceTypeTabs from './OrderPriceTypeTabs.vue'
import PercentScale from './PercentScale.vue'
import TakeProfitStopLossFields from './TakeProfitStopLossFields.vue'
import TradeDirectionToggle from './TradeDirectionToggle.vue'
import { useSpotTradeForm } from './useSpotTradeForm'
import { useTradeDialogSpotSymbolSelect } from './useTradeDialogSpotSymbolSelect'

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

const tradeDirection = ref<SpotSubmitDirection>('buy')

const {
  canFetchPreOrder,
  displaySymbol,
  handleSymbolBlur,
  handleSymbolChange,
  handleSymbolSearch,
  minTradeAmount,
  minTradeUsdt,
  pricePrecision,
  priceStep,
  quantityPrecision,
  quantityStep,
  selectedSymbolMeta,
  symbolLoading,
  coinOptions
} = useTradeDialogSpotSymbolSelect({
  symbol,
  isActive: () => props.active,
  getInitVsTokenId: () => initVsTokenId.value,
  clearInitVsTokenId: () => {
    initVsTokenId.value = ''
  }
})

const {
  amountInput,
  availableBalanceAmount,
  buyableAmount,
  canUsePercentScale,
  clear,
  form,
  totalInput,
  getSpotAccountInfo,
  getContractAccountInfo,
  getAccountInfoLoading,
  preOrderLoading,
  referencePrice,
  sellableQuoteAmount,
  spotAccountInfoPanelData,
  submit,
  submitLoading,
  handleMarketAmountUnitChange,
  handleMarketInputBlur,
  handlePercentScaleChange,
  handlePriceBlur,
  handleAmountBlur,
  handleTotalBlur,
  refreshPreOrder
} = useSpotTradeForm({
  getCanFetchPreOrder: () => canFetchPreOrder.value,
  getCredentialId: () => credentialId.value,
  getDisplaySymbol: () => displaySymbol.value,
  getTradeDirection: () => tradeDirection.value,
  getMinTradeAmount: () => minTradeAmount.value,
  getMinTradeUsdt: () => minTradeUsdt.value,
  getPriceStep: () => priceStep.value,
  getPricePrecision: () => pricePrecision.value,
  getQuantityPrecision: () => quantityPrecision.value,
  getTradePasswordToken: props.getTradePasswordToken,
  getRequiresTradePassword: () => props.requiresTradePassword,
  getSymbol: () => symbol.value,
  isActive: () => props.active,
  onSuccess: payload => emit('success', payload)
})

const actionAmountDisplay = computed(() => {
  if (tradeDirection.value === 'buy') {
    return {
      amount: buyableAmount.value,
      unit: displaySymbol.value
    }
  }

  return {
    amount: sellableQuoteAmount.value,
    unit: TRADE_DIALOG_QUOTE_SYMBOL
  }
})

const availableBalanceUnit = computed(() =>
  tradeDirection.value === 'buy'
    ? TRADE_DIALOG_QUOTE_SYMBOL
    : displaySymbol.value || spotAccountInfoPanelData.value.baseSymbol
)

const submitButtonTheme = computed(() => tradeDirection.value === 'buy' ? 'success' : 'danger')

const submitButtonLabel = computed(() =>
  tradeDirection.value === 'buy'
    ? $t('user.tradeDialogBuySymbol', { symbol: displaySymbol.value })
    : $t('user.tradeDialogSellSymbol', { symbol: displaySymbol.value })
)

const actionTipLabel = computed(() =>
  tradeDirection.value === 'buy' ? $t('mock.maxBuy') : $t('mock.maxSell')
)

const appStore = useAppStore()

const marketAmountUnitOptions = computed(() => {
  const baseCoin = selectedSymbolMeta.value?.baseCoin || displaySymbol.value || spotAccountInfoPanelData.value.baseSymbol
  const quoteCoin = selectedSymbolMeta.value?.quoteCoin || TRADE_DIALOG_QUOTE_SYMBOL

  return [
    { label: baseCoin, value: 'baseCoin' as const },
    { label: quoteCoin, value: 'quoteCoin' as const }
  ]
})

const marketInputLabel = computed(() =>
  form.value.orderPriceType === 'market' && form.value.marketAmountUnit === 'quoteCoin'
    ? $t('mock.total')
    : $t('mock.amount')
)

const marketInputValue = computed({
  get: () => form.value.marketAmountUnit === 'quoteCoin' ? totalInput.value : amountInput.value,
  set: (value: string) => {
    if (form.value.marketAmountUnit === 'quoteCoin')
      totalInput.value = value
    else
      amountInput.value = value
  }
})

const marketInputStep = computed(() =>
  form.value.orderPriceType === 'market' && form.value.marketAmountUnit === 'quoteCoin'
    ? priceStep.value
    : quantityStep.value
)

const marketInputPrecision = computed(() =>
  form.value.orderPriceType === 'market' && form.value.marketAmountUnit === 'quoteCoin'
    ? pricePrecision.value
    : quantityPrecision.value
)

function handleMarketAmountUnitSelect(data: DropdownOption) {
  handleMarketAmountUnitChange(data.value as SpotMarketAmountUnit)
}

function formatSymbolOptionLabel(option: SelectOption) {
  const quoteCoin = option.quoteCoin || TRADE_DIALOG_QUOTE_SYMBOL
  return `${option.label}/${quoteCoin}`
}

watch(
  () => [spotAccountInfoPanelData.value, getAccountInfoLoading()] as const,
  () => emit('accountInfoChange'),
  { deep: true, immediate: true }
)

function handleTransferClick() {
  if (props.submitDisabled)
    return

  const coin = tradeDirection.value === 'buy'
    ? TRADE_DIALOG_QUOTE_SYMBOL
    : displaySymbol.value

  emit('transfer', { coin })
}

defineExpose<TradeDialogFormExpose>({
  clear,
  getSpotAccountInfo,
  getContractAccountInfo,
  getAccountInfoLoading,
  refreshPreOrder
})
</script>

<template>
  <div class="spot-order-form flex-1">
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
    <TradeDirectionToggle v-model="tradeDirection" class="mt-16px" />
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
        v-model="marketInputValue"
        class="mt-16px"
        :label="marketInputLabel"
        :suffix="displaySymbol"
        :step="marketInputStep"
        :precision="marketInputPrecision"
        @blur="form.orderPriceType === 'market' ? handleMarketInputBlur() : handleAmountBlur()"
      >
        <template v-if="form.orderPriceType === 'market'" #suffix>
          <t-dropdown @click="handleMarketAmountUnitSelect">
            <Tag
              class="spot-market-unit-suffix cursor-pointer gap-4px"
              style="padding: 0 8px"
            >
              {{ marketAmountUnitOptions.find(item => item.value === form.marketAmountUnit)?.label }}
              <SvgIcon
                icon="TaillessLineArrowDown1"
                size="12"
                :color="appStore.semanticColor.icon['500']"
              />
            </Tag>
            <t-dropdown-menu>
              <t-dropdown-item
                v-for="item in marketAmountUnitOptions"
                :key="item.value"
                :value="item.value"
              >
                {{ item.label }}
              </t-dropdown-item>
            </t-dropdown-menu>
          </t-dropdown>
        </template>
      </TradeDialogLabeledNumberInput>
      <PercentScale
        v-model="form.percent"
        class="mt-16px"
        :marks="[0, 25, 50, 75, 100]"
        :disabled="!canUsePercentScale"
        @change="handlePercentScaleChange"
      />
      <TradeDialogLabeledNumberInput
        v-show="form.orderPriceType !== 'market'"
        v-model="totalInput"
        class="mt-16px"
        :label="$t('mock.total')"
        :suffix="TRADE_DIALOG_QUOTE_SYMBOL"
        :step="priceStep"
        :precision="pricePrecision"
        @blur="handleTotalBlur"
      />
      <AvailableBalanceRow
        class="mt-16px"
        :amount="availableBalanceAmount"
        :unit="availableBalanceUnit"
        :swap-disabled="submitDisabled"
        @swap="handleTransferClick"
      />
      <t-checkbox v-model="form.takeProfitStopLoss.enabled" style="margin-top: 16px;">
        <span class="text-caption-1 color-text-950">{{ $t('user.tradeDialogTpsl') }}</span>
      </t-checkbox>
      <TakeProfitStopLossFields
        v-show="form.takeProfitStopLoss.enabled"
        v-model="form.takeProfitStopLoss"
        class="mt-16px"
        :enable-percent="true"
        :quote-symbol="TRADE_DIALOG_QUOTE_SYMBOL"
        :reference-price="referencePrice"
        :price-step="priceStep"
        :price-precision="pricePrecision"
        :side="tradeDirection === 'buy' ? 'long' : 'short'"
      />
    </div>
    <div class="mt-16px">
      <div class="flex items-center justify-between gap-8px text-caption-2 color-text-500">
        <span class="trade-action-tip">{{ actionTipLabel }}</span>
        <span>{{ actionAmountDisplay.amount }} {{ actionAmountDisplay.unit }}</span>
      </div>
      <t-button
        style="margin-top: 16px; font-size: 14px;"
        :theme="submitButtonTheme"
        size="medium"
        block
        :loading="submitLoading"
        :disabled="submitDisabled"
        @click="submit(tradeDirection)"
      >
        {{ submitButtonLabel }}
      </t-button>
    </div>
  </div>
</template>

<style scoped lang="less">
.spot-order-form {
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

.spot-market-unit-suffix {
  display: inline-flex;
  align-items: center;
}
</style>
