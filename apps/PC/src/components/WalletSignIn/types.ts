export type WalletSignInMode = 'button' | 'icon'

export interface WalletSignInProps {
  mode?: WalletSignInMode
  walletName?: string
  width?: number | string
  height?: number | string
  borderRadius?: number | string
  customClass?: string
  agreement?: boolean
}

export interface ProviderDetail {
  info: {
    uuid: string
    name: string
    icon: string
    rdns?: string
  }
  provider: any
}

export interface WalletAuthParams {
  signature: string
  address: string
}

export interface WalletConfig {
  name: string
  icon: string
  displayName: string
}
