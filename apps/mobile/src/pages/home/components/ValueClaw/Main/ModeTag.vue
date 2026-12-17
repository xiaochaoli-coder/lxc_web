<script setup lang="ts">
import type { Mode } from '../types'
import { getValueClawChatModeTabStyle } from '../chatConfig'
import { getValueClawModeI18n } from '../utils/modeLabels'

interface Props {
  mode: Mode
  active?: boolean
  clickable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  active: false,
  clickable: false
})

const emit = defineEmits<{
  click: []
}>()
</script>

<template>
  <view
    class="mode-tag"
    :class="{
      'is-active': props.active,
      'is-clickable': props.clickable,
    }"
    :style="getValueClawChatModeTabStyle(props.mode, props.active)"
    @click="props.clickable && emit('click')"
  >
    <text class="mode-tag__text">
      {{ getValueClawModeI18n(props.mode, 'label') }}
    </text>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.mode-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48rpx;
  padding: 8rpx 16rpx;
  border: 1px solid var(--v-border-200);
  background: var(--v-bg-50);
  color: var(--v-text-500);

  &.is-active {
    border-color: var(--vc-mode-active-border);
    background: var(--vc-mode-active-bg);
    color: var(--vc-mode-active-color);
  }

  &.is-clickable:active {
    opacity: 0.85;
  }
}

.mode-tag__text {
  .text-caption-2();
  color: inherit;
  white-space: nowrap;
}
</style>
