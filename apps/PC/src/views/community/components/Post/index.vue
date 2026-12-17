<script setup lang="tsx">
import { api_deleteFeedback, api_featuredPick, api_getPostDetail, api_postDel, api_postDraftPublish, api_switchCommentEnabled, api_switchPin } from '@valulu/api/community'
import { FeedbackStatus, PostStatus, PostType } from '@valulu/enums'
import dayjs from 'dayjs'
import { MessagePlugin } from 'tdesign-vue-next'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { useAppStore } from '@/stores/app'
import { useCommunityStore } from '@/stores/community'
import { useUserStore } from '@/stores/user'
import { showLoginDialog } from '@/utils/alova'
import { sanitizeCommunityHtml } from '@/utils/communitySecurity'
import { useCoinMention } from '../../hook/useCoinMention'
import { useFollowUser } from '../../hook/useFollowUser'
import DelDialog from '../ComfirmDialog.vue'
import Comment from '../Comment/index.vue'
import MediaVideo from '../MediaVideo/MediaVideo.vue'
import ReplyDialog from '../ReplyDialog.vue'
import RichTextEditor from '../RichTextEditor/index.vue'
import MediaImg from './MediaImg.vue'
import PostFooter from './PostFooter.vue'
import { formatPostContent } from './utils'

defineOptions({ name: 'Post' })
const props = withDefaults(defineProps<{
  info: any
  showFooter?: boolean // 是否显示底部
  isForward?: boolean // 是否是转发
  canOperate?: boolean
  isDetail?: boolean // 是否显示详情
  isTemp?: boolean // 是否是临时展示
  hidePopupCard?: boolean // 是否隐藏弹窗卡片
  /** 虚拟列表可见项标记，用于与 `vue-virtual-scroller` 的 hover 策略对齐 */
  active?: boolean
  isFeedback?: boolean // 是否是反馈
}>(), {
  showFooter: true,
  canOperate: false,
  isDetail: false,
  active: true
})
const emit = defineEmits<{
  (e: 'relay'): void
  (e: 'delDone'): void
  (e: 'edit'): void
  (e: 'publishDone'): void
  (e: 'updateCommentEnabled'): void
  (e: 'updateProfilePinned'): void
  (e: 'tempClick'): void
  /** 高度可能变化（省略号、评论、媒体、虚拟列表复用等），供列表虚拟滚动重测行高 */
  (e: 'virtualLayout'): void
}>()
const postCode = computed(() => props.info?.postCode)
provide('postCode', postCode)
const appStore = useAppStore()
const userStore = useUserStore()
const communityStore = useCommunityStore()
const { showUserCard, scheduleHideUserCard, hideUserCardNow, handleJumpPersonalDetail: jumpPersonalDetail } = useFollowUser()
const { handlePreviewCoinMouseOver, handlePreviewCoinMouseOut, getHoverEventElement: getClickEventElement, hideCoinInfoCardNow } = useCoinMention()
const router = useRouter()
const route = useRoute()
const isEllipsis = ref<boolean>(false)
const isShowAll = ref<boolean>(false)
const previewTextRef = useTemplateRef<HTMLElement>('previewTextRef')
const delDialog = useTemplateRef<InstanceType<typeof DelDialog>>('delDialog')
const replyDialog = useTemplateRef<InstanceType<typeof ReplyDialog>>('replyDialog')
const commentRef = useTemplateRef<InstanceType<typeof Comment>>('commentRef')
const postWrapperRef = useTemplateRef<HTMLElement>('postWrapperRef')
const isHover = ref<boolean>(false)
watch(() => props.active, active => {
  if (!active) isHover.value = false
})
// 操作临时存储，避免重新加载列表数据
const operateInfo = reactive({
  featured: props.info.featured
})
const showComment = computed(() => {
  return communityStore.showReplyInputPostCode === props.info.postCode && !props.isFeedback
})

const mediaList = computed(() => {
  return props.info.mediaList ? props.info.mediaList.map((item: any) => item.mediaUrl) : []
})
const mediaIsImg = computed(() => {
  return [PostType.TEXT_IMG, PostType.ARTICLE].includes(props.info.postType)
})
const isPreView = computed(() => {
  return !props.isDetail && route.name !== 'CommunityPostDetail' && route.name !== 'CommunityFeedbackDetail'
})
const isPersonal = computed(() => {
  return ['CommunityPersonal', 'CommunityPersonalDetail'].includes(route.name as string)
})
const isPin = computed(() => {
  if (props.isForward) return false
  if (isPersonal.value) {
    return props.info.profilePinned
  } else {
    return Number(props.info.topWeight)
  }
})
const showStatusTips = computed(() => {
  return route.name === 'CommunityPersonal' && [PostStatus.DRAFT, PostStatus.AUDITING, PostStatus.REJECTED].includes(props.info.status)
})
const statusTipsText: any = computed(() => {
  return {
    [PostStatus.DRAFT]: {
      color: appStore.semanticColor.state['brand-1']['500'],
      backgroundColor: appStore.semanticColor.state['brand-1']['50'],
      text: $t('community.noticePostDraft')
    },
    [PostStatus.AUDITING]: {
      color: appStore.semanticColor.state.yellow['500'],
      backgroundColor: appStore.semanticColor.state.yellow['50'],
      text: $t('community.noticePostAuditing')
    },
    [PostStatus.REJECTED]: {
      color: appStore.semanticColor.state.error['500'],
      backgroundColor: appStore.semanticColor.state.error['50'],
      text: $t('community.noticePostRejected', { reason: props.info.rejectReason })
    }
  }
})
const postContent = computed(() => {
  if (props.info.postType === PostType.ARTICLE && !isPreView.value) {
    return props.info.contentHtml || props.info.textContent
  }
  if (props.info.postType === PostType.ARTICLE && isPreView.value) {
    return formatPostContent(props.info.contentHtml || props.info.textContent)
  }
  return formatPostContent(props.info.contentText || props.info.textContent)
})
/** 分享卡片始终走 share-card 场景，不依赖详情/预览分支 */
const shareCardContent = computed(() => {
  const raw = props.info.postType === PostType.ARTICLE
    ? (props.info.contentHtml || props.info.textContent || '')
    : (props.info.contentText || props.info.textContent || props.info.contentHtml || '')
  return sanitizeCommunityHtml(raw, 'share-card')
})
const commentCount = ref<number>(Number(props.info.commentCount))
const footerInfo = computed(() => {
  if (!props.showFooter) return null
  return {
    postCode: props.info?.postCode,
    isLike: !!props.info?.likeFlag,
    viewCount: props.info?.viewCount,
    likeCount: props.info?.likeCount,
    commentCount: commentCount.value || props.info?.commentCount.toString(),
    repostsCount: props.info?.repostsCount,
    contentText: props.info?.contentText
  }
})
const showFeaturedTag = computed(() => {
  return userStore.userInfo?.communityFeaturedPickEnabled && !props.isForward && !props.isTemp && props.info.status === PostStatus.RELEASED && !props.isFeedback
})
const feedbackStatusText = computed(() => {
  return {
    [FeedbackStatus.PENDING]: {
      backgroundColor: appStore.semanticColor.state.yellow['50'],
      color: appStore.semanticColor.state.yellow['500'],
      text: $t('community.feedbackPending')
    },
    [FeedbackStatus.ACCEPTED]: {
      backgroundColor: appStore.semanticColor.state.success['50'],
      color: appStore.semanticColor.state.success['500'],
      text: $t('community.feedbackAccepted')
    },
    [FeedbackStatus.REJECTED]: {
      backgroundColor: appStore.semanticColor.state.error['50'],
      color: appStore.semanticColor.state.error['500'],
      text: $t('community.feedbackRejected')
    }
  }
})
async function handleDeleteFeedback(e: MouseEvent) {
  e.stopPropagation()
  e.preventDefault()
  const dialog = ConfirmDialog({
    type: 'warning',
    title: $t('community.deleteFeedbackTitle'),
    content: $t('community.confirmDeleteFeedback'),
    onConfirm: async () => {
      try {
        await api_deleteFeedback(props.info.postCode)
        MessagePlugin.success($t('community.deleteFeedbackSuccess'))
        emit('delDone')
        dialog.destroy()
      } catch (error) {
        console.error(error)
        MessagePlugin.error($t('community.deleteFeedbackFailed'))
      }
    }
  })
}
function UserInfo(_: any, { slots }: { slots?: Slots }) {
  return (
    <div class="flex items-center gap-8px mb-12px">
      { slots?.default && <div>{ slots?.default?.() }</div> }
      <div class="post-user-and-date flex items-center gap-16px">
        <div class="user-name text-body-3b color-text-950 max-w-350px" onClick={handleJumpPersonalDetail}>
          { props.info.author?.username }
        </div>
        <div class="post-date text-body-3 color-text-500">
          { dayjs(props.info?.publishTime || props.info?.createTime).format('MM-DD HH:mm:ss') }
        </div>
        {!!operateInfo.featured && (
          <div class="post-featured-tag flex items-center justify-center">
            <v-svg-icon icon="Subtract" size="16px" color={appStore.semanticColor.icon['brand-1']} />
          </div>
        )}
      </div>
      {showFeaturedTag.value && (
        <div
          class={{
            'post-featured-tag flex-1 flex items-center justify-end': true,
            'have-operate': props.canOperate,
            'is-detail-and-title': Boolean(!isPreView.value && props.info.postTitle)
          }}
        >
          {operateInfo.featured
            ? (
                <v-svg-icon
                  icon="StarSFill"
                  size="28px"
                  color={appStore.semanticColor.icon['brand-1']}
                  onClick={handleFeaturedPick}
                />
              )
            : (
                <v-svg-icon
                  icon="StarSLine"
                  size="28px"
                  color={appStore.semanticColor.icon['brand-1']}
                  onClick={handleFeaturedPick}
                />
              )}
        </div>
      )}
      {props.isFeedback && (
        <div class="post-feedback-tag flex-1 flex items-center justify-end gap-16px">
          <span class="text-caption-2 px-6px py-2px text-color-white" style={{ backgroundColor: feedbackStatusText.value[props.info.reviewStatus as FeedbackStatus].backgroundColor, color: feedbackStatusText.value[props.info.reviewStatus as FeedbackStatus].color }}>{feedbackStatusText.value[props.info.reviewStatus as FeedbackStatus].text}</span>
          {isPersonal.value && (
            <div class="flex items-center gap-2px color-text-950 text-body-3 cursor-pointer" onClick={handleDeleteFeedback}>
              <v-svg-icon
                icon="Delete2"
                size="16px"
                fixed-color={false}
                color={appStore.semanticColor.state.error['500']}
              />
              <span class="text-caption-2 color-state-error-500">{ $t('community.del') }</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function measurePreviewEllipsis() {
  if (props.isForward) return
  if (!isPreView.value) {
    isEllipsis.value = false
    return
  }
  const previewEl = previewTextRef.value
  if (!previewEl) {
    isEllipsis.value = false
    return
  }
  isEllipsis.value = previewEl.scrollHeight > previewEl.clientHeight
}

function scheduleVirtualLayoutEmit() {
  nextTick(() => {
    emit('virtualLayout')
  })
}

/** 虚拟列表复用实例时 onMounted 不会再次执行，需随帖子与正文变化重算省略号 */
let lastObservedPostHeight = 0

watch(
  () => [props.info.postCode, postContent.value, isPreView.value] as const,
  () => {
    lastObservedPostHeight = 0
    // v-html 与布局后再量省略号，双帧减少虚拟列表复用时的错量
    nextTick(() => {
      nextTick(() => {
        measurePreviewEllipsis()
        scheduleVirtualLayoutEmit()
      })
    })
  },
  { flush: 'post' }
)

watchEffect(onCleanup => {
  const el = postWrapperRef.value
  if (!el || typeof ResizeObserver === 'undefined') return
  const resizeObserver = new ResizeObserver(entries => {
    const entry = entries[0]
    if (!entry) return
    const h = entry.contentRect.height
    if (Math.abs(h - lastObservedPostHeight) < 2) return
    lastObservedPostHeight = h
    emit('virtualLayout')
  })
  resizeObserver.observe(el)
  onCleanup(() => resizeObserver.disconnect())
})

onMounted(async () => {
  // 如果是详情页，则显示全部内容和评论
  if (!isPreView.value) {
    isShowAll.value = true
    communityStore.handleShowReplyInputPostCode(props.info.postCode)
    scheduleVirtualLayoutEmit()
    return
  }
  nextTick(() => {
    measurePreviewEllipsis()
    scheduleVirtualLayoutEmit()
  })
})
async function handleShowAll() {
  handleJumpDetail(props.info.postCode)
}
function openDelTip() {
  delDialog.value?.open()
}
async function handlePostDel() {
  try {
    await api_postDel(props.info.postCode)
    MessagePlugin.success($t('community.delDone'))
    emit('delDone')
  } catch (error) {}
}
async function handlePostPublish() {
  try {
    await api_postDraftPublish(props.info.postCode)
    MessagePlugin.success($t('community.postSuccess'))
    emit('publishDone')
  } catch (error) {}
}
function handleJumpDetail(code?: any, scrollToComment?: boolean) {
  // 转发帖子，在预览页不能跳转详情页
  if (props.isForward && isPreView.value) return
  // 已在详情页，不能跳转详情页
  if (!props.isForward && !isPreView.value) return
  const targetRoute: any = {
    name: props.isFeedback ? 'CommunityFeedbackDetail' : 'CommunityPostDetail',
    params: { id: code }
  }
  if (scrollToComment) {
    targetRoute.query = { scrollToComment: 'true' }
  }
  hideCoinInfoCardNow()
  hideUserCardNow()
  router.push(targetRoute)
}
async function handleComment() {
  if (!isPreView.value) return
  if (!userStore.isLogin) {
    showLoginDialog()
    return
  }
  replyDialog.value?.open(props.info, postContent.value)
}
function loadMoreComment() {
  commentRef.value?.loadMore()
}
// 更新评论数量
async function handleUpdateCommentCount() {
  try {
    const res = await api_getPostDetail(props.info.postCode)
    if (res) {
      commentCount.value = Number(res.commentCount)
    }
  } catch (error) {}
}

async function switchCommentEnabled() {
  try {
    await api_switchCommentEnabled({ postCode: props.info.postCode, commentEnabled: props.info.commentEnabled ? 0 : 1 })
    MessagePlugin.success(props.info.commentEnabled ? $t('community.closeCommentSuccess') : $t('community.openCommentSuccess'))
    emit('updateCommentEnabled')
  } catch (error) {}
}

async function switchPin() {
  try {
    await api_switchPin({ postCode: props.info.postCode, pinned: !props.info.profilePinned })
    MessagePlugin.success(props.info.profilePinned ? $t('community.unpinSuccess') : $t('community.pinSuccess'))
    emit('updateProfilePinned')
  } catch (error) {}
}

async function handleFeaturedPick(e: MouseEvent) {
  e.stopPropagation()
  e.preventDefault()
  try {
    await api_featuredPick({ postCode: props.info.postCode, featured: !operateInfo.featured })
    MessagePlugin.success(operateInfo.featured ? $t('community.unfeaturedPickSuccess') : $t('community.featuredPickSuccess'))
    operateInfo.featured = !operateInfo.featured
  } catch (error) {}
}

function handleShowUserCard(e: MouseEvent) {
  if (isPersonal.value || props.hidePopupCard) return
  showUserCard(e.currentTarget as HTMLElement, { ...props.info.author, followFlag: props.info.followFlag }, { space: 8 })
}

function handleJumpPersonalDetail(e: MouseEvent) {
  if (props.hidePopupCard) return
  if (props.isForward && isPreView.value) return
  e.stopPropagation()
  e.preventDefault()
  jumpPersonalDetail(props.info.author?.userId as string)
}
function handleCoinClick(e: MouseEvent) {
  if (!postWrapperRef.value) return
  const el = getClickEventElement(e.target)
  if (!el || !postWrapperRef.value.contains(el)) return
  const anchor = el.closest('span[data-coin-id]') as HTMLElement | null
  const topicAnchor = el.closest('span[data-topic-key]') as HTMLElement | null
  // 如果点击的是代币，则跳转代币详情页
  if (anchor) {
    const vsTokenId = anchor.getAttribute('data-coin-id')
    if (!vsTokenId) return
    hideCoinInfoCardNow()
    window.open(
      router.resolve({
        name: 'Token',
        query: {
          keyword: vsTokenId
        }
      }).href,
      '_blank'
    )
    e.stopPropagation()
    e.preventDefault()
  }
  // 如果点击的是话题，则跳转话题详情页
  if (topicAnchor) {
    // 取出原始话题名称(去除#符号)
    const topicName = topicAnchor.textContent?.replace('#', '')
    // 然后在props.info.topics列表中找到topicName对应的话题的topicKey
    const topicKey = props.info.topics?.find((topic: any) => topic.originalName === topicName)?.topicKey
    if (topicKey) {
      router.push({
        name: 'CommunityTopic',
        params: { topicKey }
      })
      e.stopPropagation()
      e.preventDefault()
    }
  }
}

defineExpose({
  loadMoreComment,
  scrollToComment: () => {
    commentRef.value?.$el?.scrollIntoView({ behavior: 'smooth' })
  }
})
</script>

<template>
  <div
    ref="postWrapperRef"
    class="post-wrapper items-start gap-12px pl-12px pr-16px pt-16px pb-16px"
    :class="{ 'is-forward': props.isForward, 'flex': isPreView, 'is-hover': props.active && isHover && isPreView, 'is-pin': isPin }"
    @mouseenter="isHover = true"
    @mouseleave="isHover = false"
    @click="handleJumpDetail(props.info.postCode)"
  >
    <div v-if="isPreView" class="user-avatar" @mouseenter="handleShowUserCard" @mouseleave="scheduleHideUserCard" @click="handleJumpPersonalDetail">
      <v-avatar shape="circle" :size="isForward ? '28px' : '48px'" :image="props.info.author?.icon" />
    </div>
    <div v-else class="post-title text-body-3b color-text-950 mb-16px">
      {{ props.info.postTitle }}
    </div>
    <div class="post-content w-full overflow-hidden">
      <!-- 详情页 -->
      <template v-if="props.isDetail || route.name === 'CommunityPostDetail' || route.name === 'CommunityFeedbackDetail'">
        <UserInfo>
          <v-avatar
            shape="circle" :size="isForward ? '28px' : '48px'"
            :image="props.info.author?.icon"
            @mouseenter="handleShowUserCard"
            @mouseleave="scheduleHideUserCard"
            @click="handleJumpPersonalDetail"
          />
        </UserInfo>
      </template>
      <!-- 预览页 -->
      <template v-else>
        <UserInfo />
        <div
          v-if="props.info.postType === PostType.ARTICLE"
          class="post-title text-body-3b color-text-950 mb-8px"
          @click.stop="handleJumpDetail(props.info.postCode)"
        >
          {{ props.info.postTitle }}
        </div>
      </template>
      <!-- 状态提示 -->
      <div v-if="showStatusTips" class="status-tips flex items-center justify-center mb-8px" :style="{ backgroundColor: statusTipsText[props.info.status].backgroundColor }">
        <span class="text-body-3" :style="{ color: statusTipsText[props.info.status].color }">
          {{ statusTipsText[props.info.status].text }}
        </span>
      </div>
      <div class="post-preview-text mb-12px">
        <!-- 文章详情页，使用编辑器回显文章内容 -->
        <template v-if="props.info.postType === PostType.ARTICLE && !isPreView">
          <RichTextEditor :model-value="postContent" :readonly="true" :topics="props.info.topics" />
        </template>
        <template v-else>
          <p
            ref="previewTextRef"
            class="preview-text text-body-3 mb-8px"
            :class="{ 'is-show-all': isShowAll, 'color-text-500': appStore.isDark, 'color-text-700': !appStore.isDark }"
            @mouseover="(e: MouseEvent) => !props.hidePopupCard && handlePreviewCoinMouseOver(e, previewTextRef)"
            @mouseout="(e: MouseEvent) => !props.hidePopupCard && handlePreviewCoinMouseOut(e, previewTextRef)"
            @click="(e: MouseEvent) => !props.hidePopupCard && handleCoinClick(e)"
            v-html="postContent"
          />
          <div
            v-if="isEllipsis && props.info.status === PostStatus.RELEASED"
            class="view-all-operate text-body-3 color-text-brand-1 cursor-pointer"
            @click.stop="handleShowAll"
          >
            {{ isShowAll ? $t('community.collapseReply') : $t('community.viewMore') }}
          </div>
        </template>
      </div>
      <!-- 媒体区域 -->
      <div v-if="isPreView || props.info.postType !== PostType.ARTICLE" class="post-media-area mb-16px">
        <MediaImg v-if="mediaIsImg && mediaList.length" :img-list="mediaList" />
        <MediaVideo v-else-if="mediaList.length" :source="mediaList[0]" width="562px" />
      </div>
      <!-- 转发区域 -->
      <template v-if="props.info.forwardPost">
        <div class="forward-post" :class="{ 'is-hover': props.active && isHover && isPreView }" @click="handleJumpDetail(props.info.postCode)">
          <Post
            :info="props.info.forwardPost"
            :show-footer="false"
            :is-forward="true"
            :hide-popup-card="props.hidePopupCard"
            @virtual-layout="emit('virtualLayout')"
          />
        </div>
      </template>
      <!-- 底部区域 -->
      <div v-if="showFooter && props.info.status === PostStatus.RELEASED" class="post-operate-area w-full">
        <PostFooter :data="footerInfo" :is-temp="props.isTemp" @relay="emit('relay')" @comment="handleComment" @temp-click="emit('tempClick')">
          <template #share>
            <div v-if="props.info.postTitle" class="post-title text-body-2b color-text-950 mb-16px">
              {{ props.info.postTitle }}
            </div>
            <template v-if="mediaList.length">
              <MediaImg v-if="mediaIsImg" :img-list="mediaList" :single-img-height="230" />
              <MediaImg v-else :img-list="mediaList.map((v: string) => `${v}?x-oss-process=video/snapshot,t_0,f_jpg,m_fast`)" :single-img-height="230" />
            </template>
            <div class="preview-text text-body-3 color-text-950" v-html="shareCardContent" />
            <div class="mt-16px text-caption-1 color-text-500 pt-32px">
              {{ dayjs(props.info?.publishTime).format('YYYY/MM/DD HH:mm:ss') }}
            </div>
          </template>
        </PostFooter>
      </div>
      <!-- 正文与评论分割线 -->
      <t-divider v-if="!props.isForward && props.info.status === PostStatus.RELEASED && showComment" />
      <!-- 评论区域 -->
      <Transition name="comment-area">
        <div v-if="!props.isForward && props.info.status === PostStatus.RELEASED && showComment">
          <Comment
            ref="commentRef"
            :post-code="props.info.postCode"
            :is-preview="isPreView"
            :comment-enabled="props.info.commentEnabled"
            :comment-count="props.info.commentCount"
            @update-comment-count="handleUpdateCommentCount"
          />
        </div>
      </Transition>
    </div>
    <!-- 额外操作区域，用户个人中心页展示 -->
    <div v-if="props.canOperate" class="post-operate">
      <t-dropdown trigger="click" placement="bottom" :min-column-width="120" :max-column-width="120">
        <v-svg-icon icon="More1" size="24px" :color="appStore.semanticColor.icon['500']" @click.stop />
        <t-dropdown-menu>
          <t-dropdown-item v-if="props.info.status === PostStatus.DRAFT">
            <div class="del-operate flex items-center gap-8px color-text-950 text-body-3 mb-8px" @click="handlePostPublish">
              <v-svg-icon icon="UpdateTray" :color="appStore.semanticColor.icon['950']" size="24px" />
              {{ $t('community.publish') }}
            </div>
          </t-dropdown-item>
          <t-dropdown-item v-if="props.info.status === PostStatus.DRAFT">
            <div class="del-operate flex items-center gap-8px color-text-950 text-body-3 mb-8px" @click="emit('edit')">
              <v-svg-icon icon="PencilSquare" :color="appStore.semanticColor.icon['950']" size="24px" />
              {{ $t('community.editPage') }}
            </div>
          </t-dropdown-item>
          <t-dropdown-item v-if="props.info.status === PostStatus.RELEASED">
            <div class="comment-operate flex items-center gap-8px color-text-950 text-body-3 mb-8px" @click="switchCommentEnabled">
              <v-svg-icon icon="ChatBubbleSquareSmiley2" :color="appStore.semanticColor.icon['950']" size="24px" />
              {{ props.info.commentEnabled ? $t('community.closeComment') : $t('community.openComment') }}
            </div>
          </t-dropdown-item>
          <t-dropdown-item v-if="props.info.status === PostStatus.RELEASED">
            <div class="comment-operate flex items-center gap-8px color-text-950 text-body-3 mb-8px" @click="switchPin">
              <v-svg-icon icon="PinToTop" :color="appStore.semanticColor.icon['950']" size="24px" />
              {{ props.info.profilePinned ? $t('community.unpin') : $t('community.pin') }}
            </div>
          </t-dropdown-item>
          <t-dropdown-item>
            <div class="del-operate flex items-center gap-8px color-state-error-500 text-body-3 mb-8px" @click="openDelTip">
              <v-svg-icon icon="Delete2" size="24px" :fixed-color="false" :color="appStore.semanticColor.state.error['500']" />
              {{ $t('community.del') }}
            </div>
          </t-dropdown-item>
        </t-dropdown-menu>
      </t-dropdown>
    </div>
    <!-- 置顶标识 -->
    <div v-if="isPin" class="post-pin-tips flex items-center gap-6px">
      <v-svg-icon icon="PinToTop" size="16px" :fixed-color="false" :color="appStore.semanticColor.state.error['400']" />
      <span class="text-caption-2 color-state-error-400">
        {{ $t('community.pin') }}
      </span>
    </div>
    <DelDialog
      ref="delDialog"
      icon="WarningCircle"
      :icon-color="appStore.semanticColor.state.error['500']"
      :icon-bg="appStore.semanticColor.state.error['50']"
      :tip="$t('community.delTip')"
      :sub-tip="$t('community.delSubTip')"
      :confirm-text="$t('community.del')"
      @save="handlePostDel"
    />
    <ReplyDialog ref="replyDialog" @success="handleUpdateCommentCount" />
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

/* 评论区域展开/收起过渡 */
.comment-area-enter-active,
.comment-area-leave-active {
  transition:
    opacity 0.24s ease,
    transform 0.24s ease;
}
.comment-area-enter-from,
.comment-area-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
.comment-area-enter-to,
.comment-area-leave-from {
  opacity: 1;
  transform: translateY(0);
}

.post-wrapper {
  cursor: pointer;
  position: relative;
  border-bottom: 1px solid var(--v-border-200);
  &.is-hover {
    background-color: var(--v-bg-50);
  }
  &.is-forward {
    border: 1px solid var(--v-border-200);
    margin-bottom: 16px;
    padding-top: 16px;
    padding-bottom: 0px;
  }
  &.is-pin {
    padding-top: 48px;
  }
  .post-content {
    .post-preview-text {
      position: relative;
      p {
        white-space: pre-wrap;
        word-wrap: break-word;
        overflow-wrap: break-word;
      }
      .preview-text {
        .text-overflow-ellipsis(5);
        line-height: 32px !important;
        transition: all 0.2s ease;
        &.is-show-all {
          display: block;
          overflow: visible;
          text-overflow: clip;
          -webkit-line-clamp: unset;
          line-clamp: unset;
          -webkit-box-orient: unset;
        }
      }
    }
    .forward-post {
      &.is-hover {
        background-color: var(--v-bg-50);
      }
    }
  }
  .post-media-area {
    width: fit-content;
  }
  .post-featured-tag {
    position: absolute;
    top: 14px;
    right: 35px;
    &.have-operate {
      right: 65px;
    }
  }
  .post-pin-tips {
    position: absolute;
    top: 20px;
    left: 32px;
  }
}
</style>

<style lang="less">
@import '@/styles/mixin.less';
.preview-text {
  .text-overflow-ellipsis(3);
  line-height: 28px !important;
}
.user-name {
  .text-overflow-ellipsis(1);
}
</style>
