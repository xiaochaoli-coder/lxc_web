<script setup lang="ts">
import type { Font, Option } from './types'
import rules from '@valulu/unocss-preset/rules'

defineOptions({ name: 'SkeletonText' })

const props = withDefaults(defineProps<Props>(), {})

interface Props {
  font: Font
  height?: string
}

const map = reactive(new Map<Font, Option>(rules))

const outerHeight = computed(() => map.get(props.font)?.['line-height'])
const innerHeight = computed(() => map.get(props.font)?.['font-size'])
</script>

<template>
  <div class="skeleton_text" :style="`height: ${props.height ?? outerHeight};`">
    <div class="skeleton_text_inner" :style="`height: ${props.height ?? innerHeight};`" />
  </div>
</template>

<style scoped lang="less">
.skeleton_text {
  display: flex;
  align-items: center;
  justify-content: center;

  &_inner {
    width: 100%;
    background-color: var(--v-bg-200);
    animation: skeleton-flashed 3s linear infinite;
  }

  @keyframes skeleton-flashed {
    0% {
      opacity: 1;
    }
    50% {
      opacity: 0.5;
      background-color: var(--v-bg-50);
    }
    100% {
      opacity: 1;
    }
  }
}
</style>
