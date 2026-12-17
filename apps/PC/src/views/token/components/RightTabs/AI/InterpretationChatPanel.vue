<script setup lang="ts">
import type { ValueClawAnalyseTypeValue, ValueClawMessage } from '@valulu/api/valueClaw'
import { ValueClawMessageRole } from '@valulu/api/valueClaw'
import dayjs from 'dayjs'
import aiSummaryAvatar from '@/assets/images/token/ai-summary-avatar.png'
import { ChatMarkdownBubble } from '@/components/ChatMarkdownBubble'
import { NativeSvgIcon, SvgIcon } from '@/components/SvgIcon'
import { VALUE_CLAW_CHAT_PAGE_PATH } from '@/components/ValueClawChat'
import {
  getBubbleErrorCta,
  isBubbleErrorMessage
} from '@/components/ValueClawChat/utils/bubbleError'
import AIChatComposeInput from '@/layouts/components/AIChatDialog/AIChatComposeInput.vue'
import { floatingToolServiceKey } from '@/layouts/components/StickyTool/floatingToolService'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { useInterpretationSession } from './useInterpretationSession'

const props = defineProps<{
  analyseType: ValueClawAnalyseTypeValue
  vsTokenId: string | number | null | undefined
  /** 数据解读：当前 K 线周期，变化时触发刷新 */
  klineBucket?: string
}>()

const appStore = useAppStore()
const userStore = useUserStore()
const router = useRouter()

const defaultAvatar = new URL('@/assets/images/common/avatar.svg', import.meta.url).href
const userIcon = computed(() => userStore.userInfo?.icon || defaultAvatar)

const {
  showTip,
  tipDontShowAgain,
  autoRefresh,
  messages,
  composeText,
  updatedAt,
  starting,
  sending,
  waitingInterpretation,
  noData,
  creditExhausted,
  errorMessage,
  inputDisabled,
  INPUT_MAX_LENGTH,
  ensureLoaded,
  refreshIfStale,
  handleStartFromTip,
  handleSend
} = useInterpretationSession({
  analyseType: props.analyseType,
  vsTokenId: () => props.vsTokenId,
  klineBucket: props.klineBucket !== undefined
    ? () => props.klineBucket
    : undefined
})

const refreshSpinning = ref(false)
const bottomAnchorRef = useTemplateRef<HTMLDivElement>('bottomAnchor')
const getFloatingToolService = inject(floatingToolServiceKey, () => null)

const updatedAtText = computed(() => {
  if (!updatedAt.value)
    return '----/--/--'
  return dayjs(updatedAt.value).format('YYYY/MM/DD HH:mm:ss')
})

const canSend = computed(() =>
  !inputDisabled.value && !!composeText.value.trim().length
)

function isAssistantMessage(msg: ValueClawMessage) {
  return msg.role === ValueClawMessageRole.ASSISTANT
}

function handleRefreshClick() {
  if (refreshSpinning.value || starting.value || showTip.value)
    return
  refreshSpinning.value = true
  refreshIfStale({ notifyIfFresh: true })
  window.setTimeout(() => {
    refreshSpinning.value = false
  }, 500)
}

function goGetToken() {
  router.push({ name: 'ValueClawCredit' })
}

function openHistory() {
  const service = getFloatingToolService()
  if (service?.openValueClaw) {
    service.openValueClaw({ type: 'analysis', mode: props.analyseType })
    return
  }
  router.push(VALUE_CLAW_CHAT_PAGE_PATH)
}

watch(
  () => [messages.value, waitingInterpretation.value, starting.value] as const,
  async () => {
    await nextTick()
    bottomAnchorRef.value?.scrollIntoView({ block: 'end' })
  },
  { deep: true }
)

defineExpose({
  refreshIfStale,
  ensureLoaded
})
</script>

<template>
  <div class="interpretation-chat">
    <div class="interpretation-chat__toolbar">
      <span class="text-caption-2 color-text-500">
        {{ $t('common.updateTime') }}丨{{ updatedAtText }}
      </span>
      <div class="interpretation-chat__toolbar-actions">
        <SvgIcon
          class="cursor-pointer"
          icon="LineArrowSynchronize2"
          size="16"
          :color="appStore.semanticColor.icon['400']"
          :spin="refreshSpinning"
          @click="handleRefreshClick"
        />
        <t-tooltip :content="autoRefresh ? $t('details.autoSwitchOn') : $t('token.aiInterpretationTipLine2')">
          <div class="interpretation-chat__auto line-height-0 pos-relative">
            <t-switch v-model="autoRefresh" />
            <div :class="autoRefresh ? 'on' : 'off'" class="auto-icon">
              <div
                v-if="autoRefresh"
                class="w-12px h-12px pos-relative flex flex-items-center flex-justify-center"
              >
                <SvgIcon
                  :color="appStore.semanticColor.icon['brand-1']"
                  icon="LineArrowSynchronize2"
                  size="12"
                  spin
                />
                <SvgIcon
                  :color="appStore.semanticColor.icon['brand-1']"
                  class="pos-absolute"
                  icon="LineArrowSynchronizeAuto"
                  size="12"
                />
              </div>
              <SvgIcon
                v-else
                :color="appStore.semanticColor.icon['static-0']"
                :fixed-color="false"
                icon="LineArrowSynchronizeAuto1"
                size="12"
              />
            </div>
          </div>
        </t-tooltip>
      </div>
    </div>

    <div class="interpretation-chat__body">
      <div v-if="showTip" class="interpretation-chat__tip">
        <div class="interpretation-chat__tip-card">
          <div class="interpretation-chat__tip-text text-caption-1 color-text-950">
            <p>{{ $t('token.aiInterpretationTipTitle') }}</p>
            <p>{{ $t('token.aiInterpretationTipLine1') }}</p>
            <!-- <p>{{ $t('token.aiInterpretationTipLine2') }}</p> -->
          </div>
          <t-checkbox v-model="tipDontShowAgain" class="interpretation-chat__tip-check">
            {{ $t('token.aiInterpretationTipDontShow') }}
          </t-checkbox>
          <t-button
            class="interpretation-chat__tip-btn"
            theme="primary"
            block
            :loading="starting"
            @click="handleStartFromTip"
          >
            {{ $t('token.aiInterpretationStart') }}
          </t-button>
        </div>
      </div>

      <template v-else>
        <div v-if="noData" class="interpretation-chat__empty">
          <img src="@/assets/images/common/empty.png" alt="" style="width: 75%; max-width: 275px;">
          <span class="text-caption-2 color-text-500">{{ $t('token.aiStreamEmpty') }}</span>
        </div>

        <div v-else-if="errorMessage && !messages.length" class="interpretation-chat__empty">
          <img src="@/assets/images/token/error.png" alt="" style="width: 75%; max-width: 275px;">
          <span class="text-caption-2 color-text-500">{{ errorMessage }}</span>
          <t-button size="small" variant="outline" @click="handleStartFromTip">
            {{ $t('token.aiStreamRetry') }}
          </t-button>
        </div>

        <div v-else class="interpretation-chat__messages">
          <div
            v-for="msg in messages"
            :key="msg.id"
            class="interpretation-chat__row"
            :class="isAssistantMessage(msg) ? 'is-bot' : 'is-user'"
          >
            <img
              v-if="isAssistantMessage(msg)"
              class="interpretation-chat__avatar"
              :src="aiSummaryAvatar"
              alt=""
              width="20"
              height="20"
            >
            <div class="interpretation-chat__bubble" :class="isAssistantMessage(msg) ? 'is-bot' : 'is-user'">
              <span
                v-if="isBubbleErrorMessage(msg)"
                class="text-caption-1 color-text-800"
              >{{ msg.content }}<span
                v-if="getBubbleErrorCta(msg.messageId)"
                class="interpretation-chat__inline-cta"
                role="button"
                tabindex="0"
                @click.stop="getBubbleErrorCta(msg.messageId)!.onClick()"
              >{{ getBubbleErrorCta(msg.messageId)!.label }}</span></span>
              <ChatMarkdownBubble
                v-else-if="isAssistantMessage(msg) && msg.content"
                :markdown="msg.content"
              />
              <span v-else class="text-caption-1 color-text-950">{{ msg.content }}</span>
            </div>
            <t-avatar
              v-if="!isAssistantMessage(msg)"
              class="interpretation-chat__avatar"
              shape="circle"
              size="20px"
              :image="userIcon"
            />
          </div>

          <div
            v-if="waitingInterpretation || starting"
            class="interpretation-chat__row is-bot"
          >
            <img
              class="interpretation-chat__avatar"
              :src="aiSummaryAvatar"
              alt=""
              width="20"
              height="20"
            >
            <div class="interpretation-chat__bubble is-bot flex items-center gap-8px">
              <span class="text-caption-1 color-text-500">{{ $t('token.loading') }}</span>
              <NativeSvgIcon icon="loading" size="16" :color="appStore.semanticColor.icon['950']" />
            </div>
          </div>

          <div ref="bottomAnchor" aria-hidden="true" />
        </div>
      </template>
    </div>

    <div v-if="!showTip" class="interpretation-chat__footer">
      <div v-if="creditExhausted" class="interpretation-chat__credit-bar">
        <span class="text-caption-1 color-text-950">
          {{ $t('token.aiInterpretationCreditExhausted') }}
        </span>
        <t-button size="small" theme="primary" @click="goGetToken">
          {{ $t('token.aiInterpretationGetToken') }}
        </t-button>
      </div>
      <AIChatComposeInput
        v-model="composeText"
        :disabled="inputDisabled"
        :send-disabled="!canSend"
        :maxlength="INPUT_MAX_LENGTH"
        :placeholder="$t('token.aiInterpretationInputPlaceholder')"
        :send-label="$t('valueClaw.send')"
        layout="inline"
        @send="handleSend"
      />
      <div class="interpretation-chat__history-link flex justify-end">
        <t-link theme="primary" hover="color" @click.stop="openHistory">
          <span class="text-caption-1">
            {{ $t('token.historyLink') }}
          </span>
        </t-link>
      </div>
      <div class="interpretation-chat__disclaimer text-caption-2 color-text-500">
        {{ $t('token.aiInterpretationDisclaimer') }}
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';
@import '@/styles/mixin.less';

.interpretation-chat {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  height: 100%;

  &__toolbar {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 16px 0;
  }

  &__toolbar-actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__auto {
    .auto-icon {
      position: absolute;
      transition: all 0.2s cubic-bezier(0.38, 0, 0.24, 1);
      width: calc(18px - 2 * 2px);
      height: calc(18px - 2 * 2px);
      top: 2px;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;

      &.on {
        left: calc(100% - 2px);
        transform: translate(-100%, 0);
      }

      &.off {
        left: 2px;
      }
    }
  }

  &__body {
    flex: 1 1 auto;
    min-height: 475px;
    max-height: 550px;
    overflow-y: auto;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    .scrollbar();
  }

  &__tip {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px 0;
  }

  &__tip-card {
    width: 100%;
    max-width: 328px;
    padding: 16px;
    background: var(--v-bg-50);
    border: 1px solid var(--v-border-200);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  &__tip-text {
    p {
      margin: 0;
      .text-caption-1();
      line-height: 20px;
    }
  }

  &__tip-check {
    .text-caption-1();
  }

  &__tip-btn {
    width: 100%;
  }

  &__empty {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
    padding-top: 48px;
    text-align: center;
  }

  &__messages {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  &__row {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    width: 100%;

    &.is-user {
      justify-content: flex-end;
      align-items: center;
    }
  }

  &__avatar {
    flex: 0 0 20px;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    object-fit: cover;
  }

  &__bubble {
    max-width: calc(100% - 28px);
    padding: 8px;
    background: var(--v-bg-50);
    .text-caption-1();
    color: var(--v-text-950);

    &.is-bot {
      border-radius: 0 8px 8px 8px;
      flex: 1;
      min-width: 0;
    }

    &.is-user {
      border-radius: 8px 0 8px 8px;
      flex: 0 1 auto;
    }
  }

  &__inline-cta {
    color: var(--v-text-brand-1);
    cursor: pointer;
    margin-left: 4px;
  }

  &__footer {
    flex-shrink: 0;
    border-top: 1px solid var(--v-border-200);
    padding: 16px 16px 8px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    border-bottom: 2px solid var(--v-border-200);
  }

  &__credit-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 0 0;
  }

  &__disclaimer {
    text-align: center;
  }
}
</style>
