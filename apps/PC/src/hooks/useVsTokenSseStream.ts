import type { MaybeRefOrGetter } from 'vue'
import { StorageKeyType } from '@valulu/enums'
import { MessagePlugin } from 'tdesign-vue-next'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import { showLoginDialog, showUpgradeDialog } from '@/utils/alova'
import { analytics } from '@/utils/analytics'
import { fetchSse, SseAbortError, SseHttpError, SseJsonError } from '@/utils/sse/fetchSse'
import { getStreamHttpBaseUrl } from '@/utils/sse/streamHttpBase'
import { VLocalStorage } from '@/utils/storage'

export type VsTokenSseKind = 'token-analysis' | 'strategy' | 'interpretation'

export type VsTokenSseStatus
  = | 'idle'
    | 'loading'
    | 'streaming'
    | 'success'
    | 'empty'
    | 'error'
    | 'network-error'
    | 'permission-denied'

export type VsTokenKlineBucket = '1s' | '30s' | '1m' | '3m' | '5m' | '15m' | '30m' | '1h' | '2h' | '4h' | '8h' | '12h' | '1d' | '3d' | '1w' | '1_m'

export interface UseVsTokenSseStreamOptions {
  kind: VsTokenSseKind
  vsTokenId: MaybeRefOrGetter<number | string | undefined | null>
  /** 代币数据分析可选周期，默认 1h */
  klineBucket?: MaybeRefOrGetter<VsTokenKlineBucket | undefined>
  /** 组件挂载后自动连接，默认 true */
  immediate?: boolean
}

/** 业务错误后建议至少间隔 5 秒再重试（服务端 ERROR 状态短暂保留） */
const RETRY_COOLDOWN_MS = 5_000
/** 点击刷新 / 切菜单：距上次成功更新不足此时长则跳过重拉（5 分钟） */
const FRESH_WITHIN_MS = 5 * 60_000
/** 本地兜底超时：心跳 15s，整体任务上限约 240s，取 255s */
const LOCAL_TIMEOUT_MS = 255_000

/** C 端统一无权限码 */
const NO_PERMISSION_CODE = 4403

const ERROR_EVENT_NAME: Record<VsTokenSseKind, string> = {
  'token-analysis': 'token-analysis-error',
  'strategy': 'strategy-error',
  'interpretation': 'interpretation-error'
}

/** 信号解读：未在榜时服务端返回的本地化固定文案 */
const INTERPRETATION_NO_RESULT: Record<string, string> = {
  'zh-CN': '无结果',
  'zh-TW': '無結果',
  'en-US': 'No results',
  'vi-VN': 'Không có kết quả'
}

function toNumberId(value: number | string | undefined | null) {
  if (value == null || value === '')
    return undefined
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : undefined
}

function buildUrl(
  kind: VsTokenSseKind,
  language: string,
  vsTokenId: number,
  klineBucket?: VsTokenKlineBucket
) {
  const base = getStreamHttpBaseUrl()
  if (!base)
    throw new Error('VITE_STREAM_WS_URL is empty')

  if (kind === 'strategy')
    return `${base}/vs-token/strategy/${language}/${vsTokenId}`

  if (kind === 'interpretation')
    return `${base}/vs-token/interpretation/${language}/${vsTokenId}`

  const bucket = klineBucket || '1h'
  const query = new URLSearchParams({ klineBucket: bucket })
  return `${base}/vs-token/token-analysis/${language}/${vsTokenId}?${query.toString()}`
}

function parseMessagePayload(data: string) {
  try {
    const json = JSON.parse(data) as { message?: unknown, code?: unknown }
    return {
      message: typeof json.message === 'string' ? json.message : '',
      code: typeof json.code === 'string' ? json.code : undefined
    }
  } catch {
    return { message: '', code: undefined as string | undefined }
  }
}

function isInterpretationNoResult(language: string, message: string) {
  const expected = INTERPRETATION_NO_RESULT[language] || INTERPRETATION_NO_RESULT['zh-CN']
  return message === expected
}

/**
 * VsToken 代币数据分析 / 策略分析 / 信号解读 SSE。
 * - Header 使用 `jwt-token`（不可用原生 EventSource）
 * - 业务错误事件不自动重连；网络/业务失败丢弃本次部分正文
 * - Token / 语言切换时取消旧连接
 */
export function useVsTokenSseStream(options: UseVsTokenSseStreamOptions) {
  const appStore = useAppStore()

  const content = ref('')
  const status = ref<VsTokenSseStatus>('idle')
  const errorMessage = ref<string | null>(null)
  const errorCode = ref<string | null>(null)
  const canRetry = ref(true)
  /** 最近一次成功拿到结果（含 empty）的时间戳 */
  const updatedAt = ref<number | null>(null)

  let abortController: AbortController | null = null
  let localTimeoutTimer: ReturnType<typeof setTimeout> | null = null
  let retryCooldownTimer: ReturnType<typeof setTimeout> | null = null
  let sessionStartedAt = 0
  let requestSeq = 0

  const vsTokenId = computed(() => toNumberId(toValue(options.vsTokenId)))
  const klineBucket = computed(() => toValue(options.klineBucket) || '1h')
  const language = computed(() => String(appStore.locale || 'zh-CN'))

  const loading = computed(() => status.value === 'loading' || status.value === 'streaming')
  const hasContent = computed(() => content.value.length > 0)

  function clearLocalTimeout() {
    if (localTimeoutTimer) {
      clearTimeout(localTimeoutTimer)
      localTimeoutTimer = null
    }
  }

  function stop() {
    clearLocalTimeout()
    abortController?.abort()
    abortController = null
  }

  function resetBuffer() {
    content.value = ''
    errorMessage.value = null
    errorCode.value = null
  }

  function startRetryCooldown() {
    canRetry.value = false
    if (retryCooldownTimer)
      clearTimeout(retryCooldownTimer)
    retryCooldownTimer = setTimeout(() => {
      canRetry.value = true
      retryCooldownTimer = null
    }, RETRY_COOLDOWN_MS)
  }

  function trackError(code: string | null) {
    analytics.track('vs_token_sse_error', {
      kind: options.kind,
      language: language.value,
      vs_token_id: vsTokenId.value,
      error_code: code,
      wait_ms: Date.now() - sessionStartedAt
    })
  }

  function failBusiness(message: string, code?: string) {
    resetBuffer()
    status.value = 'error'
    errorMessage.value = message
    errorCode.value = code || null
    startRetryCooldown()
    trackError(code || null)
  }

  function failNetwork(message: string) {
    resetBuffer()
    status.value = 'network-error'
    errorMessage.value = message
    errorCode.value = null
    startRetryCooldown()
    trackError('NETWORK_ERROR')
  }

  function failPermission(message: string, meta?: { reqId?: string, userRole?: string }) {
    resetBuffer()
    status.value = 'permission-denied'
    errorMessage.value = message
    errorCode.value = String(NO_PERMISSION_CODE)
    canRetry.value = false
    trackError(String(NO_PERMISSION_CODE))
    analytics.track('vs_token_sse_permission_denied', {
      kind: options.kind,
      language: language.value,
      vs_token_id: vsTokenId.value,
      req_id: meta?.reqId,
      user_role: meta?.userRole
    })
    showUpgradeDialog(message)
  }

  async function connect() {
    const id = vsTokenId.value
    if (!id)
      return

    stop()
    const seq = ++requestSeq
    sessionStartedAt = Date.now()
    resetBuffer()
    status.value = 'loading'

    const controller = new AbortController()
    abortController = controller

    localTimeoutTimer = setTimeout(() => {
      if (seq !== requestSeq)
        return
      controller.abort()
      failNetwork($t('token.aiStreamLocalTimeout'))
    }, LOCAL_TIMEOUT_MS)

    let businessError = false
    let emptyResult = false

    try {
      const url = buildUrl(options.kind, language.value, id, klineBucket.value)
      const token = VLocalStorage.get(StorageKeyType.ACCOUNT_TOKEN) || ''

      await fetchSse({
        url,
        signal: controller.signal,
        headers: {
          'jwt-token': String(token)
        },
        onEvent(event) {
          if (seq !== requestSeq || businessError)
            return

          const errorEventName = ERROR_EVENT_NAME[options.kind]
          if (event.event === errorEventName) {
            businessError = true
            const payload = parseMessagePayload(event.data)
            failBusiness(
              payload.message || $t('token.aiStreamFailed'),
              payload.code
            )
            return
          }

          // 默认 message：追加正文
          if (event.event === 'message') {
            const payload = parseMessagePayload(event.data)
            if (!payload.message)
              return

            // 信号解读：未在榜固定文案 → empty，不追加、不重试
            if (
              options.kind === 'interpretation'
              && isInterpretationNoResult(language.value, payload.message)
            ) {
              emptyResult = true
              return
            }

            content.value += payload.message
            if (status.value === 'loading')
              status.value = 'streaming'
          }
        }
      })

      if (seq !== requestSeq)
        return

      clearLocalTimeout()

      if (businessError)
        return

      if (emptyResult) {
        resetBuffer()
        status.value = 'empty'
        updatedAt.value = Date.now()
        return
      }

      // 正常 EOF：未收到业务错误事件则视为成功
      status.value = 'success'
      updatedAt.value = Date.now()
    } catch (err) {
      if (seq !== requestSeq)
        return

      clearLocalTimeout()

      if (err instanceof SseAbortError) {
        // 主动取消（切页/切币）不落错误态
        status.value = 'idle'
        return
      }

      if (businessError)
        return

      if (err instanceof SseJsonError) {
        if (err.code === NO_PERMISSION_CODE) {
          failPermission(err.msg, { reqId: err.reqId, userRole: err.userRole })
          return
        }
        failNetwork(err.msg || $t('token.aiStreamFailed'))
        return
      }

      if (err instanceof SseHttpError) {
        if (err.status === 401) {
          resetBuffer()
          status.value = 'error'
          errorMessage.value = err.message
          canRetry.value = false
          showLoginDialog()
          trackError('HTTP_401')
          return
        }
        failNetwork(err.message)
        return
      }

      const message = err instanceof Error ? err.message : $t('token.aiStreamNetworkError')
      failNetwork(message)
    } finally {
      if (abortController === controller)
        abortController = null
      clearLocalTimeout()
    }
  }

  function retry() {
    if (!canRetry.value)
      return
    void connect()
  }

  /**
   * 距上次成功更新不足 5 分钟则跳过重拉（仅 success / empty）。
   * @param notifyIfFresh 为 true 时（点击刷新）弹出「当前数据已是最新」
   */
  function refreshIfStale(options?: { notifyIfFresh?: boolean }) {
    const notifyIfFresh = options?.notifyIfFresh === true
    const hasFreshResult = (
      status.value === 'success'
      || status.value === 'empty'
    )
    && updatedAt.value != null
    && Date.now() - updatedAt.value < FRESH_WITHIN_MS

    if (hasFreshResult) {
      if (notifyIfFresh)
        MessagePlugin.info($t('token.aiStreamDataIsLatest')).then()
      return false
    }
    void connect()
    return true
  }

  /** 切菜单：仅在当前无可展示结果时才重拉（不做 5 分钟新鲜度判断） */
  function ensureLoaded() {
    if (
      status.value === 'success'
      || status.value === 'empty'
      || status.value === 'permission-denied'
      || status.value === 'loading'
      || status.value === 'streaming'
    ) {
      return false
    }

    void connect()
    return true
  }

  watch(
    [vsTokenId, language, klineBucket],
    ([id]) => {
      if (!id) {
        stop()
        resetBuffer()
        updatedAt.value = null
        status.value = 'idle'
        return
      }
      // Token / 语言 / K 线周期变化：强制重拉，不受 5 分钟新鲜度限制
      updatedAt.value = null
      void connect()
    },
    { immediate: options.immediate !== false }
  )

  onBeforeUnmount(() => {
    stop()
    if (retryCooldownTimer)
      clearTimeout(retryCooldownTimer)
  })

  return {
    content,
    status,
    loading,
    hasContent,
    errorMessage,
    errorCode,
    canRetry,
    updatedAt,
    connect,
    retry,
    refreshIfStale,
    ensureLoaded,
    stop
  }
}
