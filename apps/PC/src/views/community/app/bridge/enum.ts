export enum ReceiveEventType {
  COMMUNITY_INIT_INFO = 'community_init_info',
  COMMUNITY_CLEAR_INFO = 'community_clear_info'
}

export enum PostEventType {
  COMMUNITY_READY = 'community_ready',
  COMMUNITY_NAVIGATE_BACK = 'community_navigate_back',
  COMMUNITY_NAVIGATE_LOGIN = 'community_navigate_login',
  COMMUNITY_NAVIGATE_TOKEN = 'community_navigate_token',
  COMMUNITY_NAVIGATE_TOPIC = 'community_navigate_topic',
  COMMUNITY_NAVIGATE_POST_DETAIL = 'community_navigate_post_detail',
  COMMUNITY_POST_SUCCESS = 'community_post_success'
}

/** 与 mobile WebView 组件注入消息的 CustomEvent 名称保持一致 */
export const WEBVIEW_MESSAGE_EVENT = '__VALULU_WEBVIEW_MESSAGE__'
