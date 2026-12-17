<script setup lang="ts">
import type { ContractAccountInfoPanelData } from './types'
import { SkeletonText } from '@/components/Skeleton'
import { createEmptyContractAccountInfoPanelData } from './types'

withDefaults(defineProps<{
  data?: ContractAccountInfoPanelData
  loading?: boolean
  transferDisabled?: boolean
}>(), {
  data: () => createEmptyContractAccountInfoPanelData(),
  loading: false,
  transferDisabled: false
})

const emit = defineEmits<{ pnlAnalysis: [], transfer: [] }>()
</script>

<template>
  <div class="contract-account-info-panel flex flex-col gap-16px">
    <div v-if="loading" class="flex flex-col gap-16px">
      <div class="flex items-center justify-between">
        <SkeletonText class="w-72px" font="text-caption-1b" />
        <SkeletonText class="w-56px" font="text-caption-1" />
      </div>
      <div class="flex flex-col gap-8px">
        <SkeletonText class="w-40px" font="text-caption-2" />
        <div v-for="index in 2" :key="`margin-${index}`" class="flex justify-between">
          <SkeletonText class="w-80px" font="text-caption-2" />
          <SkeletonText class="w-40px" font="text-caption-2" />
        </div>
      </div>
      <div class="flex flex-col gap-8px">
        <SkeletonText class="w-56px" font="text-caption-2" />
        <div v-for="index in 6" :key="`usdt-${index}`" class="flex justify-between">
          <SkeletonText class="w-72px" font="text-caption-2" />
          <SkeletonText class="w-40px" font="text-caption-2" />
        </div>
      </div>
      <SkeletonText class="h-32px w-full" font="text-body-3" />
      <div class="flex flex-col gap-8px">
        <SkeletonText class="w-56px" font="text-caption-2" />
        <div v-for="index in 4" :key="`contract-${index}`" class="flex justify-between">
          <SkeletonText class="w-80px" font="text-caption-2" />
          <SkeletonText class="w-48px" font="text-caption-2" />
        </div>
      </div>
    </div>
    <template v-else>
      <div class="flex items-center justify-between">
        <span class="text-caption-1b color-text-950">{{ $t('user.tradeDialogAccountInfo') }}</span>
        <t-link hover="color" theme="primary" :underline="false" @click="emit('pnlAnalysis')">
          {{ $t('user.tradeDialogPnlAnalysis') }}
        </t-link>
      </div>
      <div class="flex flex-col gap-8px">
        <span class="text-caption-2 color-text-950">{{ $t('user.tradeDialogMargin') }}</span>
        <div class="flex items-center justify-between text-caption-2">
          <span class="color-text-500">{{ $t('user.tradeDialogEstimatedMargin') }}</span>
          <span class="color-text-950">{{ data.estimatedMargin }}</span>
        </div>
        <div class="flex items-center justify-between text-caption-2">
          <span class="color-text-500">{{ $t('user.tradeDialogMaintenanceMarginRate') }}</span>
          <span class="color-text-950">{{ data.maintenanceMarginRate }}</span>
        </div>
        <div class="flex items-center justify-between text-caption-2">
          <span class="color-text-500">{{ $t('user.tradeDialogMaintenanceMargin') }}</span>
          <span class="color-text-950">{{ data.maintenanceMargin }}</span>
        </div>
        <div class="flex items-center justify-between text-caption-2">
          <span class="color-text-500">{{ $t('user.tradeDialogLiquidationPrice') }}</span>
          <span class="color-text-950">{{ data.liquidationPrice }}</span>
        </div>
      </div>
      <div class="flex flex-col gap-8px">
        <span class="text-caption-2 color-text-950">{{ $t('user.tradeDialogUsdtAsset') }}</span>
        <div
          v-for="row in data.usdtRows"
          :key="row.label"
          class="flex items-center justify-between text-caption-2"
        >
          <span class="color-text-500">{{ row.label }}</span>
          <span class="color-text-950">{{ row.value }}</span>
        </div>
      </div>
      <t-button
        class="transfer-btn"
        variant="outline"
        theme="default"
        block
        :disabled="transferDisabled"
        @click="emit('transfer')"
      >
        {{ $t('user.tradeDialogTransfer') }}
      </t-button>
      <div class="h-1px w-full bg-border-200" />
      <div class="flex flex-col gap-8px">
        <span class="text-caption-2 color-text-950">{{ $t('user.tradeDialogContractInfo') }}</span>
        <div
          v-for="row in data.contractInfoRows"
          :key="row.label"
          class="flex items-center justify-between text-caption-2"
        >
          <span class="color-text-500">{{ row.label }}</span>
          <span class="color-text-950">{{ row.value }}</span>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped lang="less">
.transfer-btn {
  :deep(.t-button) {
    height: 32px;
    background-color: var(--v-bg-150);
    border-color: transparent;
  }
  :deep(.t-button__text) {
    font-size: 14px;
  }
}
</style>
