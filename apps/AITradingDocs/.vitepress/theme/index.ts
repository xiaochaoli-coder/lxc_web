import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import DevPortalLink from './components/DevPortalLink.vue'
import TokenCost from './components/TokenCost.vue'
import LayoutWrapper from './LayoutWrapper.vue'
import '@valulu/color/style.less'
import './styles/index.less'

export default {
  extends: DefaultTheme,
  Layout: LayoutWrapper,
  enhanceApp({ app }) {
    app.component('TokenCost', TokenCost)
    app.component('DevPortalLink', DevPortalLink)
  }
} satisfies Theme
