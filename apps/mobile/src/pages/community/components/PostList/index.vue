<script setup lang="ts">
import { useRefresh } from '@/components/Refresh'
import Post from '@/pages/community/components/Post/index.vue'
import { homeExtraPageContextKey } from '@/pages/home/components/Home/homeExtraPageContext'
import { useAppStore } from '@/stores/app'

defineOptions({
  name: 'CommunityPostList'
})

const props = withDefaults(defineProps<Props>(), {
  data: () => [],
  showEmpty: true,
  paddingBottom: 0,
  paddingTop: 0,
  active: true,
  disableLoadMore: false,
  topScrollable: false,
  isFeedback: false,
  canOperate: false,
  hideMoreMenu: false
})

const emit = defineEmits<{
  reload: []
  loadMore: []
  relay: [info: any]
  refresh: []
}>()

interface Props {
  data?: Array<any>
  loading?: boolean
  noMore?: boolean
  showEmpty?: boolean
  paddingBottom?: number | string
  paddingTop?: number | string
  active?: boolean
  disableLoadMore?: boolean
  /** 为 true 时 top 插槽内容随列表滚动（使用 z-paging #header）；默认固定在列表顶部不滚动（#top） */
  topScrollable?: boolean
  /** 反馈列表模式 */
  isFeedback?: boolean
  /** 个人主页可操作（删除/置顶等） */
  canOperate?: boolean
  /** 隐藏 feed 更多菜单 */
  hideMoreMenu?: boolean
}

const pagingData = ref<Array<any>>([])

const pagingRef = useTemplateRef<ZPagingRef>('paging')
/** 已同步进 z-paging 的条数（外部 postList 可能原地 push，不能靠引用判断） */
let syncedLength = 0
/** 列表重置代际，用于忽略过期的 virtualLayout 回调 */
let layoutGeneration = 0
let layoutAlive = true
let layoutRenderTimer: ReturnType<typeof setTimeout> | null = null

function isExternalReload(next: any[]) {
  if (!syncedLength) return true
  return next.length < syncedLength
}

async function resetPagingState() {
  layoutGeneration++
  syncedLength = 0
  pagingRef.value?.clear()
  await nextTick()
}

function canUpdateVirtualList(generation: number) {
  if (!layoutAlive) return false
  if (generation !== layoutGeneration) return false
  if (!pagingData.value.length) return false
  return true
}

function flushVirtualListRender(generation: number) {
  if (!canUpdateVirtualList(generation)) return
  pagingRef.value?.updateVirtualListRender?.()
}

function scheduleVirtualListRender() {
  const generation = layoutGeneration
  if (props.loading && !props.data.length) return
  if (!canUpdateVirtualList(generation)) return

  if (layoutRenderTimer) clearTimeout(layoutRenderTimer)
  layoutRenderTimer = setTimeout(() => {
    layoutRenderTimer = null
    flushVirtualListRender(generation)
  }, 32)
}

function onCellLayout(postCode: string) {
  if (!postCode) return
  const index = pagingData.value.findIndex(item => item.postCode === postCode)
  if (index < 0) return
  scheduleVirtualListRender()
}

watch(
  [() => props.data, () => props.data.length, () => props.loading],
  async ([data, dataLength, loading]) => {
    if (loading) {
      if (!dataLength) {
        await resetPagingState()
      }
      return
    }

    await nextTick()
    const paging = pagingRef.value
    if (!paging) return

    const noMore = props.noMore ?? false

    // 接口报错或 loadMore 无新增：长度与上次同步一致，仅结束加载态
    if (dataLength === syncedLength) {
      paging.completeByNoMore([], true)
      return
    }

    if (isExternalReload(data)) {
      await resetPagingState()
      syncedLength = dataLength
      paging.completeByNoMore(data, noMore)
      scheduleVirtualListRender()
      return
    }

    const delta = data.slice(syncedLength)
    syncedLength = dataLength
    paging.completeByNoMore(delta, noMore)
    scheduleVirtualListRender()
  },
  { immediate: true }
)

function onQuery(_pageNo: number, _pageSize: number, from: string) {
  if (from === 'reload') {
    emit('reload')
    return
  }
  if (props.loading || props.noMore || props.disableLoadMore) {
    pagingRef.value?.completeByNoMore([], true)
    return
  }
  emit('loadMore')
}

function reload() {
  return pagingRef.value?.reload()
}

function clear() {
  return pagingRef.value?.clear()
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
    } else if (refreshHandlerId !== null) {
      unregister(refreshHandlerId)
      refreshHandlerId = null
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  layoutAlive = false
  layoutGeneration++
  if (layoutRenderTimer) {
    clearTimeout(layoutRenderTimer)
    layoutRenderTimer = null
  }
  if (refreshHandlerId !== null) {
    unregister(refreshHandlerId)
  }
  pagingRef.value?.clear()
})

const paddingBottom = computed<string>(() => {
  if (typeof props.paddingBottom === 'number' || /^\d*$/.test(String(props.paddingBottom))) {
    return `${props.paddingBottom}rpx`
  }
  return String(props.paddingBottom)
})

const paddingTop = computed<string>(() => {
  if (typeof props.paddingTop === 'number' || /^\d*$/.test(String(props.paddingTop))) {
    return `${props.paddingTop}rpx`
  }
  return String(props.paddingTop)
})

const cssPaddingBottom = computed(() => {
  if (pagingData.value.length) return paddingBottom.value
  return '0'
})

const cssPaddingTop = computed(() => {
  if (pagingData.value.length) return paddingTop.value
  return '0'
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
  clear
})
</script>

<template>
  <z-paging
    ref="paging"
    v-model="pagingData"
    class="community-post-list"
    data-key="postCode"
    :auto="false"
    :refresher-enabled="false"
    :loading-more-enabled="!props.disableLoadMore"
    inside-more
    :hide-empty-view="!!props.data.length || props.loading"
    :fixed="false"
    height="100%"
    :scrollable="pagingScrollable"
    use-virtual-list
    use-inner-list
    in-swiper-slot
    cell-height-mode="dynamic"
    cell-key-name="postCode"
    :loading-more-title-custom-style="{
      color: 'var(--v-text-300)',
      fontSize: '14px',
      fontWeight: '400',
      lineHeight: '20px',
      letterSpacing: '0',
    }"
    :loading-more-no-more-line-custom-style="{
      backgroundColor: 'var(--v-text-300)',
    }"
    :locale="appStore.locale"
    @query="onQuery"
  >
    <template v-if="!props.topScrollable" #top>
      <slot name="top" />
    </template>
    <slot v-if="props.loading && !props.topScrollable" name="loading" />
    <template v-if="props.topScrollable" #header>
      <slot name="top" />
      <slot v-if="props.loading && !props.data.length" name="loading" />
    </template>
    <template #cell="{ item, index }">
      <Post
        :info="item"
        :index="index"
        :is-feedback="props.isFeedback"
        :show-footer="!props.isFeedback"
        :can-operate="props.canOperate"
        :hide-more-menu="props.hideMoreMenu"
        @relay="emit('relay', item)"
        @refresh="emit('refresh')"
        @virtual-layout="onCellLayout"
      />
    </template>
    <template v-if="props.showEmpty" #empty>
      <view :style="`padding-bottom: ${paddingBottom}`" class="w-full flex flex-col flex-items-center">
        <slot name="empty">
          <v-empty />
        </slot>
      </view>
    </template>
  </z-paging>
</template>

<style scoped lang="less">
.community-post-list {
  height: 100%;

  :deep(.zp-paging-container-content) {
    padding-top: v-bind(cssPaddingTop);
    padding-bottom: v-bind(cssPaddingBottom);
  }
  :deep(.zp-list-container) {
    padding: 0rpx 32rpx 32rpx 32rpx;
    padding-top: v-bind(cssPaddingTop);
  }
}
</style>
