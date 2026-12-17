<script setup lang="ts">
import { api_likeComment, api_pageComment, api_unlikeComment } from '@valulu/api/community'
import { useRequest } from 'alova/client'
import dayjs from 'dayjs'
import Skeleton from '@/components/Skeleton'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { BLOCKED_MEDIA_PLACEHOLDER, sanitizeCommunityHtml, sanitizeMediaUrl } from '@/utils/communitySecurity'
import { showAppLoginDialog } from '../../hooks/useAppDialog'
import AppCommentInputSheet from './AppCommentInputSheet.vue'
import AppPostMediaImg from './AppPostMediaImg.vue'

defineOptions({
  name: 'AppCommentItem'
})

const props = defineProps<{
  data: any
  postCode: string
  authorId?: string | number
  isReply?: boolean
}>()

const emit = defineEmits<{
  report: [payload: { id: string }]
  reloadReply: [reloadId: string]
  commentAdded: []
}>()

const appStore = useAppStore()
const userStore = useUserStore()

const safeCommentHtml = computed(() => sanitizeCommunityHtml(props.data?.content ?? '', 'comment'))
const safeCommentImageUrl = computed(() => {
  if (!props.data?.imageUrl) return ''
  const url = sanitizeMediaUrl(props.data.imageUrl, 'image')
  return url === BLOCKED_MEDIA_PLACEHOLDER ? '' : url
})

const replySheetVisible = ref(false)

const likeFlag = ref(Boolean(props.data?.liked))
const likeNumber = ref(Number(props.data?.likeCount || 0))
const isExpanded = ref(false)
const replyList = ref<any[]>([])
const replyCursorId = ref('')
const noMore = ref(false)
const replyCount = ref(Number(props.data?.replyCount || 0))

const isAuthor = computed(() => {
  return props.authorId != null && String(props.data?.authorId) === String(props.authorId)
})

const showReplySection = computed(() => {
  return !props.isReply && (replyCount.value > 0 || isExpanded.value)
})

const replyTarget = computed(() => ({
  id: props.data.id,
  username: props.data.author?.username || ''
}))

const replySkeletonCount = computed(() => {
  const count = Number(replyCount.value) || 3
  return Math.min(Math.max(count, 1), 5)
})

const { loading: replyLoading, send: loadReplies } = useRequest(() => api_pageComment({
  postCode: props.postCode,
  commentId: props.data.rootId || props.data.id,
  cursorId: replyCursorId.value,
  size: 10
}), {
  immediate: false,
  initialData: () => ([])
}).onSuccess((res: any) => {
  const merged = replyList.value.concat(res.data.list)
  const seenId = new Set<string>()
  replyList.value = merged.filter((item: { id: string }) => {
    if (seenId.has(item.id)) return false
    seenId.add(item.id)
    return true
  })
  replyCount.value = res.data.total
  if (isExpanded.value && Number(replyCount.value) === 0) {
    isExpanded.value = false
  }
  if (res.data.list.length) {
    replyCursorId.value = res.data.list[res.data.list.length - 1].id
  } else {
    noMore.value = true
  }
})

function toggleReply(expanded: boolean) {
  isExpanded.value = expanded
  if (expanded) {
    loadReplies()
    return
  }
  replyList.value = []
  replyCursorId.value = ''
  noMore.value = false
}

function reloadReplyList() {
  isExpanded.value = true
  replyList.value = []
  replyCursorId.value = ''
  noMore.value = false
  loadReplies()
}

function handleReloadReply(reloadId: string) {
  if (reloadId === props.data.id) {
    reloadReplyList()
  }
}

async function handleLike() {
  if (!userStore.isLogin) {
    showAppLoginDialog()
    return
  }
  const next = !likeFlag.value
  try {
    if (next) {
      await api_likeComment({ commentId: props.data.id })
    } else {
      await api_unlikeComment({ commentId: props.data.id })
    }
    likeFlag.value = next
    likeNumber.value = Math.max(0, likeNumber.value + (next ? 1 : -1))
  } catch {}
}

function handleReply() {
  if (!userStore.isLogin) {
    showAppLoginDialog()
    return
  }
  replySheetVisible.value = true
}

function handleReplySuccess() {
  emit('commentAdded')
  if (!props.data.rootId) {
    reloadReplyList()
    return
  }
  emit('reloadReply', props.data.rootId)
}

function handleReport() {
  emit('report', {
    id: props.data.id
  })
}

function initPinToTop() {
  if (!props.data?.focusContext?.length) return
  isExpanded.value = true
  replyList.value = props.data.focusContext
}

onMounted(() => {
  initPinToTop()
})

defineExpose({
  reloadReplyList
})
</script>

<template>
  <div class="app-comment-item" :class="{ 'app-comment-item--reply': props.isReply }">
    <v-avatar shape="circle" :size="props.isReply ? 24 : 32" :image="props.data.author?.icon" />
    <div class="app-comment-item__body">
      <div class="app-comment-item__header">
        <div class="app-comment-item__name-row">
          <div class="text-body-3b color-text-950 app-comment-item__name-wrapper">
            <span class="app-comment-item__name-text">{{ props.data.author?.username }}</span>
            <span v-if="isAuthor" class="app-comment-item__author-tag text-caption-3 color-text-500">作者</span>
          </div>
          <span v-if="props.data.replyAuthor" class="text-caption-2 color-text-500">
            {{ $t('community.comment') }}
          </span>
          <span v-if="props.data.replyAuthor" class="app-comment-item__reply-target text-caption-2 color-text-500">
            {{ props.data.replyAuthor.username }}
          </span>
        </div>
        <button type="button" class="app-comment-item__like" @click="handleLike">
          <v-svg-icon
            :icon="likeFlag ? 'Like2' : 'Like'"
            size="16px"
            :color="likeFlag ? appStore.semanticColor.icon['brand-1'] : appStore.semanticColor.icon['500']"
          />
          <span class="text-caption-2 color-text-500">{{ $b(likeNumber).toFormatKMB({ decimalPlaces: 0 }) }}</span>
        </button>
      </div>

      <div class="app-comment-item__text text-body-3 color-text-950" v-html="safeCommentHtml" />

      <AppPostMediaImg
        v-if="safeCommentImageUrl"
        :img-list="[safeCommentImageUrl]"
        :single-img-height="160"
      />

      <div class="app-comment-item__actions text-caption-2 color-text-500">
        <span>{{ dayjs(props.data.createTime).format('MM-DD HH:mm') }}</span>
        <button type="button" class="app-comment-item__action-btn" @click="handleReply">
          {{ $t('community.comment') }}
        </button>
        <button type="button" class="app-comment-item__action-btn" @click="handleReport">
          {{ $t('community.report') }}
        </button>
      </div>

      <div v-if="showReplySection" class="app-comment-item__replies">
        <div v-if="isExpanded" class="app-comment-item__reply-list">
          <div v-if="replyLoading && !replyList.length" class="app-comment-item__reply-skeleton">
            <div
              v-for="item in replySkeletonCount"
              :key="item"
              class="app-comment-item__reply-skeleton-item"
            >
              <Skeleton.Circle size="24" />
              <div class="app-comment-item__reply-skeleton-body">
                <Skeleton.Text font="text-body-3b" />
                <Skeleton.Paragraph class="mt-8px" font="text-body-3" :row="2" />
                <Skeleton.Text class="mt-8px" font="text-caption-2" />
              </div>
            </div>
          </div>
          <template v-else>
            <AppCommentItem
              v-for="reply in replyList"
              :key="reply.id"
              :data="reply"
              :post-code="props.postCode"
              :author-id="props.authorId"
              is-reply
              @report="emit('report', $event)"
              @reload-reply="handleReloadReply"
              @comment-added="emit('commentAdded')"
            />
          </template>
        </div>

        <div class="app-comment-item__expand-row text-caption-2 color-text-500">
          <button
            v-if="!isExpanded"
            type="button"
            class="app-comment-item__expand"
            @click="toggleReply(true)"
          >
            {{ $t('community.expandReply', { count: replyCount }) }}
            <v-svg-icon icon="TaillessLineArrowDown1" size="16px" :color="appStore.semanticColor.icon['500']" />
          </button>
          <button
            v-else-if="!replyLoading && !noMore"
            type="button"
            class="app-comment-item__expand"
            @click="toggleReply(true)"
          >
            {{ $t('community.expandMoreReply') }}
            <v-svg-icon icon="TaillessLineArrowDown1" size="16px" :color="appStore.semanticColor.icon['500']" />
          </button>
          <button
            v-if="isExpanded"
            type="button"
            class="app-comment-item__expand"
            @click="toggleReply(false)"
          >
            {{ $t('community.collapseReply') }}
            <v-svg-icon icon="TaillessLineArrowUp1" size="16px" :color="appStore.semanticColor.icon['500']" />
          </button>
        </div>
      </div>
    </div>

    <AppCommentInputSheet
      v-model:visible="replySheetVisible"
      :post-code="props.postCode"
      :reply-target="replyTarget"
      @success="handleReplySuccess"
    />
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.app-comment-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px 0;

  .app-comment-item__name,
  .app-comment-item__reply-name {
    min-width: 0;
    .text-overflow-ellipsis(1);
  }

  &--reply {
    padding: 12px 0 0;
  }

  &__body {
    flex: 1;
    min-width: 0;
  }

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
  }

  &__name-row {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  &__name-wrapper {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  &__reply-target,
  &__name-text {
    max-width: 75px;
    .text-overflow-ellipsis(1);
  }

  &__author-tag {
    padding: 2px 4px;
    background: var(--v-bg-100);
  }

  &__like {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
    flex-shrink: 0;
  }

  &__text {
    word-break: break-word;
    margin-bottom: 8px;
  }

  &__actions {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  &__action-btn {
    padding: 0;
    border: none;
    background: transparent;
    color: var(--v-text-500);
    cursor: pointer;
  }

  &__replies {
    margin-top: 12px;
  }

  &__reply-list {
    margin-bottom: 8px;
  }

  &__reply-skeleton-item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 12px 0 0;

    &:first-child {
      padding-top: 0;
    }
  }

  &__reply-skeleton-body {
    flex: 1;
    min-width: 0;

    :deep(.skeleton_text:last-child) {
      width: 120px;
    }
  }

  &__expand-row {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  &__expand {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 0;
    border: none;
    background: transparent;
    color: var(--v-text-500);
    cursor: pointer;
  }
}
</style>
