import type { FastApiStatusResult } from '@valulu/api/tradeApi'
import {
  api_confirmFastApiRedirect,
  api_getFastApiStatus,
  api_startFastApi
} from '@valulu/api/tradeApi'
import { FastApiStatus } from '@valulu/enums'
import { useRequest } from 'alova/client'
import { MessagePlugin } from 'tdesign-vue-next'
import { $t } from '@/utils'

export const FAST_API_RESULT_QUERY_KEY = 'fastApiResult'
const FAST_API_API_PATH = '/user/tradeApi/api'
const FAST_API_SERIAL_NO_KEY = 'trade-api-fast-api-serial-no'
const FAST_API_EXPIRE_AT_KEY = 'trade-api-fast-api-expire-at'
const POLL_INTERVAL_MS = 1500
const MAX_POLL_TIMEOUT_MS = 5 * 60 * 1000

export type FastApiResultPageState = 'processing' | 'success' | 'fail' | 'expired' | 'invalid'

function getFastApiRedirectUrl() {
  return `${window.location.origin}${FAST_API_API_PATH}?${FAST_API_RESULT_QUERY_KEY}=1`
}

function saveFastApiSession(serialNo: string, expireAt: number) {
  sessionStorage.setItem(FAST_API_SERIAL_NO_KEY, serialNo)
  sessionStorage.setItem(FAST_API_EXPIRE_AT_KEY, String(expireAt))
}

export function clearFastApiSession() {
  sessionStorage.removeItem(FAST_API_SERIAL_NO_KEY)
  sessionStorage.removeItem(FAST_API_EXPIRE_AT_KEY)
}

function getFastApiSession() {
  const serialNo = sessionStorage.getItem(FAST_API_SERIAL_NO_KEY)
  const expireAtRaw = sessionStorage.getItem(FAST_API_EXPIRE_AT_KEY)
  const expireAt = expireAtRaw ? Number(expireAtRaw) : null
  return { serialNo, expireAt }
}

function isFastApiProcessingStatus(status: string) {
  return status === FastApiStatus.PENDING || status === FastApiStatus.REDIRECT_SUCCESS
}

const fastApiEnabled = ref(true)

export function useFastApiStart() {
  const { loading: fastApiStarting, send: startFastApiSend } = useRequest(
    () => api_startFastApi({ redirectUrl: getFastApiRedirectUrl() }),
    { immediate: false }
  ).onSuccess(({ data }) => {
    saveFastApiSession(data.serialNo, data.expireAt)
    window.location.href = data.authUrl
  }).onError((error: string) => {
    if (typeof error === 'string' && /未开启|not enabled|disabled/i.test(error)) {
      fastApiEnabled.value = false
    }
    MessagePlugin.error(error || $t('common.networkError')).then()
  })

  function startFastApiBind() {
    startFastApiSend()
  }

  return {
    fastApiEnabled,
    fastApiStarting,
    startFastApiBind
  }
}

export function useFastApiResultDialog(options: { onClose?: () => void }) {
  const route = useRoute()
  const router = useRouter()
  const visible = ref(false)
  const pageState = ref<FastApiResultPageState>('processing')
  const statusResult = ref<FastApiStatusResult | null>(null)
  const failReason = ref<string>('')

  let pollTimer: ReturnType<typeof setInterval> | null = null
  let pollStartedAt = 0

  function stopPolling() {
    if (pollTimer) {
      clearInterval(pollTimer)
      pollTimer = null
    }
  }

  function resetState() {
    pageState.value = 'processing'
    statusResult.value = null
    failReason.value = ''
    pollStartedAt = 0
  }

  function clearRedirectQuery() {
    if (route.query[FAST_API_RESULT_QUERY_KEY] || route.query.clientUserId || route.query.sign || route.query.state) {
      router.replace({ path: FAST_API_API_PATH })
    }
  }

  function applyTerminalStatus(result: FastApiStatusResult) {
    statusResult.value = result
    if (result.status === FastApiStatus.SUCCESS) {
      pageState.value = 'success'
      clearFastApiSession()
      stopPolling()
      return
    }
    if (result.status === FastApiStatus.EXPIRED) {
      pageState.value = 'expired'
      failReason.value = result.failReason ?? $t('user.fastApiExpired')
      clearFastApiSession()
      stopPolling()
      return
    }
    if (result.status === FastApiStatus.FAIL) {
      pageState.value = 'fail'
      failReason.value = result.failReason ?? $t('user.fastApiFail')
      clearFastApiSession()
      stopPolling()
    }
  }

  async function pollStatus(serialNo: string, expireAt: number | null) {
    if (expireAt && Date.now() > expireAt) {
      pageState.value = 'expired'
      failReason.value = $t('user.fastApiExpired')
      clearFastApiSession()
      stopPolling()
      return
    }
    if (pollStartedAt && Date.now() - pollStartedAt > MAX_POLL_TIMEOUT_MS) {
      pageState.value = 'fail'
      failReason.value = $t('user.fastApiProcessingTimeout')
      stopPolling()
      return
    }

    try {
      const result = await api_getFastApiStatus({ serialNo })
      if (!isFastApiProcessingStatus(result.status)) {
        applyTerminalStatus(result)
        return
      }
      pageState.value = 'processing'
    } catch (error) {
      console.error('[useFastApiResultDialog] poll status failed:', error)
    }
  }

  function startPolling(serialNo: string, expireAt: number | null) {
    pollStartedAt = Date.now()
    stopPolling()
    pollStatus(serialNo, expireAt).then()
    pollTimer = setInterval(() => {
      pollStatus(serialNo, expireAt).then()
    }, POLL_INTERVAL_MS)
  }

  async function initResultFlow() {
    const clientUserId = route.query.clientUserId as string | undefined
    const sign = route.query.sign as string | undefined
    const state = route.query.state as string | undefined
    const { serialNo, expireAt } = getFastApiSession()

    if (!clientUserId || !sign || !state) {
      pageState.value = 'invalid'
      return
    }
    if (!serialNo) {
      pageState.value = 'invalid'
      failReason.value = $t('user.fastApiInvalidRedirect')
      return
    }

    try {
      await api_confirmFastApiRedirect({ clientUserId, sign, state })
    } catch (error) {
      console.error('[useFastApiResultDialog] redirect confirm failed:', error)
    }

    startPolling(serialNo, expireAt)
  }

  function handleClose() {
    visible.value = false
  }

  function openFromRedirect() {
    resetState()
    visible.value = true
    initResultFlow().then()
  }

  watch(visible, (val, oldVal) => {
    if (oldVal && !val) {
      stopPolling()
      clearRedirectQuery()
      options.onClose?.()
    }
  })

  onBeforeUnmount(() => {
    stopPolling()
  })

  return {
    visible,
    pageState,
    statusResult,
    failReason,
    handleClose,
    openFromRedirect
  }
}
