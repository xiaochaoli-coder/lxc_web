<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '@/stores/app'

const props = withDefaults(
  defineProps<{
    type?: 'increase' | 'decrease'
    value?: number
    size?: number | string
  }>(),
  {
    size: 40
  }
)

const appStore = useAppStore()

// type 优先
const trendType = computed(() => {
  if (props.type) {
    return props.type
  }
  return props.value && props.value >= 0 ? 'increase' : 'decrease'
})
</script>

<template>
  <view class="flex items-center">
    <v-svg-icon v-if="trendType === 'increase'" icon="GraphArrowIncrease" :size="size" :color="appStore.semanticColor.state.success['500']" />
    <v-svg-icon v-if="trendType === 'decrease'" icon="GraphArrowDecrease" :size="size" :color="appStore.semanticColor.state.error['500']" />
  </view>
</template>

<style lang="scss" scoped></style>
