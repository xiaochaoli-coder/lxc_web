<script setup lang="ts">
import type { ContractBidAskEstimateRow } from '../useContractBidAskEstimates'
import { useAppStore } from '@/stores/app.ts'

defineProps<{
  rows: ContractBidAskEstimateRow[]
}>()

const appStore = useAppStore()
</script>

<template>
  <div class="flex flex-col gap-8px">
    <div
      v-for="row in rows"
      :key="row.label"
      class="flex items-center justify-between gap-8px"
    >
      <span class="text-caption-2 color-text-500 flex-shrink-0">{{ row.label }}</span>
      <div class="flex min-w-0 items-center gap-4px text-caption-2">
        <span
          class="truncate"
          :style="{ color: appStore.semanticColor.state.success['500'] }"
        >{{ row.bidValue }}</span>
        <span class="shrink-0 color-text-500">/</span>
        <span
          class="truncate"
          :style="{ color: appStore.semanticColor.state.error['500'] }"
        >{{ row.askValue }}</span>
        <span v-if="row.unit" class="shrink-0 color-text-500">{{ row.unit }}</span>
      </div>
    </div>
  </div>
</template>
