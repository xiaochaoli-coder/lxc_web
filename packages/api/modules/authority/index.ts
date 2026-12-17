import type { EndpointEnum } from '@valulu/enums'
import type * as Types from './types'
import { alova } from '../../provider'

// 刷新 token
export function api_refresh(token: string) {
  return alova.Post<Types.TokenResponse>(
    `/authority/refresh/${token}`,
    {},
    {
      meta: {
        auth: 'refreshToken'
      }
    }
  )
}

// 登录
export function api_login(data?: Types.LoginRequest) {
  return alova.Post<Types.TokenResponse>('/authority/login', data)
}

// google授权登录
export function api_googleAuth(token: string, type: EndpointEnum) {
  return alova.Get<Types.TokenResponse>(`/authority/google/auth?token=${token}&endpointEnum=${type}`)
}

// 钱包获取nonce
export function api_walletNonce(address: string) {
  return alova.Get<string>(`/authority/mate-mask/nonce/${address}`)
}

// 钱包签名登录
export function api_walletAuth(params: { signature: string, address: string }) {
  return alova.Get<Types.TokenResponse>(`/authority/mate-mask/auth`, { params })
}

// 更新邀请码状态
export function api_updateInviteCodeStatus() {
  return alova.Post('/authority/account/setUpdateInviteCodeStatus')
}

// 导出类型
export type * from './types'
