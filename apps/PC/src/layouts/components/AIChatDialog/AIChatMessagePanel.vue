<script setup lang="ts">
import type { ChatMessage } from './types'
import { ChatMarkdownBubble } from '@/components/ChatMarkdownBubble'
import AIChatComposeInput from './AIChatComposeInput.vue'
import AIChatLanding from './AIChatLanding.vue'
import AIChatRecommendQuestions from './AIChatRecommendQuestions.vue'

export interface AIChatMessagePanelExposed {
  messagesContainer: Ref<HTMLDivElement | null>
}

interface Props {
  showLanding: boolean
  landingInputDisabled: boolean
  landingSendDisabled: boolean
  /** 起始页预设问题（占位或与配置一致） */
  landingPresetQuestions: readonly string[]
  messages: ChatMessage[]
  recommendLoading: boolean
  recommendedQuestions: string[]
  showStandaloneApiRecommendations: boolean
  showRecommendRow: (msg: ChatMessage) => boolean
  chatInputDisabled: boolean
}

defineProps<Props>()

const emit = defineEmits<{
  landingSend: []
  landingPresetSelect: [question: string]
  send: []
  selectRecommend: [question: string]
  /** 消息区滚动根节点（`.messages-area`）；服务端异步写入历史后父级据此贴底 */
  bindMessagesArea: [el: HTMLDivElement | null]
}>()
const landingInputText = defineModel<string>('landingInputText', { required: true })
const inputText = defineModel<string>('inputText', { required: true })

const messagesContainer = useTemplateRef<HTMLDivElement>('messages')

watch(
  messagesContainer,
  el => {
    emit('bindMessagesArea', el ?? null)
  },
  { immediate: true, flush: 'post' }
)

defineExpose({
  messagesContainer
})

function onSelectRecommend(question: string) {
  emit('selectRecommend', question)
}

function onLandingSend() {
  emit('landingSend')
}

function onLandingPresetSelect(question: string) {
  emit('landingPresetSelect', question)
}

function onComposeSend() {
  emit('send')
}
</script>

<template>
  <div class="dialog-main-column">
    <AIChatLanding
      v-if="showLanding"
      v-model="landingInputText"
      :disabled="landingInputDisabled"
      :send-disabled="landingSendDisabled"
      :preset-questions="landingPresetQuestions"
      @send="onLandingSend"
      @select-preset="onLandingPresetSelect"
    />
    <template v-else>
      <div ref="messages" class="messages-area">
        <TransitionGroup name="msg">
          <div
            v-for="msg in messages"
            :key="msg.id"
            class="message-block"
          >
            <div
              class="message-row"
              :class="msg.role"
            >
              <div class="msg-content-wrap">
                <div class="msg-stack">
                  <div class="msg-bubble" :class="msg.role">
                    <template v-if="msg.role === 'bot' && msg.streamNote">
                      <span class="msg-stream-note">{{ msg.streamNote }}</span>
                    </template>
                    <template v-else-if="msg.role === 'bot' && !msg.streaming">
                      <ChatMarkdownBubble v-if="msg.content" :markdown="msg.content" />
                    </template>
                    <template v-else>
                      <span style="white-space: pre-line;">{{ msg.content }}</span><span v-if="msg.streaming" class="typing-cursor" />
                    </template>
                  </div>
                  <div v-if="msg.time" class="msg-time">
                    {{ msg.time }}
                  </div>
                </div>
              </div>
            </div>
            <AIChatRecommendQuestions
              v-if="showRecommendRow(msg)"
              :loading="recommendLoading"
              :questions="recommendedQuestions"
              @select="onSelectRecommend"
            />
          </div>
        </TransitionGroup>

        <AIChatRecommendQuestions
          v-if="showStandaloneApiRecommendations"
          :loading="recommendLoading"
          :questions="recommendedQuestions"
          @select="onSelectRecommend"
        />
      </div>

      <div class="dialog-footer">
        <!-- TODO: 恢复「清空历史」按钮（产品确认后取消注释） -->
        <!--
        <div class="footer-toolbar">
          <t-button theme="default" variant="text" @click="$emit('clearHistory')">
            清空历史
          </t-button>
        </div>
        -->
        <AIChatComposeInput
          v-model="inputText"
          :placeholder="$t('aiChatDialog.messagePlaceholder')"
          :disabled="chatInputDisabled"
          :send-disabled="!inputText.trim() || chatInputDisabled"
          @send="onComposeSend"
        />
        <div class="footer-disclaimer">
          {{ $t('aiChatDialog.disclaimer') }}
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';
@import '@/styles/mixin';

.dialog-main-column {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.messages-area {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  .scrollbar();

  .message-block {
    display: flex;
    flex-direction: column;
    gap: 0;
  }

  .message-row {
    display: flex;
    gap: 8px;

    &.user {
      flex-direction: row-reverse;
      padding-left: calc(28px + 8px);
    }

    &.bot {
      padding-right: calc(28px + 8px);
    }
  }

  .msg-enter-active {
    transition:
      opacity 0.2s ease,
      transform 0.2s ease;
  }

  .msg-enter-from {
    opacity: 0;
    transform: translateY(8px);
  }

  .msg-content-wrap {
    display: flex;
    flex-direction: column;
  }

  .msg-stack {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    max-width: 100%;
    width: fit-content;
  }

  .message-row.user .msg-stack {
    align-self: flex-end;
    align-items: flex-end;
  }

  .msg-bubble {
    padding: 8px 12px;
    border-radius: 8px;
    .text-caption-1();
    line-height: 22px;

    &.bot {
      background: var(--v-bg-100);
      color: var(--v-text-800);
      border-top-left-radius: 0;
    }

    .msg-stream-note {
      .text-caption-1();
      color: var(--v-text-500);
    }

    &.user {
      background: var(--v-bg-brand-1);
      color: var(--v-text-static-0);
      align-self: flex-end;
      border-top-right-radius: 0;
    }
  }

  .msg-time {
    position: absolute;
    top: 100%;
    left: 0;
    margin-top: 4px;
    white-space: nowrap;
    .text-caption-2();
    color: var(--v-text-400);
    padding: 0 4px;
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transition:
      opacity 0.15s ease,
      visibility 0.15s ease;
    z-index: 1;
  }

  .message-row.user .msg-time {
    left: auto;
    right: 0;
  }

  @media (hover: hover) and (pointer: fine) {
    .msg-stack:hover .msg-time {
      opacity: 1;
      visibility: visible;
    }
  }

  @media (hover: none), (pointer: coarse) {
    .msg-time {
      position: static;
      margin-top: 4px;
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
    }
  }

  .user .msg-content-wrap {
    align-items: flex-end;
  }
}

.typing-cursor {
  display: inline-block;
  width: 2px;
  height: 1em;
  background: currentColor;
  margin-left: 2px;
  vertical-align: text-bottom;
  animation: blink 0.8s step-end infinite;
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}

.dialog-footer {
  padding: 16px;
  flex-shrink: 0;

  .footer-toolbar {
    display: flex;
    justify-content: flex-end;
    padding-bottom: 8px;
  }

  .footer-disclaimer {
    margin-top: 4px;
    .text-caption-2();
    color: var(--v-text-300);
    text-align: center;
  }
}
</style>
