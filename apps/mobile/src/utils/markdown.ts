import type { Tokens } from '@/uni_modules/dh-marked'
import { Marked } from '@/uni_modules/dh-marked'
import { isApp, isH5 } from '@/utils/platform'

const BAD_PROTOCOL_RE = /^(?:vbscript|javascript|file|data):/i
const SAFE_LINK_PROTOCOL_RE = /^(?:https?|mailto|ftp):/i
const SAFE_IMAGE_PROTOCOL_RE = /^https?:/i

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function isRelativeUrl(url: string): boolean {
  return url.startsWith('/')
    || url.startsWith('./')
    || url.startsWith('../')
    || url.startsWith('#')
}

function normalizeSafeLink(rawUrl: string | undefined | null): string {
  const url = rawUrl?.trim() ?? ''
  if (!url.length)
    return ''
  const normalized = url.toLowerCase()
  if (BAD_PROTOCOL_RE.test(normalized))
    return ''
  if (SAFE_LINK_PROTOCOL_RE.test(normalized) || isRelativeUrl(normalized))
    return url
  return ''
}

function normalizeSafeImage(rawUrl: string | undefined | null): string {
  const url = rawUrl?.trim() ?? ''
  if (!url.length)
    return ''
  const normalized = url.toLowerCase()
  if (BAD_PROTOCOL_RE.test(normalized))
    return ''
  if (SAFE_IMAGE_PROTOCOL_RE.test(normalized) || isRelativeUrl(normalized))
    return url
  return ''
}

const markdownRenderer = new Marked({
  breaks: true,
  gfm: true,
  silent: true
})

markdownRenderer.use({
  renderer: {
    html(token: Tokens.HTML) {
      return escapeHtml(token.text)
    },
    link(token: Tokens.Link) {
      const text = this.parser.parseInline(token.tokens)
      const href = normalizeSafeLink(token.href)
      if (!href.length)
        return text
      const title = token.title ? ` title="${escapeHtml(token.title)}"` : ''
      return `<a href="${escapeHtml(href)}"${title}>${text}</a>`
    },
    image(token: Tokens.Image) {
      const src = normalizeSafeImage(token.href)
      if (!src.length)
        return escapeHtml(token.text ?? '')
      const alt = escapeHtml(token.text ?? '')
      const title = token.title ? ` title="${escapeHtml(token.title)}"` : ''
      return `<img src="${escapeHtml(src)}" alt="${alt}"${title} style="max-width:100%;border-radius:8rpx;" />`
    }
  }
})

export function renderMarkdownToHtml(markdown: string): string {
  const source = markdown.trim()
  if (!source.length)
    return ''
  return String(markdownRenderer.parse(source)).trim()
}

export function resolveStaticAssetUrl(path: string) {
  const normalized = path.startsWith('/') ? path : `/${path}`
  if (!isH5)
    return normalized

  const base = import.meta.env.BASE_URL || '/'
  if (base === './' || base.startsWith('./') || base.startsWith('../'))
    return `${base}${normalized.slice(1)}`

  const prefix = base.endsWith('/') ? base : `${base}/`
  return `${prefix}${normalized.slice(1)}`
}

function readAppStaticText(path: string) {
  const normalized = path.startsWith('/') ? path.slice(1) : path
  const localPath = `_www/${normalized}`

  return new Promise<string>((resolve, reject) => {
    if (typeof plus === 'undefined') {
      reject(new Error('plus runtime unavailable'))
      return
    }

    plus.io.resolveLocalFileSystemURL(
      localPath,
      entry => {
        entry.file(
          file => {
            const reader = new plus.io.FileReader()
            reader.onload = () => resolve(String(reader.result ?? ''))
            reader.onerror = () => reject(new Error('Read markdown failed'))
            reader.readAsText(file, 'utf-8')
          },
          () => reject(new Error('Open markdown file failed'))
        )
      },
      () => reject(new Error(`Resolve markdown path failed: ${localPath}`))
    )
  })
}

function requestStaticMarkdown(path: string) {
  const url = resolveStaticAssetUrl(path)

  return new Promise<string>((resolve, reject) => {
    uni.request({
      url,
      method: 'GET',
      responseType: 'text',
      dataType: 'text',
      success(res) {
        if (res.statusCode && res.statusCode >= 400) {
          reject(new Error(`Failed to load markdown: ${url}`))
          return
        }
        if (typeof res.data === 'string') {
          resolve(res.data)
          return
        }
        reject(new Error('Invalid markdown response'))
      },
      fail(err) {
        reject(err instanceof Error ? err : new Error(String(err)))
      }
    })
  })
}

export async function loadStaticMarkdown(path: string) {
  try {
    return await requestStaticMarkdown(path)
  } catch (error) {
    if (!isApp)
      throw error
    return readAppStaticText(path)
  }
}
