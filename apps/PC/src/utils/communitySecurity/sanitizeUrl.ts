import type { CommunityResourceType } from './policy'
import { BLOCKED_MEDIA_PLACEHOLDER, getAllowedHosts } from './policy'

const EXTERNAL_LINK_REL = 'noopener noreferrer nofollow ugc'
const EXTERNAL_LINK_REFERRER_POLICY = 'no-referrer'

function getDefaultBaseHref(): string {
  if (typeof location !== 'undefined' && location.href) {
    return location.href
  }
  return 'https://valuescan.io/'
}

/** 解析 URL；失败返回 null */
export function tryParseUrl(raw: string, baseHref = getDefaultBaseHref()): URL | null {
  if (!raw || typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (!trimmed) return null
  try {
    return new URL(trimmed, baseHref)
  } catch {
    return null
  }
}

/**
 * 是否允许加载该外部资源。
 * 白名单同时匹配精确主机名 + 资源类型；同源 https 允许。
 */
export function isAllowedExternalResource(
  url: URL,
  resourceType: CommunityResourceType,
  pageOrigin?: string
): boolean {
  if (url.username || url.password) return false

  // 本地上传预览：createObjectURL 产生的 blob: 仅当前文档可用，允许 img/video
  if (url.protocol === 'blob:') {
    return resourceType === 'image' || resourceType === 'video'
  }

  if (url.protocol !== 'https:') return false

  const origin = pageOrigin
    ?? (typeof location !== 'undefined' ? location.origin : undefined)
  if (origin) {
    try {
      if (url.origin === new URL(origin).origin) return true
    } catch {
      // ignore invalid origin
    }
  }

  return getAllowedHosts(resourceType).has(url.hostname)
}

/**
 * 校验并返回可用于 img/video src 的 URL；不通过则返回占位，不回退原始值。
 */
export function sanitizeMediaUrl(
  raw: string | null | undefined,
  resourceType: CommunityResourceType = 'image'
): string {
  if (!raw || typeof raw !== 'string') return BLOCKED_MEDIA_PLACEHOLDER
  if (raw === BLOCKED_MEDIA_PLACEHOLDER) return raw

  const url = tryParseUrl(raw)
  if (!url) return BLOCKED_MEDIA_PLACEHOLDER
  if (!isAllowedExternalResource(url, resourceType)) return BLOCKED_MEDIA_PLACEHOLDER
  return url.href
}

/** 过滤媒体列表：去掉被拦截项（不保留占位，避免空白图占位布局） */
export function sanitizeMediaUrlList(
  urls: Array<string | null | undefined>,
  resourceType: CommunityResourceType = 'image'
): string[] {
  return urls
    .map(url => sanitizeMediaUrl(url, resourceType))
    .filter(url => url !== BLOCKED_MEDIA_PLACEHOLDER)
}

/**
 * 规范化社区正文中的外链：仅保留 https 与同源相对地址，并加上安全属性。
 */
export function normalizeExternalLink(anchor: HTMLAnchorElement, pageOrigin?: string): void {
  const href = anchor.getAttribute('href')
  if (!href) {
    anchor.removeAttribute('href')
    return
  }

  const trimmed = href.trim()
  if (trimmed.startsWith('//')) {
    anchor.removeAttribute('href')
    return
  }

  const url = tryParseUrl(trimmed)
  if (!url) {
    anchor.removeAttribute('href')
    return
  }

  if (url.username || url.password) {
    anchor.removeAttribute('href')
    return
  }

  const origin = pageOrigin
    ?? (typeof location !== 'undefined' ? location.origin : undefined)
  let isSameOrigin = false
  if (origin) {
    try {
      isSameOrigin = url.origin === new URL(origin).origin
    } catch {
      isSameOrigin = false
    }
  }

  if (isSameOrigin) {
    if (url.protocol === 'https:' || url.protocol === 'http:') {
      const relative = `${url.pathname}${url.search}${url.hash}`
      anchor.setAttribute('href', relative || '/')
    } else {
      anchor.removeAttribute('href')
      return
    }
    anchor.removeAttribute('target')
    anchor.removeAttribute('rel')
    anchor.removeAttribute('referrerpolicy')
    return
  }

  if (url.protocol !== 'https:') {
    anchor.removeAttribute('href')
    return
  }

  anchor.setAttribute('href', url.href)
  anchor.setAttribute('target', '_blank')
  anchor.setAttribute('rel', EXTERNAL_LINK_REL)
  anchor.setAttribute('referrerpolicy', EXTERNAL_LINK_REFERRER_POLICY)
}

/** 剥掉 HTML 标签得到纯文本（通知摘要等） */
export function stripHtmlToText(html: string | null | undefined): string {
  if (!html || typeof html !== 'string') return ''
  if (typeof document === 'undefined') {
    return html.replace(/<[^>]*>?/g, '')
  }
  const template = document.createElement('template')
  template.innerHTML = html
  return (template.content.textContent || '').replace(/\s+/g, ' ').trim()
}
