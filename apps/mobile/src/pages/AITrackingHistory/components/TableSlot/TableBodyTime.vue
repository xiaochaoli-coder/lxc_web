<script setup lang="ts">
import { formateShortDate } from '@/utils'

interface Props {
  data: any
}

const props = defineProps<Props>()
</script>

<template>
  <view class="text-align-end text-caption-1">
    <view>
      {{ formateShortDate(props.data.beginTime) }}
    </view>
    <view class="mt-8rpx">
      {{ formateShortDate(props.data.endTime) }}
    </view>
  </view>
</template>

<style scoped lang="less">

</style>
