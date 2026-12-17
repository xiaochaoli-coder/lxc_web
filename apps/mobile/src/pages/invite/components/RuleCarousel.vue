<script setup lang="ts">
import { $t } from '@/utils'

interface Props {
  showApiTradeTab: boolean
  showFriendTradeTab: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  openRules: []
}>()

const current = ref(0)

interface CarouselSlide {
  key: string
  image: string
  imageWidth: string
  imageHeight: string
  title: string
  desc: string
  showRules: boolean
}

const slides = computed<CarouselSlide[]>(() => [
  {
    key: 'subscription',
    image: '/static/images/invite/carousel-subscription.png',
    imageWidth: '84rpx',
    imageHeight: '80rpx',
    title: $t('user.inviteCarouselSubscriptionTitle'),
    desc: $t('user.inviteCarouselSubscriptionDesc'),
    showRules: true
  },
  {
    key: 'friendTrade',
    image: '/static/images/invite/carousel-friend-trade.png',
    imageWidth: '124rpx',
    imageHeight: '84rpx',
    title: $t('route.FriendTrade'),
    desc: $t('user.inviteCarouselFriendTradeDesc'),
    showRules: false
  },
  {
    key: 'apiTrade',
    image: '/static/images/invite/carousel-api-trade.png',
    imageWidth: '128rpx',
    imageHeight: '84rpx',
    title: $t('user.tradeRebate'),
    desc: $t('user.inviteCarouselApiTradeDesc'),
    showRules: false
  }
].filter(slide => {
  if (slide.key === 'friendTrade')
    return props.showFriendTradeTab
  if (slide.key === 'apiTrade')
    return props.showApiTradeTab
  return true
}))

watch(slides, (list: any) => {
  if (current.value >= list.length)
    current.value = 0
})

const currentSlide = computed(() => slides.value[current.value] ?? slides.value[0])

function handleOpenRules() {
  emit('openRules')
}
</script>

<template>
  <view class="rule-carousel">
    <wd-swiper
      v-model:current="current"
      :list="slides as any"
      :indicator="false"
      :autoplay="true"
      :interval="3000"
      height="232rpx"
    >
      <template #default="{ item }">
        <view class="rule-carousel__item">
          <image
            class="rule-carousel__image"
            :src="(item as CarouselSlide).image"
            :style="{ width: (item as CarouselSlide).imageWidth, height: (item as CarouselSlide).imageHeight }"
            mode="aspectFit"
          />
          <view class="rule-carousel__content">
            <view class="flex flex-col gap-8rpx min-w-0 flex-1">
              <text class="text-body-3b color-text-950">
                {{ (item as CarouselSlide).title }}
              </text>
              <text class="text-caption-1 color-text-600">
                {{ (item as CarouselSlide).desc }}
              </text>
            </view>
            <text v-if="slides.length > 1" class="rule-carousel__index text-caption-2 color-text-950">
              {{ current + 1 }}<text class="color-text-500">
                /{{ slides.length }}
              </text>
            </text>
          </view>
        </view>
      </template>
    </wd-swiper>
    <view
      v-if="currentSlide.showRules"
      class="rule-carousel__rules"
      @click.stop="handleOpenRules"
    >
      <text class="text-caption-2 color-text-brand-1">
        {{ $t('user.rulesDescription') }}
      </text>
    </view>
  </view>
</template>

<style scoped lang="less">
.rule-carousel {
  position: relative;
  background: var(--v-bg-50);

  :deep(.wd-swiper) {
    background: transparent;
  }

  &__item {
    display: flex;
    align-items: center;
    gap: 32rpx;
    height: 100%;
    padding: 48rpx 32rpx;
    box-sizing: border-box;
  }

  &__image {
    flex-shrink: 0;
  }

  &__content {
    display: flex;
    flex: 1;
    min-width: 0;
    align-items: flex-end;
    gap: 8rpx;
  }

  &__index {
    flex-shrink: 0;
    line-height: 32rpx;
  }

  &__rules {
    position: absolute;
    top: 32rpx;
    right: 0;
    z-index: 2;
    padding: 8rpx 16rpx 8rpx 24rpx;
    background: var(--v-state-brand-1-75);
    border-radius: 24rpx 0 0 24rpx;
  }
}
</style>
