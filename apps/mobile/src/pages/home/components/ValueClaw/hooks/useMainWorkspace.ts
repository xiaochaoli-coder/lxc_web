import type { ValueClawSession } from '@valulu/api/valueClaw'
import type { MainView, Mode } from '../types'
import { $t } from '@/utils'
import { normalizeSessionMode, sessionDisplayTitle, sessionListId } from '../utils/session'

export function useMainWorkspace(sessions: Ref<ValueClawSession[]>) {
  const view = ref<MainView>('intro')
  const activeMode = ref<Mode>('default')
  const activeSessionId = ref<string | null>(null)

  const activeSession = computed(() =>
    sessions.value.find(item => sessionListId(item) === activeSessionId.value) ?? null
  )

  const headerMode = computed<Mode | null>(() => {
    if (view.value === 'intro')
      return null
    if (view.value === 'welcome')
      return activeMode.value
    return activeSession.value ? normalizeSessionMode(activeSession.value.mode) : activeMode.value
  })

  const headerTitle = computed(() => {
    if (view.value === 'intro')
      return $t('valueClaw.title')
    if (view.value === 'welcome')
      return $t('valueClaw.newSession')
    if (activeSession.value)
      return sessionDisplayTitle(activeSession.value, $t('valueClaw.newChat'))
    return $t('valueClaw.newChat')
  })

  const sidebarActiveMode = computed<Mode | null>(() => {
    if (view.value === 'intro')
      return null
    if (view.value === 'welcome')
      return activeMode.value
    if (view.value === 'chat' && activeSession.value)
      return normalizeSessionMode(activeSession.value.mode)
    return null
  })

  function resetToIntro() {
    view.value = 'intro'
    activeMode.value = 'default'
    activeSessionId.value = null
  }

  function selectIntroMode(mode: Mode) {
    activeMode.value = mode
  }

  function openWelcome(mode: Mode) {
    activeMode.value = mode
    activeSessionId.value = null
    view.value = 'welcome'
  }

  function openSession(sessionId: string) {
    activeSessionId.value = sessionId
    const session = sessions.value.find(item => sessionListId(item) === sessionId)
    if (session)
      activeMode.value = normalizeSessionMode(session.mode)
    view.value = 'chat'
  }

  function enterChatSession(sessionId: string) {
    activeSessionId.value = sessionId
    view.value = 'chat'
  }

  return {
    view,
    activeMode,
    activeSessionId,
    headerTitle,
    headerMode,
    sidebarActiveMode,
    resetToIntro,
    selectIntroMode,
    openWelcome,
    openSession,
    enterChatSession
  }
}
