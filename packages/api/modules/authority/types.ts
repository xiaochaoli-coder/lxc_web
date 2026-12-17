import type { EndpointEnum, LoginTypeEnum } from '@valulu/enums'

export interface LoginRequest {
  phoneOrEmail: string
  code: string
  endpointEnum: EndpointEnum
  loginTypeEnum: LoginTypeEnum
}

export interface TokenResponse {
  account_token: string
  refresh_token: string
}
