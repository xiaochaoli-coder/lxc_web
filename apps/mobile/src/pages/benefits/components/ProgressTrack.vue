<script lang="ts" setup>
import type { ActivityMilestone } from '@valulu/api/activityCenter'
import type { PlacementType } from '@wot-ui/ui/composables/usePopover'
import type { ActivityProgressView } from '../utils/progress'
import { useQueue } from '@wot-ui/ui'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import { formatProgressTick } from '../format'
import { completedFillPercent, interpolateEqualSpacingPosition } from '../utils/progress'

const props = defineProps<{
  progress: ActivityProgressView
  totalVolumeUsdt: number
  /** 当前身份对应的常规档基础奖励点数 */
  baseRewardCredit: number
}>()

const appStore = useAppStore()
const { closeOutside } = useQueue()

/** 与 PC 一致：节点区相对轨道的起止百分比（左侧留给 0；右侧留白表示后续还有） */
const NODE_START_PERCENT = 12
const NODE_END_PERCENT = 98

function nodeLeft(index: number) {
  const nodes = props.progress.displayNodes
  if (!nodes.length)
    return '0%'
  if (nodes.length === 1)
    return `${(NODE_START_PERCENT + NODE_END_PERCENT) / 2}%`
  const percent = NODE_START_PERCENT
    + (index / (nodes.length - 1)) * (NODE_END_PERCENT - NODE_START_PERCENT)
  return `${percent}%`
}

const currentLeftPercent = computed(() =>
  interpolateEqualSpacingPosition(
    props.totalVolumeUsdt,
    props.progress.displayNodes,
    { startPercent: NODE_START_PERCENT, endPercent: NODE_END_PERCENT }
  )
)

const greenWidth = computed(() =>
  completedFillPercent(props.progress.displayNodes, {
    startPercent: NODE_START_PERCENT,
    endPercent: NODE_END_PERCENT
  })
)

/** 夹紧到轨道可视范围，避免异常数据把色条撑出容器 */
const blueWidth = computed(() => {
  const width = currentLeftPercent.value - greenWidth.value
  if (width <= 0)
    return 0
  return Math.min(width, NODE_END_PERCENT - greenWidth.value)
})

const showCurrentMarker = computed(() => {
  const volume = Number(props.totalVolumeUsdt)
  if (!Number.isFinite(volume) || volume <= 0)
    return false
  return !props.progress.displayNodes.some(node => Number(node.thresholdUsdt) === volume)
})

const successColor = computed(() => appStore.semanticColor.state.success['500'])

function milestoneTooltipText(milestone: ActivityMilestone) {
  if (milestone.rewardType === 'SVIP_VOUCHER')
    return $t('benefit.milestoneSvipExtra', { n: milestone.rewardDurationDays ?? 0 })
  return $t('benefit.milestoneCreditExtra', { n: milestone.rewardAmount ?? 0 })
}

function nodeLeftPercent(index: number) {
  const nodes = props.progress.displayNodes
  if (!nodes.length)
    return 0
  if (nodes.length === 1)
    return (NODE_START_PERCENT + NODE_END_PERCENT) / 2
  return NODE_START_PERCENT + (index / (nodes.length - 1)) * (NODE_END_PERCENT - NODE_START_PERCENT)
}

/** 靠边节点改用 top-start / top-end，避免提示层超出屏幕被裁切 */
function milestoneTooltipPlacement(index: number): PlacementType {
  const percent = nodeLeftPercent(index)
  if (percent >= 72)
    return 'top-end'
  if (percent <= 28)
    return 'top-start'
  return 'top'
}
</script>

<template>
  <view class="progress-track" @click="closeOutside">
    <view class="flex items-center gap-8rpx mb-16rpx">
      <text class="text-body-3b color-text-950">
        {{ $t('benefit.tradeProgress') }}
      </text>
      <text class="text-body-3b color-text-brand-1">
        {{ Math.round(progress.progressPercent) }}%
      </text>
    </view>

    <view class="progress-track__canvas relative w-full">
      <!-- 轨道 -->
      <view class="progress-track__bar absolute left-0 right-0 overflow-hidden">
        <view class="progress-track__bar-bg absolute inset-0" />
        <view
          class="progress-track__bar-green absolute top-0 left-0 h-full"
          :style="{ width: `${greenWidth}%` }"
        />
        <view
          class="progress-track__bar-blue absolute top-0 h-full"
          :style="{ left: `${greenWidth}%`, width: `${blueWidth}%` }"
        />
      </view>

      <!-- 里程碑礼物图标：App 专属，展示在节点上方 -->
      <view
        v-for="(node, index) in progress.displayNodes"
        :key="`gift-${node.thresholdUsdt}`"
        class="progress-track__gift-wrap absolute"
        :class="{ 'progress-track__gift-wrap--visible': node.isMilestone }"
        :style="{ left: nodeLeft(index) }"
      >
        <view v-if="node.isMilestone && node.milestone" class="progress-track__gift flex items-center justify-center">
          <wd-tooltip
            :placement="milestoneTooltipPlacement(index)"
            custom-pop="progress-track__tooltip-pop"
            :visible-arrow="false"
            :content="milestoneTooltipText(node.milestone)"
          >
            <view class="progress-track__gift-trigger flex items-center justify-center">
              <v-svg-icon
                icon="Gift"
                size="32rpx"
                :color="appStore.semanticColor.icon['brand-1']"
              />
            </view>
          </wd-tooltip>
        </view>
      </view>

      <!-- 当前进度节点（App 不展示百分比气泡） -->
      <view
        v-if="showCurrentMarker"
        class="progress-track__current-wrap absolute"
        :style="{ left: `${currentLeftPercent}%` }"
      >
        <view class="progress-track__current" />
      </view>

      <!-- 节点圆环 / 完成态 -->
      <view
        v-for="(node, index) in progress.displayNodes"
        :key="`${node.thresholdUsdt}-${node.isMilestone}`"
        class="progress-track__node absolute"
        :style="{ left: nodeLeft(index) }"
      >
        <v-svg-icon
          v-if="node.completed"
          icon="CheckCircleSucess"
          size="40rpx"
          :fixed-color="false"
          :color="[successColor, appStore.semanticColor.static.white]"
        />
        <view
          v-else-if="node.isUpcoming"
          class="progress-track__ring progress-track__ring--upcoming"
        />
        <view
          v-else
          class="progress-track__ring progress-track__ring--pending"
        />
      </view>

      <!-- 刻度与奖励文案 -->
      <view
        v-for="(node, index) in progress.displayNodes"
        :key="`label-${node.thresholdUsdt}`"
        class="progress-track__label-wrap absolute"
        :style="{ left: nodeLeft(index) }"
      >
        <text
          class="progress-track__label text-caption-2b"
          :class="{
            'color-text-success': node.completed,
            'color-text-950': !node.completed && node.isUpcoming,
            'color-text-400': !node.completed && !node.isUpcoming,
          }"
        >
          {{ formatProgressTick(node.thresholdUsdt) }}
        </text>
        <text class="text-caption-2b color-text-brand-1 whitespace-nowrap">
          {{ `+${baseRewardCredit}` }}
        </text>
      </view>

      <text class="progress-track__zero text-caption-2b color-text-400 absolute">
        0
      </text>
    </view>
  </view>
</template>

<style scoped lang="less">
.progress-track {
  &__canvas {
    height: 224rpx;
    padding-top: 64rpx;
    overflow: visible;
  }

  &__bar {
    top: 96rpx;
    height: 4rpx;
    border-radius: 4rpx;
  }

  &__bar-bg {
    background: var(--v-border-200);
  }

  &__bar-green {
    background: var(--v-state-success-500, #1fc16b);
    border-radius: 4rpx 0 0 4rpx;
    transition: width 0.3s ease;
  }

  &__bar-blue {
    background: var(--v-text-brand-1);
    transition:
      left 0.3s ease,
      width 0.3s ease;
  }

  &__gift-wrap {
    top: 16rpx;
    transform: translateX(-50%);
    width: 48rpx;
    height: 48rpx;
    z-index: 4;
    visibility: hidden;
    pointer-events: none;

    &--visible {
      visibility: visible;
      pointer-events: auto;
    }
  }

  &__gift {
    width: 48rpx;
    height: 48rpx;
    border-radius: 32rpx;
    background: var(--v-bg-brand-1-light);
  }

  &__gift-trigger {
    width: 48rpx;
    height: 48rpx;
  }

  :deep(.wd-tooltip) {
    width: 48rpx;
    height: 48rpx;
  }

  :deep(.wd-tooltip__target) {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 48rpx;
    height: 48rpx;
  }

  :deep(.progress-track__tooltip-pop) {
    min-width: unset;
  }

  :deep(.progress-track__tooltip-pop .wd-tooltip__container) {
    max-width: calc(100vw - 64rpx);
  }

  &__current-wrap {
    top: 82rpx;
    transform: translateX(-50%);
    z-index: 3;
  }

  &__node {
    top: 80rpx;
    transform: translateX(-50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    z-index: 1;
  }

  &__ring {
    width: 32rpx;
    height: 32rpx;
    border-radius: 50%;
    background: var(--v-bg-000);
    border: 2px solid transparent;
    box-sizing: border-box;
    margin-top: 2rpx;

    &--upcoming {
      border-color: var(--v-text-brand-1);
    }

    &--pending {
      border-color: var(--v-text-300);
    }
  }

  &__current {
    width: 32rpx;
    height: 32rpx;
    border-radius: 50%;
    border: 2px solid var(--v-text-brand-1);
    background: var(--v-bg-000);
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: center;

    &::after {
      content: '';
      width: 12rpx;
      height: 12rpx;
      border-radius: 50%;
      background: var(--v-text-brand-1);
    }
  }

  &__label-wrap {
    top: 124rpx;
    transform: translateX(-50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    z-index: 1;
  }

  &__label {
    white-space: nowrap;
  }

  &__zero {
    left: 0;
    top: 124rpx;
    transform: none;
  }
}

.color-text-success {
  color: var(--v-state-success-500, #1fc16b);
}
</style>
