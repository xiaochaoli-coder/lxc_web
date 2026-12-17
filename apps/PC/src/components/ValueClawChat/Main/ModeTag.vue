<script setup lang="ts">
import type { Mode, SessionType } from '../types'
import {
  getValueClawChatModeAccentStyle,
  getValueClawChatModeActiveStyle,
  getValueClawChatModeHoverCssVars
} from '../config'
import { getValueClawModeI18n } from '../utils/modeLabels'

interface Props {
  mode: Mode
  sessionType?: SessionType | null
  active?: boolean
  clickable?: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  click: []
}>()

const tagStyle = computed(() =>
  props.active
    ? getValueClawChatModeActiveStyle(props.mode)
    : getValueClawChatModeHoverCssVars(props.mode)
)

const tagLabel = computed(() => getValueClawModeI18n(props.mode, 'tagLabel', props.sessionType))
</script>

<template>
  <component
    :is="clickable ? 'button' : 'span'"
    :type="clickable ? 'button' : undefined"
    class="mode-tag"
    :class="active && 'is-active'"
    :style="tagStyle"
    @click="clickable && emit('click')"
  >
    <span class="dot" :style="getValueClawChatModeAccentStyle(mode)" />
    {{ tagLabel }}
  </component>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.mode-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border: none;
  //border-radius: 8px;
  .text-caption-2();
  font-weight: 500;
  color: var(--v-text-500);
  background: transparent;
  cursor: default;
  transition:
    background 0.2s,
    color 0.2s;

  &.is-active {
    color: inherit;
  }
}

button.mode-tag {
  cursor: pointer;
}

.dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  flex-shrink: 0;
}
</style>
