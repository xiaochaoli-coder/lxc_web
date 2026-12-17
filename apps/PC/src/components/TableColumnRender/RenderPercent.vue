<script setup lang="ts">
import { $b } from '@/utils'

interface Props {
  percent: number | string
}

const props = defineProps<Props>()
</script>

<template>
  <span>{{ $b(props.percent).toFixed(2) }}%</span>
</template>

<style scoped lang="scss">

</style>
