/** 嵌入页监听 App 消息时使用的 CustomEvent 名称 */
export const WEBVIEW_MESSAGE_EVENT = '__VALULU_WEBVIEW_MESSAGE__'

export interface WebViewProgressStyles {
  color?: string
}

export interface WebViewStyles {
  progress?: WebViewProgressStyles | boolean
  width?: string
  height?: string
}

/** uni-app web-view @message / @onPostMessage 回调结构（detail.data 一般为数组） */
export interface WebViewMessageEvent<T = unknown> {
  detail: {
    data: T[]
  }
}

export interface WebViewExpose {
  /** 向嵌入网页发送消息，嵌入页需监听 CustomEvent 或 window.__onUniAppMessage */
  postMessage: (data: unknown) => boolean
  /** 在嵌入网页中执行 JS（App 端） */
  evalJS: (script: string) => boolean
}

export interface WebviewEvalContext {
  evalJS: (script: string) => void
}

export interface AppPageInstance {
  $getAppWebview?: () => {
    children?: () => WebviewEvalContext[]
  }
}

export type UniWithWebviewContext = typeof uni & {
  createWebviewContext?: (id: string, component?: unknown) => WebviewEvalContext
}
