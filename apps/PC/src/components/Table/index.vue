<script setup lang="tsx">
import type { RowEventContext, SortInfo, TableSort } from 'tdesign-vue-next'
import type { PageInfo, PrimaryTableCol, RowClassNameParams } from 'tdesign-vue-next/esm'
import type { FunctionalComponent } from 'vue'
import type { Column, ExpandEvent, PaginationProps, SortEvent } from '@/components/Table/types'
import type { VIPMaskOption } from '@/components/VIPMask'
import { mockIcon } from '@valulu/mock'
import { useElementSize, useEventBus } from '@vueuse/core'
import Bowser from 'bowser'
import Mock from 'mockjs'
import { withModifiers } from 'vue'
import Empty from '@/components/Empty'
import { SkeletonText } from '@/components/Skeleton'
import { NativeSvgIcon, SvgIcon } from '@/components/SvgIcon'
import { useTableSetup } from '@/components/Table/hooks.ts'
import { useVIPMask } from '@/components/VIPMask'
import Watermark from '@/components/Watermark'
import { useAppStore } from '@/stores/app.ts'
import { scrollToView } from '@/utils'
import Expand from './Expand.vue'

interface Props {
  // common
  dataKey: string
  data?: Array<any>
  columns?: Array<Column>
  expandHeight?: number | string
  loading?: boolean
  rowClassName?: string | ((row: any, index: number) => string)
  pagination?: boolean
  total?: number
  mock?: null | (() => Record<string, any>)
  waterMark?: boolean
  waterMarkRepeat?: boolean
  // eslint-disable-next-line vue/prop-name-casing
  VIPMaskProps?: VIPMaskOption
  size?: 'small' | 'medium'
  // pc
  stripe?: boolean
  paginationProps?: PaginationProps
}

const props = withDefaults(defineProps<Props>(), {
  columns: () => [],
  data: () => [],
  expandHeight: 440,
  loading: false,
  pagination: true,
  total: 0,
  mock: null,
  waterMark: true,
  waterMarkRepeat: false,
  size: 'medium',
  stripe: true
})

const emit = defineEmits<{
  sort: [SortEvent]
  load: []
  expand: [ExpandEvent]
  rowClick: [any, number]
  reload: []
}>()

const id = useId()

const widthData = ref<Array<number>>([])

const paginationProps = computed<PaginationProps>(() => {
  return Object.assign({}, {
    showPageSize: true
  }, props.paginationProps || {})
})

/**
 * Alova 中 page & pageSize 会优先变动，loading 随后才会发生变化
 * 所以 render: (data, column, value, index) => index + 1 也就是排序会在 loading 前提前发生变化
 * 所以内部再维护一个 loading 在 page & pageSize 变动时立马变化
 * 即可保证排序不会被提前渲染
 */
const loading = ref(false)

watch(() => props.loading, async value => {
  loading.value = value
  if (value) return
  await nextTick()
  const doms = document.querySelectorAll(`#${id} .t-table .t-table__header tr th .t-table__th-cell-inner`)
  widthData.value = [...doms].map(v => v.clientWidth)
}, { immediate: true })

const columns = computed(() => props.columns.map((v, i) => {
  const type = v.type || 'data'
  return {
    ...v,
    type,
    slot: v.slot || `${i}-${String(v.dataIndex)}`
  }
}))

let unTitleCount = 0

const TColumns = computed(() => columns.value.map((v, i) => {
  if (!v.type) v.type = 'data'
  const _slot = `${v.slot}-${i}`
  return {
    title: `head.${_slot}`, // 头部插槽名
    colKey: v.dataIndex || `table-${id}-${++unTitleCount}` || v.type,
    align: v.align,
    cell: `body.${_slot}`, // 内容插槽名
    sorter: v.sort,
    minWidth: v.minWidth,
    width: v.type === 'expand' ? 32 : v.width,
    fixed: v.fixed
  } as PrimaryTableCol
}))

const appStore = useAppStore()

const { injectionKey, closeExpandEventBusKey } = useTableSetup()

const tableKey = Symbol('table-key')

provide(injectionKey, tableKey)

const closeExpandEventBus = useEventBus(closeExpandEventBusKey)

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
    closeExpandEventBus.emit({
      key,
      symbol: tableKey
    })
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

const page = defineModel<number>('page', {
  default: 1
})
const pageSize = defineModel<number>('pageSize', {
  default: 20
})

const RenderBody: FunctionalComponent<{
  column: Column
  rowData: any
  index: number
}> = RenderBodyProps => {
  const { column, index } = RenderBodyProps
  const rowData = RenderBodyProps.rowData || (RenderBodyProps as any)['row-data']

  const getValueByPath = (obj: { [key: string]: any }, path: any) => {
    if (typeof column.dataIndex !== 'string') return ''
    return path.split('.').reduce((v: { [key: string]: any }, key: string) => {
      return v && v[key] !== void 0 ? v[key] : ''
    }, obj)
  }

  const value = getValueByPath(rowData, column.dataIndex)

  if (typeof column.render === 'function') {
    return column.render(rowData, column, value, ((page.value - 1) * pageSize.value) + index) ?? '--'
  } else if (column.type === 'expand') {
    return (
      <t-button
        style="padding: 0;"
        shape="circle"
        variant="text"
        size="small"
        {...{
          onClick: withModifiers(() => handleExpand(rowData[props.dataKey]), ['stop'])
        }}
      >
        <SvgIcon
          class={{
            'icon': true,
            'cursor-pointer': true,
            'icon-expand': expandAnimationSet.has(rowData[props.dataKey])
          }}
          icon="TaillessLineArrowDown1"
          size="16"
          color={appStore.semanticColor.icon['400']}
        />
      </t-button>
    )
  } else {
    return <span>{value ?? '--'}</span>
  }
}

const sorter = defineModel<SortEvent>('sorter')

const TSort = computed<SortInfo | undefined>(() => {
  if (!sorter.value) return void 0
  return {
    sortBy: sorter.value.column,
    descending: !sorter.value.asc
  } as SortInfo
})

function onSortChange(sort: TableSort) {
  if (Array.isArray(sort) || !sort) return
  const result = {
    column: sort.sortBy,
    asc: !sort.descending
  }
  sorter.value = result
  emit('sort', result)
  emit('reload')
}

const mockNumber = ref(0)

const parser = Bowser.getParser(navigator.userAgent)
const isSafari = ['Safari'].includes(parser.getBrowserName())

const VIPMaskProps = computed(() => {
  const result = {
    position: props.VIPMaskProps?.position || (mockNumber.value
      ? {
          left: '0',
          bottom: '0',
          right: '0',
          height: `${mockNumber.value * ((props.size === 'small' ? 36 : 48) + Number(!props.stripe))}px`
        }
      : null),
    opacity: props.VIPMaskProps?.opacity
  }
  /**
   * 处理 Safari 定位异常，定位在 apps/PC/src/components/VIPMask/hooks.ts 处
   */
  if (isSafari && result.position?.bottom) {
    result.position.bottom = `${document.querySelector(`#${id} .t-table__header`)!.clientHeight}px`
  }
  return result
})

useVIPMask(`#${id} .t-table__body`, VIPMaskProps)

const data = ref<Array<any>>([])

watchEffect(() => {
  const notFullPage = props.data.length < pageSize.value
  const notAllData = (page.value - 1) * pageSize.value + props.data.length < props.total
  if (loading.value) {
    mockNumber.value = 0
    data.value = Array.from({ length: pageSize.value }).map((v, i) => ({
      [props.dataKey]: i
    }))
  } else if (notFullPage && notAllData) {
    if (props.data.length && !props.mock) {
      // mockNumber.value = Math.min(props.total - (page.value - 1) * pageSize.value, pageSize.value) - props.data.length
      mockNumber.value = pageSize.value - props.data.length
      data.value = [...props.data, ...Array.from({ length: mockNumber.value }).map((v, i) => ({
        ...props.data[Mock.Random.integer(0, props.data.length - 1)],
        [props.dataKey]: `mock-${i}`,
        icon: mockIcon
      }))]
    } else {
      mockNumber.value = pageSize.value
      data.value = Array.from({ length: pageSize.value }).map((v, i) => ({
        ...(props.mock
          ? props.mock()
          : {
              [props.dataKey]: `mock-${i}`,
              icon: mockIcon
            })
      }))
    }
  } else {
    mockNumber.value = 0
    data.value = props.data
  }
})

function rowClassName(params: RowClassNameParams<any>) {
  if (loading.value) return void 0
  if (typeof props.rowClassName === 'function') return props.rowClassName(params.row, params.rowIndex)
  else return props.rowClassName
}

function onRowClick(context: RowEventContext<any>) {
  emit('rowClick', context.row, (page.value - 1) * pageSize.value + context.index)
}

const tableRef = useTemplateRef<HTMLDivElement>('table')
const { width } = useElementSize(tableRef)

function onPaginationChange(pageInfo: PageInfo) {
  pageSize.value = pageInfo.pageSize
  loading.value = true
  if (document.querySelector(`#${id} .t-table__header`)!.getBoundingClientRect().top < 64) {
    // header not visible
    scrollToView(tableRef.value!, -16)
  }
}
</script>

<template>
  <div :id="id" ref="table" class="table" :class="{ loading, stripe: props.stripe }" :style="`--table-width: ${width ? `${width}px` : 'auto'}`">
    <Watermark :opacity="props.waterMark && !mockNumber && data.length ? void 0 : 0" :repeat="props.waterMarkRepeat">
      <t-table
        :row-key="props.dataKey"
        :data="data"
        :columns="TColumns"
        :expanded-row-keys="[...expandKeySet.values()]"
        :expand-icon="false"
        :size="size"
        :stripe="loading ? false : stripe"
        :sort="TSort"
        :row-class-name="rowClassName"
        :hover="!loading"
        table-layout="auto"
        disable-data-page
        hide-sort-tips
        cell-empty-content="--"
        @row-click="onRowClick"
        @sort-change="onSortChange"
      >
        <template v-for="(item, index) in columns" #[`head.${item.slot}-${index}`]>
          <slot :name="`head.${item.slot}`" v-bind="item">
            <t-popup v-if="item.tip" :key="Symbol(index)" :content="item.tip" trigger="hover">
              {{ item.title }}
            </t-popup>
            <span v-else :key="index">{{ item.title }}</span>
          </slot>
        </template>
        <template v-for="(item, index) in columns" #[`body.${item.slot}-${index}`]="{ row, rowIndex }">
          <SkeletonText
            v-if="loading"
            :key="index"
            :style="{
              width: `${widthData[index]}px`,
              height: columns.find(v => v.dataIndex === 'symbol') && '32px',
            }"
            font="text-body-3"
          />
          <div v-else :key="Symbol(index)" :style="`padding-right: ${item.sort ? 24 : 0}px;`">
            <slot :name="`body.${item.slot}`" :column="item" :row-data="row" :index="rowIndex">
              <RenderBody :column="item" :row-data="row" :index="rowIndex" />
            </slot>
          </div>
        </template>
        <template #expandedRow="{ row, index }">
          <Expand :expand-height="props.expandHeight" :expand-key="row[props.dataKey]">
            <slot
              name="expand"
              :row-data="row"
              :index="index"
            />
          </Expand>
        </template>
        <template #sortIcon>
          <NativeSvgIcon icon="Down" size="12" />
        </template>
        <template #empty>
          <Empty class="my-40px" />
        </template>
      </t-table>
    </Watermark>
    <div v-if="!mockNumber && props.pagination && props.total" class="mt-16px">
      <t-pagination
        v-model="page"
        :total="props.total"
        :default-page-size="pageSize"
        show-first-and-last-page-btn
        :show-page-size="paginationProps.showPageSize"
        show-page-number
        total-content
        show-previous-and-next-btn
        :page-size-options="[10, 20, 50]"
        @change="onPaginationChange"
      />
    </div>
  </div>
</template>

<style scoped lang="less">
.table {
  :deep(.t-table) {
    white-space: nowrap;
    vertical-align: middle;

    .t-table__filter-icon-wrap {
      color: var(--v-icon-400);
    }

    .t-table__row--folded {
      cursor: pointer;

      &:hover {
        background: var(--v-bg-150) !important;
      }
    }

    .t-table__expanded-row {
      --td-comp-paddingTB-m: 0;
      --td-comp-paddingLR-l: 0;
    }

    .t-table__row-full-element {
      padding: 0;
    }
  }

  :deep(.icon) {
    transition: all 0.3s;

    &.icon-expand {
      transform: rotate(180deg);
    }
  }
}

.loading {
  :deep(.t-table) {
    .t-table__row--folded {
      cursor: unset;
    }
  }

  &.stripe {
    :deep(.t-table) {
      td {
        border-bottom: none;
      }
    }
  }
}
</style>
