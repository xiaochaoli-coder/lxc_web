import { alova } from '../../provider'

export function api_page(data?: any) {
  return alova.Post('/open-call-log/page', data)
}
