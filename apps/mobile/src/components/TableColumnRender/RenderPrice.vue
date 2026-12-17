<script setup lang="ts">
import type { TooltipInstance } from '@wot-ui/ui/components/wd-tooltip/types'
import { $b } from '@/utils'

interface Props {
  price: number | string
}

const props = defineProps<Props>()

const tooltipRef = useTemplateRef<TooltipInstance>('tooltip')

function handleTouchstart() {
  tooltipRef.value?.open()
}

function handleTouchend() {
  tooltipRef.value?.close()
}
</script>

<template>
  <view @touchstart="handleTouchstart" @touchend="handleTouchend" @touchmove.stop.prevent>
    <wd-tooltip
      ref="tooltip"
      disabled
      placement="top"
      :content="$b(props.price).toPrice({ ellipsis: false })"
      :visible-arrow="false"
    >
      {{ $b(props.price).toPrice() }}
    </wd-tooltip>
  </view>
</template>

<style scoped lang="scss">

</style>
