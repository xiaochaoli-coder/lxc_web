// @ts-nocheck

const path = require('node:path')
const Client = require('ssh2-sftp-client')

const config = {
  host: '', // 服务器 IP 地址
  port: '22', // SSH 端口
  username: 'root', // 登录用户名
  password: 'Kpha@123#@!.' // 登录密码
  // privateKey: fs.readFileSync('/path/to/your/private-key') // 如果使用私钥
}

const localPath = path.join(__dirname, 'dist') // 本地构建目录
const remotePath = '/root/valuescan-kline/dist' // 远程项目目录
const backupPath = '/root/valuescan-kline-backup' // 远程备份目录

const envIndex = process.argv.indexOf('--env')
if (envIndex === -1 || !process.argv[envIndex + 1]) {
  console.error('Missing or incorrect --env parameter.')
  process.exit(1)
}
const env = process.argv[envIndex + 1]

if (env === 'dev') {
  config.host = '192.168.224.62' // 测试服
} else if (env === 'pre-prod') {
  config.host = '192.168.224.86' // 预正式服
}

if (!config.host) {
  console.error('The server address is incorrect.')
  process.exit(1)
}

console.log('env:', env)
console.log('host:', config.host)

const sftp = new Client()

async function deploy() {
  try {
    await sftp.connect(config)
    console.log('Connected to server')
    sftp.on('upload', info => {
      console.log(`Listener: Uploaded -- ${info.source}`)
    })

    const remoteExists = await sftp.exists(remotePath)
    if (!remoteExists) {
      console.error(`Error: Remote path "${remotePath}" does not exist.`)
      process.exit(1)
    }

    const backupExists = await sftp.exists(backupPath)
    if (!backupExists) {
      await sftp.mkdir(backupPath, true)
      console.log(`Backup directory created: ${backupPath}`)
    }

    const tempPath = `${remotePath}_temp`
    console.log('Uploading new files...')
    await sftp.uploadDir(localPath, tempPath)
    console.log('Upload completed.')

    console.log('Backing up old files...')
    const time = new Date(+new Date() + 8 * 3600 * 1000).toJSON().substring(0, 19)
    await sftp.rename(remotePath, `${backupPath}/dist_${time}`)
    console.log(`Old files backed up to: ${backupPath}/dist_${time}`)

    await sftp.rename(tempPath, remotePath)
    console.log('Deployment Successful.')
  } catch (err) {
    console.error('Error during the update process:', err)
  } finally {
    sftp.end()
  }
}

deploy()
