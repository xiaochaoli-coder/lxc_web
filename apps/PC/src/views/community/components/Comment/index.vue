<script setup lang="ts">
import { api_pageComment } from '@valulu/api/community'
import { useRequest } from 'alova/client'
import Skeleton from '@/components/Skeleton'
import { useUserStore } from '@/stores/user'
import { bumpPostTimeIfBeforeApril23 } from '../../utils'
import CommentList from './CommentList.vue'
import Input from './Input.vue'

const props = defineProps<{
  postCode: string
  isPreview?: boolean
  commentEnabled?: boolean | number
  commentCount?: number | string
}>()
const emit = defineEmits<{
  (e: 'updateCommentCount'): void
}>()

provide('postCode', toRef(props, 'postCode'))
provide('isPreview', toRef(props, 'isPreview'))
provide('reloadCommentList', reloadCommentList)
provide('commentEnabled', toRef(props, 'commentEnabled'))
const userStore = useUserStore()
const route = useRoute()
const pageCursorId = ref<string>('')
const commentList = ref<any[]>([])
const total = ref<number>(0)
const noMore = ref<boolean>(false)
const inputRef = useTemplateRef<InstanceType<typeof Input>>('inputRef')
const { loading, send: getCommentList } = useRequest(() => api_pageComment({
  postCode: props.postCode,
  cursorId: pageCursorId.value,
  size: props.isPreview ? 5 : 10,
  focusCommentId: pageCursorId.value ? '' : route.query.commentId as string || ''
}), {
  initialData: () => ([])
}).onSuccess((res: any) => {
  commentList.value = commentList.value.concat(res.data.list)
  total.value = res.data.total
  // 首次加载评论列表时，滚动到评论区域
  if (!pageCursorId.value) {
    scrollToComment()
  }
  if (res.data.list.length) {
    pageCursorId.value = res.data.list[res.data.list.length - 1].id
  } else {
    noMore.value = true
  }
  commentList.value.forEach(bumpPostTimeIfBeforeApril23)
})

function reloadCommentList() {
  commentList.value = []
  total.value = 0
  pageCursorId.value = ''
  noMore.value = false
  getCommentList()
  emit('updateCommentCount')
}
function loadMore() {
  if (noMore.value) return
  getCommentList()
}
// 如果路由中有需要定位的评论id，则滚动到评论区域
async function scrollToComment() {
  if (route.query.commentId) {
    await nextTick()
    const commentEl = document.getElementById(route.query.commentId as string)
    if (commentEl) {
      commentEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }
  if (route.query.scrollToComment === 'true') {
    await nextTick()
    inputRef.value?.$el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
}
defineExpose({
  loadMore
})
</script>

<template>
  <div class="comment-wrapper">
    <template v-if="commentEnabled && !userStore.userInfo?.commentBanEndTime">
      <Input ref="inputRef" @success="reloadCommentList" />
    </template>
    <template v-else>
      <div class="comment-disabled-tip text-body-3 color-text-500">
        {{ userStore.userInfo?.commentBanEndTime ? $t('community.commentBanTip') : $t('community.commentDisabledTip') }}
      </div>
    </template>
    <t-divider />
    <template v-if="!loading || commentList.length">
      <CommentList :list="commentList" :total="commentCount" />
      <t-divider v-if="noMore && Number(commentCount) > 0">
        <span class="text-caption-2 color-text-300">
          {{ $t('common.noMoreData') }}
        </span>
      </t-divider>
    </template>
    <template v-else>
      <div v-for="item in 10" :key="item" class="w-full">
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
  </div>
</template>

<style scoped lang="less">
.comment-disabled-tip {
  padding: 10px 12px;
  border: 1px solid var(--v-border-200);
}
</style>
