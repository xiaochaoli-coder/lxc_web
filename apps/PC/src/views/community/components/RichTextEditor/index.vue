<script setup lang="ts">
import type { EditorConfig } from 'ckeditor5'
import { Ckeditor } from '@ckeditor/ckeditor5-vue'
import { LocaleType } from '@valulu/enums'
import {
  Alignment,
  AutoImage,
  AutoLink,
  Autosave,
  Bold,
  ClassicEditor,
  Clipboard,
  Emoji,
  Essentials,
  FileRepository,
  Heading,
  HeadingButtonsUI,
  ImageBlock,
  ImageCaption,
  ImageInline,
  ImageInsert,
  ImageResize,
  ImageStyle,
  ImageTextAlternative,
  ImageToolbar,
  ImageUpload,
  Indent,
  IndentBlock,
  Italic,
  Link,
  List,
  MediaEmbed,
  Mention,
  Paragraph,
  ParagraphButtonUI,
  Strikethrough,
  Table,
  TableCaption,
  TableColumnResize,
  TableToolbar,
  Underline
} from 'ckeditor5'
import enUsTranslations from 'ckeditor5/translations/en.js'
import viTranslations from 'ckeditor5/translations/vi.js'
import zhCnTranslations from 'ckeditor5/translations/zh-cn.js'
import zhTwTranslations from 'ckeditor5/translations/zh.js'
import { MessagePlugin } from 'tdesign-vue-next'
import { useAppStore } from '@/stores/app'
import { BLOCKED_MEDIA_PLACEHOLDER, sanitizeCommunityHtml, sanitizeMediaUrl } from '@/utils/communitySecurity'
import { getPostUploadToken, uploadPostMedia } from '@/utils/oss'
import { CoinMentionConversionPlugin, useCoinMention } from '../../hook/useCoinMention'
import { TopicMentionConversionPlugin, useTopicMention } from '../../hook/useTopicMention'
import { InsertMentionPlugin, InsertTopicMentionPlugin, InsertVideoPlugin, normalizeRichTextNewlinesForCkeditor, RichTextUploadAdapter } from './utils'
import 'ckeditor5/ckeditor5.css'
import '@/styles/ckeditor/index.less'

const props = defineProps<{
  modelValue: string
  readonly?: boolean
  topics?: any[]
  /** 反馈发帖模式：当前选中的反馈话题 */
  feedbackTopic?: { id: string | number, name?: string, topicKey?: string }
}>()
const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'coinClick', vsTokenId: string): void
  (e: 'topicClick', topicKey: string): void
}>()
const appStore = useAppStore()
const {
  getCoinMentionFeedItems,
  formatFeedItems,
  handlePreviewCoinMouseOver,
  handlePreviewCoinMouseOut,
  hideCoinInfoCardNow,
  getHoverEventElement: getClickEventElement
} = useCoinMention()
const { getTopicMentionFeedItems, formatTopicFeedItems } = useTopicMention()
const router = useRouter()
const editor = ref<ClassicEditor>()
const uploadToken = ref<any>()
const fileInputRef = useTemplateRef<HTMLInputElement>('fileInputRef')
const richTextEditorWrapperRef = useTemplateRef<HTMLElement>('richTextEditorWrapperRef')
const videoLimit = ref(100) // 视频大小限制 MB
const uploadLoading = ref<boolean>(false)
const viewerVisible = ref(false)
const previewImageSrc = ref('')
const isFeedbackMode = computed(() => !!props.feedbackTopic?.id)

const content = computed({
  get() {
    const raw = props.modelValue ?? ''
    // 仅只读回显时净化。编辑态每轮 get 净化会剥掉 video（MediaEmbed）并干扰图片上传中的 model 同步。
    // 编辑回填的脏 HTML 已在 ArticleEdit / useAppArticleEditor 设值前净化。
    const html = props.readonly
      ? sanitizeCommunityHtml(raw, 'article-detail')
      : raw
    return normalizeRichTextNewlinesForCkeditor(html)
  },
  set(value: string) {
    emit('update:modelValue', value)
  }
})
const editConfig = computed<EditorConfig>(() => {
  const locale = {
    [LocaleType.ZH_CN]: zhCnTranslations,
    [LocaleType.ZH_TW]: zhTwTranslations,
    [LocaleType.EN_US]: enUsTranslations,
    [LocaleType.VI_VN]: viTranslations
  }
  const enableContextBalloons = !props.readonly
  const mentionPlugins = isFeedbackMode.value
    ? [TopicMentionConversionPlugin]
    : [CoinMentionConversionPlugin, TopicMentionConversionPlugin]
  const mentionToolbarPlugins = isFeedbackMode.value
    ? []
    : [InsertMentionPlugin, InsertTopicMentionPlugin]
  const mentionFeeds = isFeedbackMode.value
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
  const toolbarItems = [
    'undo',
    'redo',
    ...(isFeedbackMode.value ? [] : ['insertMention', 'insertTopicMention']),
    'emoji',
    'paragraph',
    'heading1',
    'heading2',
    'heading3',
    'bold',
    'italic',
    'underline',
    'strikethrough',
    'indent',
    'outdent',
    'bulletedList',
    'numberedList',
    'link',
    'insertImage',
    'insertVideo',
    'insertTable'
  ]
  return {
    licenseKey: 'GPL',
    placeholder: isFeedbackMode.value
      ? $t('community.feedbackTopicInputPlaceholder')
      : $t('community.postInputPlaceholder') as string,
    plugins: [
      Alignment,
      AutoImage,
      AutoLink,
      Autosave,
      Essentials,
      FileRepository,
      Paragraph,
      Bold,
      Clipboard,
      Italic,
      Emoji,
      Mention,
      ...mentionPlugins,
      MediaEmbed,
      InsertVideoPlugin,
      ...mentionToolbarPlugins,
      Heading,
      HeadingButtonsUI,
      ImageBlock,
      ImageCaption,
      ImageInline,
      ImageInsert,
      ImageResize,
      ImageStyle,
      ImageTextAlternative,
      ...(enableContextBalloons ? [ImageToolbar] : []),
      ImageUpload,
      ParagraphButtonUI,
      Underline,
      Strikethrough,
      Link,
      List,
      Indent,
      IndentBlock,
      Table,
      TableCaption,
      TableColumnResize,
      ...(enableContextBalloons ? [TableToolbar] : [])
    ],
    toolbar: toolbarItems,
    heading: {
      options: [
        { model: 'paragraph', title: 'Paragraph', class: 'ck-heading_paragraph' },
        { model: 'heading1', view: 'h1', title: 'Heading 1', class: 'ck-heading_heading1' },
        { model: 'heading2', view: 'h2', title: 'Heading 2', class: 'ck-heading_heading2' },
        { model: 'heading3', view: 'h3', title: 'Heading 3', class: 'ck-heading_heading3' }
      ]
    },
    image: {
      toolbar: enableContextBalloons
        ? [
            'toggleImageCaption',
            'imageTextAlternative',
            '|',
            'imageStyle:inline',
            'imageStyle:wrapText',
            'imageStyle:breakText',
            '|',
            'resizeImage'
          ]
        : [],
      upload: {
        types: ['jpeg', 'png', 'jpg', 'gif']
      }
    },
    link: {
      toolbar: ['linkPreview', '|', 'editLink', 'linkProperties', 'unlink'],
      addTargetToExternalLinks: true,
      defaultProtocol: 'https://',
      decorators: {
        toggleDownloadable: {
          mode: 'manual',
          label: 'Downloadable',
          attributes: {
            download: 'file'
          }
        }
      }
    },
    table: {
      contentToolbar: enableContextBalloons ? ['tableColumn', 'tableRow', 'mergeTableCells'] : []
    },
    mediaEmbed: {
      extraProviders: [
        {
          name: 'uploadVideo',
          url: /^https:\/\/static\.valuescan\.io\/.+/,
          html: (match: RegExpMatchArray) => {
            const url = match[0]
            return `<video src="${url}" controls controlslist="nodownload noplaybackrate" disablepictureinpicture style="max-width:100%;"></video>`
          }
        }
      ]
    },
    mention: {
      dropdownLimit: 20,
      feeds: mentionFeeds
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
  // 图片上传配置
  editor.value.plugins.get('FileRepository').createUploadAdapter = (loader: any) => new RichTextUploadAdapter(loader)
  // 监听自定义按钮点击事件 插入视频
  editor.value.on('insertVideoClicked', () => {
    const input = fileInputRef.value
    if (input) {
      input.value = ''
      input.click()
    }
  })
  // 监听自定义按钮点击事件 代币提及
  editor.value.on('insertMentionClicked', () => {
    insertMentionAtCursor('coin')
  })
  // 监听自定义按钮点击事件 话题提及
  editor.value.on('insertTopicMentionClicked', () => {
    insertMentionAtCursor('topic')
  })
  // 只读模式下，隐藏工具栏
  if (props.readonly) {
    editor.value.enableReadOnlyMode('read-only')
    const toolbarElement = editor.value.ui.view.toolbar.element
    toolbarElement?.style.setProperty('display', 'none', 'important')
  }
}

function handleReadonlyCoinMouseOver(event: MouseEvent) {
  if (!props.readonly) return
  handlePreviewCoinMouseOver(event, richTextEditorWrapperRef.value)
}

function handleReadonlyCoinMouseOut(event: MouseEvent) {
  if (!props.readonly) return
  handlePreviewCoinMouseOut(event, richTextEditorWrapperRef.value)
}

// 事件委托，处理图片预览和代币提及
function handleReadonlyClick(event: MouseEvent) {
  if (!props.readonly) return

  const target = event.target
  const el = getClickEventElement(target)
  if (!el) return
  const imageSrc = el.getAttribute('src')?.trim()
  const anchor = el.closest('span[data-coin-id]') as HTMLElement | null
  if (imageSrc) {
    const safeSrc = sanitizeMediaUrl(imageSrc, 'image')
    if (safeSrc === BLOCKED_MEDIA_PLACEHOLDER) return
    previewImageSrc.value = safeSrc
    viewerVisible.value = true
    event.stopPropagation()
    event.preventDefault()
    return
  }
  if (anchor) {
    const vsTokenId = anchor.getAttribute('data-coin-id')
    if (!vsTokenId) return
    hideCoinInfoCardNow()
    if (appStore.isRunInApp) {
      emit('coinClick', vsTokenId)
      event.stopPropagation()
      event.preventDefault()
      return
    }
    router.push({
      name: 'Token',
      query: {
        keyword: vsTokenId
      }
    })
    event.stopPropagation()
    event.preventDefault()
    return
  }
  const topicAnchor = el.closest('span.topic-item') as HTMLElement | null
  if (topicAnchor) {
    // TODO: 根据 topicKey 或正文实现话题点击（跳转话题页、打开弹层等）
    const topicName = topicAnchor.textContent?.replace('#', '')
    const topicKey = props.topics?.find((topic: any) => topic.originalName === topicName)?.topicKey
    if (topicKey) {
      if (appStore.isRunInApp) {
        emit('topicClick', topicKey)
        event.stopPropagation()
        event.preventDefault()
        return
      }
      router.push({
        name: 'CommunityTopic',
        params: { topicKey }
      })
      event.stopPropagation()
      event.preventDefault()
    }
  }
}

async function handleVideoFileChange(event: Event) {
  const file: any = (event.target as HTMLInputElement).files?.[0]
  if (file) {
    const isVideo = file!.type.startsWith('video/')
    if (!isVideo) {
      MessagePlugin.error($t('community.uploadNotSupport'))
      return
    }
    if (file!.size / 1024 / 1024 > videoLimit.value) {
      MessagePlugin.error(`${$t('community.uploadedSizeLimit')}${videoLimit.value}MB!`)
      return
    }
    uploadLoading.value = true
    uploadToken.value = await getPostUploadToken()
    if (!uploadToken.value) {
      MessagePlugin.error($t('user.uploadFailedTryAgain'))
      uploadLoading.value = false
      return
    }
    requestMethod(file)
  }
}

async function requestMethod(file: any) {
  try {
    const url = await uploadPostMedia(uploadToken.value, file!)
    if (url) {
      editor.value?.execute('mediaEmbed', url)
    } else {
      MessagePlugin.error($t('user.uploadFailedTryAgain'))
    }
  } catch (error) {
    MessagePlugin.error($t('user.uploadFailedTryAgain'))
  } finally {
    uploadLoading.value = false
  }
}
</script>

<template>
  <div
    ref="richTextEditorWrapperRef"
    class="rich-text-editor-wrapper"
    :class="{ 'is-readonly': readonly, 'color-text-500': appStore.isDark, 'color-text-700': !appStore.isDark }"
    @click="handleReadonlyClick"
    @mouseover="handleReadonlyCoinMouseOver"
    @mouseout="handleReadonlyCoinMouseOut"
  >
    <Ckeditor
      v-model="content"
      :editor="ClassicEditor"
      :config="editConfig"
      @ready="handleEditorReady"
    />
    <input
      ref="fileInputRef"
      type="file"
      accept="video/*"
      class="hidden-file-input"
      @change="handleVideoFileChange"
    >
    <div v-if="uploadLoading" class="article-upload-loading">
      <t-loading />
    </div>
    <t-image-viewer
      v-model:visible="viewerVisible"
      :images="previewImageSrc ? [previewImageSrc] : []"
      :default-index="0"
      :z-index="10000"
      :close-on-overlay="true"
    />
  </div>
</template>

<style scoped lang="less">
.rich-text-editor-wrapper {
  position: relative;
  .article-upload-loading {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--v-overlay-950);
    z-index: 10;
  }
  .hidden-file-input {
    position: absolute;
    width: 0;
    height: 0;
    opacity: 0;
    overflow: hidden;
    pointer-events: none;
  }
}
</style>
