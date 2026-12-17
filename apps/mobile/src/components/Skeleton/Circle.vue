<script setup lang="ts">
defineOptions({ name: 'SkeletonCircle' })

const props = withDefaults(defineProps<Props>(), {})

interface Props {
  size: number | string
}

const size = computed(() => {
  if (typeof props.size === 'number' || /^\d*$/.test(props.size)) {
    return `${props.size}rpx`
  } else {
    return props.size
  }
})
</script>

<template>
  <view class="skeleton_circle" :style="`width: ${size}; height: ${size};`" />
</template>

<style scoped lang="less">
.skeleton_circle {
  border-radius: 50%;
  background-color: var(--v-bg-200);
}
</style>
