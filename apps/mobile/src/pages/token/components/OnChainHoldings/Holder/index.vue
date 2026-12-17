<script setup lang="ts">
import type { HoldingItem } from '@valulu/api/track'
import type { VIPMaskOption } from '@/components/VIPMask'
import { UserRole } from '@valulu/enums'
import VIPMask from '@/components/VIPMask'
import { useUserStore } from '@/stores/user'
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
  <view class="py-32rpx bg-bg-50">
    <view class="tabs-wrapper">
      <view
        v-for="item in tabs"
        :key="item.value"
        class="tab text-caption-3"
        :class="currentTab === item.value ? 'bg-bg-brand-1 color-text-static-0' : 'bg-bg-000 color-text-950'"
        @click="currentTab = item.value"
      >
        <text>{{ item.label }}</text>
      </view>
    </view>

    <VIPMask :position="mockPosition" class="h-600rpx mt-20rpx">
      <component :is="currentComponent" v-bind="props" />
    </VIPMask>
  </view>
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
