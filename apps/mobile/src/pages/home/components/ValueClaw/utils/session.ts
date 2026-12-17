import type { ValueClawSession } from '@valulu/api/valueClaw'
import type { Mode } from '../types'
import dayjs from 'dayjs'

type SessionCompat = ValueClawSession & {
  sessionId?: number
  createdAt?: string
  updatedAt?: string
}

export function sessionNumericId(session: ValueClawSession): number {
  const item = session as SessionCompat
  return Number(item.sessionId ?? item.id)
}

export function sessionListId(session: ValueClawSession): string {
  return String(sessionNumericId(session))
}

export function normalizeSessionMode(mode: ValueClawSession['mode']): Mode {
  if (mode === 'job' || mode === 'strategy')
    return mode
  return 'default'
}

export function sessionDisplayTitle(session: ValueClawSession, fallback: string) {
  return session.title?.trim() || fallback
}

export function sessionSortTimeMs(session: ValueClawSession) {
  const item = session as SessionCompat
  const raw = session.lastMessageTime ?? session.createTime ?? item.updatedAt ?? item.createdAt
  if (!raw)
    return 0
  const time = dayjs(raw)
  return time.isValid() ? time.valueOf() : 0
}
