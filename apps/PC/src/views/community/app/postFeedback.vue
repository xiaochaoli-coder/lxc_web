<script setup lang="ts">
import type { AppFeedbackTopic } from './composables/useAppFeedbackPostEditor'
import { api_getFeedbackTopicList } from '@valulu/api/community'
import { useRequest } from 'alova/client'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { postCommunityNavigateBack, postCommunityPostSuccess } from './bridge/post'
import AppFeedbackArticleEdit from './components/AppFeedbackArticleEdit.vue'
import AppFeedbackPostEdit from './components/AppFeedbackPostEdit.vue'
import AppFeedbackTopicSelect from './components/AppFeedbackTopicSelect.vue'
import { showAppLoginDialog } from './hooks/useAppDialog'

type FeedbackMode = 'post' | 'article'

const appStore = useAppStore()
const userStore = useUserStore()
const router = useRouter()

const activeMode = ref<FeedbackMode>('post')
const selectedTopicId = ref<string | number>('')
const topicList = ref<AppFeedbackTopic[]>([])

const postEditRef = useTemplateRef<InstanceType<typeof AppFeedbackPostEdit>>('postEditRef')
const articleEditRef = useTemplateRef<InstanceType<typeof AppFeedbackArticleEdit>>('articleEditRef')

const safeTop = computed(() => appStore.appInfo?.safeAreaInsets?.top ?? 0)
const safeBottom = computed(() => appStore.appInfo?.safeAreaInsets?.bottom ?? 0)

const currentTopic = computed(() => topicList.value.find(item => item.id === selectedTopicId.value) ?? null)

const modeOptions: Array<{ key: FeedbackMode, label: string }> = [
  { key: 'post', label: $t('community.postDetail') },
  { key: 'article', label: $t('community.articleEdit') }
]

const isPostMode = computed(() => activeMode.value === 'post')

const headerActionDisabled = computed(() => {
  if (!selectedTopicId.value) return true
  if (isPostMode.value) {
    return !postEditRef.value?.canPublish
  }
  return !articleEditRef.value?.canGoNext
})

const headerActionLoading = computed(() => {
  if (isPostMode.value) {
    return !!postEditRef.value?.postLoading
  }
  return !!articleEditRef.value?.postLoading
})

function normalizeListPayload(res: any): AppFeedbackTopic[] {
  const raw = res?.data ?? res
  if (Array.isArray(raw)) return raw
  if (Array.isArray(raw?.list)) return raw.list
  if (Array.isArray(raw?.records)) return raw.records
  return []
}

const { send: fetchTopicList } = useRequest(
  () => api_getFeedbackTopicList(),
  { immediate: false }
).onSuccess((res: any) => {
  topicList.value = normalizeListPayload(res)
}).onError(() => {
  topicList.value = []
})

async function leavePage() {
  postEditRef.value?.resetAll()
  articleEditRef.value?.resetAll()
  if (appStore.isRunInApp) {
    await postCommunityNavigateBack()
  }
}

async function handleBack() {
  await leavePage()
}

async function handlePostSuccess(result: Record<string, unknown>) {
  if (appStore.isRunInApp) {
    await postCommunityPostSuccess({ postCode: String(result.postCode ?? '') })
  }
}

async function handleHeaderAction() {
  if (!userStore.isLogin) {
    showAppLoginDialog()
    return
  }
  if (!selectedTopicId.value || headerActionDisabled.value) return

  if (isPostMode.value) {
    const result = await postEditRef.value?.publish()
    if (!result) return
    await handlePostSuccess(result as Record<string, unknown>)
    return
  }

  articleEditRef.value?.goNext()
}

function handleArticlePublished(result: Record<string, unknown>) {
  void handlePostSuccess(result)
}

function handleFeedBackError() {
  selectedTopicId.value = ''
  void fetchTopicList()
}

onMounted(() => {
  void fetchTopicList()
})
</script>

<template>
  <div
    class="app-feedback-edit"
    :style="{
      paddingTop: `${safeTop}px`,
      paddingBottom: `${safeBottom}px`,
    }"
  >
    <header class="app-feedback-edit__header">
      <button type="button" class="app-feedback-edit__back" @click="handleBack">
        <v-svg-icon icon="LineArrowLeftLarge1" size="24px" :color="appStore.semanticColor.icon['950']" />
      </button>

      <div class="app-feedback-edit__tabs">
        <button
          v-for="item in modeOptions"
          :key="item.key"
          type="button"
          class="app-feedback-edit__tab text-body-3"
          :class="{ 'app-feedback-edit__tab--active': activeMode === item.key }"
          @click="activeMode = item.key"
        >
          {{ item.label }}
        </button>
      </div>

      <t-button
        theme="primary"
        size="small"
        class="app-feedback-edit__submit"
        :loading="headerActionLoading"
        :disabled="headerActionDisabled"
        @click="handleHeaderAction"
      >
        {{ isPostMode ? $t('community.post') : $t('welcome.nextStep') }}
      </t-button>
    </header>

    <AppFeedbackTopicSelect
      v-model="selectedTopicId"
      :options="topicList"
    />

    <div class="app-feedback-edit__body">
      <AppFeedbackPostEdit
        v-show="isPostMode"
        ref="postEditRef"
        class="app-feedback-edit__panel"
        :feedback-topic="currentTopic"
        @feed-back-error="handleFeedBackError"
      />

      <AppFeedbackArticleEdit
        v-show="!isPostMode"
        ref="articleEditRef"
        class="app-feedback-edit__panel"
        :feedback-topic="currentTopic"
        @feed-back-error="handleFeedBackError"
        @published="handleArticlePublished"
      />
    </div>
  </div>
</template>

<style scoped lang="less">
.app-feedback-edit {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: var(--v-bg-000);
  overflow: hidden;

  &__header {
    flex-shrink: 0;
    display: grid;
    grid-template-columns: 40px 1fr auto;
    align-items: center;
    gap: 8px;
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

  &__tabs {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 24px;
  }

  &__tab {
    padding: 0;
    border: none;
    background: transparent;
    color: var(--v-text-500);
    cursor: pointer;

    &--active {
      color: var(--v-text-950);
      font-weight: 600;
    }
  }

  &__submit {
    min-width: 72px;
  }

  &__body {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }

  &__panel {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }
}
</style>
