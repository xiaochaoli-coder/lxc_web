import { useBroadcastChannel } from '@vueuse/core'

export interface AuthBroadcastMessage {
  type: 'login_success' | 'logout_success'
}

const AUTH_BROADCAST_CHANNEL_NAME = 'valulu-auth'

export function useAuthBroadcastChannel() {
  const channel = useBroadcastChannel<AuthBroadcastMessage, AuthBroadcastMessage>({
    name: AUTH_BROADCAST_CHANNEL_NAME
  })

  function postAuthChanged(type: AuthBroadcastMessage['type']) {
    if (!channel.isSupported.value)
      return
    channel.post({ type })
  }

  function postLoginSuccess() {
    postAuthChanged('login_success')
  }

  function postLogoutSuccess() {
    postAuthChanged('logout_success')
  }

  return {
    ...channel,
    postAuthChanged,
    postLoginSuccess,
    postLogoutSuccess
  }
}
