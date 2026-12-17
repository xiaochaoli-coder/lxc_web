<script setup lang="ts">
import type { DefineComponent } from 'vue'
import type { Time } from '@/components/TimeSelectPopup'
import { api_getTimeTradePage, api_getTradeUpdateDate } from '@valulu/api/trade'
import { CapitalFlow } from '@valulu/enums'
import SelectPopup from '@/components/SelectPopup'
import TagTabs from '@/components/TagTabs'
import { FadeTransition } from '@/components/Transition'
import UpdateTime from '@/components/UpdateTime'
import { useAppStore } from '@/stores/app'
import { formatTime } from '@/utils'
import WhaleFlowTableSource from './components/WhaleFlowTable.vue'

const WhaleFlowTable = WhaleFlowTableSource as DefineComponent<{
  type: CapitalFlow
  time: Time
}>

const appStore = useAppStore()

const time = ref<Time>('m5')
const times: Array<Time> = ['m5', 'm15', 'm30', 'H1', 'H2', 'H4', 'H8', 'H12', 'H24', 'D3', 'D7', 'D15', 'D30']
const timeOptions = computed(() => times.map(value => ({
  label: formatTime(value),
  value
})))

const spotFuturesOptions = computed(() => [
  { label: $t('route.Spot'), value: CapitalFlow.SPOT_AGGREGATION },
  { label: $t('route.Futures'), value: CapitalFlow.FUTURES_AGGREGATION }
])

const currentTab = ref<CapitalFlow>(CapitalFlow.SPOT_AGGREGATION)
const renderSet = reactive(new Set())

const whaleFlowTableRef = useTemplateRef<InstanceType<typeof WhaleFlowTable>>('whaleFlowTable')
const updateTimeRef = useTemplateRef<InstanceType<typeof UpdateTime>>('updateTime')

watchEffect(() => {
  renderSet.add(currentTab.value)
})

function refreshFn() {
  return api_getTradeUpdateDate({
    type: currentTab.value
  })
}

function onUpdateTimeReload() {
  whaleFlowTableRef.value?.reload()
}
</script>

<template>
  <view class="whale-flow">
    <view class="mt-16rpx flex items-center justify-between gap-16rpx">
      <TagTabs v-model="currentTab" :options="spotFuturesOptions" />
      <SelectPopup v-model="time" :options="timeOptions" :title="$t('AIGEMs.timePeriod')" :z-index="202">
        <template #activator="{ props: activatorProps, option }">
          <view v-bind="activatorProps" class="flex shrink-0 items-center gap-8rpx text-caption-2b color-text-950">
            <text class="whitespace-nowrap">
              {{ option?.label || $t('AIGEMs.timePeriod') }}
            </text>
            <v-svg-icon icon="TaillessLineArrowDown1" size="22rpx" :color="appStore.semanticColor.icon['500']" />
          </view>
        </template>
      </SelectPopup>
    </view>
    <UpdateTime
      ref="updateTime"
      class="mt-16rpx"
      :refresh-fn="refreshFn"
      :track-api="api_getTimeTradePage"
      auto
      @reload="onUpdateTimeReload"
    />
    <FadeTransition>
      <WhaleFlowTable
        v-if="renderSet.has(CapitalFlow.SPOT_AGGREGATION) && currentTab === CapitalFlow.SPOT_AGGREGATION"
        ref="whaleFlowTable"
        :type="CapitalFlow.SPOT_AGGREGATION"
        :time
        :update-time-ref="updateTimeRef"
      />
      <WhaleFlowTable
        v-else-if="renderSet.has(CapitalFlow.FUTURES_AGGREGATION) && currentTab === CapitalFlow.FUTURES_AGGREGATION"
        ref="whaleFlowTable"
        :type="CapitalFlow.FUTURES_AGGREGATION"
        :time
        :update-time-ref="updateTimeRef"
      />
    </FadeTransition>
  </view>
</template>

<style scoped lang="less">
.whale-flow {
  height: 100%;
  display: flex;
  flex-direction: column;
}
</style>
