import type { Icon } from '@valulu/svg-library'

export const PUBLIC_KEY = 'MFwwDQYJKoZIhvcNAQEBBQADSwAwSAJBAI6T4TlLunddUVX+ES3olnybVtplwTfRAwVRC405CUjzO03nUL8AIgwtnbNUVvY5nyEVx1a8VFudR3FGXPVIlW0CAwEAAQ=='

export interface Social {
  title: string
  icon: Icon
  url: string
  color: string
}

export const TG_CN: Social = {
  title: 'TG',
  icon: 'ExternalTelegram2Fill',
  url: 'https://t.me/+QINF1i_A-S42MzEx',
  color: '#2B9BF6'
} as const

export const X_CN: Social = {
  title: 'X',
  icon: 'ExternalTwitterXFill',
  url: 'https://x.com/valuescancn',
  color: '#010101'
} as const

export const X_EN: Social = {
  title: 'X',
  icon: 'ExternalTwitterXFill',
  url: 'https://x.com/web3_valuescan',
  color: '#010101'
} as const

export const DC_EN: Social = {
  title: 'DC',
  icon: 'ExternalDiscordFill',
  url: 'https://discord.com/invite/mydUWJgU2c',
  color: '#5865F2'
} as const

export const SOCIAL_LIST: Array<Social> = [
  TG_CN,
  X_CN,
  DC_EN
] as const
