<script setup lang="ts">
import type { MainView, Mode, ValueClawChatMessage, ValueClawPresetQuestionViewModel } from '../types'
import { VALUE_CLAW_CHAT_MAIN_COLUMN_MAX_WIDTH_RPX } from '../chatConfig'
import MainFooter from './MainFooter.vue'
import {
  Chat,
  Intro,
  WelcomeDefault,
  WelcomeJob,
  WelcomeStrategy
} from './Views'

interface Props {
  view: MainView
  activeMode: Mode | null
  activeSessionId: string | null
  headerMode: Mode | null
  canUseChat: boolean
  composeText: string
  landingComposeText: string
  sending: boolean
  chatMessages: ValueClawChatMessage[]
  chatMessagesLoading: boolean
  modePresetQuestionsByMode: Record<Mode, ValueClawPresetQuestionViewModel[]>
  modePresetQuestionsLoading: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'openIntroMode': [mode: Mode]
  'selectIntroMode': [mode: Mode]
  'useIntroExample': [payload: { mode: Mode, text: string }]
  'update:composeText': [value: string]
  'update:landingComposeText': [value: string]
  'send': []
  'landingSend': []
}>()

const isLandingView = computed(() => props.view === 'intro' || props.view === 'welcome')

const mainColumnMaxWidth = `${VALUE_CLAW_CHAT_MAIN_COLUMN_MAX_WIDTH_RPX}rpx`

const scrollTop = ref(0)

watch(
  () => [props.view, props.activeSessionId, props.chatMessages.length, props.chatMessages[props.chatMessages.length - 1]?.content] as const,
  async () => {
    await nextTick()
    scrollTop.value = scrollTop.value === 999_999 ? 999_998 : 999_999
  },
  { flush: 'post' }
)
</script>

<template>
  <view class="column">
    <scroll-view
      :scroll-y="!isLandingView"
      class="body"
      :scroll-top="scrollTop"
      :scroll-with-animation="false"
    >
      <view
        class="main-column-content body-content"
        :class="isLandingView && 'body-content--landing'"
      >
        <Intro
          v-if="view === 'intro'"
          @select-mode="emit('openIntroMode', $event)"
        />
        <WelcomeDefault
          v-else-if="view === 'welcome' && activeMode === 'default'"
          :preset-questions="modePresetQuestionsByMode.default"
          :loading="modePresetQuestionsLoading"
          @use-example="emit('useIntroExample', $event)"
        />
        <WelcomeStrategy
          v-else-if="view === 'welcome' && activeMode === 'strategy'"
          :preset-questions="modePresetQuestionsByMode.strategy"
          :loading="modePresetQuestionsLoading"
          @use-example="emit('useIntroExample', $event)"
        />
        <WelcomeJob
          v-else-if="view === 'welcome' && activeMode === 'job'"
          :preset-questions="modePresetQuestionsByMode.job"
          :loading="modePresetQuestionsLoading"
          @use-example="emit('useIntroExample', $event)"
        />
        <Chat
          v-else-if="view === 'chat'"
          :session-id="activeSessionId"
          :messages="chatMessages"
          :messages-loading="chatMessagesLoading"
          @fill-compose-text="emit('update:composeText', $event)"
        />
      </view>
    </scroll-view>

    <MainFooter
      :show-mode-tabs="canUseChat && view === 'intro'"
      :active-mode="activeMode"
      :compose-mode="headerMode ?? activeMode"
      :compose-text="isLandingView ? landingComposeText : composeText"
      :sending="sending"
      :input-disabled="!canUseChat"
      @select-mode="emit('selectIntroMode', $event)"
      @update:compose-text="isLandingView ? emit('update:landingComposeText', $event) : emit('update:composeText', $event)"
      @send="isLandingView ? emit('landingSend') : emit('send')"
    />
  </view>
</template>

<style scoped lang="less">
@import './mainColumnContent.less';

.column {
  flex: 1;
  width: 100%;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  --vc-main-column-max-width: v-bind(mainColumnMaxWidth);
}

.body {
  flex: 1;
  height: 0;
  min-height: 0;
  min-width: 0;
  background: var(--v-bg-100);
}

.body-content {
  padding: 48rpx;
}

.body-content--landing {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
}
</style>
