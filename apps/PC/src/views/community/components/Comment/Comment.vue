<script setup lang="ts">
import type { Icon } from '@valulu/svg-library'
import type { IconColor } from '@/components/SvgIcon/types'
import { api_deleteComment, api_likeComment, api_pageComment, api_unlikeComment } from '@valulu/api/community'
import { useRequest } from 'alova/client'
import dayjs from 'dayjs'
import Skeleton from '@/components/Skeleton'
import { NativeSvgIcon } from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { useCommunityStore } from '@/stores/community'
import { useUserStore } from '@/stores/user'
import { showLoginDialog } from '@/utils/alova'
import { BLOCKED_MEDIA_PLACEHOLDER, sanitizeCommunityHtml, sanitizeMediaUrl } from '@/utils/communitySecurity'
import { useFollowUser } from '../../hook/useFollowUser'
import { bumpPostTimeIfBeforeApril23 } from '../../utils'
import MediaImg from '../Post/MediaImg.vue'
import Input from './Input.vue'
import ReportDialog from './Report.vue'

defineOptions({ name: 'Comment' })
const props = defineProps<{
  data: any
  isFirst?: boolean
  isReply?: boolean // 是否楼中楼
}>()
const emit = defineEmits<{
  (e: 'reloadReply', reloadId: string): void
}>()

const { showUserCard, scheduleHideUserCard, handleJumpPersonalDetail: jumpPersonalDetail } = useFollowUser()
const router = useRouter()
const route = useRoute()
const appStore = useAppStore()
const userStore = useUserStore()
const communityStore = useCommunityStore()
const postCodeRef = inject<Ref<string>>('postCode') || ref('')
const isPreviewRef = inject<Ref<boolean>>('isPreview') || ref(false)
const reloadCommentList = inject<() => void>('reloadCommentList') || (() => {})
const commentEnabledRef = inject<Ref<boolean>>('commentEnabled') || ref(true)
const replyList = ref<any[]>([])
const isExpanded = ref<boolean>(false)
const replyCursorId = ref<string>('')
const noMore = ref<boolean>(false)
const replyCount = ref<number>(Number(props.data?.replyCount || 0))
const safeCommentHtml = computed(() => sanitizeCommunityHtml(props.data?.content ?? '', 'comment'))
const safeCommentImageUrl = computed(() => {
  if (!props.data?.imageUrl) return ''
  const url = sanitizeMediaUrl(props.data.imageUrl, 'image')
  return url === BLOCKED_MEDIA_PLACEHOLDER ? '' : url
})
const extraMenu = computed(() => {
  const menu: { label: string, icon: Icon, color: IconColor, fixedColor: boolean, handler: () => void }[] = []
  if (props.data?.authorId === userStore.userInfo?.id) {
    menu.push({
      label: $t('community.del'),
      icon: 'Delete2',
      color: appStore.semanticColor.state.error['500'],
      fixedColor: false,
      handler: handleDelete
    })
  } else {
    menu.push({
      label: $t('community.report'),
      icon: 'WarningTriangle',
      color: appStore.semanticColor.icon['950'],
      fixedColor: false,
      handler: handleReport
    })
  }
  return menu
})

const { loading, send: getReplyList } = useRequest(() => api_pageComment({
  postCode: postCodeRef.value,
  commentId: props.data.rootId || props.data.id,
  cursorId: replyCursorId.value,
  size: 10
}), {
  immediate: false,
  initialData: () => ([])
}).onSuccess((res: any) => {
  // 合并回复列表，并去除重复的回复
  const merged = replyList.value.concat(res.data.list)
  const seenId = new Set<string>()
  replyList.value = merged.filter((item: { id: string }) => {
    if (seenId.has(item.id)) return false
    seenId.add(item.id)
    return true
  })

  // 更新回复数量
  replyCount.value = res.data.total
  // 如果展开了回复列表，并且回复数量为0，则收起回复列表
  if (isExpanded.value && Number(replyCount.value) === 0) {
    isExpanded.value = false
  }
  if (res.data.list.length) {
    replyCursorId.value = res.data.list[res.data.list.length - 1].id
  } else {
    noMore.value = true
  }
  replyList.value.forEach(bumpPostTimeIfBeforeApril23)
})

function toggleReply(expanded: boolean) {
  isExpanded.value = expanded
  if (expanded) {
    getReplyList()
  } else {
    replyList.value = []
    replyCursorId.value = ''
    noMore.value = false
    communityStore.handleShowReplyInput('')
  }
}

const likeFlag = ref<boolean>(props.data?.liked || false)
const likeNumber = ref<number>(Number(props.data?.likeCount || 0))
async function handleLike(like: boolean) {
  if (!userStore.isLogin || loading.value) {
    showLoginDialog()
    return
  }
  try {
    like ? await api_likeComment({ commentId: props.data.id }) : await api_unlikeComment({ commentId: props.data.id })
    likeFlag.value = like
    likeNumber.value = like ? Number(likeNumber.value) + 1 : Number(likeNumber.value) - 1
  } catch (error) {
    console.log('handleLike error', error)
  }
}
function handleShowReplyInput() {
  if (!commentEnabledRef.value || userStore.userInfo?.commentBanEndTime) return
  // 如果当前是预览模式，则跳转到帖子详情页(定位到评论区域)
  if (isPreviewRef.value) {
    router.push({
      name: 'CommunityPostDetail',
      params: { id: postCodeRef.value },
      query: { scrollToComment: props.data.id }
    })
  }
  communityStore.handleShowReplyInput(communityStore.showReplyInputId === props.data.id ? '' : props.data.id)
}
function reloadReplyList() {
  isExpanded.value = true
  replyList.value = []
  replyCursorId.value = ''
  noMore.value = false
  getReplyList()
}
function replySuccess() {
  // 清空回复输入框
  communityStore.handleShowReplyInput('')
  // 回复之后，如果当前评论为一级评论(rootId为空)，直接重新加载回复列表
  if (!props.data.rootId) {
    reloadReplyList()
    return
  }
  // 回复评论之后，重新加载回复列表(只更新一级评论的回复列表)
  emit('reloadReply', props.data.rootId)
}

function handleReloadReply(reloadId: string) {
  console.log('handleReloadReply', reloadId)
  // 如果reloadId为当前评论的id，则重新加载回复列表
  if (reloadId === props.data.id) {
    reloadReplyList()
  }
}
const reportDialog = useTemplateRef<InstanceType<typeof ReportDialog>>('reportDialog')
function handleReport() {
  reportDialog.value?.open(props.data.id)
}
async function handleDelete() {
  if (!userStore.isLogin) {
    showLoginDialog()
    return
  }
  try {
    await api_deleteComment({ commentId: props.data.id })
    MessagePlugin.success($t('community.delDone'))
    // 如果当前评论为一级评论(parentId为空)，则重新加载评论列表，否则重新加载回复列表
    props.data.rootId ? emit('reloadReply', props.data.rootId) : reloadCommentList()
  } catch (error) {
    console.log('handleDelete error', error)
  }
}
// 处理置顶评论
function initPinToTop() {
  if (!props.data.focusContext) return
  isExpanded.value = true
  replyList.value = props.data.focusContext
}

const routeHighlightActive = ref(false)

function getRouteCommentId(): string | undefined {
  const raw = route.query.commentId
  if (raw === undefined || raw === null) return undefined
  const value = Array.isArray(raw) ? raw[0] : raw
  if (value === null || value === undefined) return undefined
  return String(value)
}

function handleRouteHighlightAnimationEnd() {
  routeHighlightActive.value = false
}

function handleShowUserCard(e: MouseEvent) {
  if (route.name === 'CommunityPersonal') return
  showUserCard(e.currentTarget as HTMLElement, props.data.author, { space: 8 })
}

function handleJumpPersonalDetail() {
  jumpPersonalDetail(props.data.author?.userId as string)
}

onMounted(async () => {
  initPinToTop()
  const routeCommentId = getRouteCommentId()
  // 如果是第一条评论，并且路由命中，则显示背景高亮动画
  if (props.isFirst && routeCommentId && String(routeCommentId) === String(props.data.id)) {
    routeHighlightActive.value = true
  }
})
</script>

<template>
  <div
    :id="props.data.id"
    class="comment-wrapper flex items-start gap-12px"
    :class="{ 'comment-wrapper--route-highlight': routeHighlightActive, 'mb-16px': props.isReply }"
    @animationend.self="handleRouteHighlightAnimationEnd"
  >
    <div class="comment-author-avatar" @mouseenter="handleShowUserCard" @mouseleave="scheduleHideUserCard" @click="handleJumpPersonalDetail">
      <v-avatar shape="circle" :size="props.isReply ? 32 : 48" :image="props.data.author.icon" />
    </div>
    <div class="comment-content flex-1">
      <div class="comment-content-header flex items-center mb-8px">
        <span class="user-name text-body-3b color-text-950 cursor-pointer" @click="handleJumpPersonalDetail">{{ props.data.author.username }}</span>
        <span v-if="props.data.replyAuthor" class="reply-author flex items-center text-body-3 color-text-950 ml-4px">
          <span class="mr-4px">{{ $t('community.comment') }}</span>
          <span class="reply-user-name color-text-500">{{ props.data.replyAuthor.username }}</span>
        </span>
        <span class="ml-8px text-caption-2 color-text-500">{{ dayjs(props.data.createTime).format('MM-DD HH:mm:ss') }}</span>
      </div>
      <div class="comment-content-text flex items-start gap-8px text-body-3 color-text-950 mb-12px">
        <p v-html="safeCommentHtml" />
      </div>
      <div v-if="safeCommentImageUrl" class="comment-content-media max-w-280px">
        <MediaImg :img-list="[safeCommentImageUrl]" :single-img-height="210" />
      </div>
      <!-- 操作区域 -->
      <div class="comment-operate pt-8px flex items-center justify-between">
        <t-tooltip :content="$t('community.commentReplyText')" placement="bottom" :show-arrow="false">
          <div class="comment-reply flex items-center gap-4px" @click="handleShowReplyInput">
            <span class="icon-wrapper">
              <NativeSvgIcon icon="ChatBubbleSquareSmiley2" size="20px" :fixed-color="false" :color="appStore.semanticColor.icon['500']" />
            </span>
            <span class="text-body-3 color-text-500">{{ $b(Number(replyCount || 0)).toFormatKMB({ decimalPlaces: 0 }) }}</span>
          </div>
        </t-tooltip>
        <t-tooltip :content="likeFlag ? $t('community.cancelLikeText') : $t('community.like')" placement="bottom" :show-arrow="false">
          <div class="comment-like flex items-center gap-4px cursor-pointer">
            <span class="icon-wrapper">
              <NativeSvgIcon v-if="likeFlag" icon="Like2" size="20px" :color="appStore.semanticColor.icon['brand-1']" @click="handleLike(false)" />
              <NativeSvgIcon v-else icon="Like" size="20px" :color="appStore.semanticColor.icon['500']" @click="handleLike(true)" />
            </span>
            <span class="text-body-3 color-text-500">{{ $b(likeNumber).toFormatKMB({ decimalPlaces: 0 }) }}</span>
          </div>
        </t-tooltip>
        <div class="comment-extra flex items-center gap-4px">
          <t-dropdown trigger="click" placement="bottom">
            <span class="icon-wrapper">
              <NativeSvgIcon icon="More1" size="20px" :fixed-color="false" :color="appStore.semanticColor.icon['500']" />
            </span>
            <t-dropdown-menu>
              <t-dropdown-item v-for="item in extraMenu" :key="item.label">
                <div class="del-operate flex items-center gap-8px color-text-950 text-body-3 mb-8px" @click="item.handler">
                  <v-svg-icon :icon="item.icon" :color="item.color" :fixed-color="item.fixedColor" size="24px" />
                  {{ item.label }}
                </div>
              </t-dropdown-item>
            </t-dropdown-menu>
          </t-dropdown>
        </div>
      </div>
      <!-- 回复输入框 -->
      <Transition name="common-transition">
        <div v-if="communityStore.showReplyInputId === props.data.id" :id="props.data.id" class="comment-reply-input">
          <Input :reply-author="props.data.author.username" :target-id="props.data.id" :height="36" @success="replySuccess" />
        </div>
      </Transition>
      <!-- 回复列表 -->
      <div v-if="replyCount > 0 || isExpanded" class="comment-reply-list" :class="{ 'pt-12px': isExpanded }">
        <Transition name="common-transition">
          <div v-if="isExpanded" class="comment-reply-list-inner">
            <template v-if="loading">
              <div v-for="item in replyCount" :key="item" class="w-full">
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
            </template>
            <template v-else>
              <Comment v-for="reply in replyList" :key="reply.id" :data="reply" :is-first="props.isFirst" :is-reply="true" @reload-reply="handleReloadReply" />
            </template>
          </div>
        </Transition>
        <div v-if="!isPreviewRef" class="comment-reply-expand flex items-center gap-8px cursor-pointer text-caption-1 color-text-500 mt-8px">
          <template v-if="!noMore">
            <!-- 展开后不再显示回复数量 -->
            <span v-if="!isExpanded" class="flex items-center gap-4px" @click="toggleReply(true)">
              {{ $t('community.expandReply', { count: replyCount }) }}
              <v-svg-icon icon="TaillessLineArrowDown1" size="16" :color="appStore.semanticColor.icon['500']" />
            </span>
            <span v-else class="flex items-center gap-4px" @click="toggleReply(true)">
              {{ $t('community.expandMoreReply') }}
              <v-svg-icon icon="TaillessLineArrowDown1" size="16" :color="appStore.semanticColor.icon['500']" />
            </span>
          </template>
          
          <Transition name="reply-toggle">
            <span v-if="isExpanded" class="flex items-center gap-4px" @click="toggleReply(false)">
              {{ $t('community.collapseReply') }}
              <v-svg-icon icon="TaillessLineArrowUp1" size="16" :color="appStore.semanticColor.icon['500']" />
            </span>
          </Transition>
        </div>
      </div>
    </div>
    <ReportDialog ref="reportDialog" :comment-id="props.data.id" />
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';
.comment-operate {
  .comment-extra,
  .comment-reply,
  .comment-like {
    &:hover {
      span {
        color: var(--v-text-brand-1) !important;
      }
      .icon-wrapper {
        background-color: var(--v-bg-brand-1-light) !important;
      }
    }
    .icon-wrapper {
      display: inline-block;
      width: 42px;
      height: 42px;
      text-align: center;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }
}
/* 回复列表展开/收起：下滑 + 淡入 */
.common-transition-enter-active,
.common-transition-leave-active {
  transition:
    opacity 0.24s ease,
    transform 0.24s ease;
}
.rcommon-transition-enter-from,
.common-transition-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
.common-transition-enter-to,
.common-transition-leave-from {
  opacity: 1;
  transform: translateY(0);
}

/* 收起按钮淡入 */
.reply-toggle-enter-active,
.reply-toggle-leave-active {
  transition: opacity 0.2s ease;
}
.reply-toggle-enter-from,
.reply-toggle-leave-to {
  opacity: 0;
}
.comment-content-text {
  word-break: break-all;
}

/* 路由 commentId 命中：背景高亮两次 */
.comment-wrapper--route-highlight {
  animation: comment-route-highlight 1.5s ease-in-out forwards;
}
@keyframes comment-route-highlight {
  0%,
  50%,
  100% {
    background-color: transparent;
  }
  25%,
  75% {
    background-color: var(--v-bg-brand-1-light);
  }
}
.comment-content-header {
  .user-name {
    max-width: 180px;
    .text-overflow-ellipsis(1);
  }
  .reply-user-name {
    max-width: 180px;
    .text-overflow-ellipsis(1);
  }
  .reply-author {
    text-wrap: nowrap;
  }
}
</style>
