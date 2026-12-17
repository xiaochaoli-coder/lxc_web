<script setup lang="ts">
import { api_getTokenBalance } from '@valulu/api/openApp'
import { api_valueClawCreditBalance } from '@valulu/api/valueClaw'
import { useWatcher } from 'alova/client'
import dayjs from 'dayjs'
import { useUserStore } from '@/stores/user.ts'

const props = defineProps<{
  devType?: 'openApi' | 'valueClaw'
}>()

const emit = defineEmits<{
  (e: 'openSuggestionDialog'): void
}>()

const router = useRouter()

function handlePurchase() {
  if (props.devType === 'openApi') {
    // router.push('/open-api')
    emit('openSuggestionDialog')
  } else {
    router.push('/value-claw-credit')
  }
}

const userStore = useUserStore()

const { data: balanceInfo } = useWatcher(() => props.devType === 'openApi' ? api_getTokenBalance() : api_valueClawCreditBalance(), [() => props.devType], {
  initialData: () => ({
    balance: 0,
    recentExpireTime: '',
    recentBalance: 0,
    buyBalance: 0,
    giveBalance: 0,
    totalBalance: 0
  }),
  immediate: true,
  middleware: (context, next) => {
    if (!userStore.isLogin) return
    next()
  }
})

const valueClawBalanceList = computed(() => [
  {
    label: $t('valueClawCredit.currentAvailableToken'),
    value: $b(balanceInfo.value?.totalBalance).toFormat()
  },
  {
    label: $t('valueClawCredit.subscriptionGift'),
    value: $b(balanceInfo.value?.buyBalance).toFormat()
  },
  {
    label: $t('valueClawCredit.experienceGift'),
    value: $b(balanceInfo.value?.giveBalance).toFormat()
  }
])

const openApiBalanceList = computed(() => [
  {
    label: $t('devPortal.currentAvailableToken'),
    value: $b(balanceInfo.value?.balance).toFormat()
  },
  {
    label: $t('devPortal.subscriptionGift'),
    value: $b(balanceInfo.value?.buyBalance).toFormat()
  },
  {
    label: $t('devPortal.experienceGift'),
    value: $b(balanceInfo.value?.giveBalance).toFormat()
  }
])

const balanceList = computed(() => {
  if (props.devType === 'openApi') {
    return openApiBalanceList.value
  }
  return valueClawBalanceList.value
})

const valueClawBalanceTips = computed(() => {
  if (!Number(balanceInfo.value?.recentBalance)) {
    return ''
  }
  return $t('valueClawCredit.balanceTips', {
    count: $b(balanceInfo.value?.recentBalance).toFormat(),
    expireTime: dayjs(balanceInfo.value?.recentExpireTime).format('YYYY-MM-DD')
  })
})

const openApiBalanceTips = computed(() => {
  if (!Number(balanceInfo.value?.recentBalance)) {
    return ''
  }
  return $t('devPortal.balanceTips', {
    count: $b(balanceInfo.value?.recentBalance).toFormat(),
    expireTime: dayjs(balanceInfo.value?.recentExpireTime).format('YYYY-MM-DD')
  })
})

const balanceTips = computed(() => {
  if (props.devType === 'openApi') {
    return openApiBalanceTips.value
  }
  return valueClawBalanceTips.value
})
</script>

<template>
  <v-card :title="props.devType === 'openApi' ? $t('devPortal.tokenBalanceOverview') : $t('valueClawCredit.tokenBalanceOverview')" font="text-body-3b" class="h-full token-balance" background-color="var(--v-bg-brand-1-light)" no-border>
    <div v-if="props.devType === 'openApi'" class="flex items-center gap-8px text-caption-2 color-text-500 m-b-30px">
      {{ balanceTips }}
    </div>
    <div class="balance-info flex flex-col">
      <div class="flex flex-col items-start mb-20px">
        <span class="text-body-caption-1 color-text-500">{{ balanceList[0].label }}</span>
        <span class="text-headline-4 color-text-brand-1">
          {{ balanceList[0].value }}
        </span>
      </div>
      <div class="flex items-start gap-100px mb-16px">
        <div v-for="item in balanceList.filter((_, index) => index !== 0)" :key="item.label" class="flex flex-col items-start">
          <span class="text-body-caption-1 color-text-500">{{ item.label }}</span>
          <span class="text-headline-4 color-text-brand-1">
            {{ item.value }}
          </span>
        </div>
      </div>
    </div>
    <t-button theme="primary" style="margin-top: auto;" class="w-full" @click="handlePurchase">
      {{ props.devType === 'openApi' ? $t('devPortal.purchaseToken') : $t('valueClawCredit.purchaseToken') }}
    </t-button>
  </v-card>
</template>

<style scoped lang="less">
.token-balance {
  display: flex;
  flex-direction: column;
}

.xs,
.sm {
  .balance-info {
    flex-direction: row;
    gap: 100px;
  }
}
</style>
