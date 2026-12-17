<script setup lang="ts">
import type {
  AppPageInstance,
  UniWithWebviewContext,
  WebviewEvalContext,
  WebViewMessageEvent,
  WebViewStyles
} from './types'
import { WEBVIEW_MESSAGE_EVENT } from './types'

defineOptions({
  name: 'WebView',
  inheritAttrs: true
})

const props = withDefaults(
  defineProps<{
    src?: string
    /** H5：iframe allow 特征策略 */
    allow?: string
    /** H5：iframe sandbox 限制 */
    sandbox?: string
    /** 是否铺满整个页面，默认 true */
    fullscreen?: boolean
    /** App-vue：webview 样式 */
    webviewStyles?: WebViewStyles
    /** App-vue：是否自动更新页面标题，默认 true */
    updateTitle?: boolean
  }>(),
  {
    fullscreen: true,
    updateTitle: true
  }
)

const emit = defineEmits<{
  /** 嵌入网页 uni.postMessage / window.postMessage 时触发 */
  message: [event: WebViewMessageEvent]
  load: [event: unknown]
  error: [event: unknown]
}>()

let webViewInstanceCounter = 0
const webViewId = `valulu-webview-${++webViewInstanceCounter}`

const webViewRef = useTemplateRef<WebviewEvalContext>('webview')
const instance = getCurrentInstance()
const webviewContext = shallowRef<WebviewEvalContext | null>(null)
const h5IframeWindow = shallowRef<Window | null>(null)

function isH5Platform() {
  return uni.getSystemInfoSync().uniPlatform === 'web'
}

function getH5Iframe() {
  if (typeof document === 'undefined') return null
  const el = document.getElementById(webViewId)
  if (!el) return null
  if (el.tagName === 'IFRAME') return el as HTMLIFrameElement
  return el.querySelector('iframe') as HTMLIFrameElement | null
}

function handleWindowMessage(event: MessageEvent) {
  if (h5IframeWindow.value && event.source !== h5IframeWindow.value) return
  emit('message', { detail: { data: [event.data] } })
}

function getCurrentPageInstance(): AppPageInstance | undefined {
  const pages = getCurrentPages()
  if (!pages.length) return undefined
  return pages[pages.length - 1] as AppPageInstance
}

function ensureWebviewContext(): WebviewEvalContext | null {
  if (webviewContext.value) return webviewContext.value

  const createContext = (uni as UniWithWebviewContext).createWebviewContext
  if (!createContext || !instance) return null

  webviewContext.value = createContext(webViewId, instance)
  return webviewContext.value
}

function getNativeChildWebview(): WebviewEvalContext | null {
  const page = getCurrentPageInstance()
  const children = page?.$getAppWebview?.().children?.()
  if (!children?.length) return null
  return children[0] as WebviewEvalContext
}

function buildPostMessageScript(data: unknown) {
  const payload = JSON.stringify(data)
  return `(function(){var d=${payload};window.dispatchEvent(new CustomEvent('${WEBVIEW_MESSAGE_EVENT}',{detail:d}));if(typeof window.__onUniAppMessage==='function')window.__onUniAppMessage(d);})()`
}

function runEvalJS(script: string): boolean {
  const context = ensureWebviewContext()
  if (context?.evalJS) {
    context.evalJS(script)
    return true
  }

  const childWebview = getNativeChildWebview()
  if (childWebview?.evalJS) {
    childWebview.evalJS(script)
    return true
  }

  if (webViewRef.value?.evalJS) {
    webViewRef.value.evalJS(script)
    return true
  }

  return false
}

function postMessageToH5Iframe(data: unknown): boolean {
  const iframe = getH5Iframe()
  if (!iframe?.contentWindow) return false
  iframe.contentWindow.postMessage(data, '*')
  return true
}

function postMessage(data: unknown): boolean {
  if (isH5Platform()) {
    return postMessageToH5Iframe(data)
  }

  return runEvalJS(buildPostMessageScript(data))
}

function evalJS(script: string): boolean {
  return runEvalJS(script)
}

function handleMessage(event: WebViewMessageEvent) {
  emit('message', event)
}

function handlePostMessage(event: WebViewMessageEvent) {
  emit('message', event)
}

function handleLoad(event: unknown) {
  if (isH5Platform()) {
    nextTick(() => {
      h5IframeWindow.value = getH5Iframe()?.contentWindow ?? null
    })
  } else {
    ensureWebviewContext()
  }
  emit('load', event)
}

function handleError(event: unknown) {
  emit('error', event)
}

onReady(() => {
  if (!isH5Platform()) {
    ensureWebviewContext()
  }
})

onMounted(() => {
  if (!isH5Platform()) return
  window.addEventListener('message', handleWindowMessage)
})

onUnmounted(() => {
  if (!isH5Platform()) return
  window.removeEventListener('message', handleWindowMessage)
})

defineExpose({
  postMessage,
  evalJS
})
</script>

<template>
  <web-view
    :id="webViewId"
    ref="webview"
    :src="props.src"
    :allow="props.allow"
    :sandbox="props.sandbox"
    :fullscreen="props.fullscreen"
    :webview-styles="props.webviewStyles"
    :update-title="props.updateTitle"
    @message="handleMessage"
    @on-post-message="handlePostMessage"
    @load="handleLoad"
    @error="handleError"
  />
</template>
