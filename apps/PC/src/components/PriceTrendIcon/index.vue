<script setup lang="ts">
import { computed } from 'vue'
import SvgIcon from '@/components/SvgIcon/index.vue'
import { useAppStore } from '@/stores/app'

const props = withDefaults(
  defineProps<{
    type?: 'increase' | 'decrease'
    value?: number
    size?: number | string
  }>(),
  {
    size: 24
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
  <div class="price-trend-icon">
    <SvgIcon
      v-if="trendType === 'increase'"
      icon="GraphArrowIncrease"
      :size="size"
      :color="appStore.semanticColor.state.success['500']"
    />
    <SvgIcon
      v-if="trendType === 'decrease'"
      icon="GraphArrowDecrease"
      :size="size"
      :color="appStore.semanticColor.state.error['500']"
    />
  </div>
</template>

<style lang="less" scoped>
.price-trend-icon {
  display: inline-flex;
  align-items: center;
}
</style>
