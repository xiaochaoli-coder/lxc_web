/**
 * AIChatDialog 模块入口（barrel）。
 * 对外提供默认可拖拽/缩放的智能客服弹窗组件，以及 `ChatMessage` 等类型，便于 `import '@/layouts/components/AIChatDialog'` 统一引用。
 */
export { default } from './index.vue'
export { default as AIChatDialog } from './index.vue'
export type { ChatMessage, CustomerChatSessionResult, ResizeDir } from './types'
export type { CustomerConversationListItem } from '@/apis/customerChat'
