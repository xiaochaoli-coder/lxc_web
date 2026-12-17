import { useUserStore } from '@/stores/user'
import { createStreamWsBridge } from '../utils/streamWs/createStreamWsBridge'
import { logValueClawStreamWs } from '../utils/streamWs/wsLog'

export interface UseValueClawStreamWsOptions {
  onStreamDelta: (args: { subscriptionId: string, messageId: string, data: string }) => void
  onScheduleTaskChanged?: (args: { taskId: string, changeType: string, occurredAt: number | null }) => void
  onConnected?: () => void
  onServerTypedError?: (message: string) => void
}

export function useValueClawStreamWs(options: UseValueClawStreamWsOptions) {
  const userStore = useUserStore()

  let acceptedSubscriptionId: string | null = null

  const bridge = createStreamWsBridge({
    onHandshakeConnected() {
      options.onConnected?.()
    },
    onSubscribed(subscriptionId) {
      acceptedSubscriptionId = subscriptionId
    },
    onStreamDelta(args) {
      options.onStreamDelta(args)
    },
    onServerTypedError(message) {
      options.onServerTypedError?.(message)
    },
    onScheduleTaskChanged(args) {
      options.onScheduleTaskChanged?.(args)
    },
    onTransportEnded() {
      acceptedSubscriptionId = null
      logValueClawStreamWs('transport ended')
    }
  })

  function connectStream() {
    if (!userStore.userInfo?.id)
      return
    bridge.ensureConnected()
  }

  /** 发送消息前调用：已断开则重连 */
  function ensureStreamConnectionBeforeSend(): boolean {
    if (!userStore.userInfo?.id)
      return false
    if (!bridge.isTransportOpen())
      bridge.ensureConnected()
    return true
  }

  function disconnectStream() {
    acceptedSubscriptionId = null
    bridge.closeConnection()
  }

  function subscribeStream(subscriptionId: string) {
    acceptedSubscriptionId = null
    bridge.subscribe(subscriptionId)
  }

  function unsubscribeStream(subscriptionId: string) {
    if (acceptedSubscriptionId === subscriptionId.trim())
      acceptedSubscriptionId = null
    bridge.unsubscribe(subscriptionId)
  }

  function forgetPendingSubscribe() {
    acceptedSubscriptionId = null
    bridge.forgetPendingSubscribe()
  }

  function getAcceptedSubscriptionId() {
    return acceptedSubscriptionId
  }

  onUnmounted(() => {
    disconnectStream()
  })

  return {
    connectStream,
    ensureStreamConnectionBeforeSend,
    disconnectStream,
    subscribeStream,
    unsubscribeStream,
    forgetPendingSubscribe,
    getAcceptedSubscriptionId,
    isTransportOpen: () => bridge.isTransportOpen()
  }
}
