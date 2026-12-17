import chokidar from 'chokidar'
import { exec } from 'child_process'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const watchDir = path.resolve(__dirname, '../lang')
const command = 'pnpm run build'

if (!command) {
  console.error('[watch] 请传入要执行的命令')
  process.exit(1)
}

console.log(`[watch] 正在监听多语言目录: ${watchDir}`)

const watcher = chokidar.watch(watchDir, {
  persistent: true,
  ignoreInitial: true
})

watcher.on('all', (event, filePath) => {
  console.log(`[watch] 检测到 ${event}: ${filePath}`)
  exec(command, (err, stdout, stderr) => {
    if (err) {
      console.error(`[watch] 执行失败: ${err.message}`)
      return
    }
    if (stdout) console.log(stdout)
    if (stderr) console.error(stderr)
  })
})

process.on('SIGINT', () => {
  console.log('[watch] 收到退出信号，正在关闭...')
  watcher.close().then(() => {
    console.log('[watch] 已停止监听')
    process.exit(0)
  })
})
