import type { ComputedRef, InjectionKey, Ref } from 'vue'
import { StorageKeyType } from '@valulu/enums'
import { useLocalStorage } from '@vueuse/core'
import { createStreamWsBridge } from '@/components/ValueClawChat/utils/streamWs/createStreamWsBridge'
import { useUserStore } from '@/stores/user'

export type AiInterpretationStreamDeltaHandler = (args: {
  subscriptionId: string
  messageId: string
  data: string
}) => void

export type AiInterpretationWsErrorHandler = (message: string) => void

export interface AiInterpretationTipApi {
  /** 「不再提示」持久化 */
  tipPermanentlyDismissed: Ref<boolean>
  /** 本次进入代币详情 / 刷新页面前是否已点过开始解读 */
  tipAcknowledgedThisVisit: Ref<boolean>
  tipDontShowAgain: Ref<boolean>
  shouldShowTip: ComputedRef<boolean>
  acknowledgeTip: () => void
}

export interface AiInterpretationWsApi {
  connectStream: () => void
  ensureStreamConnectionBeforeSend: () => boolean
  disconnectStream: () => void
  /** 追加订阅；同一连接可挂多个 subscriptionId */
  subscribeStream: (subscriptionId: string) => void
  /** 按 subscriptionId 取消订阅，不影响其它类别 */
  unsubscribeStream: (subscriptionId: string) => void
  /** 按 subscriptionId 注册/替换 delta 回调（模块刷新换 id 时更新） */
  setDeltaHandler: (subscriptionId: string, handler: AiInterpretationStreamDeltaHandler) => void
  removeDeltaHandler: (subscriptionId: string) => void
  setErrorHandler: (analyseType: string, handler: AiInterpretationWsErrorHandler) => void
  removeErrorHandler: (analyseType: string) => void
}

export const aiInterpretationTipKey: InjectionKey<AiInterpretationTipApi> = Symbol('aiInterpretationTip')
export const aiInterpretationWsKey: InjectionKey<AiInterpretationWsApi> = Symbol('aiInterpretationWs')

/** 提示态：本页访问内共用；「不再提示」才跨刷新持久化 */
export function createAiInterpretationTipApi(): AiInterpretationTipApi {
  const tipPermanentlyDismissed = useLocalStorage(
    StorageKeyType.AI_INTERPRETATION_TIP_DISMISSED,
    false
  )
  const tipAcknowledgedThisVisit = ref(false)
  const tipDontShowAgain = ref(false)

  const shouldShowTip = computed(() =>
    !tipPermanentlyDismissed.value && !tipAcknowledgedThisVisit.value
  )

  function acknowledgeTip() {
    tipAcknowledgedThisVisit.value = true
    if (tipDontShowAgain.value)
      tipPermanentlyDismissed.value = true
    tipDontShowAgain.value = false
  }

  return {
    tipPermanentlyDismissed,
    tipAcknowledgedThisVisit,
    tipDontShowAgain,
    shouldShowTip,
    acknowledgeTip
  }
}

/**
 * AI 解读三模块共用一条 ValueClaw WS。
 * 各类别用各自的 subscriptionId 订阅，互不影响；
 * 切代币 / 周期时只退订该类别上一次的 id，连接上始终最多三个最新订阅。
 */
export function createAiInterpretationWsApi(): AiInterpretationWsApi {
  const userStore = useUserStore()
  const deltaHandlers = new Map<string, AiInterpretationStreamDeltaHandler>()
  const errorHandlers = new Map<string, AiInterpretationWsErrorHandler>()
  const activeSubscriptionIds = new Set<string>()

  const bridge = createStreamWsBridge({
    onHandshakeConnected() {
      // createStreamWsBridge 会在 connected 后按 desiredSubscriptionIds 全量恢复
    },
    onSubscribed() {
      // 多订阅场景不依赖单一 accepted id
    },
    onStreamDelta(args) {
      deltaHandlers.get(args.subscriptionId)?.(args)
    },
    onServerTypedError(message) {
      for (const handler of errorHandlers.values())
        handler(message)
    },
    onTransportEnded() {
      // 连接断开；重连后由 bridge 按 desiredSubscriptionIds 恢复
    }
  })

  function connectStream() {
    if (!userStore.userInfo?.id)
      return
    bridge.ensureConnected()
  }

  function ensureStreamConnectionBeforeSend(): boolean {
    if (!userStore.userInfo?.id)
      return false
    if (!bridge.isTransportOpen())
      bridge.ensureConnected()
    return true
  }

  function disconnectStream() {
    activeSubscriptionIds.clear()
    deltaHandlers.clear()
    errorHandlers.clear()
    bridge.closeConnection()
  }

  function subscribeStream(subscriptionId: string) {
    const id = subscriptionId.trim()
    if (!id)
      return
    activeSubscriptionIds.add(id)
    bridge.subscribe(id)
  }

  function unsubscribeStream(subscriptionId: string) {
    const id = subscriptionId.trim()
    if (!id)
      return
    activeSubscriptionIds.delete(id)
    bridge.unsubscribe(id)
  }

  function setDeltaHandler(subscriptionId: string, handler: AiInterpretationStreamDeltaHandler) {
    const id = subscriptionId.trim()
    if (!id)
      return
    // 同一模块换新 subscriptionId 时清掉旧映射
    for (const [key, value] of deltaHandlers) {
      if (value === handler && key !== id)
        deltaHandlers.delete(key)
    }
    deltaHandlers.set(id, handler)
  }

  function removeDeltaHandler(subscriptionId: string) {
    deltaHandlers.delete(subscriptionId.trim())
  }

  function setErrorHandler(analyseType: string, handler: AiInterpretationWsErrorHandler) {
    errorHandlers.set(analyseType, handler)
  }

  function removeErrorHandler(analyseType: string) {
    errorHandlers.delete(analyseType)
  }

  return {
    connectStream,
    ensureStreamConnectionBeforeSend,
    disconnectStream,
    subscribeStream,
    unsubscribeStream,
    setDeltaHandler,
    removeDeltaHandler,
    setErrorHandler,
    removeErrorHandler
  }
}
