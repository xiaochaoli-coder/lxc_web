import type { Icon } from '@valulu/svg-library'

export { default } from './index.vue'

export interface MenuItem {
  title: string
  icon: Icon

  isShow?: () => boolean
  hasLogin?: boolean

  link?: string
  popup?: any
  switch?: any
  rightText?: string | VNode
  onClick?: () => void
}
