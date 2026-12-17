import type { Ref } from 'vue'
import { buildPresetTopicRichTextHtml, escapeForTopicHtml } from '../../hook/useTopicMention'
import { parseAppTopicPresetData } from '../utils/parseAppTopicPresetData'

interface UseAppPostTopicPresetOptions {
  editorContent: Ref<string>
  /** 编辑/转发模式不自动插入话题 */
  isBlocked: Ref<boolean>
}

export function useAppPostTopicPreset(options: UseAppPostTopicPresetOptions) {
  const route = useRoute()
  let presetApplied = false

  const routeTopic = computed(() => parseAppTopicPresetData(route.query.data))

  function contentHasTopicKey(content: string, topicKey: string) {
    const escaped = escapeForTopicHtml(topicKey)
    return content.includes(`data-topic-key="${escaped}"`)
  }

  function applyRouteTopicPreset() {
    if (presetApplied || options.isBlocked.value) return

    const topic = routeTopic.value
    if (!topic) return

    const currentContent = options.editorContent.value.trim()
    if (currentContent) {
      if (contentHasTopicKey(currentContent, topic.topicKey)) {
        presetApplied = true
      }
      return
    }

    const html = buildPresetTopicRichTextHtml(topic)
    if (!html) return

    options.editorContent.value = html
    presetApplied = true
  }

  return {
    routeTopic,
    applyRouteTopicPreset
  }
}
