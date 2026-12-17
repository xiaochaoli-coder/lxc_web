export type PostContentSegment
  = | { type: 'text', content: string }
    | { type: 'coin', content: string, coinId: string }
    | { type: 'topic', content: string, topicKey: string }

const DANGEROUS_TAG_RE = /<\/?(?:script|style|iframe|object|embed|base|link|meta|form|input|button|textarea|select|option)\b[^>]*>/gi
const MEDIA_TABLE_TAG_RE = /<\/?(?:img|video|audio|picture|source|track|table|thead|tbody|tfoot|tr|td|th|caption|colgroup|col)\b[^>]*>/gi
const HTML_TAG_RE = /<[^>]+>/g

function decodeHtmlEntities(text: string) {
  return text
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, '\'')
}

function stripHtml(content: string) {
  return decodeHtmlEntities(
    content
      .replace(DANGEROUS_TAG_RE, '')
      .replace(MEDIA_TABLE_TAG_RE, '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n')
      .replace(/<\/div>/gi, '\n')
      .replace(HTML_TAG_RE, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  )
}

function pushTextSegment(segments: PostContentSegment[], content: string) {
  if (!content) return
  const last = segments[segments.length - 1]
  if (last?.type === 'text') {
    last.content += content
    return
  }
  segments.push({ type: 'text', content })
}

function parseStructuredHtml(content: string) {
  const segments: PostContentSegment[] = []
  const pattern = /<span[^>]*class="[^"]*(?:coin-item|topic-item)[^"]*"[^>]*>[\s\S]*?<\/span>/gi
  const matches = [...content.matchAll(pattern)]
  let cursor = 0

  for (const match of matches) {
    const raw = match[0]
    const index = match.index ?? 0
    const before = content.slice(cursor, index)
    pushTextSegment(segments, stripHtml(before))

    const coinMatch = raw.match(/data-coin-id="([^"]*)"/i)
    if (coinMatch) {
      const inner = raw.replace(/<[^>]+>/g, '')
      segments.push({
        type: 'coin',
        content: decodeHtmlEntities(inner),
        coinId: coinMatch[1]
      })
      cursor = index + raw.length
      continue
    }

    const topicMatch = raw.match(/data-topic-key="([^"]*)"/i)
    if (topicMatch) {
      const inner = raw.replace(/<[^>]+>/g, '')
      segments.push({
        type: 'topic',
        content: decodeHtmlEntities(inner),
        topicKey: topicMatch[1]
      })
    }
    cursor = index + raw.length
  }

  pushTextSegment(segments, stripHtml(content.slice(cursor)))
  return segments.filter(segment => segment.type !== 'text' || segment.content.length > 0)
}

/** 将帖子正文转为可渲染片段（跨端安全，不依赖 DOM） */
export function parsePostContentSegments(content?: string | null): PostContentSegment[] {
  if (!content || typeof content !== 'string') return []
  if (!/<[a-z][\s\S]*>/i.test(content)) {
    return [{ type: 'text', content }]
  }
  return parseStructuredHtml(content)
}

/** 文章预览：取纯文本摘要 */
export function formatPostPreviewText(info: {
  postType?: number
  contentHtml?: string
  contentText?: string
  textContent?: string
}, articlePreview = false) {
  const raw = articlePreview
    ? info.contentHtml || info.textContent || info.contentText || ''
    : info.contentText || info.textContent || info.contentHtml || ''
  const segments = parsePostContentSegments(raw)
  return segments.map(segment => segment.content).join('')
}
