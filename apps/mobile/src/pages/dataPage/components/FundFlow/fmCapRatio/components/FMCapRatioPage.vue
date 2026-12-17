<script setup lang="ts">
import { api_getMaxInflowMarketCap } from '@valulu/api/trade'
import SelectPopup from '@/components/SelectPopup'
import TagTabs from '@/components/TagTabs'
import { FadeTransition } from '@/components/Transition'
import UpdateTime from '@/components/UpdateTime'
import { useAppStore } from '@/stores/app'
import { useFMCapRatio } from '../composables/useFMCapRatio'
import FMCapRatioTable from './FMCapRatioTable.vue'

const appStore = useAppStore()

const {
  tradeType,
  queryParams,
  ratio,
  tradeTypeOptions,
  timeOptions,
  ratioOptions,
  onRatioChange,
  onRatioClear,
  refreshFn
} = useFMCapRatio()

const renderSet = reactive(new Set<string | number>())
const fmCapRatioTableRef = useTemplateRef<InstanceType<typeof FMCapRatioTable>>('fmCapRatioTable')
const updateTimeRef = useTemplateRef<InstanceType<typeof UpdateTime>>('updateTime')

watchEffect(() => {
  renderSet.add(tradeType.value)
})

function onUpdateTimeReload() {
  fmCapRatioTableRef.value?.reload()
}
</script>

<template>
  <view class="fm-cap-ratio">
    <view class="mt-16rpx flex items-center justify-between gap-16rpx">
      <TagTabs v-model="tradeType" :options="tradeTypeOptions" />
      <view class="flex shrink-0 items-center gap-16rpx">
        <SelectPopup
          v-model="ratio"
          :options="ratioOptions"
          clearable
          :title="$t('AIGEMs.FMCRatioRange')"
          :z-index="202"
          @change="onRatioChange"
        >
          <template #activator="{ props: activatorProps, option }">
            <view v-bind="activatorProps" class="flex shrink-0 items-center gap-8rpx text-caption-2b color-text-950">
              <text class="whitespace-nowrap">
                {{ option?.label || $t('AIGEMs.FMCRatioRange') }}
              </text>
              <v-svg-icon
                v-if="ratio"
                icon="Delete1"
                size="22rpx"
                :color="appStore.semanticColor.icon['500']"
                @click.stop="onRatioClear"
              />
              <v-svg-icon icon="TaillessLineArrowDown1" size="22rpx" :color="appStore.semanticColor.icon['500']" />
            </view>
          </template>
        </SelectPopup>
        <SelectPopup v-model="queryParams.timeParticle" :options="timeOptions" :title="$t('AIGEMs.timePeriod')" :z-index="202">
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
    </view>

    <UpdateTime
      ref="updateTime"
      class="mt-16rpx"
      :refresh-fn="refreshFn"
      :track-api="api_getMaxInflowMarketCap"
      auto
      @reload="onUpdateTimeReload"
    />

    <FadeTransition>
      <FMCapRatioTable
        v-if="renderSet.has(tradeType)"
        ref="fmCapRatioTable"
        :type="tradeType"
        :query-params
        :update-time-ref="updateTimeRef"
      />
    </FadeTransition>
  </view>
</template>

<style scoped lang="less">
.fm-cap-ratio {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
</style>
