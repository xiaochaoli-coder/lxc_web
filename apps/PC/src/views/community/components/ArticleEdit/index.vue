<script setup lang="tsx">
import { api_postDraftPublish, api_publishFeedback, api_savePostDraft } from '@valulu/api/community'
import { MediaType, PostType } from '@valulu/enums'
import { useDebounceFn } from '@vueuse/core'
import dayjs from 'dayjs'
import { MessagePlugin } from 'tdesign-vue-next'
import { nextTick } from 'vue'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { sanitizeCommunityHtml } from '@/utils/communitySecurity'
import { useTempPost } from '../../hook/useTempPost'
import { buildFeedbackTextContentWithTopic, buildPresetTopicRichTextHtml } from '../../hook/useTopicMention'
import RichTextEditor from '../RichTextEditor/index.vue'
import CoverUpload from './CoverUpload.vue'
import PreviewDialog from './PreviewDialog.vue'

interface PresetTopic {
  topicKey: string
  topicName: string
}

const props = defineProps<{
  /** 新建文章时预填正文内话题（编辑草稿打开时不会写入） */
  presetTopic?: PresetTopic | null
  /** 反馈发帖模式：当前选中的反馈话题 */
  feedbackTopic?: { id: string | number, name?: string, topicKey?: string }
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'feedBackError'): void
}>()
const appStore = useAppStore()
const userStore = useUserStore()
const { emitUpdateTempPost } = useTempPost()
const isFeedbackMode = computed(() => !!props.feedbackTopic?.id)
const visible = ref<boolean>(false)
const coverUploadRef = useTemplateRef<InstanceType<typeof CoverUpload>>('coverUploadRef')
const previewDialogRef = useTemplateRef<InstanceType<typeof PreviewDialog>>('previewDialogRef')
const saveConfig = ref<{
  status: 'success' | 'error' | 'pending'
  code: string
  time: string
}>({
  status: 'success',
  code: '',
  time: ''
})
const articleInfo = ref<{
  title: string
  content: string
}>({
  title: '',
  content: ''
})

const saveStatusText = computed<string>(() => {
  if (saveConfig.value.status === 'pending') {
    return $t('community.autoSaving')
  }
  if (saveConfig.value.status === 'success' && saveConfig.value.code) {
    return `${saveConfig.value.time}${$t('community.saveSuccess')}`
  }
  if (saveConfig.value.status === 'error') {
    return $t('community.saveFailed')
  }
  return ''
})

const canPublishFeedback = computed(() => {
  return !!(props.feedbackTopic?.id && articleInfo.value.title.trim() && articleInfo.value.content.trim())
})

function open(editInfo?: any) {
  visible.value = true
  reset()
  goTop()
  if (editInfo) {
    articleInfo.value.title = editInfo.postTitle
    articleInfo.value.content = sanitizeCommunityHtml(editInfo.contentHtml ?? '', 'article-detail')
    saveConfig.value.code = editInfo.postCode
    saveConfig.value.status = 'success'
    saveConfig.value.time = dayjs(Date.now()).format('HH:mm')
    if (!editInfo.mediaList) return
    coverUploadRef.value?.setCover([
      {
        url: editInfo.mediaList[0].mediaUrl,
        status: 'success'
      }
    ])
  }
  nextTick(() => {
    if (!editInfo && props.presetTopic?.topicKey) {
      articleInfo.value.content = buildPresetTopicRichTextHtml(props.presetTopic)
    }
  })
}
function reset() {
  articleInfo.value = {
    title: '',
    content: ''
  }
  saveConfig.value = {
    status: 'success',
    code: '',
    time: ''
  }
  coverUploadRef.value?.reset()
}
function goTop() {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}
function handlePreview() {
  previewDialogRef.value?.open()
}

function createArticleParams() {
  const params: any = {}
  params.title = articleInfo.value.title
  params.content = articleInfo.value.content
  params.postType = PostType.ARTICLE
  if (coverUploadRef.value?.getCoverUrl()) {
    params.mediaList = [
      {
        mediaType: MediaType.IMAGE,
        mediaUrl: coverUploadRef.value?.getCoverUrl()
      }
    ]
  }
  if (saveConfig.value.code) {
    params.postCode = saveConfig.value.code
  }
  return params
}

function createFeedbackArticleParams() {
  const params: any = {
    topicId: props.feedbackTopic?.id,
    textContent: buildFeedbackTextContentWithTopic(articleInfo.value.content, {
      topicKey: String(props.feedbackTopic?.topicKey),
      topicName: props.feedbackTopic?.name ?? ''
    }),
    postTitle: articleInfo.value.title
  }
  params.postType = PostType.ARTICLE
  if (coverUploadRef.value?.getCoverUrl()) {
    params.mediaList = [
      {
        mediaType: MediaType.IMAGE,
        mediaUrl: coverUploadRef.value.getCoverUrl()
      }
    ]
  }
  return params
}

async function handlePublish() {
  if (isFeedbackMode.value) {
    if (!canPublishFeedback.value) return
    try {
      const params = createFeedbackArticleParams()
      const res = await api_publishFeedback(params)
      MessagePlugin.success($t('community.postSuccess'))
      params.postCode = res?.data ?? res
      params.content = articleInfo.value.content
      params.contentHtml = articleInfo.value.content
      emitUpdateTempPost(params)
      visible.value = false
      emit('close')
    } catch (error) {
      emit('feedBackError')
      visible.value = false
    }
    return
  }
  try {
    await api_postDraftPublish(saveConfig.value.code)
    MessagePlugin.success($t('community.postSuccess'))
    emitUpdateTempPost(createArticleParams())
    visible.value = false
    emit('close')
  } catch (error) {
  }
}

const autoSave = useDebounceFn(async () => {
  saveConfig.value.status = 'pending'
  saveConfig.value.time = dayjs(Date.now()).format('HH:mm')
  const params = createArticleParams()
  try {
    const code = await api_savePostDraft(params)
    saveConfig.value.code = code
    saveConfig.value.status = 'success'
  } catch (error) {
    saveConfig.value.status = 'error'
  }
}, 2000)

watch(() => articleInfo.value, () => {
  if (isFeedbackMode.value) return
  if (saveConfig.value.status === 'pending') return
  if (!articleInfo.value.title || !articleInfo.value.content) return
  autoSave()
}, { deep: true })

defineExpose({
  open
})
</script>

<template>
  <div class="article-edit-wrapper">
    <t-drawer
      v-model:visible="visible"
      :footer="false"
      size="100%"
      :close-on-esc-keydown="false"
      :close-on-overlay-click="false"
      attach=".t-layout__content"
      show-in-attached-element
    >
      <template #header>
        <div class="article-edit-header flex items-center justify-between p-16px">
          <div class="header-left flex items-center gap-16px cursor-pointer">
            <v-svg-icon icon="LineArrowLeftLarge1" size="24px" :color="appStore.semanticColor.icon['950']" @click="visible = false;" />
            <span class="text-caption-1 color-text-500">{{ saveStatusText }}</span>
          </div>
          <div class="header-right flex gap-16px">
            <t-button variant="text" class="w-88px" :disabled="isFeedbackMode ? !canPublishFeedback : !saveConfig.code" @click="handlePreview">
              {{ $t('community.preview') }}
            </t-button>
            <t-button theme="primary" class="w-88px" :disabled="isFeedbackMode ? !canPublishFeedback : !saveConfig.code" @click="handlePublish">
              {{ $t('community.publish') }}
            </t-button>
          </div>
        </div>
      </template>
      <div class="article-edit-content p-12px">
        <div class="article-title-input">
          <t-textarea v-model="articleInfo.title" :placeholder="$t('community.enterArticleTitle')" :maxlength="50" :autosize="{ minRows: 1 }" />
        </div>
        <div class="artice-author-info flex items-center gap-8px">
          <v-avatar shape="circle" size="24" :image="userStore.userInfo?.icon" />
          <span class="text-caption-1b color-text-950">{{ userStore.userInfo?.username }}</span>
        </div>
        <t-divider />
        <div class="article-content-editor article-ck-editor">
          <RichTextEditor
            v-model="articleInfo.content"
            :feedback-topic="feedbackTopic"
          />
        </div>
        <t-divider />
        <div class="article-content-setting">
          <p class="text-body-1 color-text-950 mb-16px">
            {{ $t('community.articleContentSetting') }}
          </p>
          <CoverUpload ref="coverUploadRef" @update="autoSave" />
        </div>
      </div>
    </t-drawer>
    <PreviewDialog ref="previewDialogRef" :post-info="articleInfo" />
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';
.article-edit-wrapper {
  position: absolute;
}
.article-edit-content {
  max-width: 880px;
  height: 100%;
  margin: 0 auto;
  border: 1px solid var(--v-border-200);
  border-radius: 6px;
  overflow: hidden;
  position: relative;
  overflow: auto;
  padding-bottom: 24px;
  .scrollbar();
  .article-title-input {
    :deep(.t-textarea) {
      textarea {
        border: none !important;
        font-size: 24px;
        font-weight: 600;
        line-height: 32px;
        letter-spacing: 0;
        &.t-is-focused {
          border: none !important;
          box-shadow: none !important;
        }
      }
    }
  }
  .article-content-editor {
    min-height: 560px;
    :deep(.ck-editor__main) {
      .ck-content {
        min-height: 500px !important;
      }
    }
  }
}
</style>

<style lang="less">
.t-drawer {
  height: calc(100% - 65px) !important;
  top: 65px !important;
  .t-drawer__header {
    border: none !important;
  }
  .article-edit-header {
    width: 100%;
  }
}
</style>
