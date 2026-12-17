<script setup lang="ts">
import type { HoldingItem } from '@valulu/api/track'
import type { VIPMaskOption } from '@/components/VIPMask'
import { UserRole } from '@valulu/enums'
import VIPMask from '@/components/VIPMask'
import { useUserStore } from '@/stores/user.ts'
import BalanceChart from './BalanceChart.vue'
import HoldingCostChart from './HoldingCostChart.vue'
import ProfitLossChart from './ProfitLossChart.vue'
import TransactionCountChart from './TransactionCountChart.vue'
import VolumeChart from './VolumeChart.vue'

interface Props {
  row: HoldingItem
  address?: string
  coinKey?: string
  coinKeys?: string[]
  entityAddresses?: string[]
  entityId?: string
}

const props = withDefaults(defineProps<Props>(), {})

const tabs = [
  { label: $t('token.balanceHistory'), value: 1, component: BalanceChart },
  { label: $t('token.profitAndLoss'), value: 2, component: ProfitLossChart },
  { label: $t('token.holdingCost'), value: 3, component: HoldingCostChart },
  { label: $t('token.txVolume'), value: 4, component: VolumeChart },
  { label: $t('token.txns'), value: 5, component: TransactionCountChart }
]

const currentTab = ref<number>(1)

const currentComponent = computed(() => {
  return tabs.find(item => item.value === currentTab.value)?.component
})

const userStore = useUserStore()

const mockPosition = computed<VIPMaskOption['position']>(() => {
  if (userStore.userRole === UserRole.VIP_PRO) return null
  return {
    top: '0',
    right: '0',
    bottom: '0',
    left: '0'
  }
})
</script>

<template>
  <div class="py-16px">
    <v-tabs v-model="currentTab" :options="tabs as any" size="small" />

    <VIPMask :position="mockPosition" class="mt-16px">
      <component :is="currentComponent" v-bind="props" />
    </VIPMask>
  </div>
</template>

<style lang="scss" scoped>
.tabs-wrapper {
  padding: 0 32rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;
  overflow-x: scroll;

  .tab {
    flex-shrink: 0;
    padding: 12rpx;
    border: 1px solid var(--v-border-200);
  }
}
</style>
