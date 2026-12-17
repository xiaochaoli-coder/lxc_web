import { alova } from '../../provider'

// 获取 ticket
export function api_getTicket() {
  return alova.Get<string>('/ticket/getTicket', {
    meta: {
      auth: 'refreshTicket'
    }
  })
}
