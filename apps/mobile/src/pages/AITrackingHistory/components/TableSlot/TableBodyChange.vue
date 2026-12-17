<script setup lang="ts">
import { RenderPercentChange } from '@/components/TableColumnRender'

interface Props {
  data: any
}

const props = defineProps<Props>()
</script>

<template>
  <view class="text-align-end text-caption-1">
    <view>
      <RenderPercentChange type="gain" :percent="props.data.gains" />
    </view>
    <view class="mt-8rpx">
      <RenderPercentChange type="loss" :percent="props.data.decline" />
    </view>
  </view>
</template>

<style scoped lang="less">

</style>
