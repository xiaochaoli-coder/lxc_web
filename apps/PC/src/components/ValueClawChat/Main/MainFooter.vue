<script setup lang="ts">
import type { Mode } from '../types'
import AIChatComposeInput from '@/layouts/components/AIChatDialog/AIChatComposeInput.vue'
import { VALUE_CLAW_CHAT_INPUT_MAX_LENGTH } from '../config'
import { getValueClawComposePlaceholder, useValueClawChatModeList } from '../utils/modeLabels'
import ModeTag from './ModeTag.vue'

interface Props {
  showModeTabs?: boolean
  activeMode?: Mode | null
  /** 输入框 placeholder 所用模式；聊天页传 headerMode，其余传 activeMode */
  composeMode?: Mode | null
  composeText?: string
  inputDisabled?: boolean
  sending?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  composeText: '',
  inputDisabled: false,
  sending: false
})

const emit = defineEmits<{
  'selectMode': [mode: Mode]
  'update:composeText': [value: string]
  'send': []
}>()

const canSend = computed(() => {
  if (props.inputDisabled)
    return false
  return !!props.composeText.trim().length
})

const modeList = useValueClawChatModeList()

const composePlaceholder = computed(() =>
  getValueClawComposePlaceholder(props.composeMode ?? props.activeMode ?? 'default')
)
</script>

<template>
  <div class="footer">
    <div class="main-column-content footer-content">
      <AIChatComposeInput
        :model-value="props.composeText"
        :disabled="props.inputDisabled"
        :send-disabled="!canSend"
        :placeholder="composePlaceholder"
        :maxlength="VALUE_CLAW_CHAT_INPUT_MAX_LENGTH"
        :send-label="$t('valueClaw.send')"
        :layout="showModeTabs && activeMode ? 'stacked' : 'inline'"
        @update:model-value="emit('update:composeText', $event)"
        @send="emit('send')"
      >
        <template v-if="showModeTabs && activeMode" #toolbar>
          <ModeTag
            v-for="item in modeList"
            :key="item.mode"
            clickable
            :mode="item.mode"
            :active="activeMode === item.mode"
            @click="emit('selectMode', item.mode)"
          />
        </template>
      </AIChatComposeInput>
      <div class="disclaimer">
        {{ $t('valueClaw.chatDisclaimerShort') }}
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';
@import './mainColumnContent.less';

.footer {
  flex-shrink: 0;
  width: 100%;
  border-top: 1px solid var(--v-border-200);
  background: var(--v-bg-dialog-000);
}

.footer-content {
  padding: 12px 52px;
}

.disclaimer {
  .text-caption-2();
  color: var(--v-text-400);
  text-align: center;
  margin-top: 8px;
}
</style>
