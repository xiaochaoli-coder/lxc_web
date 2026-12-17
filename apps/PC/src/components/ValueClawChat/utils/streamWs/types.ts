export interface ValueClawStreamWsCallbacks {
  onHandshakeConnected: () => void
  onSubscribed: (subscriptionId: string) => void
  onHeartbeat?: () => void
  onStreamDelta: (args: {
    subscriptionId: string
    messageId: string
    data: string
  }) => void
  onScheduleTaskChanged?: (args: {
    taskId: string
    changeType: string
    occurredAt: number | null
  }) => void
  onServerTypedError: (message: string) => void
  /** 异常断开或被踢（不含本地 closeConnection） */
  onTransportEnded: () => void
}
