<script setup lang="ts">
import type { ValueClawMessage } from '@valulu/api/valueClaw'
import type { ValueClawBubbleErrorCta } from '../../utils/bubbleError'
import { ValueClawMessageRole } from '@valulu/api/valueClaw'
import { ChatMarkdownBubble } from '@/components/ChatMarkdownBubble'
import SvgIcon, { NativeSvgIcon } from '@/components/SvgIcon'
import { useUserStore } from '@/stores/user'
import { copyText } from '@/utils'
import {
  VALUE_CLAW_CHAT_SHOW_MESSAGE_AVATAR
} from '../../config'
import {
  getBubbleErrorCta,
  isBubbleErrorMessage
} from '../../utils/bubbleError'

interface Props {
  sessionId: string | null
  messages: ValueClawMessage[]
  messagesLoading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  messagesLoading: false
})

const emit = defineEmits<{
  fillComposeText: [text: string]
}>()

const userStore = useUserStore()

const defaultAvatar = new URL('@/assets/images/common/avatar.svg', import.meta.url).href

const userIcon = computed(() => userStore.userInfo?.icon || defaultAvatar)

const messageAvatarSizePx = 28

const bottomAnchorRef = useTemplateRef<HTMLDivElement>('bottomAnchor')

function isAssistantMessage(msg: ValueClawMessage) {
  return msg.role === ValueClawMessageRole.ASSISTANT
}

function messageRowClass(msg: ValueClawMessage) {
  return isAssistantMessage(msg) ? 'bot' : 'user'
}

function bubbleErrorCtaForMessage(msg: ValueClawMessage) {
  return getBubbleErrorCta(msg.messageId)
}

function handleBubbleErrorCtaClick(cta: ValueClawBubbleErrorCta) {
  cta.onClick()
}

function formatMessageTime(msg: ValueClawMessage) {
  const raw = msg.createTime
  const date = new Date(raw < 1e12 ? raw * 1000 : raw)
  if (Number.isNaN(date.getTime()))
    return ''
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

function getMessageCopyText(msg: ValueClawMessage) {
  return msg.content?.trim() ?? ''
}

function showMessageMeta(msg: ValueClawMessage) {
  return Boolean(formatMessageTime(msg) || getMessageCopyText(msg))
}

function handleCopyMessage(msg: ValueClawMessage) {
  const text = getMessageCopyText(msg)
  if (!text)
    return
  copyText(text)
}

function handleEditMessage(msg: ValueClawMessage) {
  const text = getMessageCopyText(msg)
  if (!text)
    return
  emit('fillComposeText', text)
}

watch(
  () => [props.sessionId, props.messages, props.messagesLoading] as const,
  async () => {
    if (props.messagesLoading || !props.messages.length)
      return
    await nextTick()
    bottomAnchorRef.value?.scrollIntoView({ block: 'end' })
  },
  { deep: true }
)
</script>

<template>
  <div class="chat">
    <div v-if="!messagesLoading && !messages.length" class="chat-empty">
      <div class="chat-empty-title">
        {{ $t('valueClaw.chatEmptyTitle') }}
      </div>
      <div class="chat-empty-sub">
        {{ $t('valueClaw.chatEmptyHint') }}
      </div>
    </div>

    <div v-else class="messages-area">
      <div
        v-for="msg in messages"
        :key="msg.id"
        class="message-block"
      >
        <div
          class="message-row"
          :class="messageRowClass(msg)"
        >
          <div
            v-if="VALUE_CLAW_CHAT_SHOW_MESSAGE_AVATAR && isAssistantMessage(msg)"
            class="msg-avatar msg-avatar--assistant"
          >
            <SvgIcon icon="Valulu" :width="messageAvatarSizePx" />
          </div>
          <t-avatar
            v-if="VALUE_CLAW_CHAT_SHOW_MESSAGE_AVATAR && !isAssistantMessage(msg)"
            class="msg-avatar"
            shape="circle"
            :size="`${messageAvatarSizePx}px`"
            :image="userIcon"
          />
          <div class="msg-content-wrap">
            <div class="msg-stack">
              <div class="msg-bubble" :class="messageRowClass(msg)">
                <div class="flex items-start gap-6px">
                  <span
                    v-if="msg.channel === 'TG_POOL'"
                    class="msg-channel-tag flex-shrink-0"
                  >TG</span>
                  <span class="min-w-0 flex-1">
                    <span
                      v-if="isBubbleErrorMessage(msg)"
                      class="bubble-error-reply text-caption-1 color-text-800"
                    >{{ msg.content }}<span
                      v-if="bubbleErrorCtaForMessage(msg)"
                      class="bubble-inline-cta"
                      role="button"
                      tabindex="0"
                      @click.stop="handleBubbleErrorCtaClick(bubbleErrorCtaForMessage(msg)!)"
                      @keydown.enter.stop="handleBubbleErrorCtaClick(bubbleErrorCtaForMessage(msg)!)"
                    >{{ bubbleErrorCtaForMessage(msg)!.label }}</span></span>
                    <ChatMarkdownBubble
                      v-else-if="isAssistantMessage(msg) && msg.content"
                      :markdown="msg.content"
                    />
                    <span
                      v-else
                      class="msg-plain-text"
                    >{{ msg.content }}</span>
                  </span>
                </div>
              </div>
              <div v-if="showMessageMeta(msg)" class="msg-time msg-meta">
                <div v-if="getMessageCopyText(msg)" class="msg-meta-actions">
                  <t-button
                    class="msg-meta-icon-btn"
                    variant="text"
                    :aria-label="$t('common.edit')"
                    @click.stop="handleEditMessage(msg)"
                  >
                    <NativeSvgIcon icon="PencilSquare" :size="14" :fixed-color="false" />
                  </t-button>
                  <t-button
                    class="msg-meta-icon-btn"
                    variant="text"
                    :aria-label="$t('common.copy')"
                    @click.stop="handleCopyMessage(msg)"
                  >
                    <NativeSvgIcon icon="Copy2" :size="14" :fixed-color="false" />
                  </t-button>
                </div>
                <span v-if="formatMessageTime(msg)" class="msg-meta-time">{{ formatMessageTime(msg) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div ref="bottomAnchor" class="chat-bottom-anchor" aria-hidden="true" />
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';
@import '@/layouts/components/AIChatDialog/styles/chatDialogMessages.shared.less';

.chat {
  min-height: 100%;
  display: flex;
  flex-direction: column;
}

.messages-area {
  flex: none;
  overflow: visible;
  min-height: min-content;

  @media (hover: hover) and (pointer: fine) {
    .msg-stack:hover .msg-meta,
    .msg-meta:hover {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
    }
  }
}

.chat-empty {
  flex: 1;
  min-height: 240px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px 24px;
  text-align: center;
}

.chat-empty-title {
  .text-body-2b();
  color: var(--v-text-700);
  margin-bottom: 8px;
}

.chat-empty-sub {
  .text-caption-1();
  color: var(--v-text-400);
}

.msg-channel-tag {
  .text-caption-2();
  line-height: 16px;
  padding: 2px 4px;
  border-radius: 2px;
  background: var(--v-bg-200);
  color: var(--v-text-500);
}

.msg-plain-text {
  white-space: pre-line;
  word-break: break-word;
}

.msg-avatar {
  flex-shrink: 0;
  align-self: flex-start;
  margin-top: 2px;
}

.msg-avatar--assistant {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  overflow: hidden;
  background: linear-gradient(135deg, var(--v-state-brand-1-400) 0%, var(--v-state-brand-3-400) 100%);
}

.bubble-error-reply {
  display: inline;
  line-height: 22px;
  word-break: break-word;
}

.bubble-inline-cta {
  margin-left: 4px;
  color: var(--v-text-brand-1);
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    text-decoration: underline;
  }
}

.msg-meta {
  display: inline-flex;
  align-items: center;
  gap: 10px;

  &::before {
    content: '';
    position: absolute;
    left: -4px;
    right: -4px;
    bottom: 100%;
    height: 8px;
  }
}

.message-row.user .msg-meta {
  flex-direction: row-reverse;
}

.msg-meta-actions {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;

  :deep(.msg-meta-icon-btn) {
    width: 18px;
    height: 18px;
    min-width: 18px;
    padding: 0;
    border-radius: 4px;
    color: var(--v-text-400);

    .native-svg-icon {
      line-height: 0;
    }
  }
}

.msg-meta-time {
  flex-shrink: 0;
}

.chat-bottom-anchor {
  height: 1px;
  flex-shrink: 0;
}
</style>
