<script setup lang="ts">
import PercentScale from './PercentScale.vue'
import { buildTradeDialogLeverageMarks, clampTradeDialogLeverage, resolveTradeDialogLeverageRange } from './tradeDialogHelpers'

export type LeverageAdjustPayload
  = | {
    leverage: number
    longLeverage?: never
    shortLeverage?: never
  }
  | {
    leverage?: never
    longLeverage: number
    shortLeverage: number
  }

const props = defineProps<{
  minLever?: string
  maxLever?: string
  leverageMarks?: number[]
  isolatedHedge?: boolean
  confirmLeverage: (payload: LeverageAdjustPayload) => Promise<boolean>
}>()

const leverage = defineModel<string>('leverage', { required: true })
const leveragePercent = defineModel<number>('leveragePercent', { required: true })
const longLeverage = defineModel<string>('longLeverage', { default: '1' })
const longLeveragePercent = defineModel<number>('longLeveragePercent', { default: 1 })
const shortLeverage = defineModel<string>('shortLeverage', { default: '1' })
const shortLeveragePercent = defineModel<number>('shortLeveragePercent', { default: 1 })
const visible = ref(false)
const draftLeverage = ref('')
const draftLeveragePercent = ref(0)
const draftLongLeverage = ref('')
const draftLongLeveragePercent = ref(0)
const draftShortLeverage = ref('')
const draftShortLeveragePercent = ref(0)
const confirming = ref(false)
const range = computed(() => resolveTradeDialogLeverageRange(props.minLever, props.maxLever))
const marks = computed(() => props.leverageMarks?.length
  ? props.leverageMarks
  : buildTradeDialogLeverageMarks(range.value.minLever, range.value.maxLever))
const isIsolatedHedge = computed(() => props.isolatedHedge === true)

function clamp(value: number | string | null | undefined) {
  return clampTradeDialogLeverage(value ?? 0, range.value)
}

function setDraft(target: 'leverage' | 'long' | 'short', value: number | string | null | undefined) {
  const nextValue = value === null || value === undefined || Number.isNaN(Number(value))
    ? 0
    : clamp(value)
  const nextText = nextValue ? String(nextValue) : ''

  if (target === 'leverage') {
    draftLeverage.value = nextText
    draftLeveragePercent.value = nextValue
  } else if (target === 'long') {
    draftLongLeverage.value = nextText
    draftLongLeveragePercent.value = nextValue
  } else {
    draftShortLeverage.value = nextText
    draftShortLeveragePercent.value = nextValue
  }
}

function createInputValue(target: 'leverage' | 'long' | 'short') {
  return computed({
    get: () => {
      const value = target === 'leverage'
        ? draftLeverage.value
        : target === 'long'
          ? draftLongLeverage.value
          : draftShortLeverage.value
      return value ? clamp(value) || void 0 : void 0
    },
    set: value => setDraft(target, value)
  })
}

const inputValue = createInputValue('leverage')
const longInputValue = createInputValue('long')
const shortInputValue = createInputValue('short')
const showRiskAlert = (value: string) => $b(value || 0).gt(10)

function open() {
  setDraft('leverage', leverage.value || range.value.minLever)
  setDraft('long', longLeverage.value || range.value.minLever)
  setDraft('short', shortLeverage.value || range.value.minLever)
  visible.value = true
}

function close() {
  if (!confirming.value)
    visible.value = false
}

function getIsolatedHedgePayload() {
  const nextLongLeverage = clamp(draftLongLeverage.value || range.value.minLever)
  const nextShortLeverage = clamp(draftShortLeverage.value || range.value.minLever)
  const currentLongLeverage = clamp(longLeverage.value || range.value.minLever)
  const currentShortLeverage = clamp(shortLeverage.value || range.value.minLever)
  const longChanged = nextLongLeverage !== currentLongLeverage
  const shortChanged = nextShortLeverage !== currentShortLeverage

  if (!longChanged && !shortChanged)
    return null

  return {
    longLeverage: nextLongLeverage,
    shortLeverage: nextShortLeverage
  }
}

async function confirm() {
  if (confirming.value)
    return

  const payload = isIsolatedHedge.value
    ? getIsolatedHedgePayload()
    : (() => {
        const nextLeverage = clamp(draftLeverage.value || range.value.minLever)
        return nextLeverage ? { leverage: nextLeverage } : null
      })()
  if (!payload) {
    visible.value = false
    return
  }

  try {
    confirming.value = true
    if (!await props.confirmLeverage(payload))
      return
    visible.value = false
  } finally {
    confirming.value = false
  }
}

defineExpose({ open })
</script>

<template>
  <t-dialog v-model:visible="visible" width="420px" placement="center" attach="body" :z-index="6000" :header="$t('user.tradeDialogLeverage')" :close-btn="!confirming" :cancel-btn="{ content: $t('common.cancel'), disabled: confirming }" :confirm-btn="{ content: $t('common.confirm') }" :confirm-loading="confirming" :close-on-overlay-click="!confirming" :close-on-esc-keydown="!confirming" @close="close" @cancel="close" @confirm="confirm">
    <div v-if="!isIsolatedHedge" class="flex flex-col gap-16px">
      <t-input-number v-model="inputValue" style="width: 100%" theme="row" :placeholder="$t('user.tradeDialogLeverage')" suffix="x" :step="1" :decimal-places="0" :min="range.minLever" :max="range.maxLever" @blur="draftLeverage && setDraft('leverage', draftLeverage)" />
      <t-alert v-if="showRiskAlert(draftLeverage)" theme="warning">
        {{ $t('user.tradeDialogLeverageRiskWarning') }}
      </t-alert>
      <PercentScale v-model="draftLeveragePercent" :marks="marks" suffix="x" :step="1" mark-placement="even" @change="setDraft('leverage', $event)" />
      <p class="m-0 text-caption-1 color-text-500">
        {{ $t('user.tradeDialogLeverageSymbolOnlyTip') }}
      </p>
    </div>

    <div v-else class="flex flex-col gap-16px">
      <div>
        <span class="text-caption-1 color-text-950">{{ $t('user.tradeDialogLongPositionLeverage') }}</span>
        <t-input-number v-model="longInputValue" style="margin-top: 8px; width: 100%;" theme="row" suffix="x" :step="1" :decimal-places="0" :min="range.minLever" :max="range.maxLever" @blur="draftLongLeverage && setDraft('long', draftLongLeverage)" />
        <t-alert v-if="showRiskAlert(draftLongLeverage)" style="margin-top: 8px;" theme="warning">
          {{ $t('user.tradeDialogLeverageRiskWarning') }}
        </t-alert>
        <PercentScale v-model="draftLongLeveragePercent" class="mt-8px" :marks="marks" suffix="x" :step="1" mark-placement="even" @change="setDraft('long', $event)" />
      </div>
      <div>
        <span class="text-caption-1 color-text-950">{{ $t('user.tradeDialogShortPositionLeverage') }}</span>
        <t-input-number v-model="shortInputValue" style="margin-top: 8px; width: 100%;" theme="row" suffix="x" :step="1" :decimal-places="0" :min="range.minLever" :max="range.maxLever" @blur="draftShortLeverage && setDraft('short', draftShortLeverage)" />
        <t-alert v-if="showRiskAlert(draftShortLeverage)" style="margin-top: 8px;" theme="warning">
          {{ $t('user.tradeDialogLeverageRiskWarning') }}
        </t-alert>
        <PercentScale v-model="draftShortLeveragePercent" class="mt-8px" :marks="marks" suffix="x" :step="1" mark-placement="even" @change="setDraft('short', $event)" />
      </div>
      <p class="m-0 text-caption-1 color-text-500">
        {{ $t('user.tradeDialogLeverageSymbolOnlyTip') }}
      </p>
    </div>
  </t-dialog>
</template>
