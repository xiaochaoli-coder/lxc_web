<script setup lang="ts">
import { api_getFeedbackDetail, api_getPostDetail } from '@valulu/api/community'
import ScrollView from '@/components/ScrollView/index.vue'
import Skeleton from '@/components/Skeleton'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { postCommunityNavigateBack } from './bridge/post'
import AppCommentInputBar from './components/postDetail/AppCommentInputBar.vue'
import AppCommentInputSheet from './components/postDetail/AppCommentInputSheet.vue'
import AppCommentReportSheet from './components/postDetail/AppCommentReportSheet.vue'
import AppCommentSection from './components/postDetail/AppCommentSection.vue'
import AppPost from './components/postDetail/AppPost.vue'
import { showAppLoginDialog } from './hooks/useAppDialog'

type DetailType = 'post' | 'feedback'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const userStore = useUserStore()

const scrollViewRef = useTemplateRef<InstanceType<typeof ScrollView>>('scrollViewRef')
const commentSectionRef = useTemplateRef<InstanceType<typeof AppCommentSection>>('commentSectionRef')

const pageLoading = ref(true)
const postInfo = ref<any>(null)
const commentSheetVisible = ref(false)
const reportSheetVisible = ref(false)
const reportTarget = ref<{ id: string } | null>(null)

const COMMENT_SKELETON_COUNT = 5

const postCode = computed(() => {
  const raw = route.params.code ?? route.params.id
  return raw ? String(raw) : ''
})

const detailType = computed<DetailType>(() => {
  const type = String(route.query.type || 'post')
  return type === 'feedback' ? 'feedback' : 'post'
})

const isFeedback = computed(() => detailType.value === 'feedback')

const safeTop = computed(() => appStore.appInfo?.safeAreaInsets?.top ?? 0)
const safeBottom = computed(() => appStore.appInfo?.safeAreaInsets?.bottom ?? 0)

const pageTitle = computed(() => {
  if (isFeedback.value) return $t('route.Feedback')
  return $t('community.postDetail')
})

const showCommentBar = computed(() => {
  return !isFeedback.value && postInfo.value?.commentEnabled && !pageLoading.value
})

function normalizeFeedbackPost(item: any) {
  if (!item) return item
  const code = item.postCode ?? (item.id != null ? String(item.id) : undefined)
  return code ? { ...item, postCode: code } : item
}

function scrollToCommentSection() {
  const root = scrollViewRef.value?.getScrollRoot?.()
  const target = document.getElementById('app-post-detail-comments')
  if (!root || !target) return
  const rootRect = root.getBoundingClientRect()
  const targetRect = target.getBoundingClientRect()
  const top = root.scrollTop + (targetRect.top - rootRect.top)
  scrollViewRef.value?.scrollTo({ top, behavior: 'smooth' })
}

async function loadDetail() {
  if (!postCode.value) return
  pageLoading.value = true
  try {
    if (isFeedback.value) {
      const res = await api_getFeedbackDetail(postCode.value)
      const data = res?.data ?? res
      postInfo.value = normalizeFeedbackPost(data)
      return
    }
    const res = await api_getPostDetail(postCode.value)
    if (res) {
      postInfo.value = res
    }
  } finally {
    pageLoading.value = false
    if (route.query.scrollToComment === 'true' && postInfo.value && !isFeedback.value) {
      await nextTick()
      scrollToCommentSection()
    }
  }
}

async function handleBack() {
  if (appStore.isRunInApp) {
    await postCommunityNavigateBack()
  }
}

function openCommentSheet() {
  if (!userStore.isLogin) {
    showAppLoginDialog()
    return
  }
  commentSheetVisible.value = true
}

function openReportSheet(target: { id: string }) {
  if (!userStore.isLogin) {
    showAppLoginDialog()
    return
  }
  reportTarget.value = target
  reportSheetVisible.value = true
}

function handleReportSuccess() {
  reportTarget.value = null
}
function handlePostCommentSuccess() {
  commentSectionRef.value?.reload()
  incrementCommentCount()
}

function incrementCommentCount() {
  if (postInfo.value) {
    postInfo.value.commentCount = String(Number(postInfo.value.commentCount || 0) + 1)
  }
}

function handlePostMoreChanged(payload: { type: 'follow' | 'unfollow' | 'featured', featured?: boolean }) {
  if (!postInfo.value) return
  if (payload.type === 'featured' && typeof payload.featured === 'boolean') {
    postInfo.value.featured = payload.featured
  }
  if (payload.type === 'follow') {
    postInfo.value.followFlag = true
  }
  if (payload.type === 'unfollow') {
    postInfo.value.followFlag = false
  }
}

function handleScrollToBottom() {
  commentSectionRef.value?.loadMore()
}

onMounted(() => {
  void loadDetail()
})

watch(() => [postCode.value, detailType.value], () => {
  void loadDetail()
})
</script>

<template>
  <div
    class="app-post-detail-page"
    :style="{
      paddingTop: `${safeTop}px`,
      paddingBottom: `${safeBottom}px`,
    }"
  >
    <header class="app-post-detail-page__header">
      <button type="button" class="app-post-detail-page__back" @click="handleBack">
        <v-svg-icon icon="LineArrowLeftLarge1" size="24px" :color="appStore.semanticColor.icon['950']" />
      </button>
      <span class="app-post-detail-page__title text-body-3b color-text-950">{{ pageTitle }}</span>
      <span class="app-post-detail-page__spacer" />
    </header>

    <div class="app-post-detail-page__body">
      <ScrollView
        v-if="pageLoading"
        class="app-post-detail-page__scroll"
        :scroll-bar="false"
      >
        <article class="app-post-detail-page__skeleton-post">
          <div class="app-post-detail-page__skeleton-post-header">
            <Skeleton.Circle size="40" />
            <div class="app-post-detail-page__skeleton-post-meta">
              <Skeleton.Text font="text-body-3b" />
              <Skeleton.Text class="mt-4px" font="text-caption-2" />
            </div>
          </div>
          <Skeleton.Paragraph class="mt-12px" font="text-body-3" :row="5" />
          <div class="app-post-detail-page__skeleton-media" />
          <div class="app-post-detail-page__skeleton-footer">
            <Skeleton.Text v-for="item in 4" :key="item" font="text-caption-1" />
          </div>
        </article>

        <section v-if="!isFeedback" class="app-post-detail-page__skeleton-comments">
          <header class="app-post-detail-page__skeleton-comments-header">
            <Skeleton.Text font="text-body-3b" />
          </header>
          <div
            v-for="item in COMMENT_SKELETON_COUNT"
            :key="item"
            class="app-post-detail-page__skeleton-comment"
          >
            <Skeleton.Circle size="32" />
            <div class="app-post-detail-page__skeleton-comment-body">
              <Skeleton.Text font="text-body-3b" />
              <Skeleton.Paragraph class="mt-8px" font="text-body-3" :row="2" />
              <Skeleton.Text class="mt-8px" font="text-caption-2" />
            </div>
          </div>
        </section>
      </ScrollView>
      <ScrollView
        v-else-if="postInfo"
        ref="scrollViewRef"
        class="app-post-detail-page__scroll"
        :scroll-bar="false"
        @scroll-to-bottom="handleScrollToBottom"
      >
        <AppPost
          :info="postInfo"
          :is-feedback="isFeedback"
          @comment="openCommentSheet()"
          @changed="handlePostMoreChanged"
        />
        <AppCommentSection
          v-if="!isFeedback"
          ref="commentSectionRef"
          :post-code="postInfo.postCode"
          :comment-enabled="postInfo.commentEnabled"
          :author-id="postInfo.author?.userId"
          @report="openReportSheet"
          @comment-added="incrementCommentCount"
        />
      </ScrollView>
    </div>

    <footer v-if="showCommentBar" class="app-post-detail-page__footer">
      <AppCommentInputBar @click="openCommentSheet()" />
    </footer>

    <AppCommentInputSheet
      v-if="postInfo"
      v-model:visible="commentSheetVisible"
      :post-code="postInfo.postCode"
      @success="handlePostCommentSuccess"
    />

    <AppCommentReportSheet
      v-model:visible="reportSheetVisible"
      :comment-id="reportTarget?.id"
      @success="handleReportSuccess"
    />
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.app-post-detail-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: var(--v-bg-000);
  overflow: hidden;

  &__header {
    flex-shrink: 0;
    display: grid;
    grid-template-columns: 40px 1fr 40px;
    align-items: center;
    padding: 8px 16px;
    border-bottom: 1px solid var(--v-border-200);
  }

  &__back {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
  }

  &__title {
    text-align: center;
  }

  &__spacer {
    width: 40px;
  }

  &__body {
    flex: 1;
    min-height: 0;
    position: relative;
  }

  &__scroll {
    height: 100%;
  }

  &__skeleton-post {
    padding: 16px;
    background: var(--v-bg-000);
  }

  &__skeleton-post-header {
    display: flex;
    align-items: flex-start;
    gap: 12px;
  }

  &__skeleton-post-meta {
    flex: 1;
    min-width: 0;
  }

  &__skeleton-media {
    margin-top: 12px;
    height: 200px;
    border-radius: 8px;
    background-color: var(--v-bg-200);
    animation: app-post-detail-skeleton-flash 3s linear infinite;
  }

  &__skeleton-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 12px;
    padding: 12px 6px 0;

    :deep(.skeleton_text) {
      width: 56px;
    }
  }

  &__skeleton-comments {
    padding: 0 16px 16px;
    background: var(--v-bg-000);
    border-top: 1px solid var(--v-bg-200);
  }

  &__skeleton-comments-header {
    padding: 16px 0 8px;

    :deep(.skeleton_text) {
      width: 120px;
    }
  }

  &__skeleton-comment {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 16px 0;
  }

  &__skeleton-comment-body {
    flex: 1;
    min-width: 0;

    :deep(.skeleton_text:last-child) {
      width: 160px;
    }
  }

  &__footer {
    flex-shrink: 0;
  }
}

@keyframes app-post-detail-skeleton-flash {
  0% {
    opacity: 1;
  }

  50% {
    opacity: 0.5;
    background-color: var(--v-bg-50);
  }

  100% {
    opacity: 1;
  }
}
</style>
