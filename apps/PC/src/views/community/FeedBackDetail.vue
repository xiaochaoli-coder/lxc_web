<script setup lang="ts">
import { api_getFeedbackDetail } from '@valulu/api/community'
import { useAppStore } from '@/stores/app'
import { useCommunityStore } from '@/stores/community'
import PostList from './components/PostList.vue'

const pageLoading = ref<boolean>(false)
const postList = ref<any[]>([])
const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const communityStore = useCommunityStore()

function normalizeFeedbackPost(item: any) {
  if (!item) return item
  const postCode = item.postCode ?? (item.id != null ? String(item.id) : undefined)
  return postCode ? { ...item, postCode } : item
}

async function getFeedbackDetail() {
  pageLoading.value = true
  try {
    const res = await api_getFeedbackDetail(String(route.params.id))
    const data = res?.data ?? res
    if (data) {
      postList.value = [normalizeFeedbackPost(data)]
    }
  } catch (error) {
  } finally {
    pageLoading.value = false
  }
}

onMounted(() => {
  getFeedbackDetail()
  if (route.query.scrollToComment) return
  communityStore.handleShowReplyInput('')
})

function handleWrapperScrollBottom() {}
</script>

<template>
  <div class="community-feedback-detail-wrapper flex flex-col">
    <div class="go-back color-text-950 text-body-1b flex items-center gap-16px p-16px">
      <v-svg-icon icon="LineArrowLeftLarge1" size="24px" :color="appStore.semanticColor.icon['950']" class="cursor-pointer" @click="router.back()" />
      {{ $t('route.Feedback') }}
    </div>
    <div class="feedback-detail flex-1">
      <PostList
        :page-loading="pageLoading"
        :post-list="postList"
        :no-more="false"
        :can-operate="false"
        :is-feedback="true"
        :is-post-detail="true"
        @load-more="handleWrapperScrollBottom"
      />
    </div>
  </div>
</template>

<style scoped lang="less">
.community-feedback-detail-wrapper {
  height: 100%;
  .go-back {
    border-bottom: 1px solid var(--v-border-200);
  }
  .feedback-detail {
    height: calc(100% - 65px);
  }
}
</style>
