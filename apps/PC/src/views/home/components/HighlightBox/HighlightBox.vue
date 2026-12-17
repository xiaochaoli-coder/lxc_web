<script setup lang="ts">
import { useHighlightBoxSetup } from '@/views/home/components/HighlightBox/hooks.ts'

const { highlightBoxKey } = useHighlightBoxSetup()

const boxRefSet = inject(highlightBoxKey)
</script>

<template>
  <div :ref="dom => boxRefSet?.add(dom as HTMLDivElement)" class="highlight-box">
    <div class="highlight-box_inner">
      <slot />
    </div>
  </div>
</template>

<style scoped lang="less">
.highlight-box {
  position: relative;
  z-index: 1;
  overflow: hidden;

  @heightLightSize: 200%;

  &::before {
    content: '';
    position: absolute;
    top: var(--y, -@heightLightSize);
    left: var(--x, -@heightLightSize);
    width: @heightLightSize;
    height: @heightLightSize;
    z-index: 2;
    background: radial-gradient(closest-side circle, var(--v-state-brand-1-300), transparent);
    border-radius: inherit;
    transform: translate(-50%, -50%);
  }

  &_inner {
    position: absolute;
    background: var(--v-bg-000);
    inset: 2px;
    z-index: 3;
    border-radius: inherit;
  }
}
</style>
