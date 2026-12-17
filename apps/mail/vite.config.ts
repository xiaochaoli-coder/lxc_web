import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createJiti } from 'jiti'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

const jiti = createJiti(import.meta.url)
const locales = jiti('@valulu/locale').default
const colorConfig = jiti('@valulu/color').default

// 扁平化对象为 CSS 变量映射
function flattenColors(obj: Record<string, any>, prefix: string, result: Record<string, string> = {}) {
  for (const key in obj) {
    const value = obj[key]
    const newKey = prefix ? `${prefix}-${key}` : key
    if (typeof value === 'object' && value !== null) {
      flattenColors(value, newKey, result)
    } else {
      result[`--v-${newKey}`] = String(value)
    }
  }
  return result
}

// 生成所有 CSS 变量映射表
const cssVariables = {
  ...flattenColors(colorConfig.primitive, 'primitive'),
  ...flattenColors(colorConfig.neutral, 'neutral'),
  ...flattenColors(colorConfig.theme.light, '') // theme 直接展开，例如 --v-text-200
}

// PostCSS 插件：替换 CSS 变量
function replaceCssVarsPlugin() {
  return {
    postcssPlugin: 'replace-css-vars',
    Declaration(decl: any) {
      if (decl.value.includes('var(')) {
        // eslint-disable-next-line regexp/no-super-linear-backtracking
        decl.value = decl.value.replace(/var\((--[\w-]+)(?:,\s*(.+))?\)/g, (match: string, p1: string, p2: string) => {
          return cssVariables[p1] || p2 || match
        })
      }
    }
  }
}

replaceCssVarsPlugin.postcss = true

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function flatten(obj: Record<string, any>, prefix = '') {
  const result: Record<string, string> = {}
  for (const key in obj) {
    const value = obj[key]
    const newKey = prefix ? `${prefix}.${key}` : key
    if (typeof value === 'object' && value !== null) {
      Object.assign(result, flatten(value, newKey))
    } else {
      result[newKey] = String(value)
    }
  }
  return result
}

export default defineConfig(({ mode }) => {
  const lang = process.env.VITE_LANG || 'zh-CN'
  const templateName = process.env.VITE_MAIL_TEMPLATE

  const localeData = flatten(locales[lang] || locales['zh-CN'])

  return {
    root: path.resolve(__dirname, 'src'),
    plugins: [
      {
        name: 'template-injection-plugin',
        transformIndexHtml: {
          order: 'pre',
          handler(html) {
            let result = html
            // 1. Inject Template Content
            if (templateName) {
              const templatePath = path.resolve(__dirname, 'src/templates', `${templateName}.html`)
              if (fs.existsSync(templatePath)) {
                const templateContent = fs.readFileSync(templatePath, 'utf-8')
                result = result.replace('<!-- {{CONTENT}} -->', templateContent)
              } else {
                console.warn(`Template not found: ${templatePath}`)
              }
            }

            // 2. Replace i18n variables
            Object.entries(localeData).forEach(([key, value]) => {
              result = result.split(`{{${key}}}`).join(value as string)
            })
            result = result.replace(/{{lang}}/g, lang)
            return result
          }
        }
      },
      viteSingleFile(),
      {
        name: 'clean-up',
        enforce: 'post',
        generateBundle(_, bundle) {
          for (const name in bundle) {
            const file = bundle[name]
            if (file.type === 'asset' && file.fileName.endsWith('.html')) {
              file.source = (file.source as string).replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
              file.source = (file.source as string).replace(/<link rel="modulepreload"[^>]*>/gi, '')
            }
          }
        }
      }
    ],
    css: {
      postcss: {
        plugins: [
          replaceCssVarsPlugin()
        ]
      }
    },
    build: {
      outDir: path.resolve(__dirname, 'dist'),
      emptyOutDir: false,
      rollupOptions: {
        input: path.resolve(__dirname, 'src/index.html')
      }
    }
  }
})
