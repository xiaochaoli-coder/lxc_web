<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import TradeDialogLabeledNumberInput from './components/TradeDialogLabeledNumberInput.vue'
import TradeDialogLabeledSelect from './components/TradeDialogLabeledSelect.vue'
import { tradeAccountSettingConfig } from './config'
import { useAccountTransfer } from './useAccountTransfer'

const props = defineProps<{
  getTradePasswordToken: () => Promise<string>
  requiresTradePassword: boolean
}>()

const emit = defineEmits<{ success: [] }>()

const appStore = useAppStore()

const {
  visible,
  accountTypesLoading,
  availableLoading,
  submitLoading,
  fromType,
  toType,
  coin,
  transferSymbol,
  amount,
  coinOptions,
  fromTypeOptions,
  toTypeOptions,
  symbolRequired,
  availableDisplay,
  availableRaw,
  submitDisabled,
  swapAccountTypes,
  fillMaxAmount,
  open,
  close,
  submit
} = useAccountTransfer({
  getTradePasswordToken: () => props.getTradePasswordToken(),
  getRequiresTradePassword: () => props.requiresTradePassword,
  onSuccess: () => emit('success')
})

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
    :header="$t('user.tradeDialogFundTransfer')"
    :close-btn="false"
    :cancel-btn="{ content: $t('common.cancel'), disabled: submitLoading }"
    :confirm-btn="{ content: $t('common.confirm'), disabled: submitDisabled }"
    :confirm-loading="submitLoading"
    :close-on-overlay-click="!submitLoading"
    :close-on-esc-keydown="!submitLoading"
    @close="close"
    @confirm="submit"
  >
    <template #closeBtn>
      <SvgIcon :color="appStore.semanticColor.icon['950']" icon="Delete1" size="24" />
    </template>
    <div class="account-transfer-dialog__body">
      <div class="flex flex-col gap-16px">
        <div class="flex items-end gap-16px">
          <div class="min-w-0 flex-1">
            <TradeDialogLabeledSelect
              v-model="fromType"
              :label="$t('user.tradeDialogTransferFrom')"
              :options="fromTypeOptions"
              :loading="accountTypesLoading"
              :disabled="accountTypesLoading"
            />
          </div>
          <button
            type="button"
            class="account-transfer-dialog__swap mb-6px flex h-24px w-24px shrink-0 items-center justify-center border-0 bg-transparent p-0 cursor-pointer"
            @click="swapAccountTypes"
          >
            <SvgIcon icon="SwitchIcon" size="20" :color="appStore.semanticColor.icon['500']" />
          </button>
          <div class="min-w-0 flex-1">
            <TradeDialogLabeledSelect
              v-model="toType"
              :label="$t('user.tradeDialogTransferTo')"
              :options="toTypeOptions"
              :loading="accountTypesLoading"
              :disabled="accountTypesLoading"
            />
          </div>
        </div>

        <TradeDialogLabeledSelect
          v-model="coin"
          :label="$t('user.tradeDialogTradeToken')"
          :options="coinOptions"
        />

        <div v-if="symbolRequired" class="flex flex-col gap-8px">
          <span class="text-caption-1 color-text-500">{{ $t('mock.pair') }}</span>
          <t-input v-model="transferSymbol" :placeholder="$t('user.tradeDialogSymbolPlaceholder')" />
        </div>

        <TradeDialogLabeledNumberInput
          v-model="amount"
          :label="$t('user.tradeDialogTransferAmount')"
          :placeholder="$t('common.inputPlaceholder')"
          :suffix="coin"
          step="0.0001"
          :precision="tradeAccountSettingConfig.precision"
        />

        <div class="flex items-center justify-between text-caption-1">
          <span class="color-text-500">{{ $t('user.tradeDialogTransferable') }}</span>
          <div class="flex items-center gap-8px">
            <span class="color-text-950">
              <template v-if="availableLoading">--</template>
              <template v-else>{{ availableDisplay }} {{ coin }}</template>
            </span>
            <t-link
              hover="color"
              theme="primary"
              :underline="false"
              :disabled="availableLoading || !$b(availableRaw).gt(0)"
              @click="fillMaxAmount"
            >
              {{ $t('user.tradeDialogTransferAll') }}
            </t-link>
          </div>
        </div>
      </div>
    </div>
  </t-dialog>
</template>

<style scoped lang="less">
.account-transfer-dialog__body {
  :deep(.trade-dialog-labeled-select .text-caption-1) {
    font-size: 16px;
    line-height: 24px;
    color: var(--v-text-950);
  }

  :deep(.formatted-number-input) {
    width: 100%;
  }
}
</style>
