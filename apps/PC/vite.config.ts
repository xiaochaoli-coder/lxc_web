// Markdown (build-time, aligned with VitePress stack)
import type MarkdownIt from 'markdown-it'

/// <reference types="vitest/config" />
import type { PluginOption } from 'vite'
// node
import path from 'node:path'
import process from 'node:process'

import { fileURLToPath, URL } from 'node:url'

import { fromHighlighter } from '@shikijs/markdown-it'
// TDesign
import { TDesignResolver } from '@tdesign-vue-next/auto-import-resolver'
import Vue from '@vitejs/plugin-vue'

import VueJsx from '@vitejs/plugin-vue-jsx'

import MarkdownItAnchor from 'markdown-it-anchor'
import { createHighlighter } from 'shiki'

// UnoCSS
import UnoCSS from 'unocss/vite'
// unplugin
import AutoImport from 'unplugin-auto-import/vite'

import Components from 'unplugin-vue-components/vite'
// Vite plugin
import Markdown from 'unplugin-vue-markdown/vite'
// Vite
import { defineConfig } from 'vite'

// package
import pkg from './package.json'

import tdesignVars from './tdesign'

process.env.VITE_APP_VERSION = pkg.version

// https://vite.dev/config/
export default defineConfig(async () => {
  const highlighter = await createHighlighter({
    themes: ['github-light', 'github-dark'],
    langs: [
      'bash',
      'css',
      'html',
      'http',
      'javascript',
      'json',
      'markdown',
      'md',
      'shell',
      'ts',
      'typescript',
      'vue',
      'text',
      'plaintext'
    ]
  })

  return {
    css: {
      preprocessorOptions: {
        less: {
          modifyVars: {
            ...tdesignVars
          },
          javascriptEnabled: true
        }
      }
    },
    plugins: [
      Vue({
        include: [/\.vue$/, /\.md$/]
      }),
      Markdown({
        headEnabled: false,
        wrapperClasses: 'markdown-body',
        markdownSetup(md) {
        // unplugin-vue-markdown uses markdown-exit; shiki / anchor plugins are typed against markdown-it
          const markdown = md as unknown as MarkdownIt
          markdown.use(fromHighlighter(highlighter, {
            themes: { light: 'github-light', dark: 'github-dark' }
          }))
          markdown.use(MarkdownItAnchor, {
            permalink: false
          })
        }
      }),
      VueJsx(),
      // vueDevTools(),
      Components({
        extensions: ['vue', 'md'],
        include: [/\.vue$/, /\.vue\?vue/, /\.md$/],
        resolvers: [
          TDesignResolver({
            library: 'mobile-vue',
            esm: true,
            prefix: 'TM'
          }),
          TDesignResolver({
            library: 'vue-next',
            esm: true,
            prefix: 'T'
          })
        ],
        dirs: ['src/components'],
        dts: path.resolve(__dirname, 'src', 'types', 'components.d.ts'),
        prefix: `v`
      }) as unknown as PluginOption,
      AutoImport({
        resolvers: [
          TDesignResolver({
            library: 'mobile-vue',
            esm: true,
            prefix: 'TM'
          }),
          TDesignResolver({
            library: 'vue-next',
            esm: true,
            prefix: 'T'
          })
        ],
        imports: [
          'vue',
          'vue-router',
          {
            from: '@/utils/index.ts',
            imports: ['$t', '$b']
          }
        ],
        vueTemplate: true,
        dts: path.resolve(__dirname, 'src', 'types', 'autoImports.d.ts')
      }) as unknown as PluginOption,
      UnoCSS() as unknown as PluginOption
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        '@markdown': path.resolve(__dirname, 'src', 'assets', 'markdown'),
        '@valulu/locale': path.resolve(__dirname, '..', '..', 'packages', 'locale'),
        '@valulu/enums': path.resolve(__dirname, '..', '..', 'packages', 'enums'),
        '@valulu/guide': path.resolve(__dirname, '..', '..', 'packages', 'guide')
      }
    },
    server: {
      host: '0.0.0.0',
      port: 5174, // google 登录测试端口号
      proxy: {
        '/icon': {
          target: 'http://192.168.224.127:82',
          changeOrigin: true
        },
        '/download': {
          target: 'http://192.168.224.127:82',
          changeOrigin: true
        },
        // '/api/file': {
        //   target: 'http://192.168.224.62',
        //   changeOrigin: true
        // },
        '/api/customer/v1': {
          target: 'http://20.0.1.20:8002'
        },
        /** ValueClaw stream：target 用 http(s)，浏览器会先走 HTTP Upgrade，`ws: true` 才转发 WS；勿改成 `ws://` */
        '/stream': {
          target: 'http://192.168.224.62:16071',
          changeOrigin: true,
          ws: true
        },
        '/api': {
        // target: 'https://api.valuescan.io',
          target: 'https://api-beta.valuescan.io',
          // target: 'http://192.168.224.62:16060',
          // target: 'http://192.168.51.41:16060', // 连宏
          // target: 'http://192.168.51.84:16060', // 世兴
          // target: 'http://192.168.51.2:8080',
          changeOrigin: true,
          ws: true
        }
      }
    },
    test: {
      environment: 'node',
      include: ['src/**/*.{test,spec}.{js,ts,jsx,tsx}'],
      globals: true
    }
  }
})
