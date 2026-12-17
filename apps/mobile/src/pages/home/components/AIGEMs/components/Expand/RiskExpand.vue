<script setup lang="ts">
import { UserRole } from '@valulu/enums'
import { useTrackingStore } from '@/stores/tracking'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
// import type { ToggleButtonIconOption } from '@/components/ToggleButton/types'
// import { FadeTransition } from '@/components/Transition'
// import Chart from './Chart.vue'
import RiskList from './RiskList.vue'

interface Props {
  data: any
  history?: boolean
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

const router = useRouter()

function handleToLogin() {
  router.push('/pages/login/login')
}

function handleToVIP() {
  router.push('/pages/vip/index')
}

const userStore = useUserStore()
const trackingStore = useTrackingStore()
</script>

<template>
  <view class="expand">
    <!--    <view class="flex flex-items-center flex-justify-between text-caption-1"> -->
    <!--      <view>{{ $t('common.maxGain') }}</view> -->
    <!--      <RenderPercentChange :percent="data.gains" type="gain" /> -->
    <!--    </view> -->
    <!--    <view class="mt-24rpx flex flex-items-center flex-justify-between text-caption-1"> -->
    <!--      <view>{{ $t('common.maxLoss') }}</view> -->
    <!--      <RenderPercentChange :percent="data.decline" type="loss" /> -->
    <!--    </view> -->
    <!--    <view class="mt-24rpx flex flex-items-center flex-justify-between text-caption-1b"> -->
    <!--      <view>{{ $t('route.AITrackingHistory') }}</view> -->
    <!--      &lt;!&ndash;      <v-toggle-button v-model="current" :options="options" /> &ndash;&gt; -->
    <!--    </view> -->
    <!--    <view class="mt-32rpx container"> -->
    <!--      &lt;!&ndash;      <FadeTransition> &ndash;&gt; -->
    <!--      &lt;!&ndash;        <Chart v-if="current === 'chart'" :data="props.data" :delay="300" /> &ndash;&gt; -->
    <!--      &lt;!&ndash;        <RiskList v-else-if="current === 'list'" :data="props.data" /> &ndash;&gt; -->
    <!--      &lt;!&ndash;      </FadeTransition> &ndash;&gt; -->
    <!--      <RiskList :data="props.data" /> -->
    <!--    </view> -->
    <template v-if="!trackingStore.isTracking(props.data.keyword.toString()) && !props.history">
      <view v-if="userStore.userRole === UserRole.ANONYMOUS" class="tip text-caption-2 color-text-600">
        <text>{{ $t('AIGEMs.expandUpgradeVIPTip0') }}</text>
        <text class="color-text-brand-1 cursor-pointer" @click="handleToLogin">
          {{ $t('common.goToLogin') }}
        </text>
      </view>
      <view v-else-if="userStore.userRole === UserRole.REGULAR" class="tip text-caption-2 color-text-600">
        <text>{{ $t('AIGEMs.expandUpgradeVIPTip1') }}</text>
        <text class="color-text-brand-1 cursor-pointer" @click="handleToVIP">
          {{ $t('vip.upgradeToPro') }}
        </text>
      </view>
      <view v-else-if="userStore.userRole === UserRole.VIP" class="tip text-caption-2 color-text-600">
        <text>{{ $t('AIGEMs.expandUpgradeVIPTip2') }}</text>
        <text class="color-text-brand-1 cursor-pointer" @click="handleToVIP">
          {{ $t('vip.upgradeToPro') }}
        </text>
      </view>
    </template>
    <view class="mt-32rpx container">
      <!--      <FadeTransition> -->
      <!--        <Chart v-if="current === 'chart'" :data="props.data" :delay="300" /> -->
      <!--        <RiskList v-else-if="current === 'list'" :data="props.data" /> -->
      <!--      </FadeTransition> -->
      <RiskList :data="props.data" :history="props.history" />
    </view>
  </view>
</template>

<style scoped lang="less">
.expand {
  padding: 24rpx;
  height: 100%;
  display: flex;
  flex-direction: column;

  .tip {
    width: fit-content;
    padding: 16rpx;
    background: var(--v-bg-brand-1-light);
  }

  .container {
    flex: 1;
    overflow: hidden;
  }
}
</style>
