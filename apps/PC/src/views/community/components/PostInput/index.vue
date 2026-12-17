<script setup lang="ts">
import type { EditorConfig, ModelWriter } from 'ckeditor5'
import type { UploadChangeContext, UploadFile, UploadProps } from 'tdesign-vue-next'
import type { NavigationGuardNext } from 'vue-router'
import { Ckeditor } from '@ckeditor/ckeditor5-vue'
import { api_createAndPublishPost, api_postDraftPublish, api_publishFeedback, api_savePostDraft } from '@valulu/api/community'
import { LocaleType, MediaType, PostType } from '@valulu/enums'
import {
  Bold,
  ClassicEditor,
  Emoji,
  Essentials,
  Italic,
  Mention,
  Paragraph
} from 'ckeditor5'
import enUsTranslations from 'ckeditor5/translations/en.js'
import viTranslations from 'ckeditor5/translations/vi.js'
import zhCnTranslations from 'ckeditor5/translations/zh-cn.js'
import zhTwTranslations from 'ckeditor5/translations/zh.js'
import { MessagePlugin } from 'tdesign-vue-next'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { showLoginDialog } from '@/utils/alova'
import { BLOCKED_MEDIA_PLACEHOLDER, sanitizeCommunityHtml, sanitizeMediaUrl } from '@/utils/communitySecurity'
import { getPostUploadToken, uploadPostMedia } from '@/utils/oss'
import { emojiList } from '../../const'
import { CoinMentionConversionPlugin, useCoinMention } from '../../hook/useCoinMention'
import { useImageUpload } from '../../hook/useImageUpload'
import { useTempPost } from '../../hook/useTempPost'
import { buildFeedbackTextContentWithTopic, buildPresetTopicRichTextHtml, TopicMentionConversionPlugin, useTopicMention } from '../../hook/useTopicMention'
import ArticleEdit from '../ArticleEdit/index.vue'
import DraftDialog from '../ComfirmDialog.vue'
import Post from '../Post/index.vue'
import ImgPreview from './ImgPreview.vue'
import VideoPreview from './VideoPreview.vue'
import 'ckeditor5/ckeditor5.css'
import '@/styles/ckeditor/index.less'

const props = defineProps<{
  postInfo?: any // 编辑的的信息
  forwardPost?: any // 转发帖子的信息
  visible?: boolean
  articleEditSelf?: boolean // 外部组件自己处理文章编辑逻辑
  /** 传入时表示反馈发帖模式，值为当前选中的反馈话题信息 */
  isFeedback?: boolean
  feedbackTopic?: any
  feedbackTopicOptions?: any[] // 反馈话题选项
}>()
const emit = defineEmits<{
  (e: 'success'): void
  (e: 'feedBackError'): void
  (e: 'openArticleEdit'): void
}>()
const userStore = useUserStore()
const appStore = useAppStore()
const { emitUpdateTempPost } = useTempPost()
const { getCoinMentionFeedItems, formatFeedItems } = useCoinMention()
const { getTopicMentionFeedItems, formatTopicFeedItems } = useTopicMention()
const editor = ref<ClassicEditor>()
const editorContent = ref<string>('')
const editorFocus = ref<boolean>(false)
const uploadType = ref<MediaType>(MediaType.IMAGE)
const videoFiles = ref<Array<UploadFile>>([])
const {
  imgFiles,
  previewFiles,
  imgBeforeUpload,
  imgRequestMethod,
  handleImageUploadChange,
  bindEditorClipboardImageUpload,
  removeImageById,
  resetImageUpload
} = useImageUpload({
  checkLogin,
  isUploadDisabled: () => (uploadType.value === MediaType.VIDEO && previewFiles.value.length > 0) || (uploadType.value === MediaType.IMAGE && previewFiles.value.length >= 4),
  onUploadTypeImage: () => {
    uploadType.value = MediaType.IMAGE
  },
  onUploadNotSupport: () => {
    MessagePlugin.error($t('community.uploadNotSupport')).then()
  },
  onImageSizeLimit: () => {
    MessagePlugin.error(`${$t('community.pictureMaxSizeWarn')}`).then()
  },
  onUploadFailed: () => {
    MessagePlugin.error($t('user.uploadFailedTryAgain')).then()
  }
})
const isFeedbackMode = computed(() => props.isFeedback)

const config = computed<EditorConfig>(() => {
  const locale = {
    [LocaleType.ZH_CN]: zhCnTranslations,
    [LocaleType.ZH_TW]: zhTwTranslations,
    [LocaleType.EN_US]: enUsTranslations,
    [LocaleType.VI_VN]: viTranslations
  }
  const plugins = isFeedbackMode.value
    ? [Essentials, Paragraph, Bold, Italic, Emoji, Mention, TopicMentionConversionPlugin]
    : [Essentials, Paragraph, Bold, Italic, Emoji, Mention, CoinMentionConversionPlugin, TopicMentionConversionPlugin]
  const feeds = isFeedbackMode.value
    ? []
    : [
        {
          marker: '$',
          feed: getCoinMentionFeedItems,
          itemRenderer: formatFeedItems
        },
        {
          marker: '#',
          feed: getTopicMentionFeedItems,
          itemRenderer: formatTopicFeedItems
        }
      ]
  return {
    licenseKey: 'GPL',
    placeholder: isFeedbackMode.value ? $t('community.feedbackTopicInputPlaceholder') : $t('community.postInputPlaceholder') as string,
    plugins,
    toolbar: ['undo', 'redo', '|', 'bold', 'italic', 'emoji'],
    mention: {
      dropdownLimit: 20,
      feeds
    },
    translations: [locale[appStore.locale]]
  }
})

function insertMentionAtCursor(type: 'coin' | 'topic') {
  if (type === 'coin' && isFeedbackMode.value) return
  const editorInstance = editor.value
  const mentionMarker = type === 'coin' ? '$' : '#'
  if (!editorInstance) return
  // 点按钮后焦点往往在按钮上，先让编辑器拿回焦点
  editorInstance.focus()
  editorInstance.model.change(writer => {
    const insertText = writer.createText(` ${mentionMarker}`)
    editorInstance.model.insertContent(insertText)
  })
}
function handleEditorReady(editorInstance: ClassicEditor) {
  editor.value = editorInstance
  bindEditorClipboardImageUpload(editorInstance)
}

function insertEmoji(emoji: string) {
  editor.value?.model.change((writer: ModelWriter) => {
    editor.value?.model.insertContent(writer.createText(emoji))
  })
}
function checkLogin() {
  if (!userStore.isLogin) {
    showLoginDialog()
    return false
  }
  return true
}
// 文件上传相关
const imgUploadDisable = computed(() => {
  return (uploadType.value === MediaType.VIDEO && previewFiles.value.length > 0) || (uploadType.value === MediaType.IMAGE && previewFiles.value.length >= 4)
})
const videoUploadDisable = computed(() => {
  return (uploadType.value === MediaType.IMAGE && previewFiles.value.length > 0) || (uploadType.value === MediaType.VIDEO && previewFiles.value.length >= 1)
})
const postBtnCanUse = computed(() => {
  return editorContent.value.trim() && previewFiles.value.filter((item: any) => item.status !== 'success').length === 0
})
const isForwardStatus = computed(() => !!props.forwardPost?.postCode || !!props.postInfo?.forwardPost)

const videoLimit = ref(100) // 视频大小限制
const uploadToken = ref<any>()

const videoBeforeUpload: UploadProps['beforeUpload'] = async (file: any) => {
  if (!checkLogin()) return false
  uploadType.value = MediaType.VIDEO
  const isVideo = file.raw!.type.startsWith('video/')
  if (!isVideo) {
    MessagePlugin.error($t('community.uploadNotSupport'))
    return false
  }
  if (file.raw!.size / 1024 / 1024 > videoLimit.value) {
    MessagePlugin.error(`${$t('community.uploadedSizeLimit')}${videoLimit.value}MB!`)
    return false
  }
  uploadToken.value = await getPostUploadToken()
  if (!uploadToken.value) {
    MessagePlugin.error($t('user.uploadFailedTryAgain'))
    return false
  }

  return true
}

const videoRequestMethod: UploadProps['requestMethod'] = file => {
  const curFile = (file as UploadFile)[0]
  previewFiles.value.push({
    status: curFile.status,
    url: URL.createObjectURL(curFile.raw!),
    id: curFile.lastModified
  })
  // eslint-disable-next-line no-async-promise-executor
  return new Promise(async (resolve: any) => {
    try {
      const url = await uploadPostMedia(uploadToken.value, (file as UploadFile)[0].raw!)
      if (url) {
        resolve({
          status: 'success',
          error: '',
          response: {
            url
          }
        })
      } else {
        MessagePlugin.error($t('user.uploadFailedTryAgain'))
        handleRemove(curFile.lastModified)
        resolve({
          status: 'fail',
          error: $t('user.uploadFailedTryAgain'),
          response: {}
        })
      }
    } catch (error) {
      MessagePlugin.error($t('user.uploadFailedTryAgain'))
      handleRemove(curFile.lastModified)
      resolve({
        status: 'fail',
        error: $t('user.uploadFailedTryAgain'),
        response: {}
      })
    }
  })
}
// 视频上传结束状态，这个时候更新视频上传状态
function handleVideoUploadChange(fileList: Array<UploadFile>, context: UploadChangeContext) {
  fileList.forEach(doneFile => {
    const previewFile = previewFiles.value.find(file => file.id === doneFile.lastModified)
    if (previewFile) {
      previewFile.status = doneFile.status as 'progress' | 'success' | 'error' | ''
      previewFile.url = doneFile.url || previewFile.url
    }
    // 上传失败
    if (doneFile.status !== 'success') {
      MessagePlugin.error($t('user.uploadFailedTryAgain'))
      handleRemove(doneFile.lastModified)
    }
  })
}
function handleRemove(id: number | undefined) {
  if (uploadType.value === MediaType.IMAGE) {
    removeImageById(id)
    return
  }
  if (uploadType.value === MediaType.VIDEO) {
    previewFiles.value = previewFiles.value.filter(file => file.id !== id)
    videoFiles.value = videoFiles.value.filter(video => video.lastModified !== id)
  }
}
function applyPresetTopic(topic: { topicKey: string, topicName: string } | null | undefined) {
  editorContent.value = buildPresetTopicRichTextHtml(topic)
}

function buildFeedbackTextContent(content: string) {
  return buildFeedbackTextContentWithTopic(content, {
    topicKey: String(props.feedbackTopic.id),
    topicName: props.feedbackTopic.name ?? ''
  })
}

// 重置状态
function reset() {
  editorContent.value = ''
  resetImageUpload()
  videoFiles.value = []
}

const postLoading = ref<boolean>(false)
let routerNext: NavigationGuardNext | null = null

// 生成post参数
function createPostParams() {
  const params: any = {}
  if (isFeedbackMode.value) {
    params.topicId = props.feedbackTopic.id
    params.textContent = buildFeedbackTextContent(editorContent.value)
  } else {
    params.content = editorContent.value
  }
  params.postType = uploadType.value
  const mediaList = previewFiles.value.map((file: any) => {
    return {
      mediaType: uploadType.value,
      mediaUrl: file.url
    }
  })
  params.mediaList = mediaList
  // 转发编辑，带上转发帖子code
  if (props.forwardPost && props.forwardPost?.postCode) {
    params.forwardPostCode = props.forwardPost.postCode
  }
  // 草稿编辑，带上编辑帖子code
  if (props.postInfo && props.postInfo?.postCode) {
    params.postCode = props.postInfo.postCode
    if (props.postInfo.forwardPost) {
      params.forwardPostCode = props.postInfo.forwardPost?.postCode || ''
    }
  }
  return params
}

// 发布帖子，isDraft表示是否是保存草稿(首页发文切换其他页面提示保存草稿，个人主页草稿编辑点击发文)
async function createAndPublishPost(isDraft?: boolean, jumpPublish?: boolean) {
  if (!checkLogin()) return
  if (isFeedbackMode.value) {
    if (!props.feedbackTopic || !props.feedbackTopic.id) {
      MessagePlugin.error($t('community.feedbackTopicEmpty'))
      return
    }
    if (isDraft) return
    postLoading.value = true
    const params = createPostParams()
    try {
      const res = await api_publishFeedback(params)
      MessagePlugin.success($t('community.postSuccess'))
      reset()
      params.postCode = res?.data ?? res
      emitUpdateTempPost(params)
      emit('success')
    } catch (error) {
      emit('feedBackError')
    } finally {
      postLoading.value = false
    }
    return
  }
  postLoading.value = true
  const params = createPostParams()
  try {
    const res = isDraft ? await api_savePostDraft(params) : await api_createAndPublishPost(params)
    // 编辑草稿，后续进行发布，发布成功之后再提示
    if (jumpPublish && props.postInfo) {
      await publishDraft()
    } else {
      MessagePlugin.success(isDraft ? $t('community.postSave') : $t('community.postSuccess'))
    }
    reset()
    // 临时展示帖子|文章，用户发帖成功后，会更新此值
    params.postCode = res
    if (props.forwardPost && props.forwardPost?.postCode) {
      params.forwardPost = props.forwardPost
    }
    if (!isDraft) {
      emitUpdateTempPost(params)
    }
    emit('success')
  } catch (error) {
  } finally {
    postLoading.value = false
    routerNext && routerNext()
    routerNext = null
  }
}

async function publishDraft() {
  // 编辑草稿保存成功，自动发布
  try {
    await api_postDraftPublish(props.postInfo.postCode)
    MessagePlugin.success($t('community.postSuccess'))
  } catch (error) {}
}

const draftDialog = useTemplateRef<InstanceType<typeof DraftDialog>>('draftDialog')
// 转发和草稿编辑不用路由守卫
const routerChangeNeedCheck = computed<boolean>(() => {
  return !props.postInfo && !props.forwardPost
})
onBeforeRouteLeave((to, from, next) => {
  if (isFeedbackMode.value || !postBtnCanUse.value || !userStore.isLogin || !routerChangeNeedCheck.value) {
    next()
    return
  }
  routerNext = next
  draftDialog.value?.open()
})
function check() {
  if (!postBtnCanUse.value) {
    return null
  }
  return createPostParams()
}
function draftCancel() {
  routerNext && routerNext()
  routerNext = null
}
// 草稿编辑初始化
function initEdit() {
  editorContent.value = sanitizeCommunityHtml(
    props.postInfo.contentText ?? '',
    'post-preview',
    { skipTagNormalize: true }
  )
  uploadType.value = props.postInfo.postType === PostType.TEXT_IMG ? MediaType.IMAGE : MediaType.VIDEO
  if (!props.postInfo.mediaList) return
  const resourceType = uploadType.value === MediaType.IMAGE ? 'image' : 'video'
  previewFiles.value = props.postInfo.mediaList
    .map((item: any) => {
      const url = sanitizeMediaUrl(item.mediaUrl, resourceType)
      if (url === BLOCKED_MEDIA_PLACEHOLDER) return null
      return {
        status: 'success',
        url,
        id: `media-${Math.random().toString(36).slice(2, 10)}`
      }
    })
    .filter(Boolean)
  const files = props.postInfo.mediaList
    .map((item: any) => {
      const url = sanitizeMediaUrl(item.mediaUrl, resourceType)
      if (url === BLOCKED_MEDIA_PLACEHOLDER) return null
      return {
        status: 'success',
        url
      }
    })
    .filter(Boolean)
  if (uploadType.value === MediaType.IMAGE) {
    imgFiles.value = files
    return
  }
  videoFiles.value = files
}
watch(() => props.visible, () => {
  if (!props.postInfo || !props.visible) return
  initEdit()
})

// 文章编辑
const articleEdit = useTemplateRef<InstanceType<typeof ArticleEdit>>('articleEdit')
function openArticleEdit() {
  if (props.articleEditSelf) {
    emit('openArticleEdit')
    return
  }
  articleEdit.value?.open()
}

defineExpose({
  check,
  reset,
  applyPresetTopic
})
</script>

<template>
  <div class="post-input-wrapper flex items-start gap-12px">
    <div class="user-avatar">
      <v-avatar shape="circle" size="48px" :image="userStore.userInfo?.icon" />
    </div>
    <div class="post-input-and-operate flex-1">
      <div class="input-area post-ck-editor mb-12px" :class="{ 'is-focused': editorFocus }">
        <Ckeditor
          v-model="editorContent"
          :editor="ClassicEditor"
          :config="config"
          @focus="editorFocus = true"
          @blur="editorFocus = false"
          @ready="handleEditorReady"
        />
        <div class="input-img-and-video p-12px">
          <ImgPreview v-if="uploadType === MediaType.IMAGE" :images="previewFiles" @remove="handleRemove" />
          <VideoPreview v-if="uploadType === MediaType.VIDEO" :video="previewFiles" @remove="handleRemove" />
        </div>
        <div v-if="isForwardStatus" class="input-forward-post p-12px">
          <Post :info="props.forwardPost || props.postInfo?.forwardPost" :show-footer="false" :is-forward="true" :hide-popup-card="true" />
        </div>
      </div>
      <div class="operate-area flex items-center justify-between">
        <div class="operate-icon flex items-center gap-16px">
          <slot name="extraOperate" />
          <t-popup trigger="click" placement="bottom">
            <template #content>
              <div class="emoji-list text-body-2">
                <template v-for="emoji in emojiList" :key="emoji.id">
                  <span class="emoji-item cursor-pointer" @click="insertEmoji(emoji.content)">{{ emoji.content }}</span>
                </template>
              </div>
            </template>
            <v-svg-icon icon="HappyFace" size="24px" :fixed-color="false" :color="appStore.semanticColor.icon['950']" />
          </t-popup>
          <t-upload
            v-model="imgFiles"
            :before-upload="imgBeforeUpload"
            :request-method="imgRequestMethod"
            accept="image/*"
            theme="custom"
            multiple
            :max="4"
            :disabled="imgUploadDisable"
            @change="handleImageUploadChange"
          >
            <template #default>
              <v-svg-icon icon="Landscape11" size="24px" :fixed-color="false" :color="appStore.semanticColor.icon['950']" />
            </template>
          </t-upload>
          <t-upload
            v-model="videoFiles"
            :before-upload="videoBeforeUpload"
            :request-method="videoRequestMethod"
            accept="video/*"
            theme="custom"
            multiple
            :max="1"
            :disabled="videoUploadDisable"
            @change="handleVideoUploadChange"
          >
            <template #default>
              <!-- 转发时不能上传视频 -->
              <v-svg-icon v-if="!isForwardStatus" icon="Video" size="24px" :fixed-color="false" :color="appStore.semanticColor.icon['950']" />
            </template>
          </t-upload>
          <v-svg-icon
            v-if="!isFeedbackMode"
            icon="BitcoinCircle1"
            size="24px"
            :fixed-color="false"
            :color="appStore.semanticColor.icon['950']"
            @click="insertMentionAtCursor('coin')"
          />
          <v-svg-icon v-if="!isFeedbackMode" icon="Topic" size="24px" :fixed-color="false" :color="appStore.semanticColor.icon['950']" @click="insertMentionAtCursor('topic')" />
          <span v-if="!isForwardStatus" class="operate-line" />
          <div v-if="!isForwardStatus" class="operate-article flex items-center gap-6px cursor-pointer" @click="openArticleEdit">
            <v-svg-icon icon="SmartContract" size="24px" :fixed-color="false" :color="appStore.semanticColor.icon['950']" />
            <span class="text-caption-1 color-text-500">{{ $t('community.articleEdit') }}</span>
          </div>
        </div>
        <div class="operate-btn flex gap-8px">
          <t-button v-if="!!props.postInfo" theme="primary" variant="outline" size="medium" class="w-120px" :disabled="!postBtnCanUse" @click="createAndPublishPost(!!props.postInfo, false)">
            {{ $t('community.saveDraft') }}
          </t-button>
          <t-button theme="primary" size="medium" class="w-120px" :disabled="!postBtnCanUse" @click="createAndPublishPost(!!props.postInfo, true)">
            {{ $t('community.post') }}
          </t-button>
        </div>
      </div>
    </div>
    <DraftDialog
      ref="draftDialog"
      icon="WarningTriangle"
      :icon-color="appStore.semanticColor.state.warning['500']"
      :tip="$t('community.draftTip')"
      :sub-tip="$t('community.draftSubTip')"
      @cancel="draftCancel"
      @save="createAndPublishPost(true)"
    />
    <ArticleEdit
      ref="articleEdit"
      :feedback-topic="feedbackTopic"
      @feed-back-error="emit('feedBackError')"
    />
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';
.post-input-wrapper {
  padding: 0px 20px 12px 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--v-border-200);
  .post-input-and-operate {
    .input-area {
      max-height: 550px;
      overflow: auto;
      .scrollbar();
      padding: 1px;
      .input-img-and-video {
        position: relative;
        top: -1px;
        background-color: var(--v-bg-50);
      }
      &.is-focused {
        padding: 0px;
        border: 1px solid var(--v-border-brand-1);
      }
      .input-forward-post {
        background-color: var(--v-bg-50);
      }
    }
    .operate-area {
      .operate-icon {
        .svg-icon {
          cursor: pointer;
        }
      }
      :deep(.t-upload) {
        height: 24px;
      }
      .operate-line {
        display: inline-block;
        height: 16px;
        width: 1px;
        background-color: var(--v-border-200);
      }
    }
  }
}
.emoji-list {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 8px;
  padding: 8px;
}
</style>
