import type { Ref } from 'vue'
import { useElementSize } from '@vueuse/core'
import { useAppStore } from '@/stores/app'

interface VisibleInlineItem {
  label: string
  value: string | number
}

interface UseVisibleInlineItemsOptions {
  items: Ref<VisibleInlineItem[]>
  containerRef: Ref<HTMLElement | null | undefined>
  hideRef?: Ref<HTMLElement | null | undefined>
  gap?: number
  maxRows?: number
}

const DEFAULT_TAG_GAP = 4

function countVisibleInRows(
  widths: number[],
  containerWidth: number,
  maxRows: number,
  gap: number
) {
  if (!containerWidth) return widths.length

  let row = 0
  let rowWidth = 0
  let visibleCount = 0

  for (const width of widths) {
    const gapBefore = rowWidth > 0 ? gap : 0
    if (rowWidth + gapBefore + width > containerWidth) {
      row++
      if (row >= maxRows) break
      rowWidth = 0
    }

    const nextGap = rowWidth > 0 ? gap : 0
    rowWidth += nextGap + width
    visibleCount++
  }

  return visibleCount
}

export function useVisibleInlineItems(options: UseVisibleInlineItemsOptions) {
  const appStore = useAppStore()
  const hideRef = options.hideRef ?? useTemplateRef<HTMLDivElement>('hide')
  const itemWidths = ref<number[]>([])
  const gap = options.gap ?? DEFAULT_TAG_GAP
  const maxRows = options.maxRows ?? 2

  const { width: containerWidth } = useElementSize(() => options.containerRef.value ?? null)

  async function measureItemWidths() {
    await nextTick()
    if (!hideRef.value) {
      itemWidths.value = []
      return
    }
    itemWidths.value = [...hideRef.value.children].map(child => (child as HTMLElement).offsetWidth)
  }

  watch([options.items, () => appStore.locale], measureItemWidths, { immediate: true })

  watch(containerWidth, measureItemWidths)

  const visibleItems = computed(() => {
    const list = options.items.value
    if (!list.length) return list
    if (!containerWidth.value || !itemWidths.value.length) return list

    const visibleCount = countVisibleInRows(
      itemWidths.value,
      containerWidth.value,
      maxRows,
      gap
    )

    return list.slice(0, visibleCount)
  })

  return {
    hideRef,
    visibleItems
  }
}
