<script setup lang="ts">
import { api_getCoinInfo } from '@valulu/api/community'
import { useRequest } from 'alova/client'
import dayjs from 'dayjs'
import PercentChange from '@/components/PercentChange'
import Skeleton from '@/components/Skeleton'
import RenderNumberChange from '@/components/TableColumnRender/RenderNumberChange.vue'
import RenderPercent from '@/components/TableColumnRender/RenderPercent.vue'
import { useCommunityStore } from '@/stores/community'
import { COIN_INFO_POPOVER_CLASS, useCoinMention } from '../hook/useCoinMention'

interface CoinInfo {
  vsTokenId: string
  icon: string // 代币图标
  name: string // 代币名称(全称)
  symbol: string // 代币符号(简称)
  price: string // 代币实时价格
  percentChange24h: string // 24小时涨跌幅(百分比)
  contractMaxInflow: string // 合约主力资金（单位：美元，如 +2.34M）
  spotMaxInflow: string // 现货主力资金（单位：美元，如 -1.23M）
  contractMarginRatio: string // 合约资金市值比（百分比，如 3.45%）
  spotMarginRatio: string // 现货资金市值比（百分比，如 3.45%）
  updateTime: string // 数据时间（如 2026-04-01 15:30:00）
}
const coinInfoMap = computed(() => [
  {
    key: 'contractMaxInflow',
    label: $t('community.contractMaxInflow'),
    change: true
  },
  {
    key: 'spotMaxInflow',
    label: $t('community.spotMaxInflow'),
    change: true
  },
  {
    key: 'contractMarginRatio',
    label: $t('community.contractMarginRatio'),
    percent: true
  },
  {
    key: 'spotMarginRatio',
    label: $t('community.spotMarginRatio'),
    percent: true
  },
  {
    key: 'updateTime',
    label: $t('community.updateTime'),
    time: true
  }
])
const communityStore = useCommunityStore()
const coinInfo = ref<CoinInfo | null>(null)
const { send, loading, abort } = useRequest(() => api_getCoinInfo(communityStore.coinInfoCard.vsTokenId), {
  immediate: false,
  initialData: () => ({
    contractMaxInflow: 2.32,
    spotMaxInflow: -1.23,
    contractMarginRatio: 3.45,
    spotMarginRatio: 1.23,
    updateTime: '2026-04-01 15:30:00'
  })
}).onSuccess((res: any) => {
  coinInfo.value = res.data as CoinInfo
})
const { cancelHideCoinInfoCard, hideCoinInfoCardNow } = useCoinMention()

const coinInfoCardStyle = computed(() => ({
  left: `${communityStore.coinInfoCard.position?.left ?? 0}px`,
  top: `${communityStore.coinInfoCard.position?.top ?? 0}px`
}))
watch(() => communityStore.coinInfoCard.show, newVal => {
  if (newVal) {
    send()
  } else {
    coinInfo.value = null
    loading.value && abort()
  }
})
watch(() => communityStore.coinInfoCard.vsTokenId, newVal => {
  if (newVal) {
    send()
  } else {
    coinInfo.value = null
    loading.value && abort()
  }
})
</script>

<template>
  <Transition name="coin-info-card">
    <div
      v-if="communityStore.coinInfoCard.show"
      :class="COIN_INFO_POPOVER_CLASS"
      class="coin-info-inner"
      :style="coinInfoCardStyle"
      @mouseenter="cancelHideCoinInfoCard"
      @mouseleave="hideCoinInfoCardNow"
    >
      <template v-if="loading">
        <div class="coin-info">
          <div class="w-full flex gap-8px items-center">
            <Skeleton.Circle size="32" />
            <Skeleton.Paragraph :row="2" font="text-caption-1b" class="w-280px" />
          </div>
          <Skeleton.Paragraph :row="5" font="text-caption-1b" class="w-full" />
        </div>
      </template>
      <template v-else>
        <div class="coin-info">
          <div class="flex justify-between items-center gap-32px mb-16px">
            <div class="flex items-center gap-8px">
              <img class="coin-img" :src="coinInfo?.icon" alt="">
              <div class="flex flex-col">
                <span class="text-body-3b color-text-950">{{ coinInfo?.symbol }}</span>
                <span class="text-caption-1 color-text-500">{{ coinInfo?.name }}</span>
              </div>
            </div>
            <div class="flex flex-col items-end">
              <span class="text-caption-1b color-text-950">${{ $b(coinInfo?.price ?? 0).toPrice() }}</span>
              <PercentChange :percent="coinInfo?.percentChange24h ?? 0" />
            </div>
          </div>
          <div>
            <div v-for="item in coinInfoMap" :key="item.key" class="flex justify-between items-center gap-32px mb-16px">
              <span class="text-caption-1 color-text-500">{{ item.label }}</span>
              <span v-if="item.change" class="text-caption-1 color-text-950">
                <RenderNumberChange :number="coinInfo?.[item.key as keyof CoinInfo] || 0" />
              </span>
              <span v-else-if="item.percent" class="text-caption-1 color-text-950">
                <RenderPercent :percent="coinInfo?.[item.key as keyof CoinInfo] || 0" />
              </span>
              <span v-else-if="item.time" class="text-caption-1 color-text-950">
                {{ dayjs(coinInfo?.[item.key as keyof CoinInfo] || dayjs()).format('YYYY-MM-DD HH:mm:ss') }}
              </span>
              <span v-else class="text-caption-1 color-text-950">{{ coinInfo?.[item.key as keyof CoinInfo] || '--' }}</span>
            </div>
          </div>
        </div>
      </template>
    </div>
  </Transition>
</template>

<style scoped lang="less">
.coin-info-inner {
  position: absolute;
  z-index: 1000;
}

.coin-info {
  min-width: 320px;
  padding: 12px 16px;
  background-color: var(--v-bg-000);
  border: 1px solid var(--v-border-200);
  .coin-img {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    object-fit: cover;
    object-position: center;
  }
}

.coin-info-card-enter-active,
.coin-info-card-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.coin-info-card-enter-from,
.coin-info-card-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
