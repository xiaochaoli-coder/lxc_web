import type { ClassicEditor } from 'ckeditor5'
import type { CoinMentionFeedObjectItem } from '../../hook/useCoinMention'
import type { TopicMentionFeedObjectItem } from '../../hook/useTopicMention'
import { insertCoinMention, useCoinMention } from '../../hook/useCoinMention'
import { insertTopicMention, useTopicMention } from '../../hook/useTopicMention'

export type AppMentionType = 'coin' | 'topic'
export type AppMentionFeedItem = CoinMentionFeedObjectItem | TopicMentionFeedObjectItem

/**
 * App 发帖：保留 CKEditor mention 触发与 feed 查询，
 * 隐藏光标旁 balloon，改在 footer 展示候选项。
 */
export function useAppMentionPicker(getEditor: () => ClassicEditor | undefined) {
  const { getCoinMentionFeedItems, formatFeedItems } = useCoinMention()
  const { getTopicMentionFeedItems, formatTopicFeedItems } = useTopicMention()

  const mentionVisible = ref(false)
  const mentionLoading = ref(false)
  const mentionType = ref<AppMentionType | null>(null)
  const mentionQuery = ref('')
  const mentionItems = ref<AppMentionFeedItem[]>([])
  let feedSeq = 0
  let unbindEditor: (() => void) | null = null

  function resetMentionPicker() {
    feedSeq += 1
    mentionVisible.value = false
    mentionLoading.value = false
    mentionType.value = null
    mentionQuery.value = ''
    mentionItems.value = []
  }

  /** CKEditor 用 model marker `mention` 表示补全会话；删除 $/# 或失焦会移除它 */
  function syncMentionPanelWithEditorMarker() {
    if (!mentionVisible.value) return
    const editor = getEditor()
    if (!editor) return
    if (!editor.model.markers.has('mention')) {
      resetMentionPicker()
    }
  }

  function bindEditor(editor: ClassicEditor) {
    unbindEditor?.()

    const onChange = () => {
      syncMentionPanelWithEditorMarker()
    }

    editor.model.document.on('change:data', onChange)
    editor.model.document.selection.on('change:range', onChange)

    unbindEditor = () => {
      editor.model.document.off('change:data', onChange)
      editor.model.document.selection.off('change:range', onChange)
      unbindEditor = null
    }
  }

  async function runCoinFeed(text: string) {
    const seq = ++feedSeq
    mentionType.value = 'coin'
    mentionQuery.value = text
    mentionVisible.value = true
    mentionLoading.value = true
    mentionItems.value = []

    try {
      const items = (await getCoinMentionFeedItems(text)) as CoinMentionFeedObjectItem[]
      if (seq !== feedSeq || mentionType.value !== 'coin') return items

      // 异步返回时会话可能已结束（例如用户删掉了 $）
      const editor = getEditor()
      if (!editor?.model.markers.has('mention')) {
        resetMentionPicker()
        return items
      }

      mentionItems.value = items
      if (!items.length) {
        resetMentionPicker()
      }
      return items
    } finally {
      if (seq === feedSeq) {
        mentionLoading.value = false
      }
    }
  }

  async function runTopicFeed(text: string) {
    const seq = ++feedSeq
    mentionType.value = 'topic'
    mentionQuery.value = text
    mentionVisible.value = true
    mentionLoading.value = true
    mentionItems.value = []

    try {
      const items = (await getTopicMentionFeedItems(text)) as TopicMentionFeedObjectItem[]
      if (seq !== feedSeq || mentionType.value !== 'topic') return items

      const editor = getEditor()
      if (!editor?.model.markers.has('mention')) {
        resetMentionPicker()
        return items
      }

      mentionItems.value = items
      if (!items.length) {
        resetMentionPicker()
      }
      return items
    } finally {
      if (seq === feedSeq) {
        mentionLoading.value = false
      }
    }
  }

  function renderMentionItemHtml(item: AppMentionFeedItem) {
    const element = mentionType.value === 'topic'
      ? formatTopicFeedItems(item)
      : formatFeedItems(item)
    return element.outerHTML
  }

  function selectMentionItem(item: AppMentionFeedItem) {
    const editor = getEditor()
    const type = mentionType.value
    const query = mentionQuery.value
    if (!editor || !type) return

    if (type === 'coin') {
      insertCoinMention(editor, item as CoinMentionFeedObjectItem, query)
    } else {
      insertTopicMention(editor, item as TopicMentionFeedObjectItem, query)
    }
    resetMentionPicker()
    editor.focus()
  }

  onBeforeUnmount(() => {
    unbindEditor?.()
  })

  return {
    mentionVisible,
    mentionLoading,
    mentionType,
    mentionItems,
    bindEditor,
    runCoinFeed,
    runTopicFeed,
    formatFeedItems,
    formatTopicFeedItems,
    renderMentionItemHtml,
    selectMentionItem,
    resetMentionPicker
  }
}
