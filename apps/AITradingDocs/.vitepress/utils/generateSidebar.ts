import type { DefaultTheme } from 'vitepress'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { sidebarOrderMap } from '../sidebar-order'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DOCS_DIR = path.resolve(__dirname, '..', '..', 'docs')

const EXCLUDE_DIRS = new Set(['newMds', 'demo', 'public'])
const EXCLUDE_FILES = new Set(['index.md', 'README.md'])

function readTitleFromMarkdown(filePath: string): string | undefined {
  const content = fs.readFileSync(filePath, 'utf-8')
  if (!content.startsWith('---')) return

  const end = content.indexOf('---', 3)
  if (end === -1) return

  const frontmatter = content.slice(3, end)
  const titleMatch = frontmatter.match(/^title:\s*(.+)$/m)
  if (!titleMatch) return

  return titleMatch[1].trim().replace(/^['"]|['"]$/g, '')
}

function toLink(relativePath: string): string {
  const withoutExt = relativePath.replace(/\.md$/, '')
  return `/${withoutExt.split(path.sep).join('/')}`
}

function toLabel(fileName: string, filePath: string): string {
  return readTitleFromMarkdown(filePath) ?? fileName.replace(/\.md$/, '')
}

function getEntrySortKey(entry: fs.Dirent): string {
  if (entry.isDirectory()) return entry.name
  return entry.name.replace(/\.md$/, '')
}

function sortEntries(
  entries: fs.Dirent[],
  order?: readonly string[]
): fs.Dirent[] {
  const orderIndex = order
    ? new Map(order.map((name, index) => [name, index]))
    : undefined

  return [...entries].sort((left, right) => {
    const leftKey = getEntrySortKey(left)
    const rightKey = getEntrySortKey(right)
    const leftIndex = orderIndex?.get(leftKey) ?? Number.MAX_SAFE_INTEGER
    const rightIndex = orderIndex?.get(rightKey) ?? Number.MAX_SAFE_INTEGER

    if (leftIndex !== rightIndex) return leftIndex - rightIndex
    return leftKey.localeCompare(rightKey, 'zh-CN')
  })
}

function getSidebarOrder(relativeDir: string): readonly string[] | undefined {
  const normalizedDir = relativeDir.split(path.sep).join('/')
  return sidebarOrderMap[normalizedDir]
}

function buildSidebarItems(dir: string, relativeDir = ''): DefaultTheme.SidebarItem[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  const sortedEntries = sortEntries(
    entries,
    getSidebarOrder(relativeDir)
  )

  const items: DefaultTheme.SidebarItem[] = []

  for (const entry of sortedEntries) {
    const entryRelativePath = relativeDir
      ? path.join(relativeDir, entry.name)
      : entry.name

    if (entry.isDirectory()) {
      if (EXCLUDE_DIRS.has(entry.name)) continue

      const subItems = buildSidebarItems(
        path.join(dir, entry.name),
        entryRelativePath
      )
      if (!subItems.length) continue

      items.push({
        text: entry.name,
        collapsed: true,
        items: subItems
      })
      continue
    }

    if (!entry.name.endsWith('.md') || EXCLUDE_FILES.has(entry.name)) continue

    items.push({
      text: toLabel(entry.name, path.join(dir, entry.name)),
      link: toLink(entryRelativePath)
    })
  }

  return items
}

export function generateSidebar(): DefaultTheme.SidebarItem[] {
  return buildSidebarItems(DOCS_DIR)
}
