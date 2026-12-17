<script setup lang="ts">
// import type { ToggleButtonIconOption } from '@/components/ToggleButton/types'
// import { FadeTransition } from '@/components/Transition'
// import Chart from '@/pages/home/components/AIGEMs/components/Expand/Chart.vue'
import RiskList from '@/pages/home/components/AIGEMs/components/Expand/RiskList.vue'

interface Props {
  data: any
}

const props = withDefaults(defineProps<Props>(), {

})

// const options: Array<ToggleButtonIconOption> = [
//   {
//     icon: 'GraphIncrease',
//     value: 'chart'
//   },
//   {
//     icon: 'HandHeld',
//     value: 'list'
//   }
// ]
//
// const current = ref<typeof options[number]['value']>('chart')
</script>

<template>
  <view class="expand">
    <!--    <view class="flex flex-items-center flex-justify-between text-caption-1"> -->
    <!--      <view>{{ $t('common.beginPrice') }}</view> -->
    <!--      <view>{{ $b(props.data.beginPrice).toPrice() }}</view> -->
    <!--    </view> -->
    <!--    <view class="mt-24rpx flex flex-items-center flex-justify-between text-caption-1"> -->
    <!--      <view>{{ $t('common.endPrice') }}</view> -->
    <!--      <view>{{ $b(props.data.endPrice).toPrice() }}</view> -->
    <!--    </view> -->
    <!--    <view class="mt-24rpx flex flex-items-center flex-justify-between text-caption-1b"> -->
    <!--      <view>{{ $t('route.AITrackingHistory') }}</view> -->
    <!--      <v-toggle-button v-model="current" :options="options" /> -->
    <!--    </view> -->
    <view class="container">
      <!--      <FadeTransition> -->
      <!--        <Chart v-if="current === 'chart'" :data="props.data" :delay="300" /> -->
      <!--        <RiskList v-else-if="current === 'list'" :data="props.data" /> -->
      <!--      </FadeTransition> -->
      <RiskList :data="props.data" />
    </view>
  </view>
</template>

<style scoped lang="less">
.expand {
  padding: 24rpx;
  height: 100%;
  display: flex;
  flex-direction: column;

  .container {
    margin-top: 32rpx;
    flex: 1;
    overflow: hidden;
  }
}
</style>
