const SUMMARY_OPEN = '<summary>'
const SUMMARY_CLOSE = '</summary>'

export interface ParsedAiStreamContent {
  /** `<summary>` 之前的正文（markdown） */
  before: string
  /**
   * summary 区内 markdown；未遇到 `<summary>` 时为 null。
   * 流式过程中尚未收到 `</summary>` 时也会有值（可能为空串）。
   */
  summary: string | null
  /** 是否已收到闭合标签 `</summary>` */
  summaryComplete: boolean
  /** `</summary>` 之后的正文（markdown） */
  after: string
}

/**
 * 解析 SSE 累计正文中的 `<summary>...</summary>` 区块。
 * - 以 `<summary>` 起展示 summary 模板，直到 `</summary>` 结束该模板
 * - 标签本身不进入展示内容
 */
export function parseAiStreamContent(raw: string): ParsedAiStreamContent {
  if (!raw) {
    return {
      before: '',
      summary: null,
      summaryComplete: false,
      after: ''
    }
  }

  const openIndex = raw.indexOf(SUMMARY_OPEN)
  if (openIndex < 0) {
    return {
      before: raw,
      summary: null,
      summaryComplete: false,
      after: ''
    }
  }

  const before = raw.slice(0, openIndex)
  const afterOpen = raw.slice(openIndex + SUMMARY_OPEN.length)
  const closeIndex = afterOpen.indexOf(SUMMARY_CLOSE)

  if (closeIndex < 0) {
    return {
      before,
      summary: afterOpen,
      summaryComplete: false,
      after: ''
    }
  }

  return {
    before,
    summary: afterOpen.slice(0, closeIndex),
    summaryComplete: true,
    after: afterOpen.slice(closeIndex + SUMMARY_CLOSE.length)
  }
}
