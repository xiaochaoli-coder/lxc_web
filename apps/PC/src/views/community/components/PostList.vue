<script setup lang="ts">
import type { Ref } from 'vue'
import type { CacheSnapshot, DynamicScrollerExposed, ScrollToOptions } from 'vue-virtual-scroller'
import { api_savePostDraft } from '@valulu/api/community'
import { PostType } from '@valulu/enums'
import { useEventListener } from '@vueuse/core'
import { MessagePlugin } from 'tdesign-vue-next'
import { unref } from 'vue'
import { DynamicScroller, DynamicScrollerItem } from 'vue-virtual-scroller'
import Empty from '@/components/Empty'
import ScrollView from '@/components/ScrollView/index.vue'
import Skeleton from '@/components/Skeleton'
import { useAppStore } from '@/stores/app'
import { useCommunityStore } from '@/stores/community'
import { useCommunityScrollbarStore } from '@/stores/communityScrollbar'
import { useCoinMention } from '../hook/useCoinMention'
import { useCommunityScrollbarBus } from '../hook/useCommunityScrollbarBus'
import ArticleEdit from './ArticleEdit/index.vue'
import DraftDialog from './ComfirmDialog.vue'
import Post from './Post/index.vue'
import PostDialog from './PostDialog.vue'
import 'vue-virtual-scroller/index.css'

interface Props {
  pageLoading: boolean
  moreLoading?: boolean
  postList: any[]
  noMore: boolean
  canOperate?: boolean
  isPostDetail?: boolean
  isFeedback?: boolean
}
const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'loadMore'): void
  (e: 'relay', info: any): void
  (e: 'edit', info: any): void
  (e: 'refresh'): void
}>()

type CommunityScrollerInstance = DynamicScrollerExposed<any> & { $el?: HTMLElement }

const communityWrapper = useTemplateRef<CommunityScrollerInstance>('communityWrapper')
const singleScrollViewRef = useTemplateRef<InstanceType<typeof ScrollView>>('singleScrollView')
const rightExpandRef = inject<Ref<HTMLDivElement | undefined>>('rightExpandRef')
const appStore = useAppStore()
const communityStore = useCommunityStore()
const scrollbarStore = useCommunityScrollbarStore()
const { requestRelayout } = useCommunityScrollbarBus()
const { hideCoinInfoCardNow } = useCoinMention()
const postDailog = useTemplateRef<InstanceType<typeof PostDialog>>('postDialog')
const draftDialog = useTemplateRef<InstanceType<typeof DraftDialog>>('draftDialog')
const articleEdit = useTemplateRef<InstanceType<typeof ArticleEdit>>('articleEdit')
const route = useRoute()
const isDetail = computed(() => route.name === 'CommunityPostDetail' || route.name === 'CommunityFeedbackDetail')

const LOWER_THRESHOLD = 50

/** 与 Post 内真实 DOM 高度联动（ResizeObserver / 省略号等），驱动 DynamicScrollerItem 重测 */
const postRowLayoutEpoch = reactive<Record<string, number>>({})
const pendingPostLayoutFlush = new Map<string, number>()

function handlePostVirtualLayout(postCode: string) {
  if (pendingPostLayoutFlush.has(postCode)) return
  pendingPostLayoutFlush.set(
    postCode,
    requestAnimationFrame(() => {
      pendingPostLayoutFlush.delete(postCode)
      postRowLayoutEpoch[postCode] = (postRowLayoutEpoch[postCode] ?? 0) + 1
    })
  )
}

watch(
  () => props.postList.map((row: { postCode: string }) => row.postCode),
  codes => {
    const keep = new Set(codes)
    Object.keys(postRowLayoutEpoch).forEach(key => {
      if (!keep.has(key)) delete postRowLayoutEpoch[key]
    })
  }
)

onBeforeUnmount(() => {
  pendingPostLayoutFlush.forEach(frameId => cancelAnimationFrame(frameId))
  pendingPostLayoutFlush.clear()
})

const listNearBottom = ref(false)

function getListScrollRoot(): HTMLElement | undefined {
  if (props.pageLoading || !props.postList.length) return undefined
  if (props.postList.length === 1) {
    return singleScrollViewRef.value?.getScrollRoot?.() ?? undefined
  }
  const comp = communityWrapper.value
  const el = comp?.$el
  return el instanceof HTMLElement ? el : undefined
}

function getListScrollPosition() {
  const el = getListScrollRoot()
  if (!el) return { scrollTop: 0, scrollHeight: 0, clientHeight: 0 }
  const { scrollTop, scrollHeight, clientHeight } = el
  return { scrollTop, scrollHeight, clientHeight }
}

function checkIsNearBottom(scrollTop: number, scrollHeight: number, clientHeight: number) {
  return scrollTop + clientHeight >= scrollHeight - LOWER_THRESHOLD
}

function handleListScroll(event: Event) {
  const target = event.target
  if (!(target instanceof HTMLElement)) return
  scrollbarStore.applyScrollMetrics({
    scrollTop: target.scrollTop,
    scrollHeight: target.scrollHeight,
    clientHeight: target.clientHeight
  })
  const { scrollTop, scrollHeight, clientHeight } = target
  const nearBottom = checkIsNearBottom(scrollTop, scrollHeight, clientHeight)
  if (nearBottom && !listNearBottom.value) {
    listNearBottom.value = true
    handleScrollToBottom()
  } else if (!nearBottom && listNearBottom.value) {
    listNearBottom.value = false
  }
}

watch(
  () => [props.pageLoading, props.postList.length] as const,
  () => {
    listNearBottom.value = false
  }
)

watchEffect(onCleanup => {
  if (props.pageLoading || !props.postList.length) {
    scrollbarStore.detach()
    return
  }
  const el = getListScrollRoot()
  if (!el) {
    scrollbarStore.detach()
    return
  }

  /** 挂载滚动API */
  scrollbarStore.attach({
    setScrollTop(top: number) {
      try {
        if (!el.isConnected) return
        const max = Math.max(0, el.scrollHeight - el.clientHeight)
        const clamped = Math.min(max, Math.max(0, top))
        if (props.postList.length === 1) {
          singleScrollViewRef.value?.scrollTo({ top: clamped, behavior: 'auto' })
          return
        }
        communityWrapper.value?.scrollToPosition(clamped, { smooth: false })
      } catch {
        // 路由切换、虚拟列表卸载过程中可能抛错，忽略即可
      }
    },
    getScrollMetrics: getListScrollPosition
  })

  function onScroll(event: Event) {
    handleListScroll(event)
  }

  el.addEventListener('scroll', onScroll, { passive: true })

  const resizeObserver = new ResizeObserver(() => {
    if (!el.isConnected) return
    requestAnimationFrame(() => {
      if (!el.isConnected) return
      scrollbarStore.applyScrollMetrics(getListScrollPosition())
      requestRelayout('content')
    })
  })
  resizeObserver.observe(el)

  scrollbarStore.applyScrollMetrics(getListScrollPosition())

  nextTick(() => {
    handleListScroll({ target: el } as unknown as Event)
  })

  onCleanup(() => {
    el.removeEventListener('scroll', onScroll)
    resizeObserver.disconnect()
    scrollbarStore.detach()
  })
})

watch(
  () => [
    props.pageLoading,
    props.postList.length,
    props.postList.map((row: { postCode: string }) => row.postCode).join()
  ],
  () => {
    nextTick(() => {
      requestRelayout('content')
    })
  }
)

// 转发
function handleRelay(info: any) {
  postDailog.value?.open(null, info)
}
// 编辑
function handleEdit(info: any) {
  if (info.postType === PostType.ARTICLE) {
    articleEdit.value?.open(info)
    return
  }
  postDailog.value?.open(info, null)
}
const saveInfo = ref<any>(null)
// 关闭弹窗,保存草稿二次确认
function handleClose(info: any) {
  if (!info) return
  saveInfo.value = info
  draftDialog.value?.open()
}
// 保存草稿
async function saveDraftPost() {
  try {
    await api_savePostDraft(saveInfo.value)
    MessagePlugin.success($t('community.postSave'))
    emit('refresh')
  } catch (error) {
  }
}
const postRef = useTemplateRef<InstanceType<typeof Post>>('postRef')
function handleScrollToBottom() {
  emit('loadMore')
  if (!props.isPostDetail) return
  // 如果是帖子详情页，则加载评论列表
  postRef.value && postRef.value?.loadMoreComment()
}

/** 弹层/抽屉等场景不应把滚轮转发到列表 */
function shouldIgnoreWheelForward(target: EventTarget | null) {
  if (!(target instanceof Element)) return true
  return Boolean(
    target.closest('.t-dialog__ctx')
    || target.closest('.t-drawer')
    || target.closest('.t-popup')
    || target.closest('.t-image-viewer')
    || target.closest('.ck-balloon-panel')
    || target.closest('.ai-chat-dialog')
    || target.closest('.market-analysis-dialog')
  )
}

// 在左/右侧栏等「非 ScrollView 区域」滚轮时，同步滚动中间列表（须 passive: false 才能 preventDefault）
useEventListener(
  window,
  'wheel',
  (event: WheelEvent) => {
    communityStore.setFollowUserCard(false)
    hideCoinInfoCardNow()
    const scrollRoot = getListScrollRoot()
    if (!scrollRoot) return

    const target = event.target
    if (target instanceof Node && scrollRoot.contains(target)) return
    if (shouldIgnoreWheelForward(target)) return

    const { scrollTop, scrollHeight, clientHeight } = scrollRoot
    const maxScroll = Math.max(0, scrollHeight - clientHeight)
    const nextTop = Math.min(maxScroll, Math.max(0, scrollTop + event.deltaY * 0.36))
    const rightExpandMaxScroll = Math.max(0, (rightExpandRef?.value?.scrollHeight ?? 0) - (rightExpandRef?.value?.clientHeight ?? 0))
    const rightExpandNextTop = Math.min(rightExpandMaxScroll, Math.max(0, (rightExpandRef?.value?.scrollTop ?? 0) + event.deltaY * 0.36))
    if (nextTop === scrollTop && (scrollTop <= 0 || scrollTop >= maxScroll)) return

    event.preventDefault()
    rightExpandRef?.value?.scrollTo({ top: rightExpandNextTop, behavior: 'auto' })
    if (props.postList.length === 1) {
      singleScrollViewRef.value?.scrollTo({ top: nextTop, behavior: 'auto' })
    } else {
      communityWrapper.value?.scrollToPosition(nextTop, { smooth: false })
    }
  },
  { passive: false }
)

type PostListScrollToPositionPayload = ScrollToOptions & {
  /** 列表中的下标，从 0 开始 */
  index?: number
  /** 帖子唯一标识，与列表项 `postCode` 一致 */
  postCode?: string
  /** 与虚拟列表内部一致的纵向滚动偏移（像素） */
  scrollTop?: number
}

function runWhenScrollerReady(run: () => void) {
  nextTick(() => {
    requestAnimationFrame(() => {
      run()
    })
  })
}

/** 滚动到列表顶部 */
function scrollListTop(options?: Pick<ScrollToOptions, 'smooth'>) {
  if (props.postList.length === 1) {
    singleScrollViewRef.value?.scrollToTop(options?.smooth === true ? 'smooth' : 'auto')
    return
  }
  const scroller = communityWrapper.value
  if (!scroller) return
  runWhenScrollerReady(() => {
    scroller.scrollToPosition(0, { smooth: options?.smooth ?? false })
  })
}

/**
 * 滚动到指定位置：像素偏移、列表下标或 postCode。
 * 建议在列表数据已渲染后调用，可在外部 `nextTick` 后再调。
 */
function scrollToPosition(
  arg: number | PostListScrollToPositionPayload,
  maybeOpts?: ScrollToOptions
) {
  if (props.postList.length === 1) {
    const smooth = typeof arg === 'number' ? Boolean(maybeOpts?.smooth) : Boolean(arg.smooth)
    const top = typeof arg === 'number' ? arg : arg.scrollTop
    if (top != null) {
      singleScrollViewRef.value?.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' })
    }
    return
  }
  const scroller = communityWrapper.value
  if (!scroller) return
  runWhenScrollerReady(() => {
    if (typeof arg === 'number') {
      scroller.scrollToPosition(arg, maybeOpts ?? {})
      return
    }
    const opts = arg
    if (opts.postCode) {
      const index = props.postList.findIndex(row => row.postCode === opts.postCode)
      if (index >= 0) {
        scroller.scrollToItem(index, {
          align: opts.align ?? 'start',
          smooth: opts.smooth,
          offset: opts.offset
        })
      }
      return
    }
    if (opts.index != null) {
      scroller.scrollToItem(opts.index, {
        align: opts.align ?? 'start',
        smooth: opts.smooth,
        offset: opts.offset
      })
      return
    }
    if (opts.scrollTop != null) {
      scroller.scrollToPosition(opts.scrollTop, {
        align: opts.align,
        smooth: opts.smooth,
        offset: opts.offset
      })
    }
  })
}

function getScrollerCacheSnapshot(): CacheSnapshot | undefined {
  if (props.postList.length <= 1) return undefined
  const inst = communityWrapper.value
  if (!inst) return undefined
  // 将内部尺寸写入后再读快照；expose 上的 cacheSnapshot 在脚本里可能是 Ref 也可能是已解包对象
  inst.forceUpdate?.(false)
  const snap = unref(inst.cacheSnapshot as CacheSnapshot | Ref<CacheSnapshot>)
  if (!snap?.keys?.length) return undefined
  return snap
}

function restoreScrollerCache(snapshot: CacheSnapshot | null | undefined) {
  if (props.postList.length <= 1) return false
  return communityWrapper.value?.restoreCache(snapshot) ?? false
}

defineExpose({
  scrollTop: scrollListTop,
  scrollToPosition,
  getScrollerCacheSnapshot,
  restoreScrollerCache,
  /** 与原先 ScrollView 一致：供外层滚轮转发等使用 */
  getScrollRoot: getListScrollRoot,
  getScrollPosition: getListScrollPosition,
  scrollTo: (options: { top?: number, left?: number, behavior?: ScrollBehavior }) => {
    if (options.top == null) return
    if (props.postList.length === 1) {
      singleScrollViewRef.value?.scrollTo({ top: options.top, behavior: options.behavior ?? 'auto' })
      return
    }
    communityWrapper.value?.scrollToPosition(options.top, { smooth: options.behavior === 'smooth' })
  }
})
</script>

<template>
  <div class="post-list-wrapper" :class="{ 'is-detail': isDetail }">
    <template v-if="props.pageLoading">
      <div class="community-list-skeleton h-full overflow-y-auto">
        <slot name="extra" />
        <div v-for="item in (isDetail ? 1 : 10)" :key="item" class="w-full">
          <div class="flex items-start gap-12px px-20px py-16px">
            <div class="flex flex-items-center gap-12px">
              <Skeleton.Circle size="48" />
            </div>
            <div class="flex-1">
              <Skeleton.Text class="mt-12px" font="text-body-3b" />
              <Skeleton.Text class="mt-12px" font="text-body-3b" />
              <Skeleton.Paragraph class="mt-12px" font="text-body-3" row="5" />
            </div>
          </div>
        </div>
      </div>
    </template>
    <template v-else-if="!props.postList.length">
      <div class="community-list-empty h-full overflow-y-auto">
        <slot name="extra" />
        <slot name="empty">
          <Empty />
        </slot>
      </div>
    </template>
    <template v-else-if="props.postList.length === 1 && isDetail">
      <ScrollView ref="singleScrollView" @scroll-to-bottom="handleScrollToBottom">
        <Post
          ref="postRef"
          :info="props.postList[0]"
          :can-operate="props.canOperate && !props.isFeedback"
          :show-footer="!props.isFeedback"
          :hide-popup-card="props.isFeedback"
          :is-feedback="props.isFeedback"
          @relay="handleRelay(props.postList[0])"
          @edit="handleEdit(props.postList[0])"
          @del-done="emit('refresh')"
          @publish-done="emit('refresh')"
          @update-comment-enabled="emit('refresh')"
        />
      </ScrollView>
    </template>
    <DynamicScroller
      v-else
      ref="communityWrapper"
      class="community-dynamic-scroller pt-25px"
      :items="props.postList"
      key-field="postCode"
      :min-item-size="200"
      :buffer="320"
    >
      <template #before>
        <slot name="extra" />
      </template>
      <template #default="{ item: post, index, active }">
        <DynamicScrollerItem
          :item="post"
          :active="active"
          :index="index"
          :size-dependencies="[
            post.postCode,
            post.commentCount,
            post.likeCount,
            post.repostsCount,
            post.mediaList,
            post.contentHtml,
            post.contentText,
            post.status,
            post.postType,
            communityStore.showReplyInputPostCode,
            postRowLayoutEpoch[post.postCode] ?? 0,
          ]"
        >
          <Post
            ref="postRef"
            :active="active"
            :info="post"
            :can-operate="props.canOperate && !props.isFeedback"
            :show-footer="!props.isFeedback"
            :hide-popup-card="props.isFeedback"
            :is-feedback="props.isFeedback"
            @virtual-layout="() => handlePostVirtualLayout(post.postCode)"
            @relay="handleRelay(post)"
            @edit="handleEdit(post)"
            @del-done="emit('refresh')"
            @publish-done="emit('refresh')"
            @update-comment-enabled="emit('refresh')"
            @update-profile-pinned="emit('refresh')"
          />
        </DynamicScrollerItem>
      </template>
      <template #after>
        <t-divider v-if="props.moreLoading">
          <span class="text-caption-2 color-text-300 flex items-center gap-4px">
            <v-svg-icon
              icon="LineArrowSynchronize2"
              size="16px"
              :color="appStore.semanticColor.icon['brand-1']"
              :spin="props.moreLoading"
            />
            {{ $t('community.loading') }}
          </span>
        </t-divider>
        <t-divider v-if="props.noMore">
          <span class="text-caption-2 color-text-300">
            {{ props.noMore ? $t('common.noMoreData') : $t('common.viewMore') }}
          </span>
        </t-divider>
      </template>
    </DynamicScroller>
    <PostDialog ref="postDialog" @close="handleClose" @success="emit('refresh')" />
    <DraftDialog
      ref="draftDialog"
      icon="WarningTriangle"
      :icon-color="appStore.semanticColor.state.warning['500']"
      :tip="$t('community.draftTip')"
      :sub-tip="$t('community.draftSubTip')"
      @save="saveDraftPost"
    />
    <ArticleEdit ref="articleEdit" @close="emit('refresh')" />
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';
.post-list-wrapper {
  height: 100%;
  .community-dynamic-scroller {
    height: 100%;
    .scrollbar(transparent, 0px);
  }
  .scroll-view {
    padding-top: 25px;
    height: 100%;
    .scrollbar(transparent, 0px);
  }
  .community-list-skeleton,
  .community-list-empty {
    .scrollbar(transparent, 0px);
  }
  &.is-detail {
    .scroll-view {
      padding-top: 0px;
    }
  }
}
</style>
