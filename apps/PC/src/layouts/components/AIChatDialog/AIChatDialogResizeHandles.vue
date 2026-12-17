<script setup lang="ts">
import type { ResizeDir } from './types'

const emit = defineEmits<{
  resizeMousedown: [dir: ResizeDir, event: MouseEvent]
}>()

function onMousedown(dir: ResizeDir, event: MouseEvent) {
  emit('resizeMousedown', dir, event)
}
</script>

<template>
  <div class="resize-handle resize-n" @mousedown="onMousedown('n', $event)" />
  <div class="resize-handle resize-s" @mousedown="onMousedown('s', $event)" />
  <div class="resize-handle resize-e" @mousedown="onMousedown('e', $event)" />
  <div class="resize-handle resize-w" @mousedown="onMousedown('w', $event)" />
  <div class="resize-handle resize-ne" @mousedown="onMousedown('ne', $event)" />
  <div class="resize-handle resize-nw" @mousedown="onMousedown('nw', $event)" />
  <div class="resize-handle resize-se" @mousedown="onMousedown('se', $event)" />
  <div class="resize-handle resize-sw" @mousedown="onMousedown('sw', $event)" />
</template>

<style scoped lang="less">
@resize-size: 6px;
@resize-corner: 12px;

.resize-handle {
  position: absolute;
  z-index: 10;

  &.resize-n {
    top: -@resize-size;
    left: @resize-corner;
    right: @resize-corner;
    height: @resize-size * 2;
    cursor: n-resize;
  }
  &.resize-s {
    bottom: -@resize-size;
    left: @resize-corner;
    right: @resize-corner;
    height: @resize-size * 2;
    cursor: s-resize;
  }
  &.resize-e {
    right: -@resize-size;
    top: @resize-corner;
    bottom: @resize-corner;
    width: @resize-size * 2;
    cursor: e-resize;
  }
  &.resize-w {
    left: -@resize-size;
    top: @resize-corner;
    bottom: @resize-corner;
    width: @resize-size * 2;
    cursor: w-resize;
  }

  &.resize-ne {
    top: -@resize-size;
    right: -@resize-size;
    width: @resize-corner + @resize-size;
    height: @resize-corner + @resize-size;
    cursor: ne-resize;
  }
  &.resize-nw {
    top: -@resize-size;
    left: -@resize-size;
    width: @resize-corner + @resize-size;
    height: @resize-corner + @resize-size;
    cursor: nw-resize;
  }
  &.resize-se {
    bottom: -@resize-size;
    right: -@resize-size;
    width: @resize-corner + @resize-size;
    height: @resize-corner + @resize-size;
    cursor: se-resize;
  }
  &.resize-sw {
    bottom: -@resize-size;
    left: -@resize-size;
    width: @resize-corner + @resize-size;
    height: @resize-corner + @resize-size;
    cursor: sw-resize;
  }
}
</style>
