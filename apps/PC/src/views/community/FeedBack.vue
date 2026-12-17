<script setup lang="ts">
import { PostStatus } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { useCommunityStore } from '@/stores/community'
import { useUserStore } from '@/stores/user'
import Post from './components/Post/index.vue'
import PostInput from './components/PostInput/index.vue'
import PostList from './components/PostList.vue'
import { useFeedbackPostList } from './hook/useFeedbackPostList'
import { useTempPost } from './hook/useTempPost'

const userStore = useUserStore()
const appStore = useAppStore()
const route = useRoute()
const communityStore = useCommunityStore()
const { onUpdateTempPost } = useTempPost()

const postListRef = useTemplateRef<InstanceType<typeof PostList>>('postList')

const {
  topicList,
  topicOptions,
  postList,
  pageLoading,
  moreLoading,
  noMore,
  currentTopicName,
  handleTopicChange,
  handleLoadMore,
  initFeedbackPage,
  fetchTopicList
} = useFeedbackPostList({
  cacheMode: 'feedback-page',
  postListRef
})

const currentPublicTopicId = ref<string | number>('')
const tempTopPost = ref<any>(null)

const currentPublicTopic = computed(() => topicList.value.find(item => item.id === currentPublicTopicId.value))

const publicTopicOptions = computed(() => topicList.value.map(item => ({
  label: item.name,
  value: item.id
})))

const showPostInput = computed(() => userStore.isLogin)

function handleFeedBackError() {
  currentPublicTopicId.value = ''
  fetchTopicList()
}

function applyTempPostFromPayload(data: any) {
  if (!showPostInput.value) return
  if (data.forwardPost && data.forwardPost.forwardPost) {
    data.forwardPost.forwardPost = null
  }
  tempTopPost.value = {
    contentText: data.content || data.textContent,
    contentHtml: data.content || data.textContent,
    postType: data.postType,
    mediaList: data.mediaList || [],
    forwardPost: data.forwardPost,
    createTime: new Date().getTime(),
    author: communityStore.userInfo,
    commentEnabled: 1,
    featured: 0,
    status: PostStatus.RELEASED,
    postCode: data.postCode,
    commentCount: 0,
    likeCount: 0,
    repostsCount: 0,
    shareCount: 0,
    viewCount: 0,
    postTitle: data.title || ''
  }
}

watch(topicList, list => {
  if (list.length && !currentPublicTopicId.value) {
    console.log('list', list)
  }
})

let stopUpdateTempPost: (() => void) | undefined

onMounted(async () => {
  await initFeedbackPage(route)
  communityStore.handleShowReplyInput('')
  stopUpdateTempPost = onUpdateTempPost(applyTempPostFromPayload)
})

onBeforeUnmount(() => {
  stopUpdateTempPost?.()
})
</script>

<template>
  <div class="community-feedback-wrapper" :class="{ 'pt-25px': !postList.length }">
    <PostList
      ref="postList"
      :page-loading="pageLoading"
      :more-loading="moreLoading"
      :post-list="postList"
      :no-more="noMore"
      :is-feedback="true"
      @load-more="handleLoadMore"
    >
      <template #extra>
        <PostInput
          v-show="showPostInput"
          :is-feedback="true"
          :feedback-topic="currentPublicTopic"
          :feedback-topic-options="topicOptions"
          @feed-back-error="handleFeedBackError"
        >
          <template #extraOperate>
            <div class="flex items-center gap-8px">
              <span class="text-caption-1 color-text-950">
                {{ $t('community.selectFeedbackTopic') }}
              </span>
              <t-select
                v-model="currentPublicTopicId"
                :options="publicTopicOptions"
                :placeholder="$t('community.selectFeedbackTopic')"
                style="width: 120px;"
              />
            </div>
          </template>
        </PostInput>
        <div v-if="topicOptions.length" class="filter-wrapper p-8px mb-12px">
          <t-dropdown
            :options="topicOptions"
            trigger="click"
            class="topic-dropdown-wrapper"
            @click="handleTopicChange"
          >
            <t-space>
              <t-button variant="text">
                <span class="text-caption-1 color-text-950">
                  {{ currentTopicName }}
                </span>
                <template #suffix>
                  <v-svg-icon icon="Down" size="14" :color="appStore.semanticColor.icon['950']" />
                </template>
              </t-button>
            </t-space>
          </t-dropdown>
        </div>
        <template v-if="tempTopPost">
          <Post :info="tempTopPost" is-temp :show-footer="false" :can-operate="false" />
        </template>
      </template>
    </PostList>
  </div>
</template>

<style scoped lang="less">
.community-feedback-wrapper {
  height: 100%;
  padding-bottom: 16px;
  .filter-wrapper {
    border-bottom: 1px solid var(--v-border-200);
  }
}
</style>
