import type { ValueClawSession } from '@valulu/api/valueClaw'

/** 侧栏选中态 / row key：列表项 `id` 的字符串形式 */
export function sessionListId(session: Pick<ValueClawSession, 'id'>): string {
  return String(session.id)
}
