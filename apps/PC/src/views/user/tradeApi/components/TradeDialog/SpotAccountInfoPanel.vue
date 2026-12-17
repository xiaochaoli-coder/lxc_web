<script setup lang="ts">
import type { SpotAccountInfoPanelData } from './types'
import { SkeletonText } from '@/components/Skeleton'
import { createEmptySpotAccountInfoPanelData } from './types'

withDefaults(defineProps<{
  data?: SpotAccountInfoPanelData
  loading?: boolean
  transferDisabled?: boolean
}>(), {
  data: () => createEmptySpotAccountInfoPanelData(),
  loading: false,
  transferDisabled: false
})

const emit = defineEmits<{ pnlAnalysis: [], transfer: [] }>()
</script>

<template>
  <div class="spot-account-info-panel flex flex-col gap-16px">
    <div v-if="loading" class="flex flex-col gap-16px">
      <div class="flex items-center justify-between">
        <SkeletonText class="w-72px" font="text-caption-1b" />
        <SkeletonText class="w-56px" font="text-caption-1" />
      </div>
      <div class="flex flex-col gap-8px">
        <SkeletonText class="w-48px" font="text-caption-2" />
        <div class="flex items-start justify-between">
          <SkeletonText class="w-56px" font="text-caption-2" />
          <SkeletonText class="w-80px" font="text-caption-2" />
        </div>
        <div class="flex items-center justify-between">
          <SkeletonText class="w-56px" font="text-caption-2" />
          <SkeletonText class="w-32px" font="text-caption-2" />
        </div>
        <div class="flex items-center justify-between">
          <SkeletonText class="w-56px" font="text-caption-2" />
          <SkeletonText class="w-32px" font="text-caption-2" />
        </div>
      </div>
      <div class="h-1px w-full bg-border-200" />
      <div class="flex flex-col gap-8px">
        <SkeletonText class="w-56px" font="text-caption-2" />
        <div class="flex items-start justify-between">
          <SkeletonText class="w-56px" font="text-caption-2" />
          <SkeletonText class="w-80px" font="text-caption-2" />
        </div>
      </div>
      <SkeletonText class="h-32px w-full" font="text-body-3" />
    </div>
    <template v-else>
      <div class="flex items-center justify-between">
        <span class="text-caption-1b color-text-950">{{ $t('user.tradeDialogAccountInfo') }}</span>
        <t-link hover="color" theme="primary" :underline="false" @click="emit('pnlAnalysis')">
          {{ $t('user.tradeDialogPnlAnalysis') }}
        </t-link>
      </div>
      <div class="flex flex-col gap-8px">
        <span class="text-caption-2 color-text-950">{{ $t('user.tradeDialogAsset', { symbol: data.baseSymbol }) }}</span>
        <div class="flex items-start justify-between gap-12px text-caption-2">
          <span class="color-text-500">{{ $t('user.tradeDialogAvailableAsset') }}</span>
          <div class="text-right color-text-950">
            <div>{{ data.baseAvailable }}</div>
            <div>{{ data.baseAvailableUsd }}</div>
          </div>
        </div>
        <div class="flex items-center justify-between text-caption-2">
          <span class="color-text-500">{{ $t('user.tradeDialogBreakevenPrice') }}</span>
          <span class="color-text-950">{{ data.breakevenPrice }}</span>
        </div>
        <div class="flex items-center justify-between text-caption-2">
          <span class="color-text-500">{{ $t('user.totalProfitAndLoss') }}</span>
          <span class="color-text-950">{{ data.cumulativePnl }}</span>
        </div>
      </div>
      <div class="h-1px w-full bg-border-200" />
      <div class="flex flex-col gap-8px">
        <span class="text-caption-2 color-text-950">{{ $t('user.tradeDialogAsset', { symbol: data.quoteSymbol }) }}</span>
        <div class="flex items-start justify-between gap-12px text-caption-2">
          <span class="color-text-500">{{ $t('user.tradeDialogAvailableAsset') }}</span>
          <div class="text-right color-text-950">
            <div>{{ data.quoteAvailable }}</div>
            <div>{{ data.quoteAvailableUsd }}</div>
          </div>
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
    </template>
  </div>
</template>

<style scoped lang="less">
.transfer-btn {
  :deep(.t-button) {
    height: 32px;
    font-size: 14px;
    background-color: var(--v-bg-150);
    border-color: transparent;
  }
  :deep(.t-button__text) {
    font-size: 14px;
  }
}
</style>
