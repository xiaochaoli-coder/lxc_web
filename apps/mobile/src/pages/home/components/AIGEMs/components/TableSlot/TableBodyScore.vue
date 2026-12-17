<script setup lang="ts">
import AIScore from '@/components/AIScore'
import { formateShortDate } from '@/utils'

interface Props {
  data: any
  showLevel?: boolean
}

const props = defineProps<Props>()
</script>

<template>
  <view class="text-align-end">
    <AIScore class="flex-justify-end text-caption-1b" :score="props.data.score" :level="props.showLevel && props.data.grade" />
    <view class="mt-8rpx text-caption-1 color-text-500">
      {{ formateShortDate(props.data.date) }}
    </view>
  </view>
</template>

<style scoped lang="less">

</style>
