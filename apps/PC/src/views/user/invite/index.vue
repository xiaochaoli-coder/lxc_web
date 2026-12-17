<script setup lang="ts">
import type { InviteRebateType } from './types'
import { api_getRebateStatistics } from '@valulu/api/commission'
import { $b } from '@/utils'
import ApiTradePage from './components/ApiTradePage.vue'
import FriendSubscriptionPage from './components/FriendSubscriptionPage.vue'
import FriendTradePage from './components/FriendTradePage.vue'
import MyWallet from './components/MyWallet.vue'
import { INVITE_REBATE_TABS } from './types'

const showApiTradeTab = ref(false)
const showFriendTradeTab = ref(false)
const tabsReady = ref(false)
const currentType = ref<InviteRebateType>('subscription')

const tabOptions = computed(() =>
  INVITE_REBATE_TABS
    .filter(tab => {
      if (tab.type === 'apiTrade') return showApiTradeTab.value
      if (tab.type === 'friendTrade') return showFriendTradeTab.value
      return true
    })
    .map(tab => ({
      label: $t(tab.titleKey),
      value: tab.type
    }))
)

function resolveDefaultType(): InviteRebateType {
  if (showApiTradeTab.value) return 'apiTrade'
  if (showFriendTradeTab.value) return 'friendTrade'
  return 'subscription'
}

onMounted(() => {
  api_getRebateStatistics().then(res => {
    showApiTradeTab.value = !$b(res.apiTrading?.rate || 0).eq(0)
    showFriendTradeTab.value = !$b(res.friendTrading?.rate || 0).eq(0)
    currentType.value = resolveDefaultType()
    tabsReady.value = true
  })
})
</script>

<template>
  <div class="flex flex-col gap-16px">
    <MyWallet :show-api-trade-tab="showApiTradeTab" :show-friend-trade-tab="showFriendTradeTab" />

    <div class="invite-container flex flex-col gap-32px py-20px">
      <template v-if="tabsReady">
        <v-tabs v-model="currentType" :options="tabOptions" size="small" class="px-20px" />

        <div>
          <ApiTradePage v-if="currentType === 'apiTrade'" />
          <FriendTradePage v-else-if="currentType === 'friendTrade'" />
          <FriendSubscriptionPage v-else />
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped lang="less">
.invite-container {
  border: 1px solid var(--v-border-200);
}
</style>
