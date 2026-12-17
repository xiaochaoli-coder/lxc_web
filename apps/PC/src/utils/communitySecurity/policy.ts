import type { Config } from 'dompurify'

/** 社区用户 HTML 渲染场景；禁止无场景的「万能净化」 */
export type CommunityHtmlScene
  = | 'comment'
    | 'post-preview'
    | 'article-detail'
    | 'share-card'
    | 'product-markdown'

export type CommunityResourceType = 'image' | 'video' | 'frame'

/** 被拦截的媒体资源占位（透明 1x1 GIF）；不回退为原始恶意 URL */
export const BLOCKED_MEDIA_PLACEHOLDER
  = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=='

/** 精确主机名白名单：必须同时匹配资源类型 */
const IMAGE_HOST_ALLOWLIST = new Set([
  'static.valuescan.io',
  'valuescanprod.oss-cn-hongkong.aliyuncs.com',
  'images.gitbook.com'
])

const VIDEO_HOST_ALLOWLIST = new Set([
  'static.valuescan.io',
  'valuescanprod.oss-cn-hongkong.aliyuncs.com'
])

const FORBID_TAGS = [
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'svg',
  'math',
  'form',
  'input',
  'button',
  'textarea',
  'select',
  'option',
  'base',
  'meta',
  'link',
  'audio',
  'source',
  'track'
] as const

/** 预览/评论等：正文内禁止 video；文章详情允许受控 video（CKEditor MediaEmbed） */
const FORBID_TAGS_WITH_VIDEO = [...FORBID_TAGS, 'video'] as const

/** 帖子预览 / 分享卡：不允许正文内媒体与表格 */
const PREVIEW_FORBID_TAGS = [
  ...FORBID_TAGS_WITH_VIDEO,
  'img',
  'picture',
  'figure',
  'figcaption',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'td',
  'th',
  'caption',
  'colgroup',
  'col'
] as const

const COMMENT_CONFIG: Config = {
  ALLOW_DATA_ATTR: false,
  ALLOWED_TAGS: ['p', 'br', 'strong', 'b', 'em', 'i'],
  ALLOWED_ATTR: [],
  FORBID_TAGS: [...FORBID_TAGS_WITH_VIDEO, 'a', 'img', 'span', 'div', 'ul', 'ol', 'li', 'h1', 'h2', 'h3'],
  FORBID_ATTR: ['style', 'srcdoc']
}

const PREVIEW_CONFIG: Config = {
  ALLOW_DATA_ATTR: false,
  ALLOWED_TAGS: [
    'p',
    'br',
    'div',
    'span',
    'h1',
    'h2',
    'h3',
    'blockquote',
    'strong',
    'b',
    'em',
    'i',
    'u',
    's',
    'ul',
    'ol',
    'li',
    'a'
  ],
  ALLOWED_ATTR: ['class', 'href', 'title', 'data-coin-id', 'data-topic-key'],
  FORBID_TAGS: [...PREVIEW_FORBID_TAGS],
  FORBID_ATTR: ['style', 'srcdoc']
}

const ARTICLE_CONFIG: Config = {
  ALLOW_DATA_ATTR: false,
  ALLOWED_TAGS: [
    'p',
    'br',
    'div',
    'span',
    'h1',
    'h2',
    'h3',
    'blockquote',
    'strong',
    'b',
    'em',
    'i',
    'u',
    's',
    'ul',
    'ol',
    'li',
    'a',
    'figure',
    'figcaption',
    'img',
    'video',
    // CKEditor MediaEmbed 存盘形态；只读回显前需保留，由编辑器再转成 video
    'oembed',
    'table',
    'thead',
    'tbody',
    'tr',
    'th',
    'td'
  ],
  ALLOWED_ATTR: [
    'class',
    'href',
    'title',
    'src',
    'url',
    'alt',
    'width',
    'height',
    'colspan',
    'rowspan',
    'controls',
    'controlslist',
    'disablepictureinpicture',
    'data-coin-id',
    'data-topic-key'
  ],
  FORBID_TAGS: [...FORBID_TAGS],
  FORBID_ATTR: ['style', 'srcdoc']
}

/** 产品内置 Markdown：比文章更窄，不含用户提及属性 */
const PRODUCT_MARKDOWN_CONFIG: Config = {
  ALLOW_DATA_ATTR: false,
  ALLOWED_TAGS: [
    'p',
    'br',
    'div',
    'span',
    'h1',
    'h2',
    'h3',
    'h4',
    'blockquote',
    'strong',
    'b',
    'em',
    'i',
    'u',
    's',
    'ul',
    'ol',
    'li',
    'a',
    'code',
    'pre',
    'hr'
  ],
  ALLOWED_ATTR: ['class', 'href', 'title'],
  FORBID_TAGS: [...FORBID_TAGS_WITH_VIDEO, 'img', 'table'],
  FORBID_ATTR: ['style', 'srcdoc']
}

const SCENE_CONFIG: Record<CommunityHtmlScene, Config> = {
  'comment': COMMENT_CONFIG,
  'post-preview': PREVIEW_CONFIG,
  'share-card': PREVIEW_CONFIG,
  'article-detail': ARTICLE_CONFIG,
  'product-markdown': PRODUCT_MARKDOWN_CONFIG
}

export function getSanitizeConfig(scene: CommunityHtmlScene): Config {
  return SCENE_CONFIG[scene]
}

export function getAllowedHosts(resourceType: CommunityResourceType): ReadonlySet<string> {
  if (resourceType === 'image') return IMAGE_HOST_ALLOWLIST
  if (resourceType === 'video') return VIDEO_HOST_ALLOWLIST
  return new Set()
}

/** HTML 块级元素，用于帖子预览标签归一 */
export const BLOCK_LEVEL_HTML_TAGS = new Set([
  'address',
  'article',
  'aside',
  'blockquote',
  'canvas',
  'dd',
  'details',
  'dialog',
  'div',
  'dl',
  'dt',
  'fieldset',
  'figcaption',
  'figure',
  'footer',
  'form',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'header',
  'hgroup',
  'hr',
  'li',
  'main',
  'nav',
  'noscript',
  'ol',
  'p',
  'pre',
  'search',
  'section',
  'summary',
  'table',
  'tbody',
  'td',
  'tfoot',
  'th',
  'thead',
  'tr',
  'ul',
  'video'
])
