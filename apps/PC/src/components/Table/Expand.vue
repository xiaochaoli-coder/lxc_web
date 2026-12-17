<script setup lang="ts">
import { useEventBus } from '@vueuse/core'
import { useTableSetup } from '@/components/Table/hooks.ts'

interface Props {
  expandHeight: string | number
  expandKey: string | number
}

const props = defineProps<Props>()

const expandRef = useTemplateRef<HTMLDivElement>('expand')

const { injectionKey, closeExpandEventBusKey } = useTableSetup()

const tableKey = inject(injectionKey)

const closeExpandEventBus = useEventBus(closeExpandEventBusKey)

closeExpandEventBus.on(event => {
  if (event.symbol !== tableKey) return
  if (event.key !== props.expandKey) return
  expandRef.value?.style.setProperty('--expandHeight', '')
})

onMounted(async () => {
  let expandHeight: string
  if (typeof props.expandHeight === 'number' || /^\d*$/.test(props.expandHeight)) {
    expandHeight = `${props.expandHeight}px`
  } else {
    expandHeight = props.expandHeight
  }
  setTimeout(() => {
    expandRef.value?.style.setProperty('--expandHeight', expandHeight)
  }, 0)
})
</script>

<template>
  <div ref="expand" class="expand">
    <slot />
  </div>
</template>

<style scoped lang="less">
.expand {
  width: 100%;
  max-width: var(--table-width);
  height: var(--expandHeight, 0);
  overflow: hidden;
  transition: height 0.3s;
  white-space: initial;
}
</style>
