<script setup lang="ts">
import { theme } from '@valulu/color'
import Mock from 'mockjs'
import { SkeletonCircle } from '@/components/Skeleton'
import { useAppStore } from '@/stores/app'
import { isApp } from '@/utils/platform'
import ImageCache from './imageCache'

defineOptions({ name: 'CoinImage' })

const props = withDefaults(defineProps<Props>(), {
  alpha: false,
  src: '',
  cache: true
})

interface Props {
  src?: string | symbol
  size: number | string
  alpha?: boolean
  cache?: boolean
}

const size = computed(() => {
  if (typeof props.size === 'number' || /^\d*$/.test(props.size)) {
    return `${props.size}rpx`
  } else {
    return props.size
  }
})

const appStore = useAppStore()

const cacheSrc = ref<string | symbol>('')

watch(() => props.src, async value => {
  if (isApp && props.cache && typeof value === 'string') {
    const localUrl = await ImageCache.getCache(value)
    if (localUrl) {
      // 存在缓存，直接用本地图片地址
      cacheSrc.value = localUrl
    } else {
      // 不存在缓存，用网络地址
      cacheSrc.value = value
      // 并且设置缓存
      ImageCache.setCache(value)
    }
  } else {
    cacheSrc.value = value
  }
}, { immediate: true })

const colorMap = Object.keys(theme.light.state)

function getMockCoin() {
  const randomColor = colorMap[Mock.Random.integer(0, colorMap.length - 1)]
  return {
    width: size.value,
    height: size.value,
    background: (appStore.semanticColor.state as unknown as any)[randomColor]!['300']
  }
}
</script>

<template>
  <view class="coin-image">
    <view
      v-if="typeof cacheSrc === 'symbol'"
      :style="getMockCoin()"
      class="mock"
    >
      V
    </view>
    <wd-img v-else-if="typeof cacheSrc === 'string' && cacheSrc" :src="cacheSrc" round :width="size" :height="size">
      <template #error>
        <v-svg-icon
          icon="CoinIcon"
          :color="{
            '#EDEEEF': appStore.semanticColor.icon['200'],
            '#C0C4CC': appStore.semanticColor.icon['800'],
          }"
          :size="size"
        />
      </template>
      <template #loading>
        <SkeletonCircle :size="props.size" />
      </template>
    </wd-img>
    <v-svg-icon
      v-else
      icon="CoinIcon"
      :color="{
        '#EDEEEF': appStore.semanticColor.icon['200'],
        '#C0C4CC': appStore.semanticColor.icon['800'],
      }"
      :size="size"
    />
    <v-svg-icon
      v-if="props.alpha"
      class="alpha"
      icon="α"
      :color="{
        '#FFFFFF': appStore.semanticColor.icon['000'],
        '#6D45E5': appStore.semanticColor.state['brand-3']['500'],
      }"
      size="28"
    />
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.mock {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: var(--v-text-static-0);
  .text-body-3b();
}

.coin-image {
  position: relative;
  font-size: 0;
  line-height: 0;

  .alpha {
    position: absolute;
    right: -4rpx;
    bottom: -4rpx;
  }
}
</style>
