<script setup lang="ts">
import { api_getPostDetail } from '@valulu/api/community'
import { PostType } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { useCommunityStore } from '@/stores/community'
import PostList from './components/PostList.vue'
import { bumpPostTimeIfBeforeApril23 } from './utils'

const pageLoading = ref<boolean>(false)
const postList = ref<any[]>([])
const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const communityStore = useCommunityStore()

const isArticle = computed(() => {
  return postList.value[0]?.postType === PostType.ARTICLE
})

async function getPostDetail() {
  pageLoading.value = true
  try {
    const res = await api_getPostDetail(route.params.id)
    if (res) {
      postList.value = [res]
    }
    bumpPostTimeIfBeforeApril23(postList.value[0])
  } catch (error) {

  } finally {
    pageLoading.value = false
  }
}
onMounted(() => {
  getPostDetail()
  // 初始化回复输入框
  if (route.query.scrollToComment) return
  communityStore.handleShowReplyInput('')
})
function handleWrapperScrollBottom() {}
</script>

<template>
  <div class="community-post-detail-wrapper flex flex-col">
    <div class="go-back color-text-950 text-body-1b flex items-center gap-16px p-16px">
      <v-svg-icon icon="LineArrowLeftLarge1" size="24px" :color="appStore.semanticColor.icon['950']" class="cursor-pointer" @click="router.back()" />
      {{ isArticle ? $t('community.articleDetail') : $t('community.postDetail') }}
    </div>
    <div class="post-detail flex-1">
      <PostList
        :page-loading="pageLoading"
        :post-list="postList"
        :no-more="false"
        :can-operate="false"
        :is-post-detail="true"
        @load-more="handleWrapperScrollBottom"
      />
    </div>
  </div>
</template>

<style scoped lang="less">
.community-post-detail-wrapper {
  height: 100%;
  .go-back {
    border-bottom: 1px solid var(--v-border-200);
  }
  .post-detail {
    height: calc(100% - 65px);
  }
}
</style>
