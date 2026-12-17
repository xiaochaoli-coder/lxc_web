<script setup lang="ts">
import { useRefresh } from '@/components/Refresh'
import { homeExtraPageContextKey } from '@/pages/home/components/Home/homeExtraPageContext'
import { useAppStore } from '@/stores/app'

defineOptions({
  name: 'Pagination'
})

const props = withDefaults(defineProps<Props>(), {
  data: () => [],
  total: 0,
  backToTop: false,
  showEmpty: true,
  paddingBottom: 0,
  active: true,
  disableLoadMore: false
})

const emit = defineEmits<{
  reload: []
}>()

interface Props {
  // common
  dataKey: string
  data?: Array<any>
  loading?: boolean
  total?: number
  noMore?: boolean
  backToTop?: boolean
  showEmpty?: boolean
  // mobile
  backToTopBottom?: number
  paddingBottom?: number | string
  active?: boolean
  mock?: boolean
  disableLoadMore?: boolean
}

const pagingData = ref<Array<any>>([])

const pagingRef = useTemplateRef<ZPagingRef>('paging')
let previousData: any = null

watch(
  [() => props.data, () => props.loading],
  async ([data, loading]) => {
    if (loading) return
    await nextTick()
    if (previousData === data) {
      // 接口报错则 props.data 不会改变
      pagingRef.value?.completeByNoMore([], true)
    } else {
      previousData = data
      if (props.mock) {
        pagingRef.value?.completeByNoMore(data, true)
      } else if (typeof props.total === 'number') {
        pagingRef.value?.completeByTotal(data, props.total)
      } else if (typeof props.noMore === 'boolean') {
        pagingRef.value?.completeByNoMore(data, props.noMore)
      } else {
        pagingRef.value?.complete(data)
      }
    }
  },
  { immediate: true }
)

const page = defineModel<number>('page', {
  default: 1
})
const pageSize = defineModel<number>('pageSize', {
  default: 10
})

function onQuery(pageNo: number, _pageSize: number, from: string) {
  console.log('onQuery', pageNo, _pageSize, from)
  if (from === 'reload') {
    emit('reload')
  } else {
    page.value = pageNo
    pageSize.value = _pageSize
  }
}

function reload() {
  // 会走到 onQuery() 'reload'
  return pagingRef.value?.reload()
}

function clear() {
  return pagingRef.value?.clear()
}

function addDataFromTop(
  data: Array<any>,
  scrollToTop?: boolean,
  animate?: boolean
) {
  return pagingRef.value?.addDataFromTop(data, scrollToTop, animate)
}

const { register, unregister } = useRefresh()
let refreshHandlerId: number | null = null

watch(
  () => props.active,
  isActive => {
    if (isActive) {
      if (refreshHandlerId === null) {
        refreshHandlerId = register(reload)
      }
    } else {
      if (refreshHandlerId !== null) {
        unregister(refreshHandlerId)
        refreshHandlerId = null
      }
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  if (refreshHandlerId !== null) {
    unregister(refreshHandlerId)
  }
  pagingRef.value?.complete([])
})

const paddingBottom = computed<string>(() => {
  if (
    typeof props.paddingBottom === 'number'
    || /^\d*$/.test(props.paddingBottom)
  ) {
    return `${props.paddingBottom}rpx`
  } else {
    return props.paddingBottom
  }
})

const cssPaddingBottom = computed(() => {
  if (pagingData.value.length) return paddingBottom.value
  else return '0'
})

const appStore = useAppStore()

const homeExtraPageContext = inject(homeExtraPageContextKey, null)

const pagingScrollable = computed(() => {
  if (!homeExtraPageContext) return true
  return homeExtraPageContext.isExtraPageAtTop.value
})

defineExpose({
  pagingData,
  reload,
  clear,
  addDataFromTop
})
</script>

<template>
  <z-paging
    ref="paging"
    v-model="pagingData"
    class="pagination"
    :data-key="props.dataKey"
    :auto="false"
    :refresher-enabled="false"
    :loading-more-enabled="!props.disableLoadMore"
    inside-more
    :hide-empty-view="!!props.data.length || props.loading"
    :auto-show-back-to-top="props.backToTop"
    :back-to-top-bottom="props.backToTopBottom"
    :back-to-top-style="{
      right: 'initial',
      left: '32rpx',
    }"
    :fixed="false"
    :scrollable="pagingScrollable"
    :loading-more-title-custom-style="{
      color: 'var(--v-text-300)',
      // text-caption-1
      fontSize: '14px',
      fontWeight: '400',
      lineHeight: '20px',
      letterSpacing: '0',
    }"
    :loading-more-no-more-line-custom-style="{
      backgroundColor: 'var(--v-text-300)',
    }"
    v-bind="{ ...$attrs }"
    :locale="appStore.locale"
    @query="onQuery"
  >
    <template #top>
      <slot name="top" />
    </template>
    <slot v-if="props.loading" name="loading" />
    <slot :data="pagingData" />
    <template v-if="props.showEmpty" #empty>
      <view
        :style="`padding-bottom: ${paddingBottom}`"
        class="flex flex-col flex-items-center"
      >
        <slot name="empty">
          <v-empty />
        </slot>
      </view>
    </template>
  </z-paging>
</template>

<style scoped lang="less">
.pagination {
  :deep(.zp-paging-container-content) {
    padding-bottom: v-bind(cssPaddingBottom);
  }
}
</style>
