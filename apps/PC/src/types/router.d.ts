import type { Icon } from '@valulu/svg-library'
import 'vue-router'

export {}

declare module 'vue-router' {
  interface RouteMeta {
    nav: boolean
    title?: string
    icon?: Icon
    vip?: boolean
    navAggregate?: boolean
    /** 侧栏该项标题旁显示「热门」等角标，由对应路由 meta 控制 */
    navHot?: boolean
  }
}
