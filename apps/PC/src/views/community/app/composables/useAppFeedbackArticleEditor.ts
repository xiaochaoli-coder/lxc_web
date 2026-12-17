import type { EditorConfig } from 'ckeditor5'
import type { AppFeedbackTopic } from './useAppFeedbackPostEditor'
import { api_publishFeedback } from '@valulu/api/community'
import { LocaleType, MediaType, PostType } from '@valulu/enums'
import {
  Alignment,
  AutoImage,
  AutoLink,
  ClassicEditor,
  Essentials,
  FileRepository,
  Heading,
  ImageBlock,
  ImageInline,
  ImageInsert,
  ImageResize,
  ImageStyle,
  ImageToolbar,
  ImageUpload,
  List,
  MediaEmbed,
  Mention,
  Paragraph
} from 'ckeditor5'
import enUsTranslations from 'ckeditor5/translations/en.js'
import viTranslations from 'ckeditor5/translations/vi.js'
import zhCnTranslations from 'ckeditor5/translations/zh-cn.js'
import zhTwTranslations from 'ckeditor5/translations/zh.js'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { stripHtmlToText } from '@/utils/communitySecurity'
import { getPostUploadToken, uploadPostMedia } from '@/utils/oss'
import { RichTextUploadAdapter } from '../../components/RichTextEditor/utils'
import { useTempPost } from '../../hook/useTempPost'
import { buildFeedbackTextContentWithTopic, TopicMentionConversionPlugin } from '../../hook/useTopicMention'
import { showAppLoginDialog } from '../hooks/useAppDialog'
import { useAppToastHook } from '../hooks/useAppToast'

type HeadingValue = 'paragraph' | 'heading1' | 'heading2' | 'heading3'
type ListValue = 'numberedList' | 'bulletedList'

interface UseAppFeedbackArticleEditorOptions {
  getFeedbackTopic: () => AppFeedbackTopic | null | undefined
}

export function useAppFeedbackArticleEditor(options: UseAppFeedbackArticleEditorOptions) {
  const userStore = useUserStore()
  const appStore = useAppStore()
  const toast = useAppToastHook()
  const { emitUpdateTempPost } = useTempPost()

  const editor = ref<ClassicEditor>()
  const articleTitle = ref('')
  const editorContent = ref('')
  const postLoading = ref(false)
  const canUndo = ref(false)
  const canRedo = ref(false)
  const currentHeading = ref<HeadingValue>('paragraph')

  const editorConfig = computed<EditorConfig>(() => {
    const locale = {
      [LocaleType.ZH_CN]: zhCnTranslations,
      [LocaleType.ZH_TW]: zhTwTranslations,
      [LocaleType.EN_US]: enUsTranslations,
      [LocaleType.VI_VN]: viTranslations
    }
    return {
      licenseKey: 'GPL',
      placeholder: $t('community.feedbackTopicInputPlaceholder') as string,
      plugins: [
        Alignment,
        AutoImage,
        AutoLink,
        Essentials,
        Paragraph,
        Heading,
        List,
        FileRepository,
        ImageBlock,
        ImageInline,
        ImageInsert,
        ImageUpload,
        ImageResize,
        ImageStyle,
        ImageToolbar,
        Mention,
        MediaEmbed,
        TopicMentionConversionPlugin
      ],
      toolbar: [],
      heading: {
        options: [
          { model: 'paragraph', title: 'Paragraph', class: 'ck-heading_paragraph' },
          { model: 'heading1', view: 'h1', title: 'Heading 1', class: 'ck-heading_heading1' },
          { model: 'heading2', view: 'h2', title: 'Heading 2', class: 'ck-heading_heading2' },
          { model: 'heading3', view: 'h3', title: 'Heading 3', class: 'ck-heading_heading3' }
        ]
      },
      image: {
        toolbar: ['imageStyle:breakText', '|', 'resizeImage'],
        upload: { types: ['jpeg', 'png', 'jpg', 'gif'] }
      },
      mention: {
        dropdownLimit: 20,
        feeds: []
      },
      translations: [locale[appStore.locale]]
    }
  })

  function getPlainText(html: string) {
    return stripHtmlToText(html)
  }

  const canGoNext = computed(() => {
    return !!(articleTitle.value.trim() && getPlainText(editorContent.value))
  })

  const canPublish = computed(() => {
    const topic = options.getFeedbackTopic()
    return !!(topic?.id && canGoNext.value)
  })

  function updateUndoRedoState() {
    canUndo.value = editor.value?.commands.get('undo')?.isEnabled ?? false
    canRedo.value = editor.value?.commands.get('redo')?.isEnabled ?? false
  }

  function syncCurrentHeading() {
    const headingValue = editor.value?.commands.get('heading')?.value
    if (headingValue === 'heading1' || headingValue === 'heading2' || headingValue === 'heading3') {
      currentHeading.value = headingValue
      return
    }
    currentHeading.value = 'paragraph'
  }

  function checkLogin() {
    if (!userStore.isLogin) {
      showAppLoginDialog()
      return false
    }
    return true
  }

  function handleEditorReady(editorInstance: ClassicEditor) {
    editor.value = editorInstance
    editorInstance.plugins.get('FileRepository').createUploadAdapter = loader => new RichTextUploadAdapter(loader)
    editorInstance.model.document.selection.on('change:range', syncCurrentHeading)
    editorInstance.model.document.on('change:data', () => {
      updateUndoRedoState()
      syncCurrentHeading()
    })
    updateUndoRedoState()
    syncCurrentHeading()
  }

  function applyHeading(value: HeadingValue) {
    editor.value?.focus()
    if (value === 'paragraph') {
      editor.value?.execute('paragraph')
    } else {
      editor.value?.execute('heading', { value })
    }
    syncCurrentHeading()
  }

  function applyList(value: ListValue) {
    editor.value?.focus()
    editor.value?.execute(value)
  }

  function undoContent() {
    if (!canUndo.value) return
    editor.value?.execute('undo')
  }

  function redoContent() {
    if (!canRedo.value) return
    editor.value?.execute('redo')
  }

  async function insertImageFromFile(file: File) {
    const isImage = ['image/gif', 'image/png', 'image/jpeg', 'image/jpg'].includes(file.type)
    if (!isImage) {
      toast.error($t('community.uploadNotSupport'))
      return false
    }
    if (file.size / 1024 / 1024 > 3) {
      toast.error($t('community.pictureMaxSizeWarn'))
      return false
    }
    if (!checkLogin()) return false

    const uploadToken = await getPostUploadToken()
    if (!uploadToken) {
      toast.error($t('user.uploadFailedTryAgain'))
      return false
    }

    const url = await uploadPostMedia(uploadToken, file)
    if (!url) {
      toast.error($t('user.uploadFailedTryAgain'))
      return false
    }

    const editorInstance = editor.value
    if (!editorInstance) return false

    editorInstance.focus()
    editorInstance.model.change(writer => {
      const imageElement = writer.createElement('imageBlock', { src: url })
      editorInstance.model.insertContent(imageElement, editorInstance.model.document.selection)
    })
    return true
  }

  function createFeedbackArticleParams(coverUrl?: string) {
    const topic = options.getFeedbackTopic()
    const params: Record<string, unknown> = {
      topicId: topic?.id,
      textContent: buildFeedbackTextContentWithTopic(editorContent.value, {
        topicKey: String(topic?.topicKey ?? topic?.id ?? ''),
        topicName: topic?.name ?? ''
      }),
      postTitle: articleTitle.value.trim(),
      postType: PostType.ARTICLE
    }
    if (coverUrl) {
      params.mediaList = [{
        mediaType: MediaType.IMAGE,
        mediaUrl: coverUrl
      }]
    }
    return params
  }

  function resetEditor() {
    articleTitle.value = ''
    editorContent.value = ''
  }

  async function publishFeedbackArticle(coverUrl?: string) {
    if (!checkLogin() || !canGoNext.value) return null
    const topic = options.getFeedbackTopic()
    if (!topic?.id) {
      toast.error($t('community.feedbackTopicEmpty'))
      return null
    }
    postLoading.value = true
    const params = createFeedbackArticleParams(coverUrl)
    try {
      const res = await api_publishFeedback(params)
      toast.success($t('community.postSuccess'))
      params.postCode = res?.data ?? res
      params.content = editorContent.value
      params.contentHtml = editorContent.value
      emitUpdateTempPost(params)
      return params
    } catch {
      return null
    } finally {
      postLoading.value = false
    }
  }

  return {
    editor,
    articleTitle,
    editorContent,
    editorConfig,
    postLoading,
    canGoNext,
    canPublish,
    canUndo,
    canRedo,
    currentHeading,
    syncCurrentHeading,
    handleEditorReady,
    applyHeading,
    applyList,
    undoContent,
    redoContent,
    insertImageFromFile,
    resetEditor,
    publishFeedbackArticle,
    ClassicEditor
  }
}
