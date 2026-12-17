import { alova } from '../../provider'

export function api_support(data: object) {
  return alova.Post('/home/contact-us', data)
}

export function api_information(data?: any) {
  return alova.Post('/home/information', data)
}
