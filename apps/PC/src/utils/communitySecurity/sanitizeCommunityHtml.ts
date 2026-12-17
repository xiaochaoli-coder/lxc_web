import type { CommunityHtmlScene } from './policy'
import DOMPurify from 'dompurify'
import {
  BLOCK_LEVEL_HTML_TAGS,
  BLOCKED_MEDIA_PLACEHOLDER,
  getSanitizeConfig
} from './policy'
import { isAllowedExternalResource, normalizeExternalLink, tryParseUrl } from './sanitizeUrl'

function isMentionSpan(el: Element): boolean {
  return (
    el.tagName === 'SPAN'
    && (el.hasAttribute('data-coin-id') || el.hasAttribute('data-topic-key'))
  )
}

/** 预览归一时保留：提及 span、外链 a、换行 br */
function shouldPreservePreviewElement(el: Element): boolean {
  if (el.tagName === 'A' || el.tagName === 'BR') return true
  return isMentionSpan(el)
}

/**
 * 将非业务标签归一为 div（块级）或 span（行内），通过 DOM 替换，避免字符串拼接后再写 innerHTML。
 * 保留外链与币种/话题提及，以便预览场景安全展示超链接。
 */
function normalizePairedTagsInDom(root: ParentNode): void {
  const elements = Array.from(root.querySelectorAll('*')).reverse()
  for (const el of elements) {
    if (shouldPreservePreviewElement(el)) {
      if (isMentionSpan(el)) {
        const className = el.getAttribute('class') || ''
        const coinId = el.getAttribute('data-coin-id')
        const topicKey = el.getAttribute('data-topic-key')
        const kept = document.createElement('span')
        if (className) kept.setAttribute('class', className)
        if (coinId) kept.setAttribute('data-coin-id', coinId)
        if (topicKey) kept.setAttribute('data-topic-key', topicKey)
        while (el.firstChild) kept.appendChild(el.firstChild)
        el.replaceWith(kept)
      }
      continue
    }

    const tag = el.tagName.toLowerCase()
    const replacement = document.createElement(
      BLOCK_LEVEL_HTML_TAGS.has(tag) ? 'div' : 'span'
    )
    while (el.firstChild) replacement.appendChild(el.firstChild)
    el.replaceWith(replacement)
  }
}

function hardenImages(root: ParentNode): void {
  root.querySelectorAll('img').forEach(img => {
    const rawSrc = img.getAttribute('src')
    const url = rawSrc ? tryParseUrl(rawSrc) : null
    if (!url || !isAllowedExternalResource(url, 'image')) {
      img.setAttribute('src', BLOCKED_MEDIA_PLACEHOLDER)
      img.removeAttribute('srcset')
      return
    }
    img.setAttribute('src', url.href)
    img.setAttribute('loading', 'lazy')
    img.setAttribute('referrerpolicy', 'no-referrer')
    img.removeAttribute('srcset')
  })
}

/** 文章内受控 video：仅白名单 https 源；非法则移除节点，不回退恶意 URL */
function hardenVideos(root: ParentNode): void {
  root.querySelectorAll('video').forEach(video => {
    const rawSrc = video.getAttribute('src')
    const url = rawSrc ? tryParseUrl(rawSrc) : null
    if (!url || !isAllowedExternalResource(url, 'video')) {
      video.remove()
      return
    }
    video.setAttribute('src', url.href)
    video.setAttribute('controls', '')
    video.setAttribute('controlslist', 'nodownload noplaybackrate')
    video.setAttribute('disablepictureinpicture', '')
    video.removeAttribute('style')
  })
}

/**
 * CKEditor MediaEmbed 存盘为 figure>oembed[url]；校验规则与 video 同源白名单一致。
 * 非法则移除 oembed，若 figure 已无媒体子节点则一并去掉。
 */
function hardenOembeds(root: ParentNode): void {
  root.querySelectorAll('oembed').forEach(el => {
    const rawUrl = el.getAttribute('url')
    const url = rawUrl ? tryParseUrl(rawUrl) : null
    if (!url || !isAllowedExternalResource(url, 'video')) {
      const figure = el.closest('figure')
      el.remove()
      if (figure && !figure.querySelector('oembed, video, img')) {
        figure.remove()
      }
      return
    }
    el.setAttribute('url', url.href)
  })
}

function hardenAnchors(root: ParentNode): void {
  root.querySelectorAll<HTMLAnchorElement>('a[href]').forEach(anchor => {
    normalizeExternalLink(anchor)
  })
}

function applyPostSanitizeDomPass(
  html: string,
  scene: CommunityHtmlScene,
  options?: { skipTagNormalize?: boolean }
): string {
  const template = document.createElement('template')
  template.innerHTML = html

  if (scene === 'post-preview' || scene === 'share-card') {
    template.content
      .querySelectorAll('img, video, oembed, table, figure, picture, audio, source, track')
      .forEach(el => el.remove())
    if (!options?.skipTagNormalize) {
      normalizePairedTagsInDom(template.content)
    }
  }

  if (scene === 'article-detail') {
    hardenImages(template.content)
    hardenVideos(template.content)
    hardenOembeds(template.content)
  }

  hardenAnchors(template.content)
  return template.innerHTML
}

/**
 * 按场景净化社区 HTML。任何 v-html / CKEditor 只读回显的用户内容必须经此函数。
 * options.skipTagNormalize：编辑器回填时跳过预览标签归一，保留 strong/em 等格式。
 */
export function sanitizeCommunityHtml(
  html: string,
  scene: CommunityHtmlScene,
  options?: { skipTagNormalize?: boolean }
): string {
  if (!html || typeof html !== 'string') return ''
  if (typeof document === 'undefined') return ''

  const config = getSanitizeConfig(scene)
  const firstPass = DOMPurify.sanitize(html, config) as string
  const afterDom = applyPostSanitizeDomPass(firstPass, scene, options)

  // 字符串/DOM 变换后必须二次净化，再补一遍外链与图片属性
  const secondPass = DOMPurify.sanitize(afterDom, config) as string
  const template = document.createElement('template')
  template.innerHTML = secondPass
  if (scene === 'article-detail') {
    hardenImages(template.content)
    hardenVideos(template.content)
    hardenOembeds(template.content)
  }
  hardenAnchors(template.content)
  return template.innerHTML
}
