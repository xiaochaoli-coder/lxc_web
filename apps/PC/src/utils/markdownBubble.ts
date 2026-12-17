import MarkdownIt from 'markdown-it'
import remend from 'remend'

const BAD_PROTO_RE = /^(?:vbscript|javascript|file|data):/i
const GOOD_PROTO_RE = /^(?:https?|mailto|ftp):/i

function validateBubbleLink(url: string): boolean {
  if (!url)
    return false
  const normalized = url.trim().toLowerCase()
  if (BAD_PROTO_RE.test(normalized))
    return false
  return GOOD_PROTO_RE.test(normalized)
    || normalized.startsWith('/')
    || normalized.startsWith('./')
    || normalized.startsWith('../')
    || normalized.startsWith('#')
}

/**
 * 气泡 / 流式共用规则。
 * 关闭 setext 标题（lheading）：否则段落后紧跟的 `---` 会被当成 `<h2>` 下划线，
 * 把 `**整体解读**` 与正文整段包进 h2（解读回复常用 `---` 分段）。
 */
function createBubbleMarkdownIt() {
  const md = new MarkdownIt({
    html: false,
    breaks: true,
    linkify: false
  })
  md.validateLink = validateBubbleLink
  md.disable('lheading')
  return md
}

const markdownBubble = createBubbleMarkdownIt()
const streamingMarkdown = createBubbleMarkdownIt()

export function renderMarkdownToHtml(markdown: string): string {
  if (!markdown)
    return ''
  return markdownBubble.render(markdown)
}

export interface RenderStreamingMarkdownOptions {
  /**
   * 流式未完成时为 true：先经 remend 补全未闭合的 ** / * / ` / 链接等，
   * 再交给 markdown-it（见 https://streamdown.ai/docs/termination ）。
   */
  incomplete?: boolean
}

/**
 * 流式 Markdown → HTML。
 * - remend：补全未终止的行内标记，避免闪烁与残缺语法
 * - 禁用 setext：避免 `---` 误判为标题下划线
 */
export function renderStreamingMarkdownToHtml(
  markdown: string,
  options: RenderStreamingMarkdownOptions = {}
): string {
  if (!markdown)
    return ''

  const source = options.incomplete
    ? remend(markdown, { setextHeadings: true })
    : markdown

  return streamingMarkdown.render(source)
}
