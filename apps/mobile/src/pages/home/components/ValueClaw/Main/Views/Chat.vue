<script setup lang="ts">
import type { ValueClawChatMessage } from '../../types'
import Popup from '@/components/Popup/index.vue'
import SvgIcon from '@/components/SvgIcon'
import { useUserStore } from '@/stores/user'
import ValueClawMarkdownBubble from '../../components/ValueClawMarkdownBubble.vue'
import { VALUE_CLAW_CHAT_MESSAGE_AVATAR_VISIBLE } from '../../config'

interface Props {
  sessionId: string | null
  messages: ValueClawChatMessage[]
  messagesLoading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  messagesLoading: false
})

const emit = defineEmits<{
  fillComposeText: [text: string]
}>()

const userStore = useUserStore()

const defaultAvatar = '/static/my/avatar.png'

const userIcon = computed(() => userStore.userInfo?.icon || defaultAvatar)
const actionPopupVisible = ref(false)
const actionMessage = shallowRef<ValueClawChatMessage | null>(null)

const LONG_PRESS_DELAY_MS = 520
const LONG_PRESS_MOVE_TOLERANCE_PX = 16
const MESSAGE_ACTION_POPUP_Z_INDEX = 9100

interface TouchPointLike {
  clientX: number
  clientY: number
}

interface TouchEventLike {
  touches?: TouchPointLike[]
  changedTouches?: TouchPointLike[]
}

let longPressTimer: ReturnType<typeof setTimeout> | undefined
let touchStartX = 0
let touchStartY = 0

function messageRowClass(msg: ValueClawChatMessage) {
  return msg.role === 'bot' ? 'bot' : 'user'
}

function getMessageCopyText(msg: ValueClawChatMessage) {
  return msg.content?.trim() ?? ''
}

function showMessageMeta(msg: ValueClawChatMessage) {
  return Boolean(msg.time)
}

function handleCopyMessage(msg: ValueClawChatMessage) {
  const text = getMessageCopyText(msg)
  if (!text)
    return
  uni.setClipboardData({
    data: text
  })
}

function handleEditMessage(msg: ValueClawChatMessage) {
  const text = getMessageCopyText(msg)
  if (!text)
    return
  emit('fillComposeText', text)
}

function clearLongPressTimer() {
  if (longPressTimer === undefined)
    return
  clearTimeout(longPressTimer)
  longPressTimer = undefined
}

function getTouchPoint(event: TouchEventLike) {
  return event.touches?.[0] ?? event.changedTouches?.[0] ?? null
}

function closeMessageActionPopup() {
  clearLongPressTimer()
  actionPopupVisible.value = false
  actionMessage.value = null
}

function openMessageActionPopup(msg: ValueClawChatMessage) {
  if (!getMessageCopyText(msg))
    return
  actionMessage.value = msg
  actionPopupVisible.value = true
}

function handleBubbleTouchStart(event: TouchEventLike, msg: ValueClawChatMessage) {
  clearLongPressTimer()
  if (!getMessageCopyText(msg) || actionPopupVisible.value)
    return

  const point = getTouchPoint(event)
  if (!point)
    return

  touchStartX = point.clientX
  touchStartY = point.clientY
  longPressTimer = setTimeout(() => {
    longPressTimer = undefined
    openMessageActionPopup(msg)
  }, LONG_PRESS_DELAY_MS)
}

function handleBubbleTouchMove(event: TouchEventLike) {
  if (longPressTimer === undefined)
    return

  const point = getTouchPoint(event)
  if (!point)
    return

  const deltaX = point.clientX - touchStartX
  const deltaY = point.clientY - touchStartY
  const distance = Math.hypot(deltaX, deltaY)
  if (distance > LONG_PRESS_MOVE_TOLERANCE_PX)
    clearLongPressTimer()
}

function handleActionCopy() {
  const msg = actionMessage.value
  if (!msg)
    return
  handleCopyMessage(msg)
  closeMessageActionPopup()
}

function handleActionEdit() {
  const msg = actionMessage.value
  if (!msg)
    return
  handleEditMessage(msg)
  closeMessageActionPopup()
}

onBeforeUnmount(() => {
  clearLongPressTimer()
})
</script>

<template>
  <view class="chat">
    <view v-if="!messagesLoading && !messages.length" class="chat-empty">
      <text class="chat-empty-title">
        {{ $t('valueClaw.chatEmptyTitle') }}
      </text>
      <text class="chat-empty-sub">
        {{ $t('valueClaw.chatEmptyHint') }}
      </text>
    </view>

    <view v-else class="messages-area">
      <view
        v-for="msg in messages"
        :key="msg.id"
        class="message-block"
      >
        <view
          class="message-row"
          :class="messageRowClass(msg)"
        >
          <view v-if="VALUE_CLAW_CHAT_MESSAGE_AVATAR_VISIBLE && msg.role === 'bot'" class="msg-avatar msg-avatar--assistant">
            <SvgIcon icon="Valulu" :width="56" />
          </view>
          <image
            v-else-if="VALUE_CLAW_CHAT_MESSAGE_AVATAR_VISIBLE"
            class="msg-avatar user-avatar"
            :src="userIcon"
            mode="aspectFill"
          />
          <view class="msg-content-wrap">
            <view class="msg-stack">
              <view
                class="msg-bubble"
                :class="messageRowClass(msg)"
                @touchstart="handleBubbleTouchStart($event, msg)"
                @touchmove="handleBubbleTouchMove"
                @touchend="clearLongPressTimer"
                @touchcancel="clearLongPressTimer"
              >
                <view class="msg-bubble-line">
                  <text
                    v-if="msg.channel === 'TG_POOL'"
                    class="msg-channel-tag"
                  >
                    TG
                  </text>
                  <text
                    v-if="msg.role === 'user'"
                    class="msg-plain-text"
                  >
                    {{ msg.content }}
                  </text>
                  <ValueClawMarkdownBubble
                    v-else
                    class="msg-markdown"
                    :markdown="msg.content"
                    :streaming="msg.streaming"
                  />
                </view>
              </view>
              <view v-if="showMessageMeta(msg)" class="msg-meta">
                <text v-if="msg.time" class="msg-meta-time">
                  {{ msg.time }}
                </text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <Popup
      v-if="actionPopupVisible"
      v-model="actionPopupVisible"
      safe-area-inset-bottom
      :z-index="MESSAGE_ACTION_POPUP_Z_INDEX"
      :header="false"
      @close="closeMessageActionPopup"
    >
      <view class="py-32rpx px-16rpx">
        <view class="h-32rpx flex flex-items-center flex-justify-center text-body-3 color-text-950" @click="handleActionEdit">
          {{ $t('common.edit') }}
        </view>
        <wd-divider />
        <view class="h-32rpx flex flex-items-center flex-justify-center text-body-3 color-text-950" @click="handleActionCopy">
          {{ $t('common.copy') }}
        </view>
      </view>
    </Popup>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.chat {
  min-height: 100%;
  display: flex;
  flex-direction: column;
}

.messages-area {
  flex: none;
  overflow: visible;
  min-height: min-content;
}

.chat-empty {
  flex: 1;
  min-height: 480rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40rpx 48rpx;
  text-align: center;
}

.chat-empty-title {
  .text-body-2b();
  color: var(--v-text-700);
  margin-bottom: 16rpx;
}

.chat-empty-sub {
  .text-caption-1();
  color: var(--v-text-400);
}

.message-block {
  margin-bottom: 32rpx;
}

.message-row {
  display: flex;
  align-items: flex-start;
  gap: 16rpx;

  &.user {
    flex-direction: row-reverse;
  }
}

.msg-avatar {
  flex-shrink: 0;
  margin-top: 4rpx;
}

.user-avatar {
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
}

.msg-avatar--assistant {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  overflow: hidden;
  background: linear-gradient(135deg, var(--v-state-brand-1-400) 0%, var(--v-state-brand-3-400) 100%);
}

.msg-content-wrap {
  min-width: 0;
  max-width: v-bind('VALUE_CLAW_CHAT_MESSAGE_AVATAR_VISIBLE ? "calc(100% - 72rpx)" : "100%"');
}

.msg-stack {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.message-row.user .msg-stack {
  align-items: flex-end;
}

.msg-bubble {
  box-sizing: border-box;
  max-width: 100%;
  padding: 20rpx 24rpx;
  word-break: break-word;

  &.bot {
    background: var(--v-bg-000);
    border-radius: 0 16rpx 16rpx 16rpx;
  }

  &.user {
    background: var(--v-bg-brand-1);
    border-radius: 16rpx 0 16rpx 16rpx;
  }
}

.msg-bubble-line {
  display: flex;
  align-items: flex-start;
  gap: 12rpx;
}

.msg-channel-tag {
  .text-caption-2();
  flex-shrink: 0;
  line-height: 32rpx;
  padding: 4rpx 8rpx;
  background: var(--v-bg-200);
  color: var(--v-text-500);
}

.msg-plain-text {
  .text-caption-1();
  color: var(--v-text-static-0);
  white-space: pre-wrap;
  word-break: break-word;
}

.msg-markdown {
  min-width: 0;
}

.msg-meta {
  display: inline-flex;
  align-items: center;
  margin-top: 8rpx;
  color: var(--v-text-400);
}

.message-row.user .msg-meta {
  flex-direction: row-reverse;
}

.msg-meta-time {
  .text-caption-2();
  flex-shrink: 0;
  color: var(--v-text-400);
}
</style>
