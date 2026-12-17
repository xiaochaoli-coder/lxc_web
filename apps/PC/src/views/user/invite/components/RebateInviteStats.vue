<script setup lang="ts">
import type { RebateCategoryStatistics, RebateStatistics } from '@valulu/api/commission'
import type { RebateInviteStatistics } from '@valulu/api/partner'
import type { InviteRebateType } from '../types'
import { api_getRebateStatistics } from '@valulu/api/commission'
import { api_getInviteStatistics } from '@valulu/api/partner'
import RenderPrice from '@/components/TableColumnRender/RenderPrice.vue'
import { useAppStore } from '@/stores/app'
import { $b } from '@/utils'

const props = defineProps<{
  type: InviteRebateType
}>()

interface StatItem {
  label: string
  value: string
  unit?: string
  highlight?: boolean
}

const appStore = useAppStore()

const rebateStatistics = ref<RebateStatistics | null>(null)
const inviteStatistics = ref<RebateInviteStatistics | null>(null)

function formatVolume(value?: number | string | null) {
  return `$${$b(value || 0).toFormatKMB()}`
}

function pickRebateCategory(type: InviteRebateType): RebateCategoryStatistics | null {
  if (!rebateStatistics.value) return null
  switch (type) {
    case 'apiTrade':
      return rebateStatistics.value.apiTrading
    case 'friendTrade':
      return rebateStatistics.value.friendTrading
    case 'subscription':
      return rebateStatistics.value.friendSubscription
  }
}

const rebateItems = computed<StatItem[]>(() => {
  const category = pickRebateCategory(props.type)
  return [
    {
      label: 'monthlyIncome',
      value: category?.monthlyIncome,
      unit: 'USDT',
      highlight: true
    },
    {
      label: 'totalCommissionRebate',
      value: category?.totalAmount,
      unit: 'USDT'
    }
  ]
})

const inviteItems = computed<StatItem[] | null>(() => {
  if (props.type === 'apiTrade') return null
  if (!inviteStatistics.value) {
    return props.type === 'friendTrade'
      ? [
          { label: 'inviteTotalCount', value: '0' },
          { label: 'tradeTotalCount', value: '0' },
          { label: 'friendTradeVolume', value: '$0' }
        ]
      : [
          { label: 'inviteTotalCount', value: '0' },
          { label: 'paidTotalCount', value: '0' }
        ]
  }

  if (props.type === 'friendTrade') {
    const stats = inviteStatistics.value.friendTrading
    return [
      { label: 'inviteTotalCount', value: String(stats.invitedUserCount || 0) },
      { label: 'tradeTotalCount', value: String(stats.tradingUserCount || 0) },
      { label: 'friendTradeVolume', value: formatVolume(stats.tradingAmount) }
    ]
  }

  const stats = inviteStatistics.value.friendSubscription
  return [
    { label: 'inviteTotalCount', value: String(stats.invitedUserCount || 0) },
    { label: 'paidTotalCount', value: String(stats.paidOrderCount || 0) }
  ]
})

onMounted(() => {
  api_getRebateStatistics().then(res => {
    rebateStatistics.value = res
  })
  if (props.type !== 'apiTrade') {
    api_getInviteStatistics().then(res => {
      inviteStatistics.value = res
    })
  }
})

watch(
  () => props.type,
  type => {
    if (type === 'apiTrade' || inviteStatistics.value) return
    api_getInviteStatistics().then(res => {
      inviteStatistics.value = res
    })
  }
)
</script>

<template>
  <div class="rebate-invite-stats-container flex gap-32px px-20px items-stretch">
    <div
      class="flex flex-col gap-32px border-b border-border-200 pb-16px"
      :class="type === 'apiTrade' ? 'w-full' : 'flex-1'"
    >
      <div class="flex items-center gap-8px">
        <v-svg-icon icon="Trophy" size="28" :color="appStore.semanticColor.icon['950']" />
        <span class="text-body-1b color-text-950">{{ $t('user.rebateStats') }}</span>
      </div>
      <div class="flex gap-32px items-center">
        <div
          v-for="item in rebateItems"
          :key="item.label"
          class="flex-1 flex flex-col"
        >
          <div class="text-body-3 color-text-600">
            {{ $t(`user.${item.label}`) }}
          </div>
          <div class="flex items-baseline gap-4px">
            <span
              class="text-headline-4"
              :class="item.highlight ? 'color-text-brand-1' : 'color-text-950'"
            >
              <RenderPrice :price="item.value || 0" :valid-number="2" />
            </span>
            <span v-if="item.unit" class="text-caption-1 color-text-950">{{ item.unit }}</span>
          </div>
        </div>
      </div>
    </div>

    <div
      v-if="inviteItems"
      class="flex-1 flex flex-col gap-32px border-b border-border-200 pb-16px"
    >
      <div class="flex items-center gap-8px">
        <v-svg-icon icon="Trophy" size="28" :color="appStore.semanticColor.icon['950']" />
        <span class="text-body-1b color-text-950">{{ $t('user.inviteStats') }}</span>
      </div>
      <div class="flex gap-32px items-center">
        <div
          v-for="item in inviteItems"
          :key="item.label"
          class="flex-1 flex flex-col"
        >
          <div class="text-body-3 color-text-600">
            {{ $t(`user.${item.label}`) }}
          </div>
          <div class="flex items-baseline gap-4px">
            <span class="text-headline-4 color-text-950">{{ item.value }}</span>
            <span v-if="item.unit" class="text-caption-1 color-text-950">{{ item.unit }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.rebate-invite-stats-container {
  border-bottom: 1px solid var(--v-border-200);
}
</style>
