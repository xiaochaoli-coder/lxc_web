import type { PluginOption } from 'vite'

// node
import path from 'node:path'
import process from 'node:process'

// Uni-Helper
import UniHelperUni from '@uni-helper/plugin-uni'
import UniHelperLayouts from '@uni-helper/vite-plugin-uni-layouts'
import UniHelperManifest from '@uni-helper/vite-plugin-uni-manifest'
import UniPages from '@uni-helper/vite-plugin-uni-pages'

// Uni-Ku
import UniKuOptimization from '@uni-ku/bundle-optimizer'
import UniKuRoot from '@uni-ku/root'

// Vite plugin
import VueJsx from '@vitejs/plugin-vue-jsx'

// UnoCSS
import UnoCSS from 'unocss/vite'

// unplugin
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'

// Vite
import { defineConfig, loadEnv } from 'vite'
import { createHtmlPlugin as CreateHtmlPlugin } from 'vite-plugin-html'
import UniPolyfill from 'vite-plugin-uni-polyfill'

// package
import pkg from './package.json'

const env = loadEnv(process.env.NODE_ENV || 'development', process.cwd())

// https://vitejs.dev/config/
export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __APP_VERSION_CODE__: JSON.stringify(pkg.version.split('.').join(''))
  },
  plugins: [
    UniHelperManifest(),
    UniHelperLayouts() as unknown as PluginOption,
    UniPages({
      homePage: 'pages/intro/index',
      dts: path.resolve(__dirname, 'src', 'types', 'pages.d.ts'),
      exclude: ['**/components/**/*.*']
    }),
    UniKuRoot({
      rootFileName: 'Root'
    }),
    Components({
      resolvers: [],
      dirs: ['src/components'],
      dts: path.resolve(__dirname, 'src', 'types', 'components.d.ts'),
      prefix: `v`
    }) as unknown as PluginOption,
    UniHelperUni(),
    VueJsx(),
    AutoImport({
      imports: [
        'vue',
        'uni-app',
        {
          from: '@wot-ui/ui',
          imports: ['useToast', 'useNotify', 'useDialog']
        },
        {
          from: 'uni-mini-router',
          imports: ['createRouter', 'useRouter', 'useRoute']
        },
        {
          from: '@/utils/ponyfill.ts',
          imports: ['useTemplateRef', 'useId']
        },
        {
          from: '@/utils/index.ts',
          imports: ['$t', '$b']
        }
      ],
      dts: path.resolve(__dirname, 'src', 'types', 'autoImports.d.ts')
    }) as unknown as PluginOption,
    UniKuOptimization({
      dts: {
        'enable': true,
        'async-import': {
          enable: true,
          base: './',
          name: 'asyncImport.d.ts',
          path: path.resolve(__dirname, 'src', 'types', 'asyncImport.d.ts')
        },
        'async-component': {
          enable: true,
          base: './',
          name: 'asyncComponent.d.ts',
          path: path.resolve(__dirname, 'src', 'types', 'asyncComponent.d.ts')
        }
      }
    }),
    UnoCSS() as unknown as PluginOption,
    UniPolyfill() as unknown as PluginOption,
    CreateHtmlPlugin({
      inject: {
        data: {
          title: env.VITE_APP_TITLE,
          version: pkg.version
        }
      }
    })
  ],
  optimizeDeps: {
    exclude: ['@valulu/locale']
  },
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler',
        silenceDeprecations: ['legacy-js-api']
      }
    }
  },
  resolve: {
    alias: {
      '@valulu/locale': path.resolve(__dirname, '..', '..', 'packages', 'locale'),
      '@valulu/enums': path.resolve(__dirname, '..', '..', 'packages', 'enums'),
      '@valulu/guide': path.resolve(__dirname, '..', '..', 'packages', 'guide'),
      '@valulu/svg-library': path.resolve(__dirname, '..', '..', 'packages', 'svgLibrary'),
      '@valulu/on-chain-template': path.resolve(__dirname, '..', '..', 'packages', 'onChainTemplate')
    }
  },
  server: {
    host: '0.0.0.0',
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
      '/api': {
        // target: 'https://api.valuescan.io',
        // target: 'https://api-beta.valuescan.io',
        target: 'http://192.168.224.62:16060',
        // target: 'http://192.168.51.41:16060', // 连宏
        // target: 'http://192.168.51.84:16060', // 世兴
        changeOrigin: true,
        ws: true
      },
      /** ValueClaw：与 PC 一致走独立 stream 端口，浏览器 Upgrade 需 ws: true */
      '/stream': {
        // target: 'http://192.168.224.62:16071',
        target: 'wss://stream-beta.valuescan.ai',
        changeOrigin: true,
        ws: true
      }
    }
  }
})
