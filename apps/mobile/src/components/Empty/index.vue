<script setup lang="ts">
import { $t } from '@/utils/index'

interface Props {
  img: string
  imgWidth?: string | boolean
  tip?: string
}

const props = withDefaults(defineProps<Props>(), {
  img: '/static/images/common/empty.png',
  imgWidth: '360rpx'
})

const tipText = computed(() => {
  return props.tip || $t('common.noData')
})

const imgWidthStyle = computed(() => {
  if (props.imgWidth === false) return { width: '100%' }
  return { width: props.imgWidth as string }
})
</script>

<template>
  <view class="empty">
    <slot>
      <image class="w-100%" :style="imgWidthStyle" :src="props.img" mode="widthFix" />
      <slot name="tip">
        <view class="mt-64rpx color-text-500">
          {{ tipText }}
        </view>
      </slot>
    </slot>
  </view>
</template>

<style lang="scss" scoped>
.empty {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
</style>
