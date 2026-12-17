<script setup lang="ts">
import type { Mode, ValueClawPresetQuestionViewModel } from '../../types'
import { SkeletonText } from '@/components/Skeleton'
import {
  getValueClawChatModeHoverCssVars,
  VALUE_CLAW_CHAT_INTRO_PRESET_QUESTION_LIMIT
} from '../../chatConfig'
import ModeIcon from '../ModeIcon.vue'

interface Props {
  presetQuestions: ValueClawPresetQuestionViewModel[]
  loading: boolean
}

defineProps<Props>()

const emit = defineEmits<{
  useExample: [payload: { mode: Mode, text: string }]
}>()

const modeStyle = getValueClawChatModeHoverCssVars('job')
</script>

<template>
  <view class="welcome">
    <view class="welcome-icon">
      <ModeIcon mode="job" :size="80" />
    </view>
    <text class="welcome-title">
      {{ $t('valueClaw.welcomeJobTitle') }}
    </text>
    <text class="welcome-sub">
      {{ $t('valueClaw.welcomeJobSub') }}
    </text>
    <template v-if="loading || presetQuestions.length">
      <view class="section-divider">
        <text class="divider-label">
          {{ $t('valueClaw.quickTrackTemplates') }}
        </text>
      </view>
      <scroll-view scroll-y class="quick-scroll">
        <view v-if="loading" class="track-cards">
          <view
            v-for="index in VALUE_CLAW_CHAT_INTRO_PRESET_QUESTION_LIMIT"
            :key="`sk-${index}`"
            class="track-card-skeleton"
          >
            <SkeletonText class="w-240rpx" font="text-caption-1b" />
            <SkeletonText class="w-full" font="text-caption-2" />
          </view>
        </view>
        <view v-else class="track-cards">
          <view
            v-for="item in presetQuestions"
            :key="item.id"
            class="track-card"
            :style="modeStyle"
            @click="emit('useExample', { mode: 'job', text: item.questionText })"
          >
            <text v-if="item.title" class="track-title">
              {{ item.title }}
            </text>
            <text class="track-condition">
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
