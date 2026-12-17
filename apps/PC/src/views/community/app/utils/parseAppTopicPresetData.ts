export interface AppTopicPreset {
  topicKey: string
  topicName: string
}

/** 解析 App 传入的 `data=topicKey-topicName`（首段 `-` 分隔，topicName 可含 `-`） */
export function parseAppTopicPresetData(raw: unknown): AppTopicPreset | null {
  const data = String(Array.isArray(raw) ? raw[0] : raw || '').trim()
  if (!data || data.startsWith('edit-') || data.startsWith('repost-')) return null

  const dashIndex = data.indexOf('-')
  if (dashIndex <= 0) return null

  const topicKey = data.slice(0, dashIndex)
  const topicName = data.slice(dashIndex + 1)
  if (!topicKey || !topicName) return null

  return { topicKey, topicName }
}

export function buildAppTopicPresetData(topicKey: string, topicName: string) {
  return `${topicKey}-${topicName}`
}
