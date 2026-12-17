import { build } from 'vite'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.resolve(__dirname, '..', 'dist')
const localePackageLangDir = path.resolve(__dirname, '..', '..', '..', 'packages', 'locale', 'lang')
const viteConfigPath = path.resolve(__dirname, '..', 'vite.config.ts')

async function runBuild() {
  fs.rmSync(distDir, { recursive: true, force: true })
  fs.mkdirSync(distDir)

  if (!fs.existsSync(localePackageLangDir)) {
    console.error(`Locale directory not found at: ${localePackageLangDir}`)
    process.exit(1)
  }

  const languages = fs.readdirSync(localePackageLangDir, { withFileTypes: true })
    .filter(dirent => dirent.isDirectory())
    .map(dirent => dirent.name)

  const templatesDir = path.resolve(__dirname, '..', 'src', 'templates')
  const templates = fs.existsSync(templatesDir)
    ? fs.readdirSync(templatesDir)
      .filter(file => file.endsWith('.html'))
      .map(file => path.parse(file).name)
    : []

  if (!templates.length) {
    console.warn('No templates found in src/templates. Building default only.')
  }

  // 构建任务列表: [lang, templateName | null]，无模板时 template 为 null
  const jobs = templates.length
    ? languages.flatMap(lang => templates.map(template => [lang, template]))
    : languages.map(lang => [lang, null])

  for (const [lang, template] of jobs) {
    process.env.VITE_LANG = lang
    if (template) process.env.VITE_MAIL_TEMPLATE = template
    console.log(template ? `Building for language: ${lang}, template: ${template}...` : `Building for language: ${lang}...`)

    await build({
      configFile: viteConfigPath,
      logLevel: 'warn'
    })

    const oldPath = path.resolve(distDir, 'index.html')
    if (!fs.existsSync(oldPath)) continue

    if (template) {
      const langDistDir = path.resolve(distDir, lang)
      fs.mkdirSync(langDistDir, { recursive: true })
      fs.renameSync(oldPath, path.resolve(langDistDir, `${template}.html`))
    } else {
      fs.renameSync(oldPath, path.resolve(distDir, `${lang}.html`))
    }
  }

  console.log('All builds completed successfully!')
}

runBuild().catch(err => {
  console.error('Build failed:', err)
  process.exit(1)
})
