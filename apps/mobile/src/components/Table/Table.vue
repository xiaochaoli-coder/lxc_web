<script setup lang="ts">
import type { BaseSortEvent, Column, SortEvent } from '@/components/Table/types'
import type { VIPMaskOption } from '@/components/VIPMask/types'
import { mockIcon } from '@valulu/mock'
import Mock from 'mockjs'
import Pagination from '@/components/Pagination'
import Watermark from '@/components/Watermark'
import { getNodeBoundingClientRect, getNodesBoundingClientRect, px2rpx } from '@/utils/mobile'
import BaseTable from './BaseTable.vue'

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
  // eslint-disable-next-line vue/prop-name-casing
  VIPMaskProps?: VIPMaskOption
  size?: 'small' | 'medium'
  // mobile
  noMore?: boolean
  paddingBottom?: number | string
}

const props = withDefaults(defineProps<Props>(), {
  columns: () => [],
  data: () => [],
  expandHeight: 320,
  loading: false,
  pagination: true,
  total: 0,
  mock: null,
  waterMark: true,
  size: 'medium',
  // mobile
  paddingBottom: 0
})

const emit = defineEmits<{
  rowClick: [any, number]
  sort: [SortEvent]
  reload: []
}>()

// const widthData = ref<Array<any>>([])

const id = useId()

async function getWidthData(): Promise<Array<string>> {
  const nodes = await getNodesBoundingClientRect(`#${id} .container-table .base-table_body_tr[data-index="0"] .base-table_body_tr_td`)
  if (!nodes) return []
  return nodes.map(v => `${v.width!}px`)
}

// const fixedHeadColumns = computed(() => {
//   return props.columns.map((v, i) => ({
//     ...v,
//     minWidth: widthData.value[i]
//   }))
// })

const scrollXRefWidth = ref(0)
const isScrollX = ref(false)
async function initScrollXRefWidth() {
  const [nodeScroll, nodeTable] = await Promise.all([
    getNodeBoundingClientRect(`#${id} .scroll-view-x`),
    getNodeBoundingClientRect(`#${id} .container-table`)
  ])
  if (!nodeScroll || !nodeTable) return
  scrollXRefWidth.value = nodeScroll.width!
  isScrollX.value = nodeTable.width! > scrollXRefWidth.value
}

function onBaseTableLoad() {
  // getWidthData().then(res => {
  //   widthData.value = res
  // })
  initScrollXRefWidth()
}

const scrollLeft = ref(0)
let scrollWidth = 0

function onTableScroll(e: any) {
  scrollLeft.value = e.detail.scrollLeft
  scrollWidth = e.detail.scrollWidth
}

const fixedStyles = computed(() => {
  const borderColor = 'var(--v-border-200)'
  const borderWidth = '2rpx'
  const borderLeft = `${borderWidth} 0 0 0 ${borderColor}`
  const borderRight = `-${borderWidth} 0 0 0 ${borderColor}`
  const _scrollLeft = scrollLeft.value

  // 产生过滚动事件
  if (scrollWidth) {
    return {
      '--table-width': `${scrollXRefWidth.value}px`,
      '--fixed-left-shadow': _scrollLeft >= 1 ? borderLeft : '',
      '--fixed-right-shadow': scrollWidth - scrollXRefWidth.value - _scrollLeft >= 1 ? borderRight : '' // 精度问题即时滚动到底也不会等于 0 但是一定小于 1px
    }
  } else {
    return {
      '--table-width': `${scrollXRefWidth.value}px`,
      '--fixed-right-shadow': isScrollX.value ? borderRight : ''
    }
  }
})

function onRowClick(rowData: any, index: number) {
  emit('rowClick', rowData, index)
}

const sorter = defineModel<SortEvent>('sorter')

function onSort(e: BaseSortEvent) {
  const result = {
    asc: e.sort === 'asc',
    column: e.dataIndex
  }
  sorter.value = result
  emit('sort', result)
  reload()
}

const page = defineModel<number>('page', {
  default: 1
})
const pageSize = defineModel<number>('pageSize', {
  default: 10
})

const paginationRef = useTemplateRef<InstanceType<typeof Pagination>>('pagination')

const columns = ref<Array<Column>>([])

watch(() => props.columns, value => {
  columns.value = value
}, { immediate: true, deep: true })

async function reload() {
  const widthData = await getWidthData()
  columns.value.map((v, i) => {
    v.minWidth = widthData[i]
  })
  if (props.pagination) {
    paginationRef.value?.reload()
  } else {
    page.value = 1
    pageSize.value = 10
    onPaginationReload()
  }
}

function onPaginationReload() {
  emit('reload')
}

const data = ref<Array<any>>([])
const mockNumber = ref(0)

const VIPMaskProps = computed(() => ({
  position: props.VIPMaskProps?.position || (mockNumber.value
    ? {
        left: '0',
        bottom: '0',
        right: '0',
        height: `${mockNumber.value * (props.size === 'small' ? 88 : 112) + px2rpx(uni.getWindowInfo().safeAreaInsets.bottom)}rpx`
      }
    : null),
  opacity: props.VIPMaskProps?.opacity
}))

watchEffect(() => {
  const notFullPage = props.data.length < pageSize.value
  const notAllData = (page.value - 1) * pageSize.value + props.data.length < props.total
  if (notFullPage && notAllData) {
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

defineExpose({
  reload
})
</script>

<template>
  <view :id="id" class="table">
    <Watermark
      class="h-full"
      :opacity="props.waterMark && !mockNumber && data.length ? void 0 : 0"
      :watermark-style="`padding-bottom: ${props.paddingBottom};`"
    >
      <Pagination
        v-if="props.pagination"
        ref="pagination"
        v-model:page="page"
        v-model:page-size="pageSize"
        class="scroll-view-y"
        :data-key="props.dataKey"
        :data="data"
        :loading="props.loading"
        :total="props.total"
        :no-more="props.noMore"
        :padding-bottom="props.paddingBottom"
        :mock="Boolean(mockNumber)"
        height="100%"
        @reload="onPaginationReload"
      >
        <template #default="{ data }">
          <scroll-view class="scroll-view-x" :scroll-x="true" @scroll="onTableScroll">
            <BaseTable
              v-model:sorter="sorter"
              class="container-table"
              :style="fixedStyles"
              :data-key="props.dataKey"
              :columns="columns"
              :data="data"
              :page-size="pageSize"
              :expand-height="props.expandHeight"
              :loading="loading && !data.length"
              :VIPMaskProps="VIPMaskProps"
              :row-class-name="props.rowClassName"
              :is-scroll-start="scrollLeft > 0"
              @load="onBaseTableLoad"
              @sort="onSort"
              @row-click="onRowClick"
            >
              <template v-for="(_, key) in $slots" :key="key" #[key]="slotProps">
                <slot :name="key" v-bind="slotProps" />
              </template>
            </BaseTable>
          </scroll-view>
        </template>
        <template v-if="$slots.empty" #empty>
          <slot name="empty" />
        </template>
      </Pagination>
      <scroll-view v-else class="scroll-view-y" :scroll-y="true">
        <scroll-view class="scroll-view-x" :scroll-x="true" @scroll="onTableScroll">
          <BaseTable
            v-model:sorter="sorter"
            class="container-table"
            :style="fixedStyles"
            :data-key="props.dataKey"
            :columns="props.columns"
            :data="data"
            :page-size="pageSize"
            :expand-height="props.expandHeight"
            :loading="loading"
            :VIPMaskProps="VIPMaskProps"
            :is-scroll-start="scrollLeft > 0"
            @load="onBaseTableLoad"
            @sort="onSort"
            @row-click="onRowClick"
          >
            <template v-for="(_, key) in $slots" :key="key" #[key]="slotProps">
              <slot :name="key" v-bind="slotProps" />
            </template>
          </BaseTable>
          <view v-if="!props.data.length && !loading" class="mt-50% flex flex-col flex-items-center transform-translate-y--50%">
            <slot name="empty">
              <v-empty />
            </slot>
          </view>
          <view :style="`height: ${props.paddingBottom};`" />
        </scroll-view>
      </scroll-view>
      <!--    <view class="fixedHead"> -->
      <!--      <BaseTable -->
      <!--        v-model:sorter="sorter" -->
      <!--        :style="{ -->
      <!--          ...fixedStyles, -->
      <!--          marginLeft: `-${scrollLeft}px`, -->
      <!--        }" -->
      <!--        :data-key="props.dataKey" -->
      <!--        :columns="fixedHeadColumns" -->
      <!--        @sort="onSort" -->
      <!--      > -->
      <!--        <template v-for="(_, key) in $slots" :key="key" #[key]="slotProps"> -->
      <!--          <slot :name="key" v-bind="slotProps" /> -->
      <!--        </template> -->
      <!--      </BaseTable> -->
      <!--    </view> -->
    </Watermark>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

@background: var(--v-bg-000);
@headHeight: 64rpx;
@cellPadding: 24rpx 16rpx;

.table {
  width: 100%;
  height: 100%;
  display: block;
  position: relative;
  //padding-top: @headHeight;
  background: @background;

  ::-webkit-scrollbar {
    width: 0;
    height: 0;
    color: transparent;
  }

  :deep(.base-table) {
    .base-table_head_tr_th,
    .base-table_body_tr_td {
      padding: @cellPadding;

      &:first-child {
        padding-left: 0;
      }

      &:last-child {
        padding-right: 0;
      }
    }

    .base-table_body_tr_td.sort {
      padding-right: 48rpx;

      &:last-child {
        padding-right: calc(40rpx - 8rpx);
      }
    }
  }

  .scroll-view-y {
    height: 100%;
  }

  //:deep(.scroll-view-x) {
  //  .uni-scroll-view {
  //    .uni-scroll-view {
  //      overflow: unset !important; // 配合 .base-table_head
  //    }
  //  }
  //}

  .fixedHead {
    position: absolute;
    right: 0;
    top: 0;
    left: 0;
    height: @headHeight;
    background: @background;
    overflow: hidden;
  }
}
</style>
