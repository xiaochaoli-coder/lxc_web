<script setup lang="ts">
import type { Mode } from '../../types'
import type { ValueClawPresetQuestionViewModel } from '../../utils/presetQuestion'
import { SkeletonText } from '@/components/Skeleton'
import { getValueClawChatModeHoverCssVars, VALUE_CLAW_CHAT_INTRO_PRESET_QUESTION_LIMIT } from '../../config'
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
  <div class="welcome">
    <div class="welcome-icon">
      <ModeIcon mode="job" :size="40" />
    </div>
    <div class="welcome-title">
      {{ $t('valueClaw.welcomeJobTitle') }}
    </div>
    <div class="welcome-sub">
      {{ $t('valueClaw.welcomeJobSub') }}
    </div>
    <template v-if="loading || presetQuestions.length">
      <t-divider class="section-divider">
        <span class="divider-label">{{ $t('valueClaw.quickTrackTemplates') }}</span>
      </t-divider>
      <div v-if="loading" class="track-cards">
        <div
          v-for="index in VALUE_CLAW_CHAT_INTRO_PRESET_QUESTION_LIMIT"
          :key="`sk-${index}`"
          class="track-card-skeleton"
        >
          <SkeletonText class="w-120px" font="text-caption-1b" />
          <SkeletonText class="w-full" font="text-caption-2" />
        </div>
      </div>
      <div v-else class="track-cards">
        <button
          v-for="item in presetQuestions"
          :key="item.id"
          type="button"
          class="track-card"
          :style="modeStyle"
          @click="emit('useExample', { mode: 'job', text: item.questionText })"
        >
          <div v-if="item.title" class="track-title">
            {{ item.title }}
          </div>
          <div class="track-condition">
            {{ item.questionText }}
          </div>
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.welcome {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  padding: 32px 24px;
  text-align: center;
}

.welcome-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
}

.welcome-title {
  .text-headline-4();
  color: var(--v-text-900);
  margin-bottom: 8px;
}

.welcome-sub {
  .text-caption-1();
  color: var(--v-text-500);
  margin-bottom: 28px;
  max-width: 420px;
}

.section-divider {
  width: 100%;
  max-width: 500px;
  margin: 0 0 12px;
}

.divider-label {
  .text-caption-2();
  color: var(--v-text-400);
}

.track-cards {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  max-width: 500px;
}

.track-card {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid var(--v-border-200);
  border-radius: 8px;
  background: var(--v-bg-50);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s;

  &:hover {
    border-color: var(--vc-mode-hover-border);
  }
}

.track-title {
  .text-caption-1b();
  color: var(--v-text-700);
  margin-bottom: 8px;
}

.track-condition {
  .text-caption-2();
  color: var(--v-text-500);
  line-height: 1.6;
}

.track-card-skeleton {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid var(--v-border-200);
  border-radius: 8px;
  background: var(--v-bg-50);
  text-align: left;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>
