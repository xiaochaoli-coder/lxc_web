<script lang="ts" setup>
import type { ActivityMilestone } from '@valulu/api/activityCenter'
import type { ActivityProgressView } from '../utils/progress'
import { useAppStore } from '@/stores/app'
import { completedFillPercent, interpolateEqualSpacingPosition } from '../utils/progress'

const props = defineProps<{
  progress: ActivityProgressView
  totalVolumeUsdt: number
  /** 当前身份对应的常规档基础奖励点数 */
  baseRewardCredit: number
}>()

const appStore = useAppStore()

/** 节点区相对轨道的起止百分比（左侧留给 0；右侧留白表示后续还有） */
const NODE_START_PERCENT = 12
const NODE_END_PERCENT = 95

function formatUsdt(value: number) {
  return `${$b(value).toFormat(0)} U`
}

function milestoneHoverText(milestone: ActivityMilestone) {
  if (milestone.rewardType === 'SVIP_VOUCHER')
    return $t('benefit.milestoneSvipExtra', { n: milestone.rewardDurationDays ?? 0 })
  return $t('benefit.milestoneCreditExtra', { n: milestone.rewardAmount ?? 0 })
}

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
</script>

<template>
  <div class="progress-track">
    <div class="flex items-center gap-8px mb-8px">
      <span class="text-caption-1b color-text-600">{{ $t('benefit.nextRewardProgress') }}</span>
      <span class="text-caption-1b color-text-brand-1">{{ Math.round(progress.progressPercent) }}%</span>
    </div>

    <div class="progress-track__canvas relative w-full">
      <!-- 轨道 -->
      <div class="progress-track__bar absolute left-0 right-0 overflow-hidden rounded-4px">
        <div class="progress-track__bar-bg absolute inset-0" />
        <div
          class="progress-track__bar-green absolute top-0 left-0 h-full rounded-l-4px"
          :style="{ width: `${greenWidth}%` }"
        />
        <div
          class="progress-track__bar-blue absolute top-0 h-full"
          :style="{ left: `${greenWidth}%`, width: `${blueWidth}%` }"
        />
      </div>

      <!-- 当前进度气泡 + 节点 -->
      <div
        v-if="showCurrentMarker"
        class="progress-track__current-wrap absolute"
        :style="{ left: `${currentLeftPercent}%` }"
      >
        <div class="progress-track__bubble text-caption-3b color-text-static-0">
          {{ Math.round(progress.progressPercent) }}%
        </div>
        <div class="progress-track__current" />
      </div>

      <div
        v-for="(node, index) in progress.displayNodes"
        :key="`${node.thresholdUsdt}-${node.isMilestone}`"
        class="progress-track__node absolute"
        :style="{ left: nodeLeft(index) }"
      >
        <v-svg-icon
          v-if="node.completed"
          icon="CheckCircleSucess"
          size="24px"
          :fixed-color="false"
          :color="[successColor, appStore.semanticColor.static.white]"
        />
        <div
          v-else-if="node.isUpcoming"
          class="progress-track__ring progress-track__ring--upcoming"
        />
        <div
          v-else
          class="progress-track__ring progress-track__ring--pending"
        />

        <span
          class="progress-track__label text-caption-2b"
          :class="{
            'color-text-success': node.completed,
            'color-text-950': !node.completed && node.isUpcoming,
            'color-text-400': !node.completed && !node.isUpcoming,
          }"
        >
          {{ formatUsdt(node.thresholdUsdt) }}
        </span>

        <div class="progress-track__reward flex items-center justify-center gap-4px">
          <t-tooltip
            v-if="node.isMilestone && node.milestone"
            placement="top"
            :content="milestoneHoverText(node.milestone)"
          >
            <div class="progress-track__gift flex items-center justify-center shrink-0">
              <v-svg-icon
                icon="Gift"
                size="16px"
                :color="appStore.semanticColor.icon['brand-1']"
              />
            </div>
          </t-tooltip>
          <span class="text-caption-2b color-text-brand-1 whitespace-nowrap">
            {{ $t('benefit.nodeBaseReward', { n: baseRewardCredit }) }}
          </span>
        </div>
      </div>

      <div class="progress-track__row-labels absolute">
        <span class="progress-track__row-label text-caption-2 color-text-500">
          {{ $t('benefit.tradeVolume') }}
        </span>
        <span class="progress-track__row-label text-caption-2 color-text-500">
          {{ $t('benefit.reward') }}
        </span>
      </div>

      <span class="progress-track__zero text-caption-2b color-text-400 absolute">
        0
      </span>
    </div>
  </div>
</template>

<style scoped lang="less">
.progress-track {
  &__canvas {
    height: 112px;
    padding-top: 32px;
  }

  &__bar {
    top: 48px;
    height: 6px;
  }

  &__bar-bg {
    background: var(--v-border-200);
  }

  &__bar-green {
    background: var(--v-state-success-500, #1fc16b);
    transition: width 0.3s ease;
  }

  &__bar-blue {
    background: var(--v-text-brand-1);
    transition:
      left 0.3s ease,
      width 0.3s ease;
  }

  &__current-wrap {
    top: 16px;
    transform: translateX(-50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    z-index: 3;
  }

  &__bubble {
    position: relative;
    background: var(--v-text-brand-1);
    padding: 2px 8px;
    border-radius: 4px;
    white-space: nowrap;
    margin-bottom: 8px;

    &::after {
      content: '';
      position: absolute;
      left: 50%;
      bottom: -4px;
      transform: translateX(-50%);
      border-left: 4px solid transparent;
      border-right: 4px solid transparent;
      border-top: 4px solid var(--v-text-brand-1);
    }
  }

  &__node {
    top: 40px;
    transform: translateX(-50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    z-index: 1;
  }

  &__gift {
    width: 24px;
    height: 24px;
    border-radius: 32px;
    background: var(--v-bg-brand-1-light);
    cursor: pointer;
  }

  &__ring {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: var(--v-bg-000);
    border: 2px solid transparent;
    box-sizing: border-box;
    margin-bottom: 4px;

    &--upcoming {
      border-color: var(--v-text-brand-1);
    }

    &--pending {
      border-color: var(--v-text-300);
      margin-top: 1px;
    }
  }

  &__current {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    border: 2px solid var(--v-text-brand-1);
    background: var(--v-bg-000);
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    bottom: 1px;

    &::after {
      content: '';
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--v-text-brand-1);
    }
  }

  &__label {
    margin-top: 4px;
    white-space: nowrap;
  }

  &__reward {
    margin-top: 4px;
    &:has(.progress-track__gift) {
      margin-top: 0;
    }
  }

  &__zero {
    left: 0;
    top: 56px;
  }

  &__row-labels {
    top: 72px;
    left: 0;
    display: flex;
    flex-direction: column;
  }

  &__row-label {
    white-space: nowrap;
  }
}

.color-text-success {
  color: var(--v-state-success-500, #1fc16b);
}
</style>
