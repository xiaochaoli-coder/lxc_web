export type TipsBannerType = 'warning' | 'success' | 'error' | 'default'

export interface TipsBannerProps {
  title: string
  desc?: string
  type?: TipsBannerType
}
