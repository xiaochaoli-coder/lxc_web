/**
 * 将 `VITE_STREAM_WS_URL` 转为 HTTP SSE 基址。
 * - `wss://host/stream` → `https://host/stream`
 * - `ws://host/stream` → `http://host/stream`
 * - 相对路径如 `/stream` 原样返回（走 Vite 代理）
 */
export function getStreamHttpBaseUrl() {
  const raw = String(import.meta.env.VITE_STREAM_WS_URL ?? '').trim().replace(/\/+$/, '')
  if (!raw)
    return ''
  if (raw.startsWith('wss://'))
    return `https://${raw.slice('wss://'.length)}`
  if (raw.startsWith('ws://'))
    return `http://${raw.slice('ws://'.length)}`
  return raw
}
