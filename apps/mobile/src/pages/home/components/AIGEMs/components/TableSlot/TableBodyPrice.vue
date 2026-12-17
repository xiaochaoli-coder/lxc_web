<script setup lang="ts">
import { $b } from '@/utils'

interface Props {
  data: any
  bottomFieldKey: string
}

const props = defineProps<Props>()
</script>

<template>
  <view class="text-align-end">
    <view class="text-body-3b color-text-950">
      ${{ $b(props.data.price).toPrice() }}
    </view>
    <view class="mt-8rpx text-caption-2 color-text-500">
      ${{ $b(props.data[props.bottomFieldKey]).toPrice() }}
    </view>
  </view>
</template>

<style scoped lang="less">

</style>
