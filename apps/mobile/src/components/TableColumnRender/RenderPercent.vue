<script setup lang="ts">
import { $b } from '@/utils'

interface Props {
  percent: number | string
}

const props = defineProps<Props>()
</script>

<template>
  <text>{{ $b(props.percent).toFixed(2) }}%</text>
</template>

<style scoped lang="scss">

</style>
