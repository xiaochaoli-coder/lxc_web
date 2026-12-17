<script setup lang="ts">
import SvgIconLib from '@valulu/svg-library'
import { useAppStore } from '@/stores/app'

const props = withDefaults(
  defineProps<{
    width?: number
    opacity?: number
    watermarkStyle?: string
  }>(),
  {
    opacity: 0.1
  }
)
const appStore = useAppStore()

const svgRaw = computed(() => (SvgIconLib.icons.Watermark[0] as string).replace('#000000', appStore.semanticColor.icon['950']))

const svgDataUrl = computed(() => {
  return `data:image/svg+xml,${encodeURIComponent(svgRaw.value)}`
})

const imageStyles = computed(() => ({
  width: props.width || `${(260 / 375) * 100}%`,
  opacity: props.opacity
}))
</script>

<template>
  <view class="watermark">
    <slot />
    <view :style="props.watermarkStyle" class="watermark_content">
      <image mode="widthFix" :src="svgDataUrl" :style="imageStyles" />
    </view>
  </view>
</template>

<style scoped lang="less">
.watermark {
  position: relative;

  &_content {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
    z-index: 1;
  }
}
</style>
