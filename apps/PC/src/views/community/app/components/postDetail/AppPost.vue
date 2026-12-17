<script setup lang="ts">
import { FeedbackStatus, PostStatus, PostType } from '@valulu/enums'
import dayjs from 'dayjs'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import RichTextEditor from '../../../components/RichTextEditor/index.vue'
import {
  postCommunityNavigatePostDetail,
  postCommunityNavigateToken,
  postCommunityNavigateTopic
} from '../../bridge/post'
import { useAppToastHook } from '../../hooks/useAppToast'
import { parsePostContentSegments } from '../../utils/formatPostContent'
import AppPostFooter from './AppPostFooter.vue'
import AppPostMediaImg from './AppPostMediaImg.vue'
import AppPostMediaVideo from './AppPostMediaVideo.vue'
import AppPostMoreMenu from './AppPostMoreMenu.vue'

defineOptions({
  name: 'AppPost'
})

const props = withDefaults(defineProps<{
  info: any
  isFeedback?: boolean
  isForward?: boolean
  showFooter?: boolean
}>(), {
  isFeedback: false,
  isForward: false,
  showFooter: true
})

const emit = defineEmits<{
  comment: []
  changed: [payload: { type: 'follow' | 'unfollow' | 'featured', featured?: boolean }]
}>()

const appStore = useAppStore()
const userStore = useUserStore()
const toast = useAppToastHook()
const moreMenuRef = useTemplateRef<InstanceType<typeof AppPostMoreMenu>>('moreMenu')

const localFeatured = ref(false)
const localFollowFlag = ref(false)

watch(() => props.info?.featured, value => {
  localFeatured.value = !!value
}, { immediate: true })

watch(() => props.info?.followFlag, value => {
  localFollowFlag.value = !!value
}, { immediate: true })

const featured = computed(() => localFeatured.value)

const avatarSize = computed(() => (props.isForward ? '28px' : '40px'))

const mediaList = computed(() => {
  if (!props.info?.mediaList?.length) return []
  return props.info.mediaList.map((item: any) => item.mediaUrl)
})

const mediaIsImg = computed(() => {
  return [PostType.TEXT_IMG, PostType.ARTICLE].includes(props.info?.postType)
})

const isArticle = computed(() => props.info?.postType === PostType.ARTICLE)

const showMediaArea = computed(() => {
  return !isArticle.value && mediaList.value.length > 0
})

const articleContent = computed(() => {
  return props.info?.contentHtml || props.info?.textContent || ''
})

const contentSegments = computed(() => {
  if (isArticle.value) return []
  const raw = props.info?.contentText || props.info?.textContent || props.info?.contentHtml
  return parsePostContentSegments(raw)
})

const footerInfo = computed(() => ({
  postCode: props.info?.postCode,
  isLike: !!props.info?.likeFlag,
  viewCount: props.info?.viewCount,
  likeCount: props.info?.likeCount,
  commentCount: props.info?.commentCount,
  repostsCount: props.info?.repostsCount
}))

const publishLabel = computed(() => {
  const time = props.info?.publishTime || props.info?.createTime
  if (!time) return ''
  return dayjs(time).format('MM-DD HH:mm')
})

const feedbackStatusText = computed(() => ({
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

const forwardMediaHeight = computed(() => (props.isForward ? 140 : 240))

function handleTopicClick() {
  toast.info('话题页开发中')
}

function handleCoinClick(vsTokenId: string) {
  if (!vsTokenId) return
  if (appStore.isRunInApp) {
    void postCommunityNavigateToken(vsTokenId)
    return
  }
  toast.info('Token page is only available in App')
}

function handleAppTopicClick(topicKey: string) {
  if (!topicKey) return
  if (appStore.isRunInApp) {
    void postCommunityNavigateTopic(topicKey)
    return
  }
  handleTopicClick()
}

function handleForwardPostClick() {
  if (!props.isForward || !props.info?.postCode) return
  void postCommunityNavigatePostDetail({
    postCode: props.info.postCode,
    type: props.isFeedback ? 'feedback' : 'post'
  })
}

function openMoreMenu() {
  moreMenuRef.value?.open()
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
  emit('changed', payload)
}
</script>

<template>
  <article
    class="app-post-detail-post"
    :class="{ 'app-post-detail-post--forward': props.isForward }"
    @click="handleForwardPostClick"
  >
    <header class="app-post-detail-post__header">
      <v-avatar shape="circle" :size="avatarSize" :image="props.info.author?.icon" />
      <div class="app-post-detail-post__meta">
        <span class="text-body-3b color-text-950 app-post-detail-post__name">{{ props.info.author?.username }}</span>
        <span class="text-caption-2 color-text-500">{{ publishLabel }}</span>
      </div>
      <div v-if="featured && !props.isForward" class="app-post-detail-post__featured">
        <v-svg-icon icon="Subtract" size="16px" :color="appStore.semanticColor.icon['brand-1']" />
      </div>
      <button
        v-if="!props.isFeedback && !props.isForward && userStore.isLogin"
        type="button"
        class="app-post-detail-post__more"
        @click.stop="openMoreMenu"
      >
        <v-svg-icon icon="More1" size="24px" :color="appStore.semanticColor.icon['500']" />
      </button>
      <span
        v-if="props.isFeedback"
        class="app-post-detail-post__feedback-tag text-caption-2"
        :style="{
          backgroundColor: feedbackStatusText[props.info.reviewStatus as FeedbackStatus]?.backgroundColor,
          color: feedbackStatusText[props.info.reviewStatus as FeedbackStatus]?.color,
        }"
      >
        {{ feedbackStatusText[props.info.reviewStatus as FeedbackStatus]?.text }}
      </span>
    </header>

    <h1
      v-if="isArticle && props.info.postTitle"
      class="app-post-detail-post__title text-body-3b color-text-950"
    >
      {{ props.info.postTitle }}
    </h1>

    <div v-if="isArticle" class="app-post-detail-post__article post-ck-editor">
      <RichTextEditor
        :model-value="articleContent"
        :readonly="true"
        :topics="props.info.topics"
        @coin-click="handleCoinClick"
        @topic-click="handleAppTopicClick"
      />
    </div>
    <div v-else-if="contentSegments.length" class="app-post-detail-post__content text-body-3 color-text-700">
      <template v-for="(segment, index) in contentSegments" :key="index">
        <span v-if="segment.type === 'text'">{{ segment.content }}</span>
        <span
          v-else-if="segment.type === 'coin'"
          class="color-text-brand-1 app-post-detail-post__link"
          @click.stop="handleCoinClick(segment.coinId)"
        >
          {{ segment.content }}
        </span>
        <span
          v-else
          class="color-text-brand-1 app-post-detail-post__link"
          @click.stop="handleAppTopicClick(segment.topicKey)"
        >
          {{ segment.content }}
        </span>
      </template>
    </div>

    <div v-if="showMediaArea" class="app-post-detail-post__media">
      <AppPostMediaImg
        v-if="mediaIsImg"
        :img-list="mediaList"
        :single-img-height="forwardMediaHeight"
      />
      <AppPostMediaVideo v-else :source="mediaList[0]" />
    </div>

    <div v-if="props.info.forwardPost" class="app-post-detail-post__forward">
      <AppPost
        :info="props.info.forwardPost"
        :show-footer="false"
        is-forward
      />
    </div>

    <AppPostFooter
      v-if="props.showFooter && !props.isFeedback && !props.isForward && props.info.status === PostStatus.RELEASED"
      :data="footerInfo"
      @comment="emit('comment')"
    />

    <AppPostMoreMenu
      v-if="!props.isFeedback && !props.isForward"
      ref="moreMenu"
      :post-code="props.info.postCode"
      @changed="onMoreChanged"
    />
  </article>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.app-post-detail-post {
  padding: 16px;
  background: var(--v-bg-000);

  .app-post-detail-post__name {
    min-width: 0;
    .text-overflow-ellipsis(1);
  }

  &--forward {
    padding: 12px;
    margin-top: 8px;
    margin-bottom: 0;
    border: 1px solid var(--v-border-200);
  }

  &__header {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 12px;
  }

  &__meta {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__featured {
    flex-shrink: 0;
    padding-top: 4px;
  }

  &__more {
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
  }

  &__feedback-tag {
    padding: 4px 8px;
    border-radius: 4px;
    flex-shrink: 0;
  }

  &__title {
    margin: 0 0 6px;
  }

  &__content {
    white-space: pre-wrap;
    word-break: break-word;
  }

  &__link {
    cursor: pointer;
  }

  &__article {
    word-break: break-word;
  }

  &__media {
    margin-bottom: 12px;
  }

  &__forward {
    margin-bottom: 12px;
  }

  &--forward &__forward {
    margin-bottom: 0;
  }

  &--forward &__media,
  &--forward &__content,
  &--forward &__article {
    margin-bottom: 8px;
  }
}
</style>
