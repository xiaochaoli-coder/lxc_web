export type GoogleSignInMode = 'standard' | 'icon'

export interface GoogleSignInProps {
  mode?: GoogleSignInMode
  width?: number | string
  height?: number | string
  borderRadius?: number | string
  customClass?: string
  agreement?: boolean
}

export interface GoogleUser {
  credential: string
  select_by?: string
}

export interface GoogleCredentialResponse {
  credential: string
  select_by: string
}

export interface GoogleAccounts {
  id: {
    initialize: (config: GoogleInitConfig) => void
    prompt: (callback?: (notification: any) => void) => void
    renderButton: (parent: HTMLElement, options: GoogleButtonConfig) => void
    disableAutoSelect: () => void
    cancel: () => void
  }
}

export interface GoogleInitConfig {
  client_id?: string
  callback: (response: GoogleCredentialResponse) => void
  auto_select?: boolean
  cancel_on_tap_outside?: boolean
  ux_mode?: 'popup' | 'redirect'
  context?: 'signin' | 'signup' | 'use'
}

export interface GoogleButtonConfig {
  type?: 'standard' | 'icon'
  theme?: 'outline' | 'filled_blue' | 'filled_black'
  size?: 'large' | 'medium' | 'small'
  text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin'
  shape?: 'rectangular' | 'pill' | 'circle' | 'square'
  logo_alignment?: 'left' | 'center'
  width?: string | number
  locale?: string
}
