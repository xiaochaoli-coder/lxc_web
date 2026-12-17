<script setup lang="ts">
import type { BaseSortEvent, Sort } from '@/components/Table/types'
import { useEventBus } from '@vueuse/core'
import SvgIcon from '@/components/SvgIcon'
import { useTableSetup } from '@/components/Table/hooks'
import { useAppStore } from '@/stores/app'

defineOptions({ name: 'SortButton' })

const props = withDefaults(defineProps<Props>(), {
  allowReset: false
})

const emit = defineEmits<{
  sort: [BaseSortEvent]
}>()

interface Props {
  dataIndex: string | symbol
  allowReset?: boolean
}

const appStore = useAppStore()

const sortList = computed<Array<Sort>>(() => {
  const list: Array<Sort> = ['desc', 'asc']
  if (props.allowReset) {
    list.unshift('default')
  }
  return list
})

const currentSort = defineModel<Sort>({
  default: 'default'
})

const { injectionKey, sortChangeEventBusKey, setSortEventBusKey } = useTableSetup()

const tableKey = inject(injectionKey)

const setSortEventBus = useEventBus(setSortEventBusKey)

setSortEventBus.on(event => {
  if (event.symbol !== tableKey) return
  if (event.dataIndex !== props.dataIndex) return
  currentSort.value = event.sort
})

const sortChangeBus = useEventBus(sortChangeEventBusKey)

function handleSort() {
  const index = sortList.value.findIndex(item => item === currentSort.value)
  if (index === -1) {
    currentSort.value = 'desc'
  } else if (index === 0) {
    currentSort.value = sortList.value[sortList.value.length - 1]
  } else {
    currentSort.value = sortList.value[index - 1]
  }
  emit('sort', {
    dataIndex: props.dataIndex,
    sort: currentSort.value
  })
  if (!tableKey) return
  sortChangeBus.emit({
    dataIndex: props.dataIndex,
    sort: currentSort.value,
    symbol: tableKey
  })
}

sortChangeBus.on(event => {
  if (event.symbol !== tableKey) return
  if (event.dataIndex === props.dataIndex) return
  currentSort.value = 'default'
})
</script>

<template>
  <view class="sort-button" @click="handleSort">
    <SvgIcon
      icon="Up"
      size="16"
      :color="currentSort === 'asc' ? appStore.semanticColor.icon['brand-1'] : appStore.semanticColor.icon['400']"
    />
    <SvgIcon
      icon="Down"
      size="16"
      :color="currentSort === 'desc' ? appStore.semanticColor.icon['brand-1'] : appStore.semanticColor.icon['400']"
    />
  </view>
</template>

<style scoped lang="less">
.sort-button {
  width: 24rpx;
  height: 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  cursor: pointer;

  .svg-icon {
    position: absolute;

    &:first-child {
      top: 6rpx;
    }

    &:last-child {
      bottom: 6rpx;
    }
  }
}
</style>
