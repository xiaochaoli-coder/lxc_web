import type { EditorConfig } from 'ckeditor5'
import type { AppPostEditMode } from './useAppPostEditRoute'
import { api_postDraftPublish, api_savePostDraft } from '@valulu/api/community'
import { LocaleType, MediaType, PostType } from '@valulu/enums'
import { useDebounceFn } from '@vueuse/core'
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
  ImageBlock,
  ImageInline,
  ImageInsert,
  ImageResize,
  ImageStyle,
  ImageToolbar,
  ImageUpload,
  Indent,
  IndentBlock,
  Italic,
  List,
  MediaEmbed,
  Mention,
  Paragraph,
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
import dayjs from 'dayjs'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { sanitizeCommunityHtml, stripHtmlToText } from '@/utils/communitySecurity'
import { getPostUploadToken, uploadPostMedia } from '@/utils/oss'
import { RichTextUploadAdapter } from '../../components/RichTextEditor/utils'
import { CoinMentionConversionPlugin } from '../../hook/useCoinMention'
import { useTempPost } from '../../hook/useTempPost'
import { TopicMentionConversionPlugin } from '../../hook/useTopicMention'
import { showAppLoginDialog } from '../hooks/useAppDialog'
import { useAppToastHook } from '../hooks/useAppToast'
import { useAppMentionPicker } from './useAppMentionPicker'

type HeadingValue = 'paragraph' | 'heading1' | 'heading2' | 'heading3'
type ListValue = 'numberedList' | 'bulletedList'

export function useAppArticleEditor() {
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
  const saveConfig = ref({
    status: 'success' as 'success' | 'error' | 'pending',
    code: '',
    time: ''
  })
  const draftCoverUrl = ref('')
  const forwardPostCode = ref('')

  const {
    mentionVisible,
    mentionLoading,
    mentionType,
    mentionItems,
    bindEditor: bindMentionPickerEditor,
    runCoinFeed,
    runTopicFeed,
    formatFeedItems,
    formatTopicFeedItems,
    renderMentionItemHtml,
    selectMentionItem,
    resetMentionPicker
  } = useAppMentionPicker(() => editor.value)

  const editorConfig = computed<EditorConfig>(() => {
    const locale = {
      [LocaleType.ZH_CN]: zhCnTranslations,
      [LocaleType.ZH_TW]: zhTwTranslations,
      [LocaleType.EN_US]: enUsTranslations,
      [LocaleType.VI_VN]: viTranslations
    }
    return {
      licenseKey: 'GPL',
      placeholder: $t('community.postInputPlaceholder') as string,
      plugins: [
        Alignment,
        Bold,
        Clipboard,
        Emoji,
        Essentials,
        Indent,
        IndentBlock,
        Italic,
        AutoImage,
        AutoLink,
        Autosave,
        Clipboard,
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
        CoinMentionConversionPlugin,
        Table,
        TableCaption,
        TableColumnResize,
        TableToolbar,
        Strikethrough,
        Underline,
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
        toolbar: [
          'imageStyle:breakText',
          '|',
          'resizeImage'
        ],
        upload: {
          types: ['jpeg', 'png', 'jpg', 'gif']
        }
      },
      mention: {
        dropdownLimit: 20,
        feeds: [
          {
            marker: '$',
            feed: runCoinFeed,
            itemRenderer: formatFeedItems
          },
          {
            marker: '#',
            feed: runTopicFeed,
            itemRenderer: formatTopicFeedItems
          }
        ]
      },
      table: {
        contentToolbar: ['tableColumn', 'tableRow', 'mergeTableCells']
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
      translations: [locale[appStore.locale]]
    }
  })

  const saveStatusText = computed(() => {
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

  function getPlainText(html: string) {
    return stripHtmlToText(html)?.replace(/\u00A0/g, ' ').trim() ?? ''
  }

  const canGoNext = computed(() => {
    return !!articleTitle.value.trim() && !!getPlainText(editorContent.value)
  })

  const hasUnsavedContent = computed(() => canGoNext.value)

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
    bindMentionPickerEditor(editorInstance)
    editorInstance.plugins.get('FileRepository').createUploadAdapter = loader => new RichTextUploadAdapter(loader)
    editorInstance.model.document.selection.on('change:range', syncCurrentHeading)
    editorInstance.model.document.on('change:data', () => {
      updateUndoRedoState()
      syncCurrentHeading()
    })
    updateUndoRedoState()
    syncCurrentHeading()
  }

  function focusEditor() {
    editor.value?.focus()
  }

  function applyHeading(value: HeadingValue) {
    focusEditor()
    if (value === 'paragraph') {
      editor.value?.execute('paragraph')
      syncCurrentHeading()
      return
    }
    editor.value?.execute('heading', { value })
    syncCurrentHeading()
  }

  function applyList(value: ListValue) {
    focusEditor()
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

  function insertMentionAtCursor(type: 'coin' | 'topic') {
    const editorInstance = editor.value
    const mentionMarker = type === 'coin' ? '$' : '#'
    if (!editorInstance) return
    editorInstance.focus()
    editorInstance.model.change(writer => {
      const insertText = writer.createText(` ${mentionMarker}`)
      editorInstance.model.insertContent(insertText)
    })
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

  function createArticleParams(coverUrl?: string) {
    const params: Record<string, unknown> = {
      title: articleTitle.value.trim(),
      content: editorContent.value,
      postType: PostType.ARTICLE
    }
    const resolvedCover = coverUrl ?? draftCoverUrl.value
    if (resolvedCover) {
      params.mediaList = [{
        mediaType: MediaType.IMAGE,
        mediaUrl: resolvedCover
      }]
    }
    if (saveConfig.value.code) {
      params.postCode = saveConfig.value.code
    }
    if (forwardPostCode.value) {
      params.forwardPostCode = forwardPostCode.value
    }
    return params
  }

  function loadFromPostDetail(detail: any, mode: AppPostEditMode = 'edit') {
    articleTitle.value = detail.postTitle ?? ''
    editorContent.value = sanitizeCommunityHtml(
      detail.contentHtml ?? detail.content ?? '',
      'article-detail'
    )
    draftCoverUrl.value = detail.mediaList?.[0]?.mediaUrl ?? ''
    forwardPostCode.value = ''
    if (mode === 'edit' && detail.postCode) {
      saveConfig.value.code = detail.postCode
      saveConfig.value.status = 'success'
      saveConfig.value.time = dayjs().format('HH:mm')
      if (detail.forwardPost?.postCode) {
        forwardPostCode.value = detail.forwardPost.postCode
      }
      return
    }
    if (mode === 'repost' && detail.postCode) {
      forwardPostCode.value = detail.postCode
    }
  }

  function resetEditor() {
    articleTitle.value = ''
    editorContent.value = ''
    draftCoverUrl.value = ''
    forwardPostCode.value = ''
    saveConfig.value = {
      status: 'success',
      code: '',
      time: ''
    }
    resetMentionPicker()
  }

  async function saveDraftSilently(coverUrl?: string) {
    if (!checkLogin() || !canGoNext.value) return false
    if (coverUrl) {
      draftCoverUrl.value = coverUrl
    }
    saveConfig.value.status = 'pending'
    saveConfig.value.time = dayjs().format('HH:mm')
    try {
      const code = await api_savePostDraft(createArticleParams(coverUrl))
      saveConfig.value.code = code
      saveConfig.value.status = 'success'
      return true
    } catch {
      saveConfig.value.status = 'error'
      return false
    }
  }

  async function publishPostDraft(coverUrl?: string) {
    if (!checkLogin() || !canGoNext.value) return null
    postLoading.value = true
    try {
      const saved = await saveDraftSilently(coverUrl)
      if (!saved || !saveConfig.value.code) return null

      await api_postDraftPublish(saveConfig.value.code)
      toast.success($t('community.postSuccess'))
      const params = createArticleParams(coverUrl)
      params.postCode = saveConfig.value.code
      emitUpdateTempPost(params)
      resetEditor()
      return params
    } catch {
      saveConfig.value.status = 'error'
      return null
    } finally {
      postLoading.value = false
    }
  }

  async function savePostDraft(coverUrl?: string) {
    if (!checkLogin() || !canGoNext.value) return false
    postLoading.value = true
    try {
      const saved = await saveDraftSilently(coverUrl)
      if (!saved) return false
      toast.success($t('community.postSave'))
      return true
    } finally {
      postLoading.value = false
    }
  }

  const autoSave = useDebounceFn(async () => {
    if (saveConfig.value.status === 'pending') return
    await saveDraftSilently()
  }, 2000)

  watch([articleTitle, editorContent], () => {
    if (saveConfig.value.status === 'pending') return
    if (!canGoNext.value) return
    autoSave()
  })

  return {
    editor,
    articleTitle,
    editorContent,
    editorConfig,
    postLoading,
    canGoNext,
    hasUnsavedContent,
    mentionVisible,
    mentionLoading,
    mentionType,
    mentionItems,
    renderMentionItemHtml,
    selectMentionItem,
    resetMentionPicker,
    saveStatusText,
    canUndo,
    canRedo,
    currentHeading,
    syncCurrentHeading,
    handleEditorReady,
    applyHeading,
    applyList,
    undoContent,
    redoContent,
    insertMentionAtCursor,
    insertImageFromFile,
    loadFromPostDetail,
    resetEditor,
    saveDraftSilently,
    publishPostDraft,
    savePostDraft,
    ClassicEditor
  }
}
