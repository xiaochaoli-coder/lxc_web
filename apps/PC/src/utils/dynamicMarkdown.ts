import type { Component, VNode } from 'vue'
import { isVNode, markRaw } from 'vue'
import { renderMarkdownToHtml } from './markdownBubble'

const PLACEHOLDER_SPLIT_RE = /({{[^}]+}})/g
const PLACEHOLDER_MATCH_RE = /^{{([^{}]+)}}$/

export interface DynamicMarkdownComponentPayload {
  __dynamicComponent: true
  component: Component
  props?: Record<string, unknown>
  inline?: boolean
}

export interface DynamicMarkdownHtmlPayload {
  __dynamicHtml: true
  html: string
  inline?: boolean
}

export interface DynamicMarkdownHtmlChunk {
  type: 'html'
  html: string
  inline?: boolean
}

export interface DynamicMarkdownComponentChunk {
  type: 'component'
  component: Component
  props?: Record<string, unknown>
  inline?: boolean
}

export type DynamicMarkdownChunk = DynamicMarkdownHtmlChunk | DynamicMarkdownComponentChunk

export type DynamicMarkdownValue = string | number | boolean | VNode | DynamicMarkdownComponentPayload | DynamicMarkdownHtmlPayload | null | undefined
export type DynamicMarkdownStrategyMap = Record<string, () => DynamicMarkdownValue>

const DYNAMIC_SLOT_TOKEN_PREFIX = '__DYNAMIC_SLOT_'
const DYNAMIC_SLOT_TOKEN_SUFFIX = '__'
const DYNAMIC_SLOT_TOKEN_RE = /(__DYNAMIC_SLOT_[A-Z0-9_]+__)/g
const INLINE_HTML_TOKEN_PREFIX = '__INLINE_HTML_SLOT_'
const INLINE_HTML_TOKEN_SUFFIX = '__'
const INLINE_HTML_TOKEN_RE = /__INLINE_HTML_SLOT_\d+__/g

export function dynamicComponent(component: Component, props?: Record<string, unknown>, inline?: boolean): DynamicMarkdownComponentPayload {
  return {
    __dynamicComponent: true,
    component,
    props,
    inline
  }
}

export function dynamicHtml(html: string, inline = true): DynamicMarkdownHtmlPayload {
  return {
    __dynamicHtml: true,
    html,
    inline
  }
}

function normalizeDynamicValue(value: DynamicMarkdownValue): DynamicMarkdownChunk | string | null {
  if (value === null || value === undefined)
    return null

  if (isDynamicComponentPayload(value)) {
    return {
      type: 'component',
      component: markRaw(value.component),
      props: value.props,
      inline: value.inline
    }
  }

  if (isVNode(value)) {
    return {
      type: 'component',
      component: markRaw(() => value)
    }
  }

  if (isDynamicHtmlPayload(value)) {
    return {
      type: 'html',
      html: value.html,
      inline: value.inline
    }
  }

  // Primitive values are injected inline to preserve markdown structure.
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean')
    return String(value)

  return {
    type: 'html',
    html: String(value),
    inline: true
  }
}

function isDynamicComponentPayload(value: unknown): value is DynamicMarkdownComponentPayload {
  if (!value || typeof value !== 'object')
    return false
  return (value as DynamicMarkdownComponentPayload).__dynamicComponent === true
}

function isDynamicHtmlPayload(value: unknown): value is DynamicMarkdownHtmlPayload {
  if (!value || typeof value !== 'object')
    return false
  return (value as DynamicMarkdownHtmlPayload).__dynamicHtml === true
}

function renderMarkdownChunk(markdown: string): DynamicMarkdownHtmlChunk | null {
  const html = renderMarkdownToHtml(markdown)
  if (!html)
    return null
  return {
    type: 'html',
    html,
    inline: false
  }
}

function renderMarkdownChunkWithInlineHtml(markdown: string, inlineHtmlMap: Map<string, string>): DynamicMarkdownHtmlChunk | null {
  const markdownChunk = renderMarkdownChunk(markdown)
  if (!markdownChunk)
    return null

  if (!inlineHtmlMap.size)
    return markdownChunk

  return {
    ...markdownChunk,
    html: markdownChunk.html.replace(INLINE_HTML_TOKEN_RE, token => inlineHtmlMap.get(token) ?? token)
  }
}

export function buildDynamicMarkdownChunks(markdown: string, strategyMap: DynamicMarkdownStrategyMap = {}): DynamicMarkdownChunk[] {
  if (!markdown)
    return []

  const dynamicSlotMap = new Map<string, DynamicMarkdownChunk>()
  const inlineHtmlMap = new Map<string, string>()
  let tokenIndex = 0
  let inlineHtmlTokenIndex = 0

  const resolvedMarkdown = markdown.replace(PLACEHOLDER_SPLIT_RE, (value: string) => {
    const matchArray = value.match(PLACEHOLDER_MATCH_RE)
    if (!matchArray)
      return value

    const key = matchArray[1].trim()
    const strategy = strategyMap[key]
    if (!strategy)
      return value

    const normalizedValue = normalizeDynamicValue(strategy())
    if (normalizedValue === null)
      return ''

    if (typeof normalizedValue === 'string')
      return normalizedValue

    if (normalizedValue.type === 'html' && normalizedValue.inline) {
      const token = `${INLINE_HTML_TOKEN_PREFIX}${inlineHtmlTokenIndex}${INLINE_HTML_TOKEN_SUFFIX}`
      inlineHtmlTokenIndex += 1
      inlineHtmlMap.set(token, normalizedValue.html)
      return token
    }

    const token = `${DYNAMIC_SLOT_TOKEN_PREFIX}${tokenIndex}${DYNAMIC_SLOT_TOKEN_SUFFIX}`
    tokenIndex += 1
    dynamicSlotMap.set(token, normalizedValue)
    return token
  })

  const templates = resolvedMarkdown.split(DYNAMIC_SLOT_TOKEN_RE).filter(Boolean)
  const result: DynamicMarkdownChunk[] = []

  templates.forEach(value => {
    if (dynamicSlotMap.has(value)) {
      const dynamicChunk = dynamicSlotMap.get(value)
      if (dynamicChunk)
        result.push(dynamicChunk)
      return
    }

    const markdownChunk = renderMarkdownChunkWithInlineHtml(value, inlineHtmlMap)
    if (markdownChunk)
      result.push(markdownChunk)
  })

  return result
}
