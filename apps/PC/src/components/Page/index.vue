<script setup lang="ts">
import type { Size } from '@/components/Page/types.ts'
import { useLayout } from '@/hooks/useLayout.ts'

interface Props {
  maxWidth?: number | string
  minWidth?: number | string
  safeAreaWidth?: number | string
  safeAreaHeight?: number | string
  noPadding?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  maxWidth: 1440,
  minWidth: 600,
  safeAreaWidth: 20,
  safeAreaHeight: 16,
  noPadding: false
})

const maxWidth = computed(() => {
  if (typeof props.maxWidth === 'number' || /^\d*$/.test(props.maxWidth)) {
    return `${props.maxWidth}px`
  } else {
    return props.maxWidth
  }
})

const minWidth = computed(() => {
  if (typeof props.minWidth === 'number' || /^\d*$/.test(props.minWidth)) {
    return `${props.minWidth}px`
  } else {
    return props.minWidth
  }
})

const safeAreaWidth = computed(() => {
  if (typeof props.safeAreaWidth === 'number' || /^\d*$/.test(props.safeAreaWidth)) {
    return `${props.safeAreaWidth}px`
  } else {
    return props.safeAreaWidth
  }
})

const safeAreaHeight = computed(() => {
  if (typeof props.safeAreaHeight === 'number' || /^\d*$/.test(props.safeAreaHeight)) {
    return `${props.safeAreaHeight}px`
  } else {
    return props.safeAreaHeight
  }
})

const { injectionKey } = useLayout()

const width = inject(injectionKey)!

const size = computed<Size>(() => {
  const pageWidth = width.value + (Number.parseInt(safeAreaWidth.value) * 2)
  if (pageWidth >= 1920) return 'xl'
  else if (pageWidth >= 1440) return 'lg'
  else if (pageWidth >= 1024) return 'md'
  else if (pageWidth >= 600) return 'sm'
  else return 'xs'
})
</script>

<template>
  <div class="page" :class="size">
    <div class="container" :class="{ 'no-padding': noPadding }">
      <slot v-if="$slots.xs && ['xs'].includes(size)" name="xs" :size="size">
        xs
      </slot>
      <slot v-else-if="$slots.sm && ['xs', 'sm'].includes(size)" name="sm" :size="size">
        sm
      </slot>
      <slot v-else-if="$slots.md && ['xs', 'sm', 'md'].includes(size)" name="md" :size="size">
        md
      </slot>
      <slot v-else-if="$slots.lg && ['xs', 'sm', 'md', 'lg'].includes(size)" name="lg" :size="size">
        lg
      </slot>
      <slot v-else-if="$slots.xl" name="xl" :size="size">
        xl
      </slot>
      <slot v-else :size="size" />
    </div>
  </div>
</template>

<style scoped lang="less">
.page {
  width: 100%;
  margin: 0 auto;
  display: flex;
  justify-content: center;

  .container {
    padding: v-bind(safeAreaHeight) v-bind(safeAreaWidth);
    width: 100%;
    max-width: min(100%, v-bind(maxWidth));
    min-width: v-bind(minWidth);
    &.no-padding {
      padding: 0;
    }
  }
}
</style>
