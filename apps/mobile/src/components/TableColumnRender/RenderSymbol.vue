<script setup lang="ts">
import Color from 'color'
import CoinImage from '@/components/CoinImage'
import { useAppStore } from '@/stores/app'

interface Props {
  src: string | symbol
  symbol?: string
  alpha?: boolean
  fomo?: boolean
  fomoEscalation?: boolean
}

const props = defineProps<Props>()

const appStore = useAppStore()

const alphaStyle = computed(() => {
  const color1 = Color(appStore.semanticColor.state.yellow['300']).alpha(0.64).toString()
  const color2 = Color(appStore.semanticColor.state.yellow['100']).alpha(0.64).toString()
  const color3 = Color(appStore.semanticColor.state.yellow['100']).alpha(0).toString()
  return {
    color: appStore.semanticColor.state.yellow['600'],
    backgroundImage: `linear-gradient(to right, ${color1} 0%, ${color2} 75%, ${color3} 100%)`
  }
})
</script>

<template>
  <view class="render-symbol">
    <CoinImage :src="props.src" size="64" />
    <view class="max-w-100rpx ml-16rpx text-caption-1b overflow-hidden text-ellipsis" :class="props.fomoEscalation && 'color-state-warning-500'">
      {{ props.symbol || '--' }}
    </view>
    <image v-if="props.fomo" class="ml-8rpx w-32rpx h-32rpx" src="/static/images/common/fomo.png" />
    <view v-if="props.alpha" class="alpha text-caption-3" :style="alphaStyle">
      Alpha
    </view>
  </view>
</template>

<style scoped lang="less">
.render-symbol {
  display: flex;
  align-items: center;
  position: relative;

  .alpha {
    position: absolute;
    top: 6rpx;
    left: 0;
    transform: translateY(-100%);
    width: 100rpx;
    height: 28rpx;
    display: flex;
    align-items: center;
    padding-left: 8rpx;
  }
}
</style>
