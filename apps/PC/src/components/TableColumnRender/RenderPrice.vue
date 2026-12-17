<script setup lang="ts">
import { $b } from '@/utils'

interface Props {
  price: number | string
  validNumber?: number
}

const props = defineProps<Props>()
</script>

<template>
  <span>
    <t-tooltip
      :content="$b(props.price).toPrice({ ellipsis: false })"
      :show-arrow="false"
    >
      {{ $b(props.price).toPrice({ validNumber: props.validNumber }) }}
    </t-tooltip>
  </span>
</template>

<style scoped lang="scss">

</style>
