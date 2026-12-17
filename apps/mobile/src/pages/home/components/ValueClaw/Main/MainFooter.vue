<script setup lang="ts">
import type { Mode } from '../types'
import { VALUE_CLAW_CHAT_INPUT_MAX_LENGTH } from '../chatConfig'
import ValueClawComposeInput from '../components/ValueClawComposeInput.vue'
import { getValueClawComposePlaceholder, useValueClawChatModeList } from '../utils/modeLabels'
import ModeTag from './ModeTag.vue'

interface Props {
  showModeTabs?: boolean
  activeMode?: Mode | null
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

const composeModel = computed({
  get: () => props.composeText,
  set: (value: string) => emit('update:composeText', value.slice(0, VALUE_CLAW_CHAT_INPUT_MAX_LENGTH))
})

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
  <view class="footer">
    <view class="footer-fade" />
    <view class="main-column-content footer-content">
      <view v-if="showModeTabs && activeMode" class="mode-toolbar">
        <ModeTag
          v-for="item in modeList"
          :key="item.mode"
          clickable
          :mode="item.mode"
          :active="activeMode === item.mode"
          @click="emit('selectMode', item.mode)"
        />
      </view>
      <ValueClawComposeInput
        v-model="composeModel"
        :disabled="props.inputDisabled"
        :send-disabled="!canSend"
        :placeholder="composePlaceholder"
        @send="emit('send')"
      />
      <!--      <view class="disclaimer"> -->
      <!--        <text>{{ $t('valueClaw.chatDisclaimerShort') }}</text> -->
      <!--      </view> -->
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';
@import './mainColumnContent.less';

.footer {
  position: relative;
  flex-shrink: 0;
  width: 100%;
  //border-top: 1px solid var(--v-border-200);
  //background: var(--v-bg-000);
}

.footer-fade {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 100%;
  height: 32rpx;
  pointer-events: none;
  background: linear-gradient(to top, var(--v-bg-100), rgba(255, 255, 255, 0));
}

.footer-content {
  position: relative;
  z-index: 1;
  padding: 24rpx 48rpx calc(24rpx + var(--tabbar-height));
}

.mode-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-bottom: 16rpx;
}

.disclaimer {
  .text-caption-3();
  color: var(--v-text-400);
  text-align: center;
  margin-top: 16rpx;
}
</style>
