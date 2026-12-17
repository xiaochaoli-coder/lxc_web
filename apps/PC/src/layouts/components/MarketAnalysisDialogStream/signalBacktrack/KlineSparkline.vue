<script lang="ts" setup>
interface Props {
  points: number[]
  strokeColor: string
  width?: number
  height?: number
}

const props = withDefaults(defineProps<Props>(), {
  width: 80,
  height: 24
})

const polylinePoints = computed(() => {
  const pts = props.points
  if (!pts.length)
    return ''
  const w = props.width
  const h = props.height
  const step = pts.length > 1 ? w / (pts.length - 1) : 0
  return pts
    .map((y, i) => {
      const x = step * i
      const py = (1 - y) * h
      return `${x},${py}`
    })
    .join(' ')
})
</script>

<template>
  <svg
    :width="props.width"
    :height="props.height"
    :viewBox="`0 0 ${props.width} ${props.height}`"
    class="kline-sparkline"
    aria-hidden="true"
  >
    <polyline
      :points="polylinePoints"
      fill="none"
      :stroke="props.strokeColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>

<style lang="less" scoped>
.kline-sparkline {
  display: block;
  flex-shrink: 0;
}
</style>
