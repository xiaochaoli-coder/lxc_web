<script setup lang="ts">
import type { ChatMode } from '../../types'
import type { ValueClawPresetQuestionViewModel } from '../../utils/presetQuestion'
import { SkeletonText } from '@/components/Skeleton'
import {
  getValueClawChatModeHoverCssVars,
  VALUE_CLAW_CHAT_INTRO_PRESET_QUESTION_LIMIT
} from '../../config'
import { useValueClawChatModeList } from '../../utils/modeLabels'
import ModeIcon from '../ModeIcon.vue'

interface Props {
  presetQuestionsByMode: Record<ChatMode, ValueClawPresetQuestionViewModel[]>
  loading: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  useExample: [payload: { mode: ChatMode, text: string }]
}>()

function handleExampleClick(mode: ChatMode, questionText: string) {
  emit('useExample', { mode, text: questionText })
}

function getIntroButtonLabel(item: ValueClawPresetQuestionViewModel) {
  return item.title?.trim()
}

function getIntroPresetQuestions(mode: ChatMode) {
  return props.presetQuestionsByMode[mode].slice(0, VALUE_CLAW_CHAT_INTRO_PRESET_QUESTION_LIMIT)
}

const modeList = useValueClawChatModeList()

const introSkeletonWidths = ['w-full', 'w-100px', 'w-80px'] as const
</script>

<template>
  <div class="intro">
    <div class="intro-title">
      {{ $t('valueClaw.introTitle') }}
    </div>
    <div class="intro-sub">
      {{ $t('valueClaw.introSubtitle') }}
    </div>

    <div class="cards">
      <div v-for="card in modeList" :key="card.mode" class="card">
        <div class="flex flex-items-center gap-4px">
          <div class="card-icon">
            <ModeIcon :mode="card.mode" :size="24" />
          </div>
          <div class="card-title">
            {{ card.shortTitle }}
          </div>
        </div>
        <div
          v-if="loading || presetQuestionsByMode[card.mode].length"
          class="card-examples"
        >
          <template v-if="loading">
            <div
              v-for="index in VALUE_CLAW_CHAT_INTRO_PRESET_QUESTION_LIMIT"
              :key="`sk-${index}`"
              class="example-skeleton"
            >
              <SkeletonText
                :class="introSkeletonWidths[(index - 1) % introSkeletonWidths.length]"
                font="text-caption-2"
              />
            </div>
          </template>
          <t-button
            v-for="item in getIntroPresetQuestions(card.mode)"
            v-else
            :key="item.id"
            block
            size="small"
            variant="outline"
            class="example"
            :style="getValueClawChatModeHoverCssVars(card.mode)"
            @click="handleExampleClick(card.mode, item.questionText)"
          >
            <span class="example-label">{{ getIntroButtonLabel(item) }}</span>
          </t-button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.intro {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  padding: 20px;
  text-align: center;
}

.intro-title {
  .text-headline-4();
  color: var(--v-text-900);
  margin-bottom: 8px;
}

.intro-sub {
  .text-caption-1();
  color: var(--v-text-500);
  margin-bottom: 24px;
  max-width: 520px;
}

.cards {
  display: flex;
  gap: 12px;
  width: 100%;
  max-width: 560px;
}

.card {
  flex: 1;
  min-width: 0;
  padding: 12px;
  border: 1px solid var(--v-border-200);
  border-radius: 8px;
  background: var(--v-bg-50);
  text-align: left;
}

.card-icon {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.card-title {
  .text-caption-1b();
  color: var(--v-text-700);
  margin-bottom: 8px;
}

.card-examples {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.example {
  justify-content: flex-start;
  height: auto;
  padding: 8px;
  border-radius: 4px;
  .text-caption-2();
  color: var(--v-text-500);
  background: var(--v-bg-100);
  min-width: 0;
  max-width: 100%;

  &:hover {
    border-color: var(--vc-mode-hover-border) !important;
  }

  :deep(.t-button__text) {
    display: block;
    min-width: 0;
    max-width: 100%;
    overflow: hidden;
  }
}

.example-label {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.example-skeleton {
  padding: 8px;
  border-radius: 4px;
  background: var(--v-bg-100);
  pointer-events: none;
}
</style>
