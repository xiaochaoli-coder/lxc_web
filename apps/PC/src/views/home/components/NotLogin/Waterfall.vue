<script setup lang="ts">
import { useWindowSize, watchDebounced } from '@vueuse/core'

interface Props {
  columnNumber: number
  data: Array<any>
}

const props = defineProps<Props>()

const emit = defineEmits<{
  load: []
}>()

const columns = ref<typeof props.data[]>([])
const columnRefs = reactive<Array<HTMLDivElement>>([])

function setColumnRef(el: Element | ComponentPublicInstance, index: number) {
  columnRefs[index] = el as HTMLDivElement
}

async function layout() {
  columns.value = Array.from({ length: props.columnNumber }).fill(null).map(() => [])
  columnRefs.length = 0
  await nextTick()

  if (!columnRefs.length) return

  for (const item of props.data) {
    let minHeight = Infinity
    let minIndex = 0

    columnRefs.forEach((col, index) => {
      if (col) {
        const height = col.getBoundingClientRect().height
        if (height < minHeight) {
          minHeight = height
          minIndex = index
        }
      }
    })

    columns.value[minIndex].push(item)
    await nextTick()
  }

  emit('load')
}

watch(() => props.columnNumber, () => {
  setTimeout(layout, 0)
}, { immediate: true })

const { width } = useWindowSize()
watchDebounced(width, () => {
  setTimeout(layout, 0)
}, {
  debounce: 1000
})
</script>

<template>
  <div class="waterfall">
    <div
      v-for="(colItem, index) in columns"
      :key="index"
      :ref="dom => setColumnRef(dom!, index)"
      class="column"
    >
      <slot
        v-for="item in colItem"
        :key="item.id"
        class="item"
        :item="item"
      />
    </div>
  </div>
</template>

<style scoped lang="less">
.waterfall {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 20px;
  width: 100%;

  .column {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 20px;
    min-width: 0; /* 防止 flex 子项溢出 */
  }

  .item {
    max-width: 340px;
    width: 100%;
  }
}
</style>
