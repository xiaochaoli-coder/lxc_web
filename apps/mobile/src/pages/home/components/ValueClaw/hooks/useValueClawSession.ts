import type { ValueClawMessage, ValueClawSession } from '@valulu/api/valueClaw'
import type { ValueClawSessionResult } from '../types'
import {
  api_valueClawDeleteSession,
  api_valueClawMessages,
  api_valueClawSessions,
  api_valueClawUpdateSessionTitle
} from '@valulu/api/valueClaw'
import dayjs from 'dayjs'
import { useWotToast } from '@/hooks/useWotMessage'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import { AI_CHAT_CONVERSATION_TITLE_MAX } from '../config'

function normalizeUnknownList(data: unknown): unknown[] {
  if (Array.isArray(data))
    return data
  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>
    if (Array.isArray(record.records))
      return record.records
    if (Array.isArray(record.list))
      return record.list
    if (Array.isArray(record.rows))
      return record.rows
    if (Array.isArray(record.sessions))
      return record.sessions
    if (Array.isArray(record.data) && record.data.every(item => item && typeof item === 'object'))
      return record.data
  }
  return []
}

function normalizeLastMessageTime(raw: unknown): string | undefined {
  if (raw === undefined || raw === null)
    return undefined
  if (typeof raw === 'string') {
    const trimmed = raw.trim()
    if (!trimmed.length)
      return undefined
    if (/^\d+$/.test(trimmed)) {
      const n = Number(trimmed)
      if (!Number.isFinite(n))
        return undefined
      const ms = n < 1e12 ? n * 1000 : n
      const time = dayjs(ms)
      return time.isValid() ? time.toISOString() : undefined
    }
    const direct = dayjs(trimmed)
    if (direct.isValid())
      return direct.toISOString()
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(trimmed)) {
      const withT = trimmed.replace(' ', 'T')
      const time = dayjs(withT)
      if (time.isValid())
        return time.toISOString()
    }
    return trimmed
  }
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const ms = raw < 1e12 ? raw * 1000 : raw
    const time = dayjs(ms)
    return time.isValid() ? time.toISOString() : undefined
  }
  return undefined
}

function normalizeSessionMode(raw: unknown): ValueClawSession['mode'] {
  if (typeof raw !== 'string')
    return undefined
  const value = raw.trim().toLowerCase()
  if (value === 'job' || value === 'strategy' || value === 'default')
    return value
  return undefined
}

function normalizeSession(raw: unknown): ValueClawSession | null {
  if (!raw || typeof raw !== 'object')
    return null
  const row = raw as Record<string, unknown>
  const sid = row.sessionId ?? row.session_id ?? row.id
  if (sid === undefined || sid === null)
    return null
  const sessionId = Number(sid)
  if (Number.isNaN(sessionId))
    return null
  const subRaw = row.subscriptionId ?? row.subscription_id
  const subscriptionId = typeof subRaw === 'string'
    ? subRaw.trim() || undefined
    : subRaw !== undefined && subRaw !== null
      ? String(subRaw).trim() || undefined
      : undefined

  const lastActivityRaw = row.lastMessageTime
    ?? row.last_message_time
    ?? row.lastMsgTime
    ?? row.last_msg_time
    ?? row.latestMessageTime
    ?? row.latest_message_time
    ?? row.lastMsgAt
    ?? row.last_msg_at

  return {
    sessionId,
    title: typeof row.title === 'string' ? row.title : undefined,
    subscriptionId,
    mode: normalizeSessionMode(row.mode ?? row.sessionMode ?? row.session_mode),
    createdAt: typeof row.createdAt === 'string'
      ? row.createdAt
      : typeof row.created_at === 'string'
        ? row.created_at
        : undefined,
    updatedAt: typeof row.updatedAt === 'string'
      ? row.updatedAt
      : typeof row.updated_at === 'string'
        ? row.updated_at
        : undefined,
    lastMessageTime: normalizeLastMessageTime(lastActivityRaw),
    status: typeof row.status === 'number' ? row.status : undefined
  }
}

function timeFieldToMs(value: string | undefined): number {
  if (!value)
    return 0
  const trimmed = value.trim()
  if (!trimmed.length)
    return 0

  let time = dayjs(trimmed)
  if (time.isValid())
    return time.valueOf()

  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(trimmed)) {
    const withT = trimmed.replace(' ', 'T')
    time = dayjs(withT)
    if (time.isValid())
      return time.valueOf()
    time = dayjs(`${withT}Z`)
    if (time.isValid())
      return time.valueOf()
  }

  if (/^\d{4}\/\d{2}\/\d{2}/.test(trimmed)) {
    time = dayjs(trimmed)
    if (time.isValid())
      return time.valueOf()
  }

  return 0
}

function sessionLatestComparableMs(sessionItem: ValueClawSession): number {
  return Math.max(
    timeFieldToMs(sessionItem.lastMessageTime),
    timeFieldToMs(sessionItem.updatedAt)
  )
}

interface Deps {
  pauseIncomingStream: () => void
}

export function useValueClawSession(deps: Deps) {
  const userStore = useUserStore()
  const toast = useWotToast()

  const sessions = ref<ValueClawSession[]>([])
  const activeSessionId = ref<number | null>(null)
  const sessionsLoading = ref(false)
  const messagesLoading = ref(false)

  const lastSeenLastMessageMs = ref<Record<number, number>>({})
  const unreadSessionIds = ref<Set<number>>(new Set())
  const sessionsUnreadPollEnabled = ref(false)

  const loggedIn = computed(() => !!userStore.userInfo?.id)

  const unreadSessionIdsList = computed(() => [...unreadSessionIds.value])

  watch(
    () => userStore.userInfo?.id,
    () => {
      sessions.value = []
      activeSessionId.value = null
      lastSeenLastMessageMs.value = {}
      unreadSessionIds.value = new Set()
      sessionsUnreadPollEnabled.value = false
    }
  )

  function mergeSessionsAfterNonSilentFetch(list: ValueClawSession[]) {
    sessions.value = list
    const listIds = new Set(list.map(sessionRow => sessionRow.sessionId))
    const nextSeen: Record<number, number> = { ...lastSeenLastMessageMs.value }
    for (const key of Object.keys(nextSeen)) {
      const id = Number(key)
      if (!listIds.has(id))
        delete nextSeen[id]
    }
    for (const sessionRow of list) {
      if (nextSeen[sessionRow.sessionId] === undefined)
        nextSeen[sessionRow.sessionId] = sessionLatestComparableMs(sessionRow)
    }
    lastSeenLastMessageMs.value = nextSeen
    unreadSessionIds.value = new Set([...unreadSessionIds.value].filter(id => listIds.has(id)))
  }

  function processSilentPollSessions(list: ValueClawSession[]) {
    const active = activeSessionId.value
    const listIds = new Set(list.map(sessionRow => sessionRow.sessionId))
    const nextSeen: Record<number, number> = { ...lastSeenLastMessageMs.value }
    const nextUnread = new Set(unreadSessionIds.value)

    for (const key of Object.keys(nextSeen)) {
      const id = Number(key)
      if (!listIds.has(id))
        delete nextSeen[id]
    }
    for (const id of [...nextUnread]) {
      if (!listIds.has(id))
        nextUnread.delete(id)
    }

    for (const sessionRow of list) {
      const serverMs = sessionLatestComparableMs(sessionRow)
      const prev = nextSeen[sessionRow.sessionId]
      if (prev === undefined) {
        nextSeen[sessionRow.sessionId] = serverMs
        continue
      }
      if (serverMs > prev) {
        if (sessionRow.sessionId === active)
          nextSeen[sessionRow.sessionId] = serverMs
        else
          nextUnread.add(sessionRow.sessionId)
      }
    }

    sessions.value = list
    lastSeenLastMessageMs.value = nextSeen
    unreadSessionIds.value = nextUnread
  }

  function seedUnreadBaselineFromCurrentSessions() {
    const map: Record<number, number> = {}
    for (const sessionRow of sessions.value)
      map[sessionRow.sessionId] = sessionLatestComparableMs(sessionRow)
    lastSeenLastMessageMs.value = map
    unreadSessionIds.value = new Set()
    sessionsUnreadPollEnabled.value = true
  }

  function disableSessionsUnreadPoll() {
    sessionsUnreadPollEnabled.value = false
  }

  function markSessionUnreadCleared(sessionId: number) {
    const meta = sessions.value.find(sessionRow => sessionRow.sessionId === sessionId)
    const ms = meta ? sessionLatestComparableMs(meta) : 0
    lastSeenLastMessageMs.value = {
      ...lastSeenLastMessageMs.value,
      [sessionId]: ms > 0 ? ms : dayjs().valueOf()
    }
    const next = new Set(unreadSessionIds.value)
    next.delete(sessionId)
    unreadSessionIds.value = next
  }

  async function fetchSessions(options?: { silent?: boolean }) {
    if (!loggedIn.value)
      return
    if (!options?.silent)
      sessionsLoading.value = true
    try {
      const raw = (await api_valueClawSessions()) as unknown
      const list = normalizeUnknownList(raw)
        .map(normalizeSession)
        .filter((item): item is ValueClawSession => item !== null)
      if (options?.silent)
        processSilentPollSessions(list)
      else
        mergeSessionsAfterNonSilentFetch(list)
    } catch {
      // Alova 全局提示
    } finally {
      if (!options?.silent)
        sessionsLoading.value = false
    }
  }

  function subscriptionIdForSession(sessionId: number): string | undefined {
    const meta = sessions.value.find(sessionRow => sessionRow.sessionId === sessionId)
    const sub = meta?.subscriptionId?.trim()
    return sub?.length ? sub : undefined
  }

  async function loadSessionMessages(sessionId: number): Promise<ValueClawSessionResult> {
    messagesLoading.value = true
    deps.pauseIncomingStream()
    const subscriptionId = subscriptionIdForSession(sessionId)
    try {
      const raw = (await api_valueClawMessages(sessionId)) as unknown
      const arr = normalizeUnknownList(raw)
      activeSessionId.value = sessionId
      if (!arr.length)
        return { kind: 'empty', subscriptionId }
      return { kind: 'history', records: arr as ValueClawMessage[], subscriptionId }
    } catch {
      return { kind: 'empty', subscriptionId }
    } finally {
      messagesLoading.value = false
    }
  }

  async function selectSession(sessionId: number) {
    return await loadSessionMessages(sessionId)
  }

  function returnToLanding() {
    deps.pauseIncomingStream()
    activeSessionId.value = null
  }

  async function deleteSession(sessionId: number) {
    try {
      await api_valueClawDeleteSession(sessionId)
      if (activeSessionId.value === sessionId) {
        activeSessionId.value = null
        deps.pauseIncomingStream()
      }
      await fetchSessions()
      return true
    } catch {
      return false
    }
  }

  async function updateSessionTitle(sessionId: number, title: string) {
    const trimmedTitle = title.trim()
    if (trimmedTitle.length < 1 || trimmedTitle.length > AI_CHAT_CONVERSATION_TITLE_MAX) {
      toast.warning({
        msg: $t('valueClaw.titleLengthInvalid', { max: AI_CHAT_CONVERSATION_TITLE_MAX }),
        duration: 2000,
        direction: 'vertical'
      })
      return false
    }
    try {
      await api_valueClawUpdateSessionTitle(sessionId, { title: trimmedTitle })
      await fetchSessions()
      return true
    } catch {
      return false
    }
  }

  async function bootstrap() {
    if (!loggedIn.value) {
      toast.warning({
        msg: $t('valueClaw.loginRequired'),
        duration: 2000,
        direction: 'vertical'
      })
      return
    }
    deps.pauseIncomingStream()
    activeSessionId.value = null
    await fetchSessions()
  }

  async function resumeSession() {
    if (!loggedIn.value) {
      toast.warning({
        msg: $t('valueClaw.loginRequired'),
        duration: 2000,
        direction: 'vertical'
      })
      return
    }
    await fetchSessions()
  }

  return {
    sessions,
    activeSessionId,
    sessionsLoading,
    messagesLoading,
    loggedIn,
    sessionsUnreadPollEnabled,
    unreadSessionIdsList,
    fetchSessions,
    selectSession,
    returnToLanding,
    deleteSession,
    updateSessionTitle,
    bootstrap,
    resumeSession,
    seedUnreadBaselineFromCurrentSessions,
    markSessionUnreadCleared,
    disableSessionsUnreadPoll
  }
}
