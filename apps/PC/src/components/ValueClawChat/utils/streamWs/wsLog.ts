import { VALUE_CLAW_STREAM_WS_DEBUG } from '../../config'

const LOG_PREFIX = '[valueclaw-stream-ws]'

export function logValueClawStreamWs(...args: unknown[]) {
  if (!VALUE_CLAW_STREAM_WS_DEBUG)
    return
  console.warn(LOG_PREFIX, ...args)
}

export function logValueClawStreamWsError(...args: unknown[]) {
  if (!VALUE_CLAW_STREAM_WS_DEBUG)
    return
  console.error(LOG_PREFIX, ...args)
}

/** 日志用 token 脱敏 */
export function maskAccessTokenForLog(token: string): string {
  const trimmed = token.trim()
  if (!trimmed.length)
    return '(missing)'
  if (trimmed.length <= 8)
    return '***'
  return `${trimmed.slice(0, 4)}…${trimmed.slice(-4)}`
}
