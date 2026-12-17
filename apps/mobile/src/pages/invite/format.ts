import dayjs from 'dayjs'
import { $b } from '@/utils'

export function formatUsdt(value?: number | string | null) {
  return $b(value || 0).toPrice({ validNumber: 2, ellipsis: false })
}

export function formatVolume(value?: number | string | null) {
  if (value === null || value === undefined || value === '') return '--'
  return `$${$b(value).toFormatKMB()}`
}

export function formatDateTime(value?: string | number | Date | null) {
  if (!value) return '--'
  return dayjs(value).format('YYYY/MM/DD HH:mm:ss')
}

export function formatRebateAmount(value?: number | string | null) {
  if (!Number(value) && value !== 0) return '--'
  const amount = $b(value || 0)
  const sign = amount.gt(0) ? '+' : ''
  return `${sign}${amount.toPrice({ validNumber: 2, ellipsis: false })}`
}

export function formatInviteLinkDisplay(link: string, inviteCode: string) {
  if (!link) return ''
  const prefixLength = 9
  const suffix = inviteCode ? `-${inviteCode}` : link.slice(-8)
  const minLength = prefixLength + 3 + suffix.length
  if (link.length <= minLength) return link
  return `${link.slice(0, prefixLength)}...${suffix}`
}

export function renderFriendAccount(row: {
  email?: string | null
  address?: string | null
  username?: string | null
}) {
  return row.email || row.address || row.username || '--'
}
