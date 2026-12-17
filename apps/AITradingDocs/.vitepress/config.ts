import type { PluginOption } from 'vite'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { SOCIAL_LIST } from '@valulu/config'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitepress'
import { generateSidebar } from './utils/generateSidebar'

const socialLinks = SOCIAL_LIST.map(item => ({
  icon: (function () {
    switch (item.icon) {
      case 'ExternalTelegram2Fill':
        return 'telegram'
      case 'ExternalTwitterXFill':
        return 'x'
      case 'ExternalDiscordFill':
        return 'discord'
      default:
        return ''
    }
  })(),
  link: item.url
}))

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const envDir = path.resolve(__dirname, '..')

function resolveViteMode(): string {
  const modeFlagIndex = process.argv.indexOf('--mode')
  if (modeFlagIndex !== -1 && process.argv[modeFlagIndex + 1]) {
    return process.argv[modeFlagIndex + 1]
  }
  return process.env.NODE_ENV === 'production' ? 'production' : 'development'
}

const env = loadEnv(resolveViteMode(), envDir)
const base = env.VITE_BASE

export default defineConfig({
  base,
  srcDir: 'docs',
  lang: 'zh-CN',
  title: 'ValueScan AI Trading',
  titleTemplate: false,
  description: '一站式区块链数据与智能信号 API 文档',

  head: [
    ['link', { rel: 'icon', href: `${base}favicon.ico` }]
  ],

  appearance: true,

  themeConfig: {
    outline: { label: '本页目录' },
    nav: [
      { text: '首页', link: '/' },
      { text: '快速入门', link: '/快速入门' },
      { text: '接口文档总览', link: '/接口文档总览' }
    ],
    sidebar: generateSidebar(),
    socialLinks,
    search: {
      provider: 'local',
      options: {
        locales: {
          root: {
            translations: {
              button: {
                buttonText: '搜索',
                buttonAriaLabel: '搜索'
              },
              modal: {
                displayDetails: '显示详细列表',
                resetButtonTitle: '重置搜索',
                backButtonTitle: '关闭搜索',
                noResultsText: '没有结果',
                footer: {
                  selectText: '选择',
                  selectKeyAriaLabel: '回车',
                  navigateText: '导航',
                  navigateUpKeyAriaLabel: '上箭头',
                  navigateDownKeyAriaLabel: '下箭头',
                  closeText: '关闭',
                  closeKeyAriaLabel: 'Esc'
                }
              }
            }
          }
        }
      }
    }
  },

  vite: {
    envDir,
    plugins: [
      AutoImport({
        imports: [
          'vue',
          'vitepress'
        ],
        dts: path.resolve(__dirname, 'types', 'autoImports.d.ts'),
        vueTemplate: true
      }) as unknown as PluginOption,
      Components({
        dirs: [path.resolve(__dirname, 'theme', 'components')],
        dts: path.resolve(__dirname, 'types', 'components.d.ts')
      }) as unknown as PluginOption
    ]
  }
})
