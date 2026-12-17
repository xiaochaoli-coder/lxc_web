<script setup lang="ts">
import type { Mode } from '../../types'
import type { ValueClawPresetQuestionViewModel } from '../../utils/presetQuestion'
import { SkeletonText } from '@/components/Skeleton'
import { getValueClawChatModeHoverCssVars } from '../../config'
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

const WELCOME_CHIP_SKELETON_COUNT = 6
const chipSkeletonWidths = ['w-100px', 'w-120px', 'w-88px', 'w-110px', 'w-96px', 'w-104px'] as const
</script>

<template>
  <div class="welcome">
    <div class="welcome-icon">
      <ModeIcon mode="strategy" :size="40" />
    </div>
    <div class="welcome-title">
      {{ $t('valueClaw.welcomeStrategyTitle') }}
    </div>
    <div class="welcome-sub">
      {{ $t('valueClaw.welcomeStrategySub') }}
    </div>
    <template v-if="loading || presetQuestions.length">
      <t-divider class="section-divider">
        <span class="divider-label">{{ $t('valueClaw.quickQuestions') }}</span>
      </t-divider>
      <div v-if="loading" class="chips">
        <div
          v-for="index in WELCOME_CHIP_SKELETON_COUNT"
          :key="`sk-${index}`"
          class="chip-skeleton"
        >
          <SkeletonText
            :class="chipSkeletonWidths[(index - 1) % chipSkeletonWidths.length]"
            font="text-caption-1"
          />
        </div>
      </div>
      <div v-else class="chips">
        <button
          v-for="item in presetQuestions"
          :key="item.id"
          type="button"
          class="chip"
          :style="modeStyle"
          @click="emit('useExample', { mode: 'strategy', text: item.questionText })"
        >
          {{ item.questionText }}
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

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  max-width: 500px;
  width: 100%;
}

.chip {
  padding: 8px 16px;
  border-radius: 20px;
  border: 1px solid var(--v-border-200);
  background: var(--v-bg-50);
  .text-caption-1();
  color: var(--v-text-600);
  cursor: pointer;
  transition: border-color 0.2s;

  &:hover {
    border-color: var(--vc-mode-hover-border);
  }
}

.chip-skeleton {
  padding: 8px 16px;
  border-radius: 20px;
  border: 1px solid var(--v-border-200);
  background: var(--v-bg-50);
  pointer-events: none;
}
</style>
