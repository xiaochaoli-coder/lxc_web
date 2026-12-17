import 'alova'

declare module 'alova' {
  export interface AlovaCustomTypes {
    meta: Partial<{
      auth: 'refreshTicket' | 'refreshToken'
      isDownload: boolean
    }>
  }
}
