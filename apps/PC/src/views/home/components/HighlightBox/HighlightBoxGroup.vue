<script setup lang="ts">
import { useHighlightBoxSetup } from '@/views/home/components/HighlightBox/hooks.ts'

const containerRef = useTemplateRef<HTMLDivElement>('container')
const boxRefSet = reactive(new Set<HTMLDivElement>())

const { highlightBoxKey } = useHighlightBoxSetup()

provide(highlightBoxKey, boxRefSet)

onMounted(() => {
  if (!containerRef.value) return
  containerRef.value.onmouseleave = function () {
    for (const dom of boxRefSet) {
      dom.style.setProperty('--x', '')
      dom.style.setProperty('--y', '')
    }
  }
  containerRef.value.onmousemove = function (e) {
    for (const dom of boxRefSet) {
      const rect = dom.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      dom.style.setProperty('--x', `${x}px`)
      dom.style.setProperty('--y', `${y}px`)
    }
  }
})
</script>

<template>
  <div ref="container">
    <slot />
  </div>
</template>

<style scoped lang="less">

</style>
