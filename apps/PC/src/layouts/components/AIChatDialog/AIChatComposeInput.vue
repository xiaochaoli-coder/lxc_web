<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { AI_CHAT_USER_QUESTION_MAX_LENGTH } from './config.ts'

type ComposeLayout = 'inline' | 'stacked'

interface Props {
  modelValue: string
  placeholder?: string
  disabled?: boolean
  sendDisabled?: boolean
  rows?: number | string
  maxlength?: number
  /** 发送按钮 `aria-label` */
  sendLabel?: string
  /**
   * `inline`：输入与发送同一行（默认）。
   * `stacked`：输入在上、底栏（工具栏 + 发送）在下，适合 Intro 等落地页。
   */
  layout?: ComposeLayout
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: '',
  disabled: false,
  sendDisabled: false,
  rows: 1,
  maxlength: AI_CHAT_USER_QUESTION_MAX_LENGTH,
  sendLabel: () => $t('aiChatDialog.send'),
  layout: 'inline'
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'send': []
}>()

/** 输入区随内容增高，超过此行数后固定高度并出现纵向滚动 */
const COMPOSE_MAX_VISIBLE_LINES = 8

const appStore = useAppStore()

const textareaRef = useTemplateRef<HTMLTextAreaElement>('composeField')

const text = computed({
  get: () => props.modelValue,
  set: (value: string) => emit('update:modelValue', value)
})

function resizeComposeField() {
  const el = textareaRef.value
  if (!el) return

  const computedStyle = window.getComputedStyle(el)
  const lineHeightPx = Number.parseFloat(computedStyle.lineHeight)
  const lineHeight = Number.isFinite(lineHeightPx) ? lineHeightPx : 22
  const padTop = Number.parseFloat(computedStyle.paddingTop)
  const padBottom = Number.parseFloat(computedStyle.paddingBottom)
  const paddingY = (Number.isFinite(padTop) ? padTop : 7) + (Number.isFinite(padBottom) ? padBottom : 7)
  const maxScrollHeight = lineHeight * COMPOSE_MAX_VISIBLE_LINES + paddingY

  el.style.height = 'auto'
  const fullScrollHeight = el.scrollHeight
  const nextHeight = Math.min(fullScrollHeight, maxScrollHeight)
  el.style.height = `${nextHeight}px`
  el.style.overflowY = fullScrollHeight > maxScrollHeight ? 'auto' : 'hidden'
}

watch(text, () => {
  resizeComposeField()
}, { flush: 'post' })

watch(() => props.layout, () => {
  nextTick(() => resizeComposeField())
})

onMounted(() => {
  nextTick(() => resizeComposeField())
})

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    if (!props.disabled && !props.sendDisabled)
      emit('send')
  }
}
</script>

<template>
  <div
    class="ai-chat-compose-input"
    :class="layout === 'stacked' && 'ai-chat-compose-input--stacked'"
  >
    <textarea
      ref="composeField"
      v-model="text"
      class="ai-chat-compose-input__field"
      :placeholder="placeholder"
      :rows="rows"
      :maxlength="maxlength"
      :disabled="disabled"
      @keydown="onKeydown"
    />
    <div
      v-if="layout === 'stacked'"
      class="ai-chat-compose-input__bottom"
    >
      <div v-if="$slots.toolbar" class="ai-chat-compose-input__toolbar">
        <slot name="toolbar" />
      </div>
      <button
        type="button"
        class="ai-chat-compose-input__send"
        :disabled="sendDisabled || disabled"
        :aria-label="sendLabel"
        @click="emit('send')"
      >
        <SvgIcon
          icon="PapeAirplane3"
          size="20"
          :color="appStore.semanticColor.icon['static-0']"
        />
      </button>
    </div>
    <button
      v-else
      type="button"
      class="ai-chat-compose-input__send"
      :disabled="sendDisabled || disabled"
      :aria-label="sendLabel"
      @click="emit('send')"
    >
      <SvgIcon
        icon="PapeAirplane3"
        size="20"
        :color="appStore.semanticColor.icon['static-0']"
      />
    </button>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';
@import '@/styles/mixin';

.ai-chat-compose-input {
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  background: var(--v-bg-50);
  padding: 8px;
  border-radius: 0;
  border: 1px solid var(--v-border-200);

  &--stacked {
    flex-direction: column;
    align-items: stretch;

    .ai-chat-compose-input__field {
      flex: none;
      width: 100%;
    }
  }
}

.ai-chat-compose-input__bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}

.ai-chat-compose-input__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
}

.ai-chat-compose-input__field {
  flex: 1;
  min-width: 0;
  min-height: 36px;
  border: none;
  outline: none;
  resize: none;
  background: transparent;
  .text-caption-1();
  color: var(--v-text-800);
  line-height: 22px;
  padding: 7px 0;
  overflow-x: hidden;
  overflow-y: hidden;
  overflow-wrap: break-word;
  .scrollbar();

  &::placeholder {
    color: var(--v-text-300);
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
}

.ai-chat-compose-input__send {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  background: var(--v-bg-brand-1);
  border: none;
  border-radius: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.2s;

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  &:not(:disabled):hover {
    opacity: 0.88;
  }
}
</style>
