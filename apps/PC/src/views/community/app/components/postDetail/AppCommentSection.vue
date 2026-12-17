<script setup lang="ts">
import { api_pageComment } from '@valulu/api/community'
import { useRequest } from 'alova/client'
import { useUserStore } from '@/stores/user'
import AppCommentItem from './AppCommentItem.vue'

const props = defineProps<{
  postCode: string
  commentEnabled?: boolean | number
  authorId?: string | number
}>()

const emit = defineEmits<{
  report: [payload: { id: string }]
  commentAdded: []
}>()

const userStore = useUserStore()
const pageCursorId = ref('')
const commentList = ref<any[]>([])
const total = ref(0)
const noMore = ref(false)

const commentDisabled = computed(() => {
  return !props.commentEnabled || !!userStore.userInfo?.commentBanEndTime
})

const { loading, send: fetchComments } = useRequest(() => api_pageComment({
  postCode: props.postCode,
  cursorId: pageCursorId.value,
  size: 10
}), {
  initialData: () => ([])
}).onSuccess((res: any) => {
  commentList.value = commentList.value.concat(res.data.list)
  total.value = res.data.total
  if (res.data.list.length) {
    pageCursorId.value = res.data.list[res.data.list.length - 1].id
  } else {
    noMore.value = true
  }
})

function reload() {
  commentList.value = []
  total.value = 0
  pageCursorId.value = ''
  noMore.value = false
  fetchComments()
}

function loadMore() {
  if (loading.value || noMore.value) return
  fetchComments()
}

defineExpose({
  reload,
  loadMore
})
</script>

<template>
  <section id="app-post-detail-comments" class="app-comment-section">
    <div v-if="commentDisabled" class="app-comment-section__disabled text-body-3 color-text-500">
      {{ userStore.userInfo?.commentBanEndTime ? $t('community.commentBanTip') : $t('community.commentDisabledTip') }}
    </div>

    <template v-if="Number(total) > 0 || commentList.length">
      <header class="app-comment-section__header">
        <span class="text-body-3b color-text-950">
          {{ $t('community.allComments', { count: total || 0 }) }}
        </span>
      </header>

      <div class="app-comment-section__list">
        <AppCommentItem
          v-for="item in commentList"
          :key="item.id"
          :data="item"
          :post-code="props.postCode"
          :author-id="props.authorId"
          @report="emit('report', $event)"
          @comment-added="emit('commentAdded')"
        />
      </div>

      <p v-if="noMore && commentList.length" class="app-comment-section__end text-caption-2 color-text-300">
        {{ $t('common.noMoreData') }}
      </p>
    </template>
  </section>
</template>

<style scoped lang="less">
.app-comment-section {
  padding: 0 16px 16px;
  background: var(--v-bg-000);
  border-top: 1px solid var(--v-bg-200);

  &__disabled {
    padding: 16px;
    margin-top: 16px;
    border: 1px solid var(--v-border-200);
  }

  &__header {
    padding: 16px 0 8px;
  }

  &__end {
    text-align: center;
    padding: 16px 0;
  }
}
</style>
