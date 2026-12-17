<script setup lang="ts">
import type { ContractAmountUnit } from './types'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { TRADE_DIALOG_MARGIN_COIN } from './config'

interface ContractUnitOption {
  value: ContractAmountUnit
  title: string
  description: string
}

const props = defineProps<{
  displaySymbol: string
}>()

const emit = defineEmits<{ confirm: [value: ContractAmountUnit] }>()

const appStore = useAppStore()
const visible = ref(false)
const draftUnit = ref<ContractAmountUnit>('quantity')

const unitOptions = computed<ContractUnitOption[]>(() => [
  {
    value: 'quantity',
    title: $t('user.tradeDialogContractUnitQuantity', { symbol: props.displaySymbol || 'BTC' }),
    description: $t('user.tradeDialogContractUnitQuantityDesc', { symbol: props.displaySymbol || 'BTC' })
  },
  {
    value: 'cost',
    title: $t('user.tradeDialogContractUnitCost', { coin: TRADE_DIALOG_MARGIN_COIN }),
    description: $t('user.tradeDialogContractUnitCostDesc')
  },
  {
    value: 'value',
    title: $t('user.tradeDialogContractUnitValue', { coin: TRADE_DIALOG_MARGIN_COIN }),
    description: $t('user.tradeDialogContractUnitValueDesc')
  }
])

function open(currentUnit: ContractAmountUnit) {
  draftUnit.value = currentUnit
  visible.value = true
}

function close() {
  visible.value = false
}

function handleConfirm() {
  emit('confirm', draftUnit.value)
  close()
}

function handleSelect(value: ContractAmountUnit) {
  draftUnit.value = value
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
    :header="$t('user.tradeDialogContractUnitSetting')"
    :close-btn="false"
    :cancel-btn="{ content: $t('common.cancel') }"
    :confirm-btn="{ content: $t('common.confirm') }"
    :close-on-overlay-click="true"
    :close-on-esc-keydown="true"
    @close="close"
    @confirm="handleConfirm"
  >
    <template #closeBtn>
      <SvgIcon :color="appStore.semanticColor.icon['950']" icon="Delete1" size="24" />
    </template>

    <div class="contract-unit-setting-dialog flex flex-col gap-12px">
      <button
        v-for="option in unitOptions"
        :key="option.value"
        type="button"
        class="contract-unit-setting-dialog__option"
        :class="draftUnit === option.value && 'is-selected'"
        @click="handleSelect(option.value)"
      >
        <div class="contract-unit-setting-dialog__option-content">
          <p class="contract-unit-setting-dialog__option-title">
            {{ option.title }}
          </p>
          <p class="contract-unit-setting-dialog__option-desc">
            {{ option.description }}
          </p>
        </div>
        <span
          v-if="draftUnit === option.value"
          class="contract-unit-setting-dialog__option-check"
        >
          <SvgIcon icon="Check" size="12" :color="appStore.semanticColor.icon['brand-1']" />
        </span>
      </button>
    </div>
  </t-dialog>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.contract-unit-setting-dialog__option {
  position: relative;
  display: block;
  width: 100%;
  margin: 0;
  padding: 16px;
  border: 1px solid var(--v-border-200);
  background-color: transparent;
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    color 0.2s ease;

  &.is-selected {
    border-color: var(--v-border-brand-1);

    .contract-unit-setting-dialog__option-title {
      color: var(--v-text-brand-1);
    }

    .contract-unit-setting-dialog__option-check {
      border-color: var(--v-border-brand-1);
    }
  }
}

.contract-unit-setting-dialog__option-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-right: 24px;
}

.contract-unit-setting-dialog__option-title {
  margin: 0;
  .text-body-3b();
  color: var(--v-text-950);
  transition: color 0.2s ease;
}

.contract-unit-setting-dialog__option-desc {
  margin: 0;
  .text-caption-1();
  color: var(--v-text-500);
}

.contract-unit-setting-dialog__option-check {
  position: absolute;
  right: 16px;
  bottom: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border: 1px solid var(--v-border-brand-1);
  border-radius: 50%;
}
</style>
