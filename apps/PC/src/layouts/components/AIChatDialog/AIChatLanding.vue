<script setup lang="ts">
import mascotSrc from '@/assets/images/layout/AI.png'
import ScrollView from '@/components/ScrollView'
import AIChatComposeInput from './AIChatComposeInput.vue'
import AIChatRecommendQuestions from './AIChatRecommendQuestions.vue'
import { AI_CHAT_USER_QUESTION_MAX_LENGTH } from './config.ts'

interface Props {
  modelValue: string
  disabled?: boolean
  sendDisabled?: boolean
  placeholder?: string
  /** 起始页预设问题（由父级按当前语言生成） */
  presetQuestions: readonly string[]
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  sendDisabled: false,
  placeholder: ''
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'send': []
  'selectPreset': [question: string]
}>()

const displayPlaceholder = computed(() => props.placeholder || $t('aiChatDialog.landingPlaceholder'))

function onSelectPreset(question: string) {
  emit('selectPreset', question)
}
</script>

<template>
  <div class="ai-chat-landing">
    <div class="ai-chat-landing__scroll">
      <div class="ai-chat-landing__stack">
        <div class="ai-chat-landing__hero">
          <div class="ai-chat-landing__intro pos-relative">
            <img :src="mascotSrc" alt="" class="ai-chat-landing__mascot">
            <div class="pos-absolute left-232px top-0px">
              <div class="ai-chat-landing__bubble">
                <div class="ai-chat-landing__bubble_inner">
                  <div class="ai-chat-landing__bubble_text color-text-950">
                    <div>{{ $t('aiChatDialog.landingBubble1') }}</div>
                    <div>{{ $t('aiChatDialog.landingBubble2') }}</div>
                    <div>{{ $t('aiChatDialog.landingBubble3') }}</div>
                  </div>
                  <div class="ai-chat-landing__triangle" />
                  <div class="ai-chat-landing__triangle_inner" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div
          v-if="props.presetQuestions.length"
          class="ai-chat-landing__presets-wrap"
        >
          <ScrollView class="ai-chat-landing__presets-scroll">
            <AIChatRecommendQuestions
              presentation="landing"
              :questions="props.presetQuestions"
              :loading="false"
              @select="onSelectPreset"
            />
          </ScrollView>
        </div>
      </div>
    </div>
    <div class="dialog-footer">
      <AIChatComposeInput
        :model-value="modelValue"
        :disabled="disabled"
        :send-disabled="sendDisabled"
        :placeholder="displayPlaceholder"
        :maxlength="AI_CHAT_USER_QUESTION_MAX_LENGTH"
        @update:model-value="emit('update:modelValue', $event)"
        @send="emit('send')"
      />
      <div class="footer-disclaimer">
        {{ $t('aiChatDialog.landingHotkey') }}
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';
@import '@/styles/mixin';
@import './styles/chatDialogLanding.shared.less';

/** 与智能客服内容列宽对齐（相对 ValueClaw 的 680 更窄） */
.ai-chat-landing__stack {
  max-width: 440px;
}

/** 预设问题较多时限制列表可视高度，内部用 ScrollView 滚动 */
.ai-chat-landing__presets-wrap {
  align-self: stretch;
  width: 100%;
  min-height: 0;
}

.ai-chat-landing__presets-scroll {
  max-height: 180px;
  width: 100%;
  min-height: 0;
}

/**
 * 与 `AIChatMessagePanel` 中 `.dialog-footer` / `.footer-disclaimer` 结构、样式一致；
 * 起始页额外限制底栏宽度与上方主视觉对齐。
 */
.dialog-footer {
  flex-shrink: 0;
  padding: 16px;
  box-sizing: border-box;
  width: 100%;
  max-width: 440px;
  margin: 0 auto;

  .footer-disclaimer {
    margin-top: 4px;
    .text-caption-2();
    color: var(--v-text-300);
    text-align: center;
  }
}
</style>
