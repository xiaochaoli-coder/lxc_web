import { alova } from '../../provider'

export function api_updateAccountConfig(data: any) {
  return alova.Post<any>('/account/updateAccountConfig', data)
}

export function api_updateUserAgreement(params: any) {
  return alova.Post<any>('/user-agreement/record', params)
}
