<script setup lang="ts">
import type { SelectProps } from 'tdesign-vue-next'
import type { SelectOption } from '../types'
import TradeDialogLabeledSelect from './TradeDialogLabeledSelect.vue'

const props = defineProps<{
  coinOptions: SelectOption[]
  apiOptions: SelectOption[]
  selectorsLoading: boolean
  symbolLoading: boolean
  symbolLabelFormatter?: (option: SelectOption) => string
}>()

const emit = defineEmits<{
  symbolSearch: Parameters<NonNullable<SelectProps['onSearch']>>
  symbolChange: Parameters<NonNullable<SelectProps['onChange']>>
  symbolBlur: Parameters<NonNullable<SelectProps['onBlur']>>
  bindApi: []
}>()

const symbol = defineModel<string>('symbol', { default: '' })
const credentialId = defineModel<string>('credentialId', { default: '' })

const displayCoinOptions = computed(() => {
  if (!props.symbolLabelFormatter)
    return props.coinOptions

  return props.coinOptions.map(option => ({
    ...option,
    label: props.symbolLabelFormatter!(option)
  }))
})

const showApiSelect = computed(() => props.selectorsLoading || props.apiOptions.length)
</script>

<template>
  <div class="grid grid-cols-2 gap-12px">
    <TradeDialogLabeledSelect
      v-model="symbol"
      :label="$t('user.tradeDialogTradeToken')"
      :options="displayCoinOptions"
      :placeholder="$t('mock.pair')"
      filterable
      :loading="selectorsLoading || symbolLoading"
      :disabled="selectorsLoading"
      @search="(...args) => emit('symbolSearch', ...args)"
      @change="(...args) => emit('symbolChange', ...args)"
      @blur="(...args) => emit('symbolBlur', ...args)"
    />
    <TradeDialogLabeledSelect
      v-if="showApiSelect"
      v-model="credentialId"
      :label="$t('user.tradeDialogTradeAccount')"
      :options="apiOptions"
      :placeholder="$t('user.tradeApiApiPlaceholder')"
      :loading="selectorsLoading"
      :disabled="!apiOptions.length"
    />
    <div v-else class="flex flex-col gap-8px">
      <span class="text-caption-2 color-text-500">{{ $t('user.tradeDialogTradeAccount') }}</span>
      <div class="trade-dialog-bind-api h-36px flex items-center">
        <t-link theme="primary" hover="color" @click="emit('bindApi')">
          {{ $t('user.tradeApiEmptyBindApiKey') }}
        </t-link>
      </div>
    </div>
  </div>
</template>
