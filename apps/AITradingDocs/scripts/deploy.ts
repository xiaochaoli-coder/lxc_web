import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import SftpClient from 'ssh2-sftp-client'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const LOCAL_DIR = path.join(__dirname, '..', '.vitepress', 'dist')
const REMOTE_DIR = '/usr/local/customers/dist'

async function deploy(): Promise<void> {
  const sftp = new SftpClient()

  const config: Record<string, unknown> = {
    host: '192.168.224.62',
    port: '22',
    username: 'root',
    password: 'Kpha@123#@!.'
  }

  try {
    process.stdout.write('Connecting to server...\n')
    await sftp.connect(config)
    process.stdout.write('Connected. Checking remote directory...\n')

    const exists = await sftp.exists(REMOTE_DIR)
    if (exists) {
      process.stdout.write('Removing existing remote directory...\n')
      await sftp.rmdir(REMOTE_DIR, true)
    }

    process.stdout.write('Uploading files...\n')
    sftp.on('upload', (info: { source: string, destination: string }) => {
      const relative = path.relative(LOCAL_DIR, info.source)
      process.stdout.write(`  ${relative}\n`)
    })
    await sftp.uploadDir(LOCAL_DIR, REMOTE_DIR)
    process.stdout.write('Deployed successfully.\n')
  } catch (err) {
    console.error('Deploy failed:', err)
    process.exit(1)
  } finally {
    await sftp.end()
  }
}

deploy().then()
