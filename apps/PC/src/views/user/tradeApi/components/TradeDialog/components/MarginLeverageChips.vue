<script setup lang="ts">
import type { LeverageAdjustPayload } from '../LeverageAdjustDialog.vue'
import type { MarginMode } from '../types'
import { DialogPlugin } from 'tdesign-vue-next'
import { getTradeDialogMarginModeHintDismissed } from '../config'
import ContractMarginModeDialog from '../ContractMarginModeDialog.vue'
import LeverageAdjustDialog from '../LeverageAdjustDialog.vue'

const props = defineProps<{
  tradingPair?: string
  marginModeEditable?: boolean
  marginModeLoading?: boolean
  minLever?: string
  maxLever?: string
  leverageEditable?: boolean
  leverageMarks?: number[]
  isolatedHedge?: boolean
  confirmLeverage?: (payload: LeverageAdjustPayload) => Promise<boolean>
}>()

const marginMode = defineModel<MarginMode>('marginMode', { required: true })
const leverage = defineModel<string>('leverage', { required: true })
const leveragePercent = defineModel<number>('leveragePercent', { required: true })
const longLeverage = defineModel<string>('longLeverage', { default: '1' })
const longLeveragePercent = defineModel<number>('longLeveragePercent', { default: 1 })
const shortLeverage = defineModel<string>('shortLeverage', { default: '1' })
const shortLeveragePercent = defineModel<number>('shortLeveragePercent', { default: 1 })
const leverageDialogRef = useTemplateRef<InstanceType<typeof LeverageAdjustDialog>>('leverageDialog')
const marginModeDialogRef = useTemplateRef<InstanceType<typeof ContractMarginModeDialog>>('marginModeDialog')
const leverageEditable = computed(() => props.leverageEditable ?? false)
const marginModeEditable = computed(() => props.marginModeEditable ?? true)
const marginModeLoading = computed(() => props.marginModeLoading ?? false)
const marginModeLabel = computed(() =>
  marginMode.value === 'cross' ? $t('user.tradeDialogMarginCross') : $t('user.tradeDialogMarginIsolated')
)
const leverageChipLabel = computed(() => leverage.value ? `${leverage.value}x` : '--')
const isIsolatedHedge = computed(() => props.isolatedHedge === true)

watch(marginModeEditable, editable => {
  if (!editable)
    marginModeDialogRef.value?.close()
})

function toggleMarginModeDirectly() {
  if (!marginModeEditable.value || marginModeLoading.value)
    return
  marginMode.value = marginMode.value === 'cross' ? 'isolated' : 'cross'
}

function showMarginModeLockedDialog() {
  const dialog = DialogPlugin.confirm({
    header: $t('common.tips'),
    body: $t('user.tradeDialogMarginModeLocked'),
    confirmBtn: $t('common.confirm'),
    cancelBtn: null,
    onConfirm: () => dialog.destroy()
  })
}

function handleMarginModeChipClick() {
  if (marginModeLoading.value)
    return
  if (!marginModeEditable.value) {
    showMarginModeLockedDialog()
    return
  }
  const pair = props.tradingPair ?? ''
  if (pair && getTradeDialogMarginModeHintDismissed(pair)) {
    toggleMarginModeDirectly()
    return
  }
  marginModeDialogRef.value?.open(marginMode.value)
}

function handleMarginModeConfirm(mode: MarginMode) {
  marginMode.value = mode
}
</script>

<template>
  <div class="margin-leverage-chips w-full">
    <div class="grid w-full grid-cols-[2fr_1fr] gap-8px">
      <button type="button" class="trade-dialog-chip relative min-w-0 w-full" :aria-busy="marginModeLoading" @click="handleMarginModeChipClick">
        <span>{{ marginModeLabel }}</span>
        <span v-if="marginModeLoading" class="margin-mode-loading"><t-loading size="16px" /></span>
      </button>
      <button type="button" class="trade-dialog-chip w-full" :class="[!leverageEditable && 'trade-dialog-chip--disabled', isIsolatedHedge && 'trade-dialog-chip--dual']" :disabled="!leverageEditable" @click="leverageDialogRef?.open()">
        <template v-if="isIsolatedHedge">
          <span class="color-state-success-500">{{ longLeverage || '1' }}x</span>
          <span class="color-state-error-500">{{ shortLeverage || '1' }}x</span>
        </template>
        <template v-else>
          {{ leverageChipLabel }}
        </template>
      </button>
    </div>
    <LeverageAdjustDialog ref="leverageDialog" v-model:leverage="leverage" v-model:leverage-percent="leveragePercent" v-model:long-leverage="longLeverage" v-model:long-leverage-percent="longLeveragePercent" v-model:short-leverage="shortLeverage" v-model:short-leverage-percent="shortLeveragePercent" :min-lever="minLever" :max-lever="maxLever" :leverage-marks="leverageMarks" :isolated-hedge="isIsolatedHedge" :confirm-leverage="confirmLeverage ?? (async () => true)" />
    <ContractMarginModeDialog ref="marginModeDialog" :trading-pair="tradingPair ?? ''" @confirm="handleMarginModeConfirm" />
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';
.trade-dialog-chip {
  height: 32px;
  margin: 0;
  padding: 4px 8px;
  border: 0;
  background-color: var(--v-bg-100);
  cursor: pointer;
  .text-caption-1();
  color: var(--v-text-950);
  &--disabled,
  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }

  &--dual {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 4px 8px;
  }
}
.margin-mode-loading {
  position: absolute;
  top: 50%;
  right: 8px;
  display: flex;
  transform: translateY(-50%);
}
</style>
