import { VALUE_CLAW_SESSION_TITLE_MAX } from '../config'

/** 首条用户消息截断后作为会话标题 */
export function buildSessionTitleFromMessage(message: string): string {
  return message.trim().slice(0, VALUE_CLAW_SESSION_TITLE_MAX)
}
