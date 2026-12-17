<script setup lang="ts">
import type { Mode, ValueClawPresetQuestionViewModel } from '../../types'
import { SkeletonText } from '@/components/Skeleton'
import { getValueClawChatModeHoverCssVars } from '../../chatConfig'
import ModeIcon from '../ModeIcon.vue'

interface Props {
  presetQuestions: ValueClawPresetQuestionViewModel[]
  loading: boolean
}

defineProps<Props>()

const emit = defineEmits<{
  useExample: [payload: { mode: Mode, text: string }]
}>()

const modeStyle = getValueClawChatModeHoverCssVars('strategy')
const skeletonCount = 6
</script>

<template>
  <view class="welcome">
    <view class="welcome-icon">
      <ModeIcon mode="strategy" :size="80" />
    </view>
    <text class="welcome-title">
      {{ $t('valueClaw.welcomeStrategyTitle') }}
    </text>
    <text class="welcome-sub">
      {{ $t('valueClaw.welcomeStrategySub') }}
    </text>
    <template v-if="loading || presetQuestions.length">
      <view class="section-divider">
        <text class="divider-label">
          {{ $t('valueClaw.quickQuestions') }}
        </text>
      </view>
      <scroll-view scroll-y class="quick-scroll">
        <view v-if="loading" class="chips">
          <view v-for="index in skeletonCount" :key="`sk-${index}`" class="chip-skeleton">
            <SkeletonText class="w-200rpx" font="text-caption-1" />
          </view>
        </view>
        <view v-else class="chips">
          <view
            v-for="item in presetQuestions"
            :key="item.id"
            class="chip"
            :style="modeStyle"
            @click="emit('useExample', { mode: 'strategy', text: item.questionText })"
          >
            <text class="chip-text">
              {{ item.questionText }}
            </text>
          </view>
        </view>
      </scroll-view>
    </template>
  </view>
</template>

<style scoped lang="less">
@import './welcome.less';
</style>
