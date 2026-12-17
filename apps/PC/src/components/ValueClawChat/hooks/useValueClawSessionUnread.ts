import type { ValueClawSession } from '@valulu/api/valueClaw'
import { sessionListId } from '../utils/sessionListId'

export function useValueClawSessionUnread(sessions: Ref<ValueClawSession[] | undefined>) {
  const unreadSessionIds = ref<string[]>([])
  const subscriptionToSessionId = new Map<string, string>()

  const unreadSessionIdsList = computed(() => unreadSessionIds.value)

  function syncSubscriptionMapFromSessions() {
    for (const session of sessions.value ?? []) {
      const sub = session.subscriptionId?.trim()
      if (sub)
        subscriptionToSessionId.set(sub, sessionListId(session))
    }
  }

  function registerSessionSubscription(subscriptionId: string, sessionId: string) {
    const sub = subscriptionId.trim()
    if (!sub)
      return
    subscriptionToSessionId.set(sub, sessionId)
  }

  function patchSessionSubscriptionInList(sessionId: string, subscriptionId: string) {
    const sub = subscriptionId.trim()
    if (!sub)
      return
    registerSessionSubscription(sub, sessionId)
    const list = sessions.value ?? []
    const index = list.findIndex(item => sessionListId(item) === sessionId)
    if (index === -1)
      return
    const next = [...list]
    next[index] = { ...next[index]!, subscriptionId: sub }
    sessions.value = next
  }

  function resolveSessionIdBySubscription(subscriptionId: string): string | null {
    const sub = subscriptionId.trim()
    if (!sub)
      return null
    const cached = subscriptionToSessionId.get(sub)
    if (cached)
      return cached
    const session = (sessions.value ?? []).find(item => item.subscriptionId?.trim() === sub)
    if (!session)
      return null
    const id = sessionListId(session)
    subscriptionToSessionId.set(sub, id)
    return id
  }

  function markSessionUnread(sessionId: string) {
    if (unreadSessionIds.value.includes(sessionId))
      return
    unreadSessionIds.value = [...unreadSessionIds.value, sessionId]
  }

  function clearSessionUnread(sessionId: string) {
    if (!unreadSessionIds.value.includes(sessionId))
      return
    unreadSessionIds.value = unreadSessionIds.value.filter(id => id !== sessionId)
  }

  function resetAllUnread() {
    unreadSessionIds.value = []
  }

  function pruneUnreadToExistingSessions() {
    const listIds = new Set((sessions.value ?? []).map(item => sessionListId(item)))
    unreadSessionIds.value = unreadSessionIds.value.filter(id => listIds.has(id))
  }

  function bumpSessionToTop(sessionId: string) {
    const list = sessions.value ?? []
    if (!list.length)
      return
    const index = list.findIndex(item => sessionListId(item) === sessionId)
    if (index === -1)
      return
    const now = new Date().toISOString()
    const next = [...list]
    const [item] = next.splice(index, 1)
    next.unshift({ ...item, lastMessageTime: now })
    sessions.value = next
  }

  watch(sessions, () => {
    syncSubscriptionMapFromSessions()
    pruneUnreadToExistingSessions()
  }, { deep: true, immediate: true })

  return {
    unreadSessionIdsList,
    registerSessionSubscription,
    patchSessionSubscriptionInList,
    resolveSessionIdBySubscription,
    markSessionUnread,
    clearSessionUnread,
    resetAllUnread,
    bumpSessionToTop
  }
}
