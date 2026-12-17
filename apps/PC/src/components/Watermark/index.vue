<script setup lang="ts">
import SvgIconLib from '@valulu/svg-library'
import { useAppStore } from '@/stores/app'

const props = withDefaults(
  defineProps<{
    width?: number | string
    opacity?: number
    // watermarkStyle?: string
    repeat?: boolean
  }>(),
  {
    width: 423,
    opacity: 0.1,
    repeat: false
  }
)
const appStore = useAppStore()

const watermarkRef = useTemplateRef<HTMLDivElement>('watermark')
let div: HTMLDivElement

function resetWaterMark() {
  if (!watermarkRef.value) return
  div?.remove()
  div = document.createElement('div')
  let width: string
  if (typeof props.width === 'number' || /^\d*$/.test(props.width)) {
    width = `${props.width}px`
  } else {
    width = props.width
  }
  const svgRaw = ((props.repeat ? SvgIconLib.icons.WatermarkY[0] : SvgIconLib.icons.Watermark[0]) as string).replace('#000000', appStore.semanticColor.icon['950'])
  Object.assign(div.style, {
    position: 'absolute',
    top: '0',
    left: '0',
    right: '0',
    bottom: '0',
    backgroundImage: `url(data:image/svg+xml,${encodeURIComponent(svgRaw)})`,
    backgroundSize: `min(${width}, calc(100% - 40px))`,
    backgroundRepeat: props.repeat ? 'repeat-y' : 'no-repeat',
    backgroundPosition: props.repeat ? 'center top' : 'center',
    pointerEvents: 'none',
    opacity: `${props.opacity}`,
    zIndex: '40'
  } as Partial<CSSStyleDeclaration>)
  watermarkRef.value.appendChild(div)
}

watch([() => props, () => appStore.isDark], () => {
  resetWaterMark()
}, {
  deep: true
})

const observer = new MutationObserver(entries => {
  for (const entity of entries) {
    for (const removedNode of entity.removedNodes) {
      if (removedNode === div) {
        resetWaterMark()
        return
      }
    }
    if (entity.target === div) {
      resetWaterMark()
    }
  }
})

onMounted(() => {
  resetWaterMark()

  observer.observe(watermarkRef.value!, {
    childList: true,
    subtree: true,
    attributes: true
  })
})

onUnmounted(() => {
  observer.disconnect()
})
</script>

<template>
  <div ref="watermark" class="watermark">
    <slot />
  </div>
</template>

<style scoped lang="less">
.watermark {
  position: relative;
}
</style>
