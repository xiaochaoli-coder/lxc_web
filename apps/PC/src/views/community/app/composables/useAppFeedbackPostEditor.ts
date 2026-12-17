import type { EditorConfig } from 'ckeditor5'
import { api_publishFeedback } from '@valulu/api/community'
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
import { useTempPost } from '../../hook/useTempPost'
import { buildFeedbackTextContentWithTopic, TopicMentionConversionPlugin } from '../../hook/useTopicMention'
import { showAppLoginDialog } from '../hooks/useAppDialog'
import { useAppToastHook } from '../hooks/useAppToast'

export interface AppFeedbackTopic {
  id: string | number
  name: string
  topicKey?: string
}

interface UseAppFeedbackPostEditorOptions {
  getFeedbackTopic: () => AppFeedbackTopic | null | undefined
  getPreviewFiles: () => Array<{ status: string, url: string }>
  getMediaType: () => number
  createMediaList: () => Array<{ mediaType: number, mediaUrl: string }>
}

export function useAppFeedbackPostEditor(options: UseAppFeedbackPostEditorOptions) {
  const userStore = useUserStore()
  const appStore = useAppStore()
  const toast = useAppToastHook()
  const { emitUpdateTempPost } = useTempPost()

  const editor = ref<ClassicEditor>()
  const editorContent = ref('')
  const postLoading = ref(false)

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
      plugins: [Essentials, Paragraph, Bold, Italic, Emoji, Mention, TopicMentionConversionPlugin],
      toolbar: ['undo', 'redo', '|', 'bold', 'italic', 'emoji'],
      mention: {
        dropdownLimit: 20,
        feeds: []
      },
      translations: [locale[appStore.locale]]
    }
  })

  const postBtnCanUse = computed(() => {
    const previewFiles = options.getPreviewFiles()
    return !!editorContent.value.trim()
      && previewFiles.filter(item => item.status !== 'success').length === 0
  })

  function checkLogin() {
    if (!userStore.isLogin) {
      showAppLoginDialog()
      return false
    }
    return true
  }

  function handleEditorReady(editorInstance: ClassicEditor) {
    editor.value = editorInstance
  }

  function insertEmoji(emoji: string) {
    editor.value?.model.change(writer => {
      editor.value?.model.insertContent(writer.createText(emoji))
    })
  }

  function buildFeedbackTextContent(content: string) {
    const topic = options.getFeedbackTopic()
    if (!topic?.id) return content
    return buildFeedbackTextContentWithTopic(content, {
      topicKey: String(topic.id),
      topicName: topic.name ?? ''
    })
  }

  function createFeedbackPostParams() {
    const topic = options.getFeedbackTopic()
    return {
      topicId: topic?.id,
      textContent: buildFeedbackTextContent(editorContent.value),
      postType: options.getMediaType(),
      mediaList: options.createMediaList()
    }
  }

  function resetEditor() {
    editorContent.value = ''
  }

  async function publishFeedbackPost() {
    if (!checkLogin() || !postBtnCanUse.value) return null
    const topic = options.getFeedbackTopic()
    if (!topic?.id) {
      toast.error($t('community.feedbackTopicEmpty'))
      return null
    }
    postLoading.value = true
    const params = createFeedbackPostParams()
    try {
      const res = await api_publishFeedback(params)
      toast.success($t('community.postSuccess'))
      params.postCode = res?.data ?? res
      emitUpdateTempPost(params)
      resetEditor()
      return params
    } catch {
      return null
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
    handleEditorReady,
    insertEmoji,
    resetEditor,
    publishFeedbackPost,
    ClassicEditor
  }
}
