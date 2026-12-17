<script setup lang="ts">
import { api_getRebateOverview } from '@valulu/api/commission'
import RenderPrice from '@/components/TableColumnRender/RenderPrice.vue'

interface Props {
  showApiTradeTab: boolean
  showFriendTradeTab: boolean
}

const props = defineProps<Props>()

interface CompositionItem {
  labelKey: 'apiTradeCommission' | 'friendTradeCommission' | 'friendSubscriptionCommission'
  value: string
  unit: string
  show: boolean
}

interface WalletData {
  availableBalance: string
  withdrawn: string
  totalCommission: string
  currency: string
  composition: CompositionItem[]
}

const CURRENCY = 'USDT'

const overviewData = ref<any>(null)
const walletData = computed<WalletData>(() => ({
  availableBalance: overviewData.value?.availableAmount,
  withdrawn: overviewData.value?.withdrawnAmount,
  totalCommission: overviewData.value?.totalAmount,
  currency: CURRENCY,
  composition: [
    {
      labelKey: 'apiTradeCommission',
      value: overviewData.value?.composition?.apiTradingAmount,
      unit: CURRENCY,
      show: props.showApiTradeTab
    },
    {
      labelKey: 'friendTradeCommission',
      value: overviewData.value?.composition?.friendTradingAmount,
      unit: CURRENCY,
      show: props.showFriendTradeTab
    },
    {
      labelKey: 'friendSubscriptionCommission',
      value: overviewData.value?.composition?.friendSubscriptionAmount,
      unit: CURRENCY,
      show: true
    }
  ]
}))

const router = useRouter()

function handleToWithdraw() {
  router.push({ path: '/user/withdraw' })
}

onMounted(() => {
  api_getRebateOverview().then(res => {
    overviewData.value = res
  })
})
</script>

<template>
  <v-card icon="Asset" :title="$t('user.wallet')">
    <div class="mt-16px flex items-center justify-between pr-75px gap-32px flex-wrap">
      <div class="flex flex-col">
        <div class="text-body-3 color-text-600">
          {{ $t('user.availableBalanceWithdrawable') }}
        </div>
        <div class="flex items-center gap-64px">
          <div class="flex items-baseline gap-4px">
            <span class="text-headline-4 color-text-brand-1">
              <RenderPrice :price="walletData.availableBalance || 0" :valid-number="2" />
            </span>
            <span class="text-caption-1 color-text-950">
              {{ walletData.currency }}
            </span>
          </div>
          <t-button size="small" class="w-100px" @click="handleToWithdraw">
            {{ $t('user.withdraw') }}
          </t-button>
        </div>
      </div>
      <div class="flex flex-col">
        <div class="text-body-3 color-text-600">
          {{ $t('user.withdrawnAmount') }}
        </div>
        <div class="flex items-baseline gap-4px">
          <span class="text-headline-4 color-text-950">
            <RenderPrice :price="walletData.withdrawn || 0" :valid-number="2" />
          </span>
          <span class="text-caption-1 color-text-950">{{ walletData.currency }}</span>
        </div>
      </div>

      <div class="flex flex-col">
        <div class="text-body-3 color-text-600">
          {{ $t('user.totalCommissionRebate') }}
        </div>
        <div class="flex items-end gap-12px">
          <div class="flex items-baseline gap-4px">
            <span class="text-headline-4 color-text-950">
              <RenderPrice :price="walletData.totalCommission || 0" :valid-number="2" />
            </span>
            <span class="text-caption-1 color-text-950">{{ walletData.currency }}</span>
          </div>
          <t-popup trigger="hover" placement="bottom-left" :show-arrow="false">
            <span class="pb-3px text-caption-1 color-text-brand-1 cursor-pointer whitespace-nowrap">
              {{ $t('user.incomeComposition') }}
            </span>
            <template #content>
              <div class="flex flex-col gap-8px p-12px min-w-200px">
                <template v-for="item in walletData.composition" :key="item.labelKey">
                  <div
                    v-if="item.show"
                    class="flex items-center justify-between gap-24px"
                  >
                    <span class="text-body-3 color-text-600 whitespace-nowrap">
                      {{ $t(`user.${item.labelKey}`) }}
                    </span>
                    <span class="text-body-3b color-text-950 whitespace-nowrap">
                      <RenderPrice :price="item.value" :valid-number="2" /> {{ item.unit }}
                    </span>
                  </div>
                </template>
              </div>
            </template>
          </t-popup>
        </div>
      </div>
    </div>
  </v-card>
</template>
