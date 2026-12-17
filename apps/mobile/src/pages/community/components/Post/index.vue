<script setup lang="ts">
import { FeedbackStatus, PostStatus, PostType } from '@valulu/enums'
import dayjs from 'dayjs'
import SvgIcon from '@/components/SvgIcon'
import { useWotToast } from '@/hooks/useWotMessage'
import PersonalPostMoreMenu from '@/pages/community/components/PersonalPostMoreMenu.vue'
import PostMoreMenu from '@/pages/community/components/PostMoreMenu.vue'
import RepostTypePopup from '@/pages/community/components/RepostTypePopup.vue'
import { useOpenCommunityWeb } from '@/pages/community/hooks/useOpenCommunityWeb'
import { parsePostContentSegments } from '@/pages/community/utils/formatPostContent'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { showLoginDialog } from '@/utils/alova'
import MediaVideo from '../MediaVideo/index.vue'
import CommentInputPopup from './CommentInputPopup.vue'
import MediaImg from './MediaImg.vue'
import PostFooter from './PostFooter.vue'

defineOptions({
  name: 'Post'
})
const props = withDefaults(defineProps<{
  info: any
  index?: number
  showFooter?: boolean
  isForward?: boolean
  isFeedback?: boolean
  canOperate?: boolean
  hideMoreMenu?: boolean
}>(), {
  showFooter: true,
  isForward: false,
  isFeedback: false,
  canOperate: false,
  hideMoreMenu: false
})

const emit = defineEmits<{
  relay: []
  refresh: []
  virtualLayout: [postCode: string]
}>()

const appStore = useAppStore()
const userStore = useUserStore()
const toast = useWotToast()
const router = useRouter()
const route = useRoute()
const { openPostDetail, openFeedbackDetail } = useOpenCommunityWeb()
const moreMenuRef = useTemplateRef<InstanceType<typeof PostMoreMenu>>('moreMenu')
const personalMoreMenuRef = useTemplateRef<InstanceType<typeof PersonalPostMoreMenu>>('personalMoreMenu')
const repostTypePopupRef = useTemplateRef<InstanceType<typeof RepostTypePopup>>('repostTypePopup')
const commentPopupVisible = ref(false)
const commentCount = ref(0)

const mediaList = computed(() => {
  if (!props.info?.mediaList?.length) return []
  return props.info.mediaList.map((item: any) => item.mediaUrl)
})

const mediaIsImg = computed(() => {
  return [PostType.TEXT_IMG, PostType.ARTICLE].includes(props.info?.postType)
})

const contentSegments = computed(() => {
  const raw = props.info?.postType === PostType.ARTICLE
    ? props.info?.contentHtml || props.info?.textContent || props.info?.contentText
    : props.info?.contentText || props.info?.textContent || props.info?.contentHtml
  return parsePostContentSegments(raw)
})

const footerInfo = computed(() => {
  if (!props.showFooter) return null
  return {
    postCode: props.info?.postCode,
    isLike: !!props.info?.likeFlag,
    viewCount: props.info?.viewCount,
    likeCount: props.info?.likeCount,
    commentCount: commentCount.value,
    repostsCount: props.info?.repostsCount,
    contentText: props.info?.contentText
  }
})

const isPin = computed(() => {
  if (props.isForward) return false
  return Number(props.info?.topWeight) > 0 || !!props.info?.profilePinned
})

const publishLabel = computed(() => {
  const time = props.info?.publishTime || props.info?.createTime
  if (!time) return ''
  return dayjs(time).format('MM-DD HH:mm')
})

const localFeatured = ref(false)
const localFollowFlag = ref(false)

watch(() => props.info?.featured, value => {
  localFeatured.value = !!value
}, { immediate: true })

watch(() => props.info?.followFlag, value => {
  localFollowFlag.value = !!value
}, { immediate: true })

const showStatusTips = computed(() => {
  return props.canOperate && [PostStatus.DRAFT, PostStatus.AUDITING, PostStatus.REJECTED].includes(props.info.status)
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

const featured = computed(() => localFeatured.value)

const feedbackStatusMap = computed(() => ({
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
}))

const currentFeedbackStatus = computed(() => {
  if (!props.isFeedback) return null
  const status = props.info?.reviewStatus as FeedbackStatus
  return feedbackStatusMap.value[status] ?? null
})

let layoutAlive = true
let layoutInitialized = false

function scheduleLayout() {
  if (!props.info?.postCode) return
  nextTick(() => {
    if (!layoutAlive) return
    emit('virtualLayout', props.info.postCode)
  })
}

onBeforeUnmount(() => {
  layoutAlive = false
})

watch(() => props.info?.postCode, () => {
  layoutInitialized = false
})

watch(contentSegments, (_segments, oldSegments) => {
  if (!layoutInitialized) {
    layoutInitialized = true
    return
  }
  if (!oldSegments) return
  scheduleLayout()
}, { flush: 'post' })

watch(() => props.info?.commentCount, value => {
  commentCount.value = Number(value ?? 0)
}, { immediate: true })

function handleComment() {
  if (!userStore.isLogin) {
    showLoginDialog()
    return
  }
  commentPopupVisible.value = true
}

function handleCommentSuccess() {
  commentCount.value += 1
}

function handleJumpDetail(scrollToComment = false) {
  if (props.isForward) return
  if (props.isFeedback) {
    openFeedbackDetail(props.info.postCode)
    return
  }
  openPostDetail(props.info.postCode, { scrollToComment })
}

function handleAvatarClick() {
  if (!userStore.isLogin) {
    showLoginDialog()
    return
  }
  if (props.isForward) {
    if (props.isFeedback) {
      openFeedbackDetail(props.info.postCode)
      return
    }
    openPostDetail(props.info.postCode)
    return
  }
  handleJumpPersonalDetail()
}

function handleJumpPersonalDetail() {
  const userId = props.info?.author?.userId
  if (!userId) return
  router.push({
    path: '/pages/community/Personal',
    query: { userId: String(userId) }
  })
}

function handleCoinClick(coinId: string) {
  router.push({
    path: '/pages/token/index',
    query: { keyword: coinId }
  })
}

function handleTopicClick(topicKey: string) {
  router.push({
    path: '/pages/community/Topic',
    query: { topicKey }
  })
}

function handleRelay() {
  if (!userStore.isLogin) {
    showLoginDialog()
    return
  }
  if (!props.info?.postCode) return
  repostTypePopupRef.value?.open(props.info.postCode)
  emit('relay')
}

function handleShare() {
  const inviteCode = userStore.userInfo?.inviteCode ?? ''
  const webUrl = import.meta.env.VITE_WEB_URL
  const shareUrl = `${webUrl}/community/postDetail/${props.info.postCode}?inviteCode=${inviteCode}`
  uni.setClipboardData({
    data: shareUrl,
    success: () => {
      toast.success($t('common.copySuccess'))
    }
  })
}

function openMoreMenu() {
  if (props.canOperate) {
    personalMoreMenuRef.value?.open()
    return
  }
  moreMenuRef.value?.open()
}

function onPersonalRefresh() {
  emit('refresh')
  scheduleLayout()
}

function onMoreChanged(payload: { type: 'follow' | 'unfollow' | 'featured', featured?: boolean }) {
  if (payload.type === 'featured' && typeof payload.featured === 'boolean') {
    localFeatured.value = payload.featured
  }
  if (payload.type === 'follow') {
    localFollowFlag.value = true
  }
  if (payload.type === 'unfollow') {
    localFollowFlag.value = false
  }
  scheduleLayout()
}
</script>

<template>
  <view
    class="post-item"
    :class="{
      'post-item--forward': props.isForward,
      'post-item--pin': isPin,
    }"
    @click="handleJumpDetail(false)"
  >
    <view v-if="isPin" class="post-item__pin">
      <SvgIcon icon="PinToTop" size="32" :fixed-color="false" :color="appStore.semanticColor.state.error['400']" />
      <text class="text-caption-2 color-state-error-400">
        {{ $t('community.pin') }}
      </text>
    </view>
    <view class="flex items-start gap-16rpx">
      <view class="post-item__avatar" @click.stop="handleAvatarClick">
        <image
          class="post-item__avatar-img"
          :src="props.info.author?.icon || '/static/my/avatar.png'"
          mode="aspectFill"
        />
      </view>

      <view class="post-item__body flex-1">
        <view class="post-item__header flex items-center gap-8rpx mb-16rpx">
          <view class="post-item__meta flex-1 min-w-0">
            <text class="text-body-3b color-text-950 post-item__name mr-8rpx">
              {{ props.info.author?.username }}
            </text>
            <text class="post-item__publish-label text-caption-2 color-text-500">
              {{ publishLabel }}
            </text>
          </view>
          <view
            v-if="props.isFeedback && currentFeedbackStatus"
            class="post-item__feedback-tag"
          >
            <text
              class="post-item__feedback-tag-text text-caption-2"
              :style="{
                color: currentFeedbackStatus.color,
                backgroundColor: currentFeedbackStatus.backgroundColor,
              }"
            >
              {{ currentFeedbackStatus.text }}
            </text>
          </view>
          <view v-else-if="featured" class="post-item__featured">
            <SvgIcon icon="Subtract" size="32" :color="appStore.semanticColor.icon['brand-1']" />
          </view>
          <view
            v-if="!props.isForward && !props.isFeedback && (props.canOperate || (!props.hideMoreMenu && userStore.isLogin))"
            class="post-item__more"
            @click.stop="openMoreMenu"
          >
            <SvgIcon icon="More1" size="40" :color="appStore.semanticColor.icon['500']" />
          </view>
        </view>
        <view
          v-if="props.info.postType === PostType.ARTICLE && props.info.postTitle"
          class="post-item__title text-body-3b color-text-950"
          @click.stop="handleJumpDetail(false)"
        >
          {{ props.info.postTitle }}
        </view>

        <!-- 状态提示 -->
        <view v-if="showStatusTips" class="status-tips flex items-center justify-center mb-8px" :style="{ backgroundColor: statusTipsText[props.info.status].backgroundColor }">
          <text class="text-caption-1" :style="{ color: statusTipsText[props.info.status].color }">
            {{ statusTipsText[props.info.status].text }}
          </text>
        </view>

        <view class="post-item__content text-caption-1 color-text-700">
          <template v-for="(segment, segmentIndex) in contentSegments" :key="segmentIndex">
            <text v-if="segment.type === 'text'">
              {{ segment.content }}
            </text>
            <text
              v-else-if="segment.type === 'coin'"
              class="color-text-brand-1"
              @click.stop="handleCoinClick(segment.coinId)"
            >
              {{ segment.content }}
            </text>
            <text
              v-else
              class="color-text-brand-1"
              @click.stop="handleTopicClick(segment.topicKey)"
            >
              {{ segment.content }}
            </text>
          </template>
        </view>

        <view v-if="mediaList.length" class="post-item__media" @click.stop>
          <MediaImg
            v-if="mediaIsImg"
            :img-list="mediaList"
            :single-img-height="props.isForward ? 280 : 380"
            @layout="scheduleLayout"
          />
          <MediaVideo
            v-else
            :source="mediaList[0]"
            :height="props.isForward ? 280 : 380"
            :video-id="`post-video-${props.info?.postCode || props.index || 0}`"
            @layout="scheduleLayout"
          />
        </view>

        <view
          v-if="props.info.forwardPost"
          class="post-item__forward"
          @click.stop="handleJumpDetail(false)"
        >
          <Post
            :info="props.info.forwardPost"
            :show-footer="false"
            is-forward
            @virtual-layout="scheduleLayout"
          />
        </view>

        <view
          v-if="showFooter && props.info.status === PostStatus.RELEASED"
          class="post-item__footer"
          @click.stop
        >
          <PostFooter
            :data="footerInfo"
            @comment="handleComment"
            @relay="handleRelay"
            @share="handleShare"
          />
        </view>
      </view>
    </view>
    <PostMoreMenu
      v-if="!props.isForward && !props.isFeedback && !props.canOperate && !props.hideMoreMenu && userStore.isLogin"
      ref="moreMenu"
      :post-code="props.info.postCode"
      @changed="onMoreChanged"
    />
    <PersonalPostMoreMenu
      v-if="!props.isForward && props.canOperate"
      ref="personalMoreMenu"
      :info="props.info"
      :is-feedback-tab="props.isFeedback"
      @refresh="onPersonalRefresh"
    />
    <CommentInputPopup
      v-if="!props.isForward && !props.isFeedback"
      v-model="commentPopupVisible"
      :post-code="props.info.postCode"
      @success="handleCommentSuccess"
    />
    <RepostTypePopup ref="repostTypePopup" />
  </view>
</template>

<style scoped lang="less">
.post-item {
  position: relative;
  padding: 32rpx 0rpx;
  background: var(--v-bg-000);
  border-bottom: 1px solid var(--v-border-200);

  &--forward {
    padding: 24rpx;
    border: 1px solid var(--v-border-200);
    .post-item__avatar {
      display: none !important;
      &-img {
        width: 56rpx !important;
        height: 56rpx !important;
      }
    }
    .post-item__title {
      font-size: 28rpx;
    }
    .post-item__name {
      font-size: 28rpx;
      max-width: 180rpx !important;
    }
  }

  &--pin {
    padding-top: 72rpx;
  }

  &__pin {
    position: absolute;
    top: 24rpx;
    left: 32rpx;
    display: flex;
    align-items: center;
    gap: 8rpx;
  }

  &__header {
    display: flex;
    align-items: flex-start;
    gap: 16rpx;
  }

  &__avatar {
    &-img {
      width: 80rpx;
      height: 80rpx;
      border-radius: 50%;
      flex-shrink: 0;
      background: var(--v-bg-100);
    }
  }

  &--forward &__avatar {
    width: 56rpx;
    height: 56rpx;
  }

  &__meta {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 4rpx;
  }

  &__name {
    max-width: 225rpx;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__featured {
    flex-shrink: 0;
  }

  &__more {
    flex-shrink: 0;
  }

  &__feedback-tag {
    flex-shrink: 0;
    margin-left: auto;
  }

  &__feedback-tag-text {
    padding: 4rpx 12rpx;
  }

  &__title {
    display: block;
    margin-bottom: 8rpx;
  }

  &__content {
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 5;
    line-clamp: 5;
    white-space: pre-wrap;
    word-break: break-word;
  }

  &__media {
    padding-top: 16rpx;
  }

  &__forward {
    padding-top: 16rpx;
  }

  &__footer {
    padding-top: 16rpx;
  }
}
</style>
