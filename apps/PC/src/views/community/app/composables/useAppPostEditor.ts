import type { MediaType } from '@valulu/enums'
import type { EditorConfig, ModelWriter } from 'ckeditor5'
import { api_createAndPublishPost, api_postDraftPublish, api_savePostDraft } from '@valulu/api/community'
import { LocaleType } from '@valulu/enums'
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
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { CoinMentionConversionPlugin } from '../../hook/useCoinMention'
import { useTempPost } from '../../hook/useTempPost'
import { TopicMentionConversionPlugin } from '../../hook/useTopicMention'
import { showAppLoginDialog } from '../hooks/useAppDialog'
import { useAppToastHook } from '../hooks/useAppToast'
import { useAppMentionPicker } from './useAppMentionPicker'

interface PreviewFile {
  status: 'progress' | 'success' | 'error' | ''
  url: string
  id: number | string
}

interface UseAppPostEditorOptions {
  mediaType: MediaType
  getPreviewFiles: () => PreviewFile[]
  bindClipboardUpload?: (editor: ClassicEditor) => void
}

export function useAppPostEditor(options: UseAppPostEditorOptions) {
  const userStore = useUserStore()
  const appStore = useAppStore()
  const toast = useAppToastHook()
  const { emitUpdateTempPost } = useTempPost()

  const editor = ref<ClassicEditor>()
  const editorContent = ref('')
  const postLoading = ref(false)
  const editingPostCode = ref('')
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
        Essentials,
        Paragraph,
        Bold,
        Italic,
        Emoji,
        Mention,
        CoinMentionConversionPlugin,
        TopicMentionConversionPlugin
      ],
      toolbar: ['undo', 'redo', '|', 'bold', 'italic', 'emoji'],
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
      translations: [locale[appStore.locale]]
    }
  })

  const postBtnCanUse = computed(() => {
    const previewFiles = options.getPreviewFiles()
    return editorContent.value.trim()
      && previewFiles.filter(item => item.status !== 'success').length === 0
  })

  const hasUnsavedContent = computed(() => postBtnCanUse.value)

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
    options.bindClipboardUpload?.(editorInstance)
  }

  function insertMentionAtCursor(type: 'coin' | 'topic') {
    const editorInstance = editor.value
    const mentionMarker = type === 'coin' ? '$' : '#'
    if (!editorInstance) return
    editorInstance.focus()
    editorInstance.model.change((writer: ModelWriter) => {
      const insertText = writer.createText(` ${mentionMarker}`)
      editorInstance.model.insertContent(insertText)
    })
  }

  function insertEmoji(emoji: string) {
    editor.value?.model.change((writer: ModelWriter) => {
      editor.value?.model.insertContent(writer.createText(emoji))
    })
  }

  function setEditContext(context: { postCode?: string, forwardPostCode?: string }) {
    editingPostCode.value = context.postCode ?? ''
    forwardPostCode.value = context.forwardPostCode ?? ''
  }

  function createPostParams() {
    const previewFiles = options.getPreviewFiles()
    const params: Record<string, unknown> = {
      content: editorContent.value,
      postType: options.mediaType,
      mediaList: previewFiles.map(file => ({
        mediaType: options.mediaType,
        mediaUrl: file.url
      }))
    }
    if (editingPostCode.value) {
      params.postCode = editingPostCode.value
    }
    if (forwardPostCode.value) {
      params.forwardPostCode = forwardPostCode.value
    }
    return params
  }

  function resetEditor() {
    editorContent.value = ''
    editingPostCode.value = ''
    forwardPostCode.value = ''
    resetMentionPicker()
  }

  async function createAndPublishPost() {
    if (!checkLogin() || !postBtnCanUse.value) return null
    postLoading.value = true
    const params: Record<string, unknown> = createPostParams()
    try {
      if (editingPostCode.value) {
        await api_savePostDraft(params)
        await api_postDraftPublish(editingPostCode.value)
        params.postCode = editingPostCode.value
      } else {
        params.postCode = await api_createAndPublishPost(params)
      }
      toast.success($t('community.postSuccess'))
      emitUpdateTempPost(params)
      resetEditor()
      return params
    } catch {
      return null
    } finally {
      postLoading.value = false
    }
  }

  async function savePostDraft() {
    if (!checkLogin() || !postBtnCanUse.value) return false
    postLoading.value = true
    const params = createPostParams()
    try {
      const code = await api_savePostDraft(params)
      if (code && !editingPostCode.value) {
        editingPostCode.value = code
      }
      toast.success($t('community.postSave'))
      resetEditor()
      return true
    } catch {
      return false
    } finally {
      postLoading.value = false
    }
  }

  return {
    editor,
    editorContent,
    editorConfig,
    postLoading,
    postBtnCanUse,
    hasUnsavedContent,
    mentionVisible,
    mentionLoading,
    mentionType,
    mentionItems,
    renderMentionItemHtml,
    selectMentionItem,
    resetMentionPicker,
    checkLogin,
    handleEditorReady,
    insertMentionAtCursor,
    insertEmoji,
    createPostParams,
    setEditContext,
    resetEditor,
    createAndPublishPost,
    savePostDraft,
    ClassicEditor
  }
}
