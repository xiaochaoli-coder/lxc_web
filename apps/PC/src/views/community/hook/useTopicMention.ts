import type { TopicMentionFeedItem } from '@valulu/api/community'
import type { ClassicEditor, MentionFeedObjectItem, ViewElement } from 'ckeditor5'
import { api_getTopicMentionFeedItems } from '@valulu/api/community'
import { useDebounceFn } from '@vueuse/core'
import { useRequest } from 'alova/client'
import { _addMentionAttributes, Mention, Plugin } from 'ckeditor5'
import { useAppStore } from '@/stores/app'
import { $b, $t } from '@/utils'

/** CKEditor Mention feed：在接口字段基础上约定 id / text / topicKey（供插入与 HTML 输出） */
export type TopicMentionFeedObjectItem = TopicMentionFeedItem & {
  id: string
  text: string
  /** 右侧热度区展示文案（如「创建新话题」），存在时不使用 heatScore 格式化 */
  heatDisplayLabel?: string
}

const MAX_NEW_TOPIC_NAME_LENGTH = 20
/** 话题提及搜索词：仅中文、英文、数字、下划线（不含空格与符号） */
const TOPIC_MENTION_QUERY_PATTERN = /^[\u4E00-\u9FFF\w]*$/

function buildCreateNewTopicFeedItem(rawInput: string): TopicMentionFeedObjectItem {
  const CREATE_NEW_TOPIC_HEAT_LABEL = $t('community.createNewTopic')
  const topicName = rawInput.trim()
  const topicKey = `${topicName.toLowerCase().replace(/\s+/g, '-')}`
  return {
    topicName,
    topicKey,
    heatScore: 0,
    id: `#${topicKey}`,
    text: `#${topicName}`,
    heatDisplayLabel: CREATE_NEW_TOPIC_HEAT_LABEL
  }
}

/**
 * 注册话题提及在 data/getData 中的 HTML：`<span class="topic-item" data-topic-key>…</span>`，并支持从该结构 upcast。
 * 展示文案为 `#topicName`，与产品约定一致。
 */
export function registerTopicMentionHtmlConversion(editor: ClassicEditor) {
  editor.conversion.for('upcast').elementToAttribute({
    view: {
      name: 'span',
      classes: ['topic-item'],
      attributes: {
        'data-topic-key': true
      }
    },
    model: {
      key: 'mention',
      value: (viewElement: ViewElement) => {
        const topicKey = viewElement.getAttribute('data-topic-key')
        if (!topicKey) {
          return false
        }
        const firstChild = viewElement.getChild(0)
        if (!firstChild || !firstChild.is('$text')) {
          return false
        }
        const labelText = firstChild.data
        return _addMentionAttributes(
          { id: `#${topicKey}`, _text: labelText },
          { topicKey, text: labelText }
        )
      }
    },
    converterPriority: 'high'
  })

  editor.conversion.for('downcast').attributeToElement({
    model: 'mention',
    view: (mention, conversionApi) => {
      if (!mention?.topicKey) {
        return null
      }
      const { writer } = conversionApi
      return writer.createAttributeElement(
        'span',
        {
          'class': 'topic-item',
          'data-topic-key': mention.topicKey
        },
        { id: mention.uid, priority: 20 }
      )
    },
    converterPriority: 'high'
  })
}

export class TopicMentionConversionPlugin extends Plugin {
  static get pluginName() {
    return 'TopicMentionConversion'
  }

  static get requires() {
    return [Mention] as const
  }

  init() {
    registerTopicMentionHtmlConversion(this.editor as ClassicEditor)
  }
}

export function formatTopicHeatScore(score: number) {
  return `${$b(score).toFormatKMB({ decimalPlaces: 1 })}+`
}

export function useTopicMention() {
  const queryText = ref<string>('')
  const { data, send } = useRequest(() => api_getTopicMentionFeedItems({ keyword: queryText.value }), {
    immediate: false,
    initialData: () => [] as TopicMentionFeedItem[]
  })

  async function getFeedItems(text: string) {
    if (!TOPIC_MENTION_QUERY_PATTERN.test(text)) {
      return []
    }
    if (text.trim().length > MAX_NEW_TOPIC_NAME_LENGTH) {
      return []
    }
    queryText.value = text
    await send()
    const list = data.value ?? []
    const mapped = list.map(
      (topic: TopicMentionFeedItem): TopicMentionFeedObjectItem => ({
        ...topic,
        id: `#${topic.topicKey}`,
        text: `#${topic.topicName}`,
        topicKey: topic.topicKey
      })
    )
    const trimmedInput = text.trim()
    if (!trimmedInput) {
      return mapped
    }
    return [buildCreateNewTopicFeedItem(text), ...mapped]
  }

  function formatFeedItems(item: MentionFeedObjectItem) {
    const appStore = useAppStore()
    const row = item as TopicMentionFeedObjectItem
    const wrapper = document.createElement('div')
    const nameEl = document.createElement('span')
    const heatEl = document.createElement('span')
    wrapper.classList.add(appStore.isRunInApp ? 'app-topic-mention-item' : 'topic-mention-item')
    nameEl.classList.add('topic-mention-item-name')
    heatEl.classList.add('topic-mention-item-heat')
    nameEl.textContent = `#${row.topicName}`
    heatEl.textContent = row.heatDisplayLabel ?? formatTopicHeatScore(row.heatScore)
    wrapper.appendChild(nameEl)
    wrapper.appendChild(heatEl)
    return wrapper
  }

  return {
    getTopicMentionFeedItems: useDebounceFn(getFeedItems, 300),
    formatTopicFeedItems: formatFeedItems,
    insertTopicMention
  }
}

/** 按 `#` + 当前输入长度，替换光标前的触发文本为话题提及 */
export function insertTopicMention(
  editor: ClassicEditor,
  item: TopicMentionFeedObjectItem,
  queryText = ''
) {
  const focus = editor.model.document.selection.focus
  if (!focus) return

  const replaceLength = 1 + String(queryText).length
  let range
  try {
    range = editor.model.createRange(focus.getShiftedBy(-replaceLength), focus)
  } catch {
    range = undefined
  }

  editor.execute('mention', {
    marker: '#',
    mention: {
      id: item.id,
      text: item.text,
      topicKey: item.topicKey
    },
    text: item.text,
    range
  })
}

/** 预设话题 HTML 转义（与发帖框一致） */
export function escapeForTopicHtml(str: string) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** 生成预设话题段落 HTML，供发帖框 / 文章编辑器初始正文 */
export function buildPresetTopicRichTextHtml(topic: { topicKey: string, topicName: string } | null | undefined) {
  if (!topic?.topicKey) return ''
  const key = escapeForTopicHtml(topic.topicKey)
  const label = escapeForTopicHtml(topic.topicName)
  return `<p><span class="topic-item" data-topic-key="${key}">#${label}</span>&nbsp;</p>`
}

/** 生成行内话题 HTML（不含外层 p，用于插入段落开头） */
function buildFeedbackTopicInlineHtml(topic: { topicKey: string, topicName: string } | null | undefined) {
  if (!topic?.topicKey) return ''
  const key = escapeForTopicHtml(topic.topicKey)
  const label = escapeForTopicHtml(topic.topicName)
  return `<span class="topic-item" data-topic-key="${key}">#${label}</span>&nbsp;`
}

/** 反馈发帖：在正文最前拼接当前选中话题的 HTML（已有相同话题标记时不重复添加） */
export function buildFeedbackTextContentWithTopic(
  content: string,
  topic: { topicKey: string, topicName: string } | null | undefined
) {
  const topicInline = buildFeedbackTopicInlineHtml(topic)
  if (!topicInline) return content
  const trimmedContent = content.trim()
  if (!trimmedContent) {
    return `<p>${topicInline}</p>`
  }
  const topicKey = escapeForTopicHtml(topic!.topicKey)
  if (trimmedContent.includes(`data-topic-key="${topicKey}"`)) {
    return content
  }
  if (/^<p[\s>]/i.test(trimmedContent)) {
    return trimmedContent.replace(/^<p(\s[^>]*)?>/i, `<p$1>${topicInline}`)
  }
  return `<p>${topicInline}${trimmedContent}</p>`
}
