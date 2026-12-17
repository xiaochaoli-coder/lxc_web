<script setup lang="tsx">
import dayjs from 'dayjs'
import AIScore from '@/components/AIScore'
import TradePopup from '@/components/TradePopup'
import { UniText, UniView } from '@/components/TsxHelper'
import { useAppStore } from '@/stores/app'
import { $b } from '@/utils'
import CardMessage from './CardMessage.vue'
import MessagePopup from './MessagePopup.vue'
import Symbol from './Symbol.vue'

interface Props {
  data: any
  type: 'longInflowAlert' | 'long' | 'short'
}
const props = defineProps<Props>()
const appStore = useAppStore()
const messagePopupRef = useTemplateRef<InstanceType<typeof MessagePopup>>('messagePopupRef')
const tradePopupRef = useTemplateRef<InstanceType<typeof TradePopup>>('tradePopupRef')
const messageType = computed(() => {
  return props.type === 'longInflowAlert' ? 'alert' : 'risk'
})
const priceTrend = computed(() => {
  if (props.type === 'short') {
    return {
      color: appStore.semanticColor.state.error['500'],
      text: `-${$b(props.data.decline).toNumber().toFixed(2)}%`
    }
  } else {
    return {
      color: appStore.semanticColor.state.success['500'],
      text: `+${$b(props.data.gains).toNumber().toFixed(2)}%`
    }
  }
})
const keyTextMap = computed(() => {
  return {
    beginTime: $t('common.initialAlertTime'),
    beginPrice: $t('common.markPrice'),
    bullishRatio: $t('common.bullishSentiment'),
    score: $t('common.AIScore'),
    grade: $t('AIGEMs.riskLevel')
  }
})
function renderBeginTime(data: any) {
  const time = dayjs(data.beginTime).format('MM-DD HH:mm') || '--'
  return <UniText class="text-body-3b color-text-950">{time}</UniText>
}
function renderBeginPrice(data: any) {
  const price = `$${$b(data.beginPrice || data.oldPrice).toPrice() || '--'}`
  return <UniText class="text-body-3b color-text-950">{price}</UniText>
}
function renderBullishRatio(data: any) {
  if (!Number(data.bullishRatio) && data.bullishRatio !== 0) return '--'
  const percent = $b(data.bullishRatio).times(100)
  const number = percent.abs().toFixed(2)
  if (percent.gte(50)) {
    return (
      <UniView class="text-body-3b color-state-success-500 flex items-center gap-8rpx">
        <UniText>{`${number}%`}</UniText>
        <v-svg-icon icon="GraphArrowIncrease" size="48rpx" color={appStore.semanticColor.state.success['500']} />
      </UniView>
    )
  }
  return (
    <UniView class="text-body-3b color-state-error-500 flex items-center gap-8rpx">
      <UniText>{`${number}%`}</UniText>
      <v-svg-icon icon="GraphArrowDecrease" size="48rpx" color={appStore.semanticColor.state.error['500']} />
    </UniView>
  )
}
function renderTotalScore(data: any) {
  return data.score ? <AIScore score={data.score} /> : '--'
}
function renderTotalScoreLevel(data: any) {
  return data.score ? <AIScore score={data.score} level={data.grade} /> : '--'
}
const contentKeys = computed(() => {
  const baseKeys = [
    {
      key: 'beginTime',
      render: () => renderBeginTime(props.data)
    },
    {
      key: 'beginPrice',
      render: () => renderBeginPrice(props.data)
    }
  ]
  switch (props.type) {
    case 'longInflowAlert':
      return [...baseKeys, {
        key: 'bullishRatio',
        render: () => renderBullishRatio(props.data)
      }]
    case 'long':
      return [...baseKeys, {
        key: 'score,grade',
        render: () => renderTotalScoreLevel(props.data)
      }]
    case 'short':
      return [...baseKeys, {
        key: 'score',
        render: () => renderTotalScore(props.data)
      }]
  }
  return baseKeys
})
const router = useRouter()
function handleToAITracking() {
  messagePopupRef.value?.open(messageType.value, props.data)
}
function handleToTokenDetail() {
  router.push({
    path: '/pages/token/index',
    query: {
      keyword: props.data.keyword
    }
  })
}

function handleTrade() {
  tradePopupRef.value?.open({ vsTokenId: props.data.keyword || null })
}
</script>

<template>
  <view class="card-wrapper flex flex-col p-16rpx">
    <view class="card-header flex items-center justify-between mb-24rpx" @click="handleToTokenDetail">
      <Symbol :data="data" />
      <view class="card-header-preview flex flex-col items-end gap-4rpx">
        <text class="text-body-3b color-text-950">
          ${{ $b(data.price).toPrice() || '--' }}
        </text>
        <text class="text-caption-2" :style="{ color: priceTrend.color }">
          {{ priceTrend.text || '--' }}
        </text>
      </view>
    </view>
    <view class="card-content flex items-center justify-between mb-16rpx" @click="handleToTokenDetail">
      <template v-for="item in contentKeys" :key="item.key">
        <view class="card-content-item flex flex-col items-start gap-16rpx">
          <text class="text-caption-2 color-text-950">
            <template v-if="item.key.includes(',')">
              {{ item.key.split(',').map(key => keyTextMap[key as keyof typeof keyTextMap]).join('|') }}
            </template>
            <template v-else>
              {{ keyTextMap[item.key as keyof typeof keyTextMap] }}
            </template>
          </text>
          <component :is="item.render" />
        </view>
      </template>
    </view>
    <view v-if="data.latestMessage" class="card-footer" @click.stop="handleToAITracking">
      <CardMessage :message="data.latestMessage" :type="messageType" />
    </view>
    <wd-button class="mt-16rpx" block variant="plain" @click="handleTrade">
      去交易
    </wd-button>
    <MessagePopup ref="messagePopupRef" :type="messageType" :data="data" />
    <TradePopup ref="tradePopupRef" />
  </view>
</template>

<style scoped lang="less">
.card-wrapper {
  border: 1px solid var(--v-border-100);
  background-color: var(--v-bg-000);
  .card-content {
    .card-content-item {
      flex: 1;
      padding: 16rpx;
      background-color: var(--v-bg-50);
    }
  }
  .card-footer {
    background-color: var(--v-bg-50);
    padding: 16rpx;
  }
}
</style>
