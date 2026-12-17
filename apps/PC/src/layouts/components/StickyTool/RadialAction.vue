<script setup lang="ts">
import type { FloatingToolItem } from './config'

interface Props {
  item: FloatingToolItem
  x: number
  y: number
  visible: boolean
  delayMs: number
}

const props = defineProps<Props>()
const emit = defineEmits<{
  select: [item: FloatingToolItem]
  hover: [hovered: boolean]
}>()

function handlePointerDown(event: PointerEvent) {
  event.preventDefault()
  emit('select', props.item)
}
</script>

<template>
  <button
    type="button"
    class="radial-action"
    :class="props.visible && 'radial-action--visible'"
    :style="{
      '--floating-action-x': `${props.x}px`,
      '--floating-action-y': `${props.y}px`,
      '--floating-action-delay': `${props.delayMs}ms`,
    }"
    :aria-label="props.item.title"
    @pointerenter="emit('hover', true)"
    @pointerleave="emit('hover', false)"
    @focus="emit('hover', true)"
    @blur="emit('hover', false)"
    @pointerdown.stop="handlePointerDown"
    @click.stop
  >
    <span class="radial-action__label">{{ props.item.title }}</span>
  </button>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.radial-action {
  position: fixed;
  left: var(--floating-action-x);
  top: var(--floating-action-y);
  z-index: 1201;
  width: 96px;
  min-height: 30px;
  margin: 0;
  padding: 0;
  border: none;
  background: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  pointer-events: none;
  opacity: 0;
  transform: scale(0.84);
  transition:
    opacity 0.32s ease var(--floating-action-delay),
    transform 0.32s ease var(--floating-action-delay);

  &--visible {
    pointer-events: auto;
    opacity: 1;
    transform: scale(1);
  }
}

.radial-action__label {
  min-width: 76px;
  min-height: 30px;
  box-sizing: border-box;
  padding: 8px 12px;
  border-radius: 16px;
  background: var(--v-bg-dialog-000);
  color: var(--v-text-600);
  box-shadow: var(--sticky-tool-surface-shadow);
  white-space: nowrap;
  text-align: center;
  .text-caption-2b();
}
</style>
