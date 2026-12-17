<script setup lang="ts">
import type { EditorConfig, ModelWriter } from 'ckeditor5'
import { Ckeditor } from '@ckeditor/ckeditor5-vue'
import { api_addComment, api_createAndPublishPost } from '@valulu/api/community'
import { LocaleType, MediaType, PostType } from '@valulu/enums'
import { useRequest } from 'alova/client'
import { Bold, ClassicEditor, Clipboard, Emoji, Essentials, Italic, Mention, Paragraph, WordCount } from 'ckeditor5'
import enUsTranslations from 'ckeditor5/translations/en.js'
import viTranslations from 'ckeditor5/translations/vi.js'
import zhCnTranslations from 'ckeditor5/translations/zh-cn.js'
import zhTwTranslations from 'ckeditor5/translations/zh.js'
import { MessagePlugin } from 'tdesign-vue-next'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { showLoginDialog } from '@/utils/alova'
import { emojiList } from '../../const'
import { useImageUpload } from '../../hook/useImageUpload'
import ImgPreview from '../PostInput/ImgPreview.vue'
import 'ckeditor5/ckeditor5.css'

const props = withDefaults(defineProps<{
  height?: number
  replyAuthor?: string
  targetId?: string
  afterSuccessUpdateTemp?: boolean // 回复成功后是否更新临时数据
}>(), {
  height: 100,
  replyAuthor: '',
  afterSuccessUpdateTemp: false
})
const emit = defineEmits<{
  (e: 'success'): void
  (e: 'updateTemp', data: any): void
}>()

const postCodeRef = inject<Ref<string>>('postCode') || ref('')
const appStore = useAppStore()
const userStore = useUserStore()
const editor = ref<ClassicEditor>()
const editorContent = ref<string>('')
const editorFocus = ref<boolean>(false)
const characterCount = ref(0)
const MAX_CHARS = 500
const isForward = ref<boolean>(false)
function checkLogin() {
  if (!userStore.isLogin) {
    showLoginDialog()
    return false
  }
  return true
}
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
  isUploadDisabled: () => previewFiles.value.length >= 1,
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
const config = computed<EditorConfig>(() => {
  const locale = {
    [LocaleType.ZH_CN]: zhCnTranslations,
    [LocaleType.ZH_TW]: zhTwTranslations,
    [LocaleType.EN_US]: enUsTranslations,
    [LocaleType.VI_VN]: viTranslations
  }
  return {
    licenseKey: 'GPL',
    placeholder: $t('community.commentInputPlaceholder') as string,
    plugins: [Essentials, Paragraph, Bold, Italic, Emoji, Mention, WordCount, Clipboard],
    toolbar: ['undo', 'redo', '|', 'bold', 'italic', 'emoji'],
    translations: [locale[appStore.locale]],
    wordCount: {
      onUpdate: (stats: { characters: number }) => {
        characterCount.value = stats.characters
      }
    }
  }
})

function handleEditorReady(editorInstance: ClassicEditor) {
  editor.value = editorInstance
  bindEditorClipboardImageUpload(editorInstance)
  const wordCountPlugin = editorInstance.plugins.get('WordCount')
  characterCount.value = wordCountPlugin.characters

  let lastValidData = editorInstance.getData()
  let isReverting = false

  function moveCursorToEnd() {
    const root = editorInstance.model.document.getRoot()
    if (root) {
      editorInstance.model.change(writer => {
        writer.setSelection(writer.createPositionAt(root, 'end'))
      })
      editorInstance.editing.view.focus()
    }
  }

  editorInstance.model.document.on('change:data', () => {
    if (isReverting) {
      isReverting = false
      lastValidData = editorInstance.getData()
      characterCount.value = wordCountPlugin.characters
      nextTick(() => setTimeout(moveCursorToEnd, 0))
      return
    }
    const count = wordCountPlugin.characters
    if (count > MAX_CHARS) {
      isReverting = true
      editorInstance.setData(lastValidData)
    } else {
      lastValidData = editorInstance.getData()
    }
  }, { priority: 'low' })
}
function handleRemove(id: number | undefined) {
  removeImageById(id)
}
function insertEmoji(emoji: string) {
  editor.value?.model.change((writer: ModelWriter) => {
    editor.value?.model.insertContent(writer.createText(emoji))
  })
}
function reset() {
  editorContent.value = ''
  resetImageUpload()
  isForward.value = false
}
const { send: forwardPost } = useRequest(() => api_createAndPublishPost({
  content: editorContent.value,
  postType: PostType.TEXT_IMG,
  mediaList: previewFiles.value.map((file: any) => {
    return {
      mediaType: MediaType.IMAGE,
      mediaUrl: file.url
    }
  }),
  forwardPostCode: postCodeRef.value,
  postComment: {
    postCode: postCodeRef.value,
    content: editorContent.value,
    imgUrl: previewFiles.value.map(file => file.url)[0] || '',
    parentId: props.targetId || ''
  }
}), {
  immediate: false
}).onSuccess((res: any) => {
  MessagePlugin.success($t('community.commentSuccess'))
  if (props.afterSuccessUpdateTemp) {
    emit('updateTemp', {
      postCode: res.data,
      content: editorContent.value,
      postType: PostType.TEXT_IMG,
      mediaList: previewFiles.value.map((file: any) => {
        return {
          mediaType: MediaType.IMAGE,
          mediaUrl: file.url
        }
      })
    })
  }
  emit('success')
  reset()
})
const { loading, send: addComment } = useRequest(() => api_addComment({
  postCode: postCodeRef.value,
  content: editorContent.value,
  imgUrl: previewFiles.value.map(file => file.url)[0] || '',
  parentId: props.targetId || ''
}), {
  immediate: false,
  initialData: () => {}
}).onSuccess((res: any) => {
  emit('success')
  MessagePlugin.success($t('community.commentSuccess'))
  reset()
})
</script>

<template>
  <div class="comment-input-wrapper comment-ck-editor flex items-start gap-12px w-full">
    <div v-if="!props.targetId" class="comment-input-header">
      <v-avatar shape="circle" size="48px" :image="userStore.userInfo?.icon" />
    </div>
    <div class="comment-input-content flex-1">
      <div class="comment-input-area mb-12px">
        <div v-if="props.replyAuthor" class="comment-to-author text-body-3b color-text-500">
          {{ $t('community.commentToAuthor', { author: props.replyAuthor }) }}
        </div>
        <div class="comment-input-editor" :style="{ 'min-height': `${props.height}px`, '--editor-min-height': `${props.height}px` }">
          <Ckeditor
            v-model="editorContent"
            :editor="ClassicEditor"
            :config="config"
            @focus="editorFocus = true"
            @blur="editorFocus = false"
            @ready="handleEditorReady"
          />
        </div>
        <div v-if="previewFiles.length > 0" class="input-img-and-video p-12px">
          <ImgPreview :images="previewFiles" :single-img-height="220" @remove="handleRemove" />
        </div>
        <div class="comment-input-count text-body-3 color-text-500 flex justify-end">
          {{ characterCount }}/{{ MAX_CHARS }}
        </div>
      </div>
      <div class="comment-input-operate flex items-center justify-between">
        <div class="operate-left flex items-center gap-8px">
          <t-popup trigger="click" placement="bottom">
            <template #content>
              <div class="emoji-list text-body-2">
                <template v-for="emoji in emojiList" :key="emoji.id">
                  <span class="emoji-item cursor-pointer" @click="insertEmoji(emoji.content)">{{ emoji.content }}</span>
                </template>
              </div>
            </template>
            <v-svg-icon icon="HappyFace" size="24px" :color="appStore.semanticColor.icon['950']" />
          </t-popup>
          <t-upload
            v-model="imgFiles"
            :before-upload="imgBeforeUpload"
            :request-method="imgRequestMethod"
            accept="image/*"
            theme="custom"
            :disabled="previewFiles.length >= 1"
            @change="handleImageUploadChange"
          >
            <template #default>
              <v-svg-icon icon="Landscape11" size="24px" :color="appStore.semanticColor.icon['950']" />
            </template>
          </t-upload>
          <t-divider v-if="!props.targetId" layout="vertical" />
          <t-checkbox v-if="!props.targetId" v-model="isForward" :label="$t('community.commentAndForward')" />
        </div>
        <div class="operate-right flex items-center gap-3px">
          <t-button
            theme="primary"
            class="w-76px"
            :disabled="!editorContent || loading"
            :loading="loading"
            @click="() => isForward ? forwardPost() : addComment()"
          >
            {{ $t('community.comment') }}
          </t-button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.comment-input-area {
  border: 1px solid var(--v-border-200);
  .comment-to-author {
    padding: 10px 0px 0px 10px;
  }
  .comment-input-count {
    padding: 5px 10px 10px 0px;
  }
}
.comment-input-operate {
  :deep(.t-upload) {
    height: 24px;
  }
}
.emoji-list {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 8px;
  padding: 8px;
}
</style>
