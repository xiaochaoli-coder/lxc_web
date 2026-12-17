<script setup lang="tsx">
import type { FunctionalComponent } from 'vue'
import type { BaseSortEvent, Column, ExpandEvent, SortEvent } from '@/components/Table/types'
import type { VIPMaskOption } from '@/components/VIPMask/types'
import { useEventBus } from '@vueuse/core'
import { withModifiers } from 'vue'
import { SkeletonText } from '@/components/Skeleton'
import SvgIcon from '@/components/SvgIcon'
import { UniView } from '@/components/TsxHelper'
import VIPMask from '@/components/VIPMask'
import { useAppStore } from '@/stores/app'
import { getNodesBoundingClientRect } from '@/utils/mobile'
import { useTableSetup } from './hooks'
import SortButton from './SortButton.vue'

defineOptions({ name: 'BaseTable' })

const props = withDefaults(defineProps<Props>(), {
  columns: () => [],
  data: () => [],
  pageSize: 10,
  expandHeight: 320,
  hideHead: false,
  loading: false,
  isScrollStart: false
})

const emit = defineEmits<{
  sort: [BaseSortEvent]
  load: []
  expand: [ExpandEvent]
  rowClick: [any, number]
}>()

interface Props {
  dataKey: string
  data?: Array<any>
  pageSize?: number
  columns?: Array<Column>
  expandHeight?: number | string
  hideHead?: boolean
  loading?: boolean
  rowClassName?: string | ((row: any, index: number) => string)
  // eslint-disable-next-line vue/prop-name-casing
  VIPMaskProps?: VIPMaskOption
  isScrollStart?: boolean
}

const id = useId()

const { injectionKey, setSortEventBusKey } = useTableSetup()

const tableKey = Symbol('table-key')

provide(injectionKey, tableKey)

const setSortEventBus = useEventBus(setSortEventBusKey)

const sorter = defineModel<SortEvent>('sorter')

watch(sorter, value => {
  if (!value) return
  setTimeout(() => {
    setSortEventBus.emit({
      dataIndex: value.column,
      sort: value.asc ? 'asc' : 'desc',
      symbol: tableKey
    })
  }, 0)
}, { immediate: true })

let unTitleCount = 0

const columns = computed<Array<Column>>(() => {
  return props.columns.map(v => {
    const isNumber = (str: string | number) => typeof str === 'number' || /^\d*$/.test(str)
    const minWidth = (v.minWidth && isNumber(v.minWidth)) ? `${v.minWidth}rpx` : v.minWidth
    const width = (v.width && isNumber(v.width)) ? `${v.width}rpx` : v.width
    if (v.type === 'index') {
      return {
        ...v,
        dataIndex: `table-${id}-${++unTitleCount}` || v.type,
        align: v.align || 'left',
        minWidth,
        width
      }
    } else if (v.type === 'expand') {
      return {
        ...v,
        dataIndex: `table-${id}-${++unTitleCount}` || v.type,
        align: v.align || 'right',
        minWidth,
        width
      }
    } else {
      return {
        ...v,
        type: 'data',
        dataIndex: v.dataIndex || `table-${id}-${++unTitleCount}` || v.type,
        align: v.align || 'left',
        minWidth,
        width
      }
    }
  })
})

const leftFixedColumnsWidths = ref<Array<number>>([])
const rightFixedColumnsWidths = ref<Array<number>>([])

function calculateCumulativeSum(list: Array<number>) {
  if (!list.length) return []
  return list.map((_, index) => list.slice(0, index).reduce((sum, num) => sum + num, 0))
}

async function initLeftFixedColumnsWidths() {
  const nodes = await getNodesBoundingClientRect(`#${id} .base-table_head_tr_th.fixed-column-left`)
  if (!nodes) return
  leftFixedColumnsWidths.value = calculateCumulativeSum(nodes.map(v => v.width!))
}

async function initLeftRightColumnsWidths() {
  const nodes = await getNodesBoundingClientRect(`#${id} .base-table_head_tr_th.fixed-column-right`)
  if (!nodes) return
  const widths = calculateCumulativeSum(nodes.reverse().map(v => v.width!)).reverse()
  while (widths.length < columns.value.length) {
    widths.unshift(0)
  }
  rightFixedColumnsWidths.value = widths
}

watch([() => props.data, columns], async () => {
  await nextTick()
  setTimeout(() => {
    emit('load')
    initLeftFixedColumnsWidths()
    initLeftRightColumnsWidths()
  }, 0)
}, { immediate: true })

const expandHeight = computed(() => {
  if (typeof props.expandHeight === 'number' || /^\d*$/.test(props.expandHeight)) {
    return `${props.expandHeight}rpx`
  } else {
    return props.expandHeight
  }
})

const expandKeySet = reactive<Set<any>>(new Set([]))
const expandLoadingSet = reactive<Set<any>>(new Set([]))
const expandAnimationSet = reactive<Set<any>>(new Set([]))

function handleExpand(key: any) {
  if (expandLoadingSet.has(key)) return
  expandLoadingSet.add(key)
  emit('expand', {
    key,
    expand: !expandKeySet.has(key)
  })
  if (expandKeySet.has(key)) {
    expandAnimationSet.delete(key)
    setTimeout(() => {
      expandKeySet.delete(key)
      expandLoadingSet.delete(key)
    }, 300)
  } else {
    expandKeySet.add(key)
    setTimeout(() => {
      expandAnimationSet.add(key)
      expandLoadingSet.delete(key)
    }, 0)
  }
}

const appStore = useAppStore()

const RenderBody: FunctionalComponent<{
  column: Column
  rowData: any
  index: number
}> = renderBodyProps => {
  const { column, index } = renderBodyProps
  const rowData = renderBodyProps.rowData || (renderBodyProps as any)['row-data']

  const getValueByPath = (obj: { [key: string]: any }, path: any) => {
    if (typeof column.dataIndex !== 'string') return ''
    return path.split('.').reduce((v: { [key: string]: any }, key: string) => {
      return v && v[key] !== void 0 ? v[key] : ''
    }, obj)
  }
  
  const value = getValueByPath(rowData, column.dataIndex)
  
  if (typeof column.render === 'function') {
    return column.render(rowData, column, value, index) ?? '--'
  } else if (column.type === 'expand') {
    return (
      <SvgIcon
        class={{
          'cursor-pointer': true,
          'icon-expand': expandAnimationSet.has(rowData[props.dataKey])
        }}
        icon="TaillessLineArrowDown1"
        size="32rpx"
        color={appStore.semanticColor.icon['400']}
        {
          ...{
            onClick: withModifiers(() => handleExpand(rowData[props.dataKey]), ['stop'])
          }
        }
      />
    )
  } else {
    return <UniView>{value ?? '--'}</UniView>
  }
}

function onSort(e: BaseSortEvent) {
  emit('sort', e)
}

function handleRowClick(rowData: any, index: number) {
  emit('rowClick', toRaw(rowData), index)
}

function getClass(column: Column, index: number): Array<string> {
  const result: Array<string> = []
  if (column.sort) result.push('sort')
  if (column.fixed === 'left') {
    result.push('fixed-column-left')
    if (index === leftFixedColumnsWidths.value.length - 1) {
      result.push('fixed-column-left-last')
    }
    if (props.isScrollStart && column.canHide) {
      result.push('symbol-hidden')
    }
    return result
  }
  if (column.fixed === 'right') {
    result.push('fixed-column-right')
    /**
     * 1: fixed: 'left' 数量大于 1 时，rightFixedColumnsWidths 中一定有大于 0 的数，这个树出现的位置就是第一个 fixed: 'left' 的位置
     * 2: fixed: 'left' 数量等于 1 时，rightFixedColumnsWidths 全为 0
     */
    const fixedWidthIndex = rightFixedColumnsWidths.value.findIndex(Boolean)
    if (index === fixedWidthIndex || fixedWidthIndex === -1) {
      result.push('fixed-column-right-first')
    }
    return result
  }
  return result
}

function getRowClassName(row: any, index: number) {
  if (typeof props.rowClassName === 'function') {
    return props.rowClassName(row, index)
  } else {
    return props.rowClassName
  }
}

defineExpose({
  expand(key: any, isExpand?: boolean) {
    if (typeof isExpand === 'undefined') {
      handleExpand(key)
    }
    if (isExpand && expandKeySet.has(key)) return
    if (!isExpand && !expandKeySet.has(key)) return
    handleExpand(key)
  }
})
</script>

<template>
  <view :id="id" class="base-table">
    <view class="base-table_head">
      <view class="base-table_head_tr">
        <view
          v-for="(column, columnIndex) in columns"
          :key="column.dataIndex"
          :style="{
            paddingTop: props.hideHead ? 0 : void 0,
            paddingBottom: props.hideHead ? 0 : void 0,
            minWidth: column.minWidth,
            width: column.width,
            left: column.fixed === 'left' ? `${leftFixedColumnsWidths[columnIndex]}px` : void 0,
            right: column.fixed === 'right' ? `${rightFixedColumnsWidths[columnIndex]}px` : void 0,
          }"
          class="base-table_head_tr_th"
          :data-colkey="column.dataIndex"
          :class="getClass(column, columnIndex)"
        >
          <view
            :style="props.hideHead && `height: 0; overflow: hidden;`"
            class="flex flex-items-center gap-8rpx"
            :class="`head-align_${column.align}`"
          >
            <slot v-if="column.slot" :name="`head.${column.slot}`" v-bind="column">
              {{ column.title }}
            </slot>
            <text v-else>
              {{ column.title }}
            </text>
            <SortButton
              v-if="column.sort && column.dataIndex"
              :data-index="column.dataIndex"
              @sort="onSort"
            />
          </view>
        </view>
      </view>
    </view>
    <VIPMask class="base-table_body" v-bind="props.VIPMaskProps">
      <template v-if="props.loading">
        <view v-for="item in props.pageSize" :key="item" class="base-table_body_tr">
          <view
            v-for="(column, columnIndex) in columns"
            :key="column.dataIndex"
            class="base-table_body_tr_td"
            :style="{
              left: column.fixed === 'left' ? `${leftFixedColumnsWidths[columnIndex]}px` : void 0,
              right: column.fixed === 'right' ? `${rightFixedColumnsWidths[columnIndex]}px` : void 0,
            }"
            :class="getClass(column, columnIndex)"
          >
            <slot
              v-if="column.slot"
              :name="`loading.${column.slot}`"
              :column="column"
            >
              <SkeletonText v-if="column.type === 'data'" font="text-caption-1" />
            </slot>
            <SkeletonText v-else-if="column.type === 'data'" font="text-caption-1" />
          </view>
        </view>
      </template>
      <template v-else>
        <template v-for="(item, index) in props.data" :key="item[props.dataKey]">
          <view
            class="base-table_body_tr"
            :class="getRowClassName(item, index)"
            :data-index="index"
            @click="handleRowClick(item, index)"
          >
            <view
              v-for="(column, columnIndex) in columns"
              :key="column.dataIndex"
              class="base-table_body_tr_td"
              :style="{
                left: column.fixed === 'left' ? `${leftFixedColumnsWidths[columnIndex]}px` : void 0,
                right: column.fixed === 'right' ? `${rightFixedColumnsWidths[columnIndex]}px` : void 0,
              }"
              :class="[
                `body-align_${column.align}`,
                `type_${column.type}`,
                ...getClass(column, columnIndex),
              ]"
            >
              <slot
                v-if="column.slot"
                :name="`body.${column.slot}`"
                :column="column"
                :row-data="item"
                :index="index"
              >
                <RenderBody :column="column" :row-data="item" :index="index" />
              </slot>
              <RenderBody v-else :column="column" :row-data="item" :index="index" />
            </view>
          </view>
          <view
            v-if="expandKeySet.has(item[props.dataKey])"
            class="base-table_body_tr expand h-0rpx"
            :style="expandAnimationSet.has(item[props.dataKey]) && {
              height: expandHeight,
            }"
          >
            <view
              :style="expandAnimationSet.has(item[props.dataKey]) && {
                height: expandHeight,
              }"
              class="expand_content"
            >
              <view />
              <view class="expand_content_inner">
                <slot
                  name="expand"
                  :row-data="item"
                  :index="index"
                />
              </view>
            </view>
          </view>
        </template>
      </template>
    </VIPMask>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.base-table {
  display: table;
  width: 100%;
  overflow-x: hidden;
  line-height: 0;

  &_head,
  &_body {
    &_tr {
      display: table-row;
      line-height: 0;

      &_th,
      &_td {
        display: table-cell;
        white-space: nowrap;
        vertical-align: middle;
        text-align: left;
        background: var(--v-bg-000);

        &.fixed-column-left {
          position: sticky;
          z-index: 1;
          touch-action: pan-y;
        }
        &.symbol-hidden {
          .render-symbol {
            width: 72rpx;
          }
        }

        &.fixed-column-right {
          position: sticky;
          z-index: 1;
          touch-action: pan-y;
        }

        &.fixed-column-left-last {
          box-shadow: var(--fixed-left-shadow);
        }

        &.fixed-column-right-first {
          box-shadow: var(--fixed-right-shadow);
        }

        uni-text {
          white-space: nowrap;
        }
      }

      .type_expand {
        line-height: 0;
      }

      .svg-icon {
        transition: all 0.3s;

        &.icon-expand {
          transform: rotate(180deg);
        }
      }
    }

    .expand {
      line-height: initial;
      position: relative;
      transition: height 0.3s;
      transform: translateZ(0); // IOS position: absolute; 定位异常

      &_content {
        position: absolute;
        height: 0;
        top: 0;
        right: 0;
        left: 0;
        transition: height 0.3s;
        touch-action: pan-y; // 禁用 x 轴滚动

        &_inner {
          position: sticky;
          left: 0;
          right: 0;
          width: var(--table-width, 100%);
          height: 100%;
          overflow: hidden;
        }
      }
    }
  }

  &_head {
    display: table-header-group;

    &_tr_th {
      color: var(--v-text-700);
      .text-caption-2();
    }

    .head-align {
      &_left {
        justify-content: left;
      }

      &_center {
        justify-content: center;
      }

      &_right {
        justify-content: right;
      }
    }
  }

  &_body {
    display: table-row-group;

    &_tr_td {
      color: var(--v-text-500);
      .text-caption-1();
    }

    .body-align {
      &_left {
        text-align: left;
      }

      &_center {
        text-align: center;
      }

      &_right {
        text-align: right;
      }
    }

    .sort {
      padding-right: 40rpx;

      &:last-child {
        padding-right: calc(40rpx - 8rpx);
      }
    }
  }
}
</style>
