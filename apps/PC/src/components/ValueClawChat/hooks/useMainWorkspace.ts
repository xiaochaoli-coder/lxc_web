import type { ValueClawSession } from '@valulu/api/valueClaw'
import type { MainView, Mode, SessionType } from '../types'
import { $t } from '@/utils'
import { getValueClawModeI18n } from '../utils/modeLabels'
import { sessionListId } from '../utils/sessionListId'

function normalizeSessionMode(mode: ValueClawSession['mode']): Mode {
  if (mode === 'job' || mode === 'strategy' || mode === 'interpretation' || mode === 'token_analysis')
    return mode
  return 'default'
}

function normalizeSessionType(type: ValueClawSession['type']): SessionType {
  return type === 'analysis' ? 'analysis' : 'chat'
}

/**
 * 右侧主工作区状态：Intro / 模式欢迎页 / 聊天视图切换，以及与侧栏联动的会话选中态。
 */
export function useMainWorkspace(sessions: MaybeRefOrGetter<ValueClawSession[]>) {
  const view = ref<MainView>('intro')
  const activeMode = ref<Mode | null>('default')
  const activeSessionId = ref<string | null>(null)
  const activeSessionSnapshot = shallowRef<ValueClawSession | null>(null)

  watch(
    () => toValue(sessions),
    list => {
      if (view.value !== 'chat' || !activeSessionId.value)
        return
      const latest = list.find(item => sessionListId(item) === activeSessionId.value)
      if (latest)
        activeSessionSnapshot.value = latest
    },
    { immediate: true }
  )

  const activeSession = computed(() => activeSessionSnapshot.value)

  const headerTitle = computed(() => {
    if (view.value === 'intro')
      return $t('valueClaw.newSession')
    if (view.value === 'welcome' && activeMode.value)
      return getValueClawModeI18n(activeMode.value, 'label')
    if (view.value === 'chat' && activeSession.value)
      return activeSession.value.title?.trim() || $t('valueClaw.newChat')
    return $t('valueClaw.title')
  })

  const headerMode = computed((): Mode | null => {
    if (view.value === 'intro')
      return null
    if (view.value === 'welcome')
      return activeMode.value
    if (view.value === 'chat' && activeSession.value)
      return normalizeSessionMode(activeSession.value.mode)
    return null
  })

  const headerSessionType = computed((): SessionType | null => {
    if (view.value === 'intro')
      return null
    if (view.value === 'welcome')
      return 'chat'
    if (view.value === 'chat' && activeSession.value)
      return normalizeSessionType(activeSession.value.type)
    return null
  })

  /** 侧栏模式 Tab 高亮：仅欢迎页且用户主动点击 Tab 时 */
  const sidebarActiveMode = computed(() =>
    view.value === 'welcome' ? activeMode.value : null
  )

  function resetToIntro() {
    view.value = 'intro'
    activeMode.value = 'default'
    activeSessionId.value = null
    activeSessionSnapshot.value = null
  }

  /** 新建会话页 Footer 模式 Tab：仅切换高亮，不离开 Intro */
  function selectIntroMode(mode: Mode) {
    if (view.value !== 'intro')
      return
    activeMode.value = mode
  }

  function openWelcome(mode: Mode) {
    view.value = 'welcome'
    activeMode.value = mode
    activeSessionId.value = null
    activeSessionSnapshot.value = null
  }

  function openSession(sessionId: string) {
    const session = toValue(sessions).find(item => sessionListId(item) === sessionId)
    if (!session)
      return
    view.value = 'chat'
    activeMode.value = null
    activeSessionId.value = sessionId
    activeSessionSnapshot.value = session
  }

  /** 创建会话后立即进入聊天视图，不依赖列表是否已刷新 */
  function enterChatSession(sessionId: string) {
    view.value = 'chat'
    activeMode.value = null
    activeSessionId.value = sessionId
    activeSessionSnapshot.value = toValue(sessions).find(item => sessionListId(item) === sessionId) ?? activeSessionSnapshot.value
  }

  return {
    view,
    activeMode,
    activeSessionId,
    headerTitle,
    headerMode,
    headerSessionType,
    sidebarActiveMode,
    resetToIntro,
    selectIntroMode,
    openWelcome,
    openSession,
    enterChatSession
  }
}
