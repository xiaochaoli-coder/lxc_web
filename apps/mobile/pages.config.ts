import process from 'node:process'
import { defineUniPages } from '@uni-helper/vite-plugin-uni-pages'
import { loadEnv } from 'vite'

const env = loadEnv(process.env.NODE_ENV || 'development', process.cwd())

export default defineUniPages({
  globalStyle: {
    'navigationStyle': 'custom',
    'navigationBarTitleText': env.VITE_APP_TITLE,
    'dynamicRpx': true,
    'rpxCalcMaxDeviceWidth': 500,
    'rpxCalcBaseDeviceWidth': 375,
    'rpxCalcIncludeWidth': 750,
    'app-plus': {
      scrollIndicator: 'none'
    }
  },
  easycom: {
    autoscan: true,
    custom: {
      '^wd-(.*)': '@wot-ui/ui/components/wd-$1/wd-$1.vue',
      '^(?!z-paging-refresh|z-paging-load-more)z-paging(.*)': 'z-paging/components/z-paging$1/z-paging$1.vue'
    }
  },
  condition: {
    current: 0,
    list: [
      {
        name: 'home',
        path: 'pages/home/index'
      },
      {
        name: 'intro',
        path: 'pages/intro/index'
      },
      {
        name: 'login',
        path: 'pages/login/login'
      },
      {
        name: 'GEMs',
        path: 'pages/home/GEMs'
      },
      {
        name: 'token',
        path: 'pages/token/index',
        query: JSON.stringify({ keyword: 1027 })
      },
      {
        name: 'onChain',
        path: 'pages/onChain/mainCost'
      },
      {
        name: 'my',
        path: 'pages/my/index'
      }
    ]
  }
})
