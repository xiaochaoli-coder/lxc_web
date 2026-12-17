<script setup lang="ts">
import type { ValueClawMessage } from '@valulu/api/valueClaw'
import type { ChatMode, MainView, Mode, SessionType } from '../types'
import type { ValueClawPresetQuestionViewModel } from '../utils/presetQuestion'
import ScrollView from '@/components/ScrollView'
import { VALUE_CLAW_CHAT_MAIN_COLUMN_MAX_WIDTH_PX } from '../config'
import MainFooter from './MainFooter.vue'
import MainHeader from './MainHeader.vue'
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
  headerTitle: string
  headerMode: Mode | null
  headerSessionType: SessionType | null
  canUseChat: boolean
  composeText: string
  sending: boolean
  chatMessages: ValueClawMessage[]
  chatMessagesLoading: boolean
  modePresetQuestionsByMode: Record<ChatMode, ValueClawPresetQuestionViewModel[]>
  modePresetQuestionsLoading: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'selectIntroMode': [mode: Mode]
  'useIntroExample': [payload: { mode: Mode, text: string }]
  'update:composeText': [value: string]
  'send': []
}>()

const isLandingView = computed(() => props.view === 'intro' || props.view === 'welcome')

const mainColumnMaxWidth = `${VALUE_CLAW_CHAT_MAIN_COLUMN_MAX_WIDTH_PX}px`
</script>

<template>
  <div class="column">
    <MainHeader :title="headerTitle" :mode="headerMode" :session-type="headerSessionType" />

    <ScrollView class="body">
      <div
        class="main-column-content body-content"
        :class="isLandingView && 'body-content--landing'"
      >
        <Intro
          v-if="view === 'intro'"
          :preset-questions-by-mode="modePresetQuestionsByMode"
          :loading="modePresetQuestionsLoading"
          @use-example="emit('useIntroExample', $event)"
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
      </div>
    </ScrollView>

    <MainFooter
      :show-mode-tabs="canUseChat && view === 'intro'"
      :active-mode="activeMode"
      :compose-mode="headerMode ?? activeMode"
      :compose-text="composeText"
      :sending="sending"
      :input-disabled="!canUseChat"
      @select-mode="emit('selectIntroMode', $event)"
      @update:compose-text="emit('update:composeText', $event)"
      @send="emit('send')"
    />
  </div>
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
  min-height: 0;
  min-width: 0;

  :deep(.scroll-view) {
    height: 100%;
  }
}

.body-content--landing {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
</style>
