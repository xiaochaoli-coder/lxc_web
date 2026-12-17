import { api_getMaxVersionInfo } from '@valulu/api/account'
import { $t, getAppVersion } from '@/utils'

class UpdateUtils {
  appleId: string = '6756293240'
  private readonly platform: string
  versionInfo: any | null = null
  currentVersion: string = ''
  latestVersion: string = ''
  allUpdate: boolean = false
  hasNewVersion: boolean = false
  private downloadUrl: string = ''
  private downloadedFilePath: string = ''
  private downloadTask: UniApp.DownloadTask | null = null
  downloadProgress: number = 0

  constructor() {
    this.platform = this.getPlatform()
  }

  async checkUpgrade(): Promise<boolean> {
    try {
      this.resetCheckState()

      const res = await api_getMaxVersionInfo({ type: 2 })
      this.versionInfo = res
      this.downloadUrl = res.filePath || ''
      this.latestVersion = res.versionNumber
      this.currentVersion = await getAppVersion()
      this.allUpdate = res.allUpdate
      this.hasNewVersion = this.compareVersion(this.currentVersion, this.latestVersion)

      return this.hasNewVersion
    } catch (error) {
      console.error('检查更新失败: ', error)
      throw error
    }
  }

  async download(progressCallback?: (progress: number) => void): Promise<string> {
    if (this.platform === 'ios') {
      await this.openAppStore()
      return ''
    }

    if (!this.downloadUrl) {
      throw new Error($t('upgrade.downloadUrlEmpty'))
    }

    this.cancelDownload()

    return new Promise((resolve, reject) => {
      this.downloadTask = uni.downloadFile({
        url: this.downloadUrl,
        success: res => {
          if (res.statusCode === 200) {
            this.downloadedFilePath = res.tempFilePath || ''
            this.downloadProgress = 100
            progressCallback?.(100)
            resolve(this.downloadedFilePath)
          } else {
            const error = new Error(`${$t('upgrade.downloadFailed')}: ${res.statusCode}`)
            console.error('下载失败: ', error)
            this.resetDownloadState()
            reject(error)
          }
        },
        fail: err => {
          const error = new Error(`${$t('upgrade.downloadFailed')}: ${err.errMsg || err.message}`)
          console.error('下载错误: ', error)
          this.resetDownloadState()
          reject(error)
        }
      })

      this.downloadTask.onProgressUpdate(res => {
        const progress = res.progress ?? 0
        this.downloadProgress = progress
        progressCallback?.(progress)
      })
    })
  }

  cancelDownload(): void {
    if (this.downloadTask) {
      this.downloadTask.abort()
      this.downloadTask = null
    }
    this.resetDownloadState()
  }

  async install(restart: boolean = true): Promise<void> {
    if (this.platform === 'ios') {
      await this.openAppStore()
      return
    }

    if (!this.downloadedFilePath) {
      throw new Error($t('upgrade.installPathEmpty'))
    }

    return new Promise((resolve, reject) => {
      plus.nativeUI.showWaiting($t('upgrade.installing'))

      plus.runtime.install(
        this.downloadedFilePath,
        { force: false },
        () => {
          plus.nativeUI.closeWaiting()
          if (restart) {
            this.restart()
          }
          resolve()
        },
        err => {
          plus.nativeUI.closeWaiting()
          const error = new Error(`${$t('upgrade.installFailed')}: ${err.message}`)
          console.error('安装失败: ', error)
          reject(error)
        }
      )
    })
  }

  async upgrade(progressCallback?: (progress: number) => void, restart: boolean = true): Promise<void> {
    await this.download(progressCallback)
    await this.install(restart)
  }

  restart(): void {
    plus.runtime.restart()
  }

  private async openAppStore(): Promise<void> {
    if (!this.appleId) {
      throw new Error($t('upgrade.iosNeedAppleId'))
    }

    plus.runtime.launchApplication({ action: `https://apps.apple.com/app/id${this.appleId}` }, error => {
      const err = new Error(`${$t('upgrade.openAppStoreFailed')}: ${error.message}`)
      console.error('打开apple应用商店失败: ', err)
      throw err
    })
  }

  private resetCheckState(): void {
    this.versionInfo = null
    this.currentVersion = ''
    this.latestVersion = ''
    this.hasNewVersion = false
    this.downloadUrl = ''
  }

  private resetDownloadState(): void {
    this.downloadedFilePath = ''
    this.downloadProgress = 0
    this.downloadTask = null
  }

  reset(): void {
    this.resetCheckState()
    this.resetDownloadState()
  }

  private getPlatform(): string {
    // #ifdef APP
    return uni.getSystemInfoSync().platform
    // #endif
    // #ifdef H5
    return 'h5'
    // #endif
  }

  private compareVersion(currentVer: string, latestVer: string): boolean {
    if (!currentVer || !latestVer) return false

    const current = currentVer.split('.').map(v => Number.parseInt(v, 10) || 0)
    const latest = latestVer.split('.').map(v => Number.parseInt(v, 10) || 0)

    const maxLen = Math.max(current.length, latest.length)

    for (let i = 0; i < maxLen; i++) {
      const curr = current[i] || 0
      const late = latest[i] || 0

      if (late > curr) return true
      if (late < curr) return false
    }

    return false
  }
}

export default new UpdateUtils()
