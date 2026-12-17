<script setup lang="ts">
import { api_getStrategyDetail } from '@valulu/api/strategy'
import { useRequest } from 'alova/client'

import Header from '@/components/Header'
import Page from '@/components/Page'
import { useAppStore } from '@/stores/app'
import DetailSkeleton from './components/DetailSkeleton.vue'
import Drawdown from './components/Drawdown.vue'
import Market from './components/Market.vue'
import Metrics from './components/Metrics.vue'
import Monthly from './components/Monthly.vue'

interface Props {
  strategyId: string
}

const props = defineProps<Props>()
const appStore = useAppStore()

const { data: strategyDetail, loading, send } = useRequest(
  () =>
    api_getStrategyDetail({
      strategyId: props.strategyId
    }),
  {
    immediate: true
  }
)

const backs = computed(() => [
  {
    title: $t('strategy.followTitle'),
    to: {
      name: 'StrategyList'
    }
  },
  {
    title: $t('strategy.detailTitle')
  }
])

watch(
  () => appStore.locale,
  () => {
    send().catch(() => {})
  }
)
</script>

<template>
  <Page>
    <Header :backs>
      <template #title>
        <span />
      </template>
    </Header>
    <DetailSkeleton v-if="loading" />
    <div v-else class="flex flex-col gap-16px">
      <div
        class="flex flex-col items-stretch gap-16px xl:flex-row xl:items-center xl:justify-between xl:gap-200px"
      >
        <div class="min-w-0 xl:flex-1">
          <div class="text-body-2b color-text-950">
            {{ strategyDetail?.strategy?.name }}
          </div>
          <div class="mt-8px text-body-3 color-text-500">
            {{ strategyDetail?.strategy?.description }}
          </div>
        </div>
        <div
          class="flex flex-col items-stretch gap-16px sm:flex-row sm:items-center xl:shrink-0"
        >
          <t-button disabled>
            {{ $t('strategy.useStrategyComingSoon') }}
          </t-button>
          <t-button disabled>
            {{ $t('strategy.copyStrategyComingSoon') }}
          </t-button>
        </div>
      </div>
      <Market :strategy-detail />
      <Metrics :strategy-detail />
      <Drawdown :strategy-detail class="h-300px" />
      <Monthly :strategy-detail />
    </div>
  </Page>
</template>

<style scoped lang="less"></style>
