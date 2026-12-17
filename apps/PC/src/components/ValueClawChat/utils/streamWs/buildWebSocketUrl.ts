import { StorageKeyType } from '@valulu/enums'
import { VLocalStorage } from '@/utils/storage'
import { logValueClawStreamWs, maskAccessTokenForLog } from './wsLog'

/**
 * 末端路径：`…/ws/valueclaw?accessToken=`。
 * - 完整基址：`VITE_STREAM_WS_URL` 为 `ws://` / `wss://`（上线与预发）。
 * - 同源 path：以 `/` 开头（如 `/stream`），则拼成 `ws(s)://当前页面 host + path`。
 */
export function buildValueClawWebSocketUrl(): string | null {
  const tokenRaw = VLocalStorage.get(StorageKeyType.ACCOUNT_TOKEN) ?? ''
  const token = tokenRaw.trim()
  if (!token) {
    logValueClawStreamWs('skip connect: missing access token')
    return null
  }

  const raw = String(import.meta.env.VITE_STREAM_WS_URL ?? '').trim().replace(/\/+$/, '')
  if (!raw) {
    logValueClawStreamWs('skip connect: VITE_STREAM_WS_URL empty')
    return null
  }

  let base: string
  if (/^wss?:\/\//i.test(raw)) {
    base = raw
  } else if (raw.startsWith('/')) {
    if (typeof location === 'undefined')
      return null
    const wsProto = location.protocol === 'https:' ? 'wss:' : 'ws:'
    base = `${wsProto}//${location.host}${raw}`
  } else {
    logValueClawStreamWs('skip connect: invalid VITE_STREAM_WS_URL', raw)
    return null
  }

  const url = `${base}/ws/valueclaw?accessToken=${encodeURIComponent(token)}`
  logValueClawStreamWs(`${base}/ws/valueclaw?accessToken=${maskAccessTokenForLog(token)}`)
  return url
}
