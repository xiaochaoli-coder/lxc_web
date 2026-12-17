import FingerprintJS from '@fingerprintjs/fingerprintjs'
import CryptoJS from 'crypto-js'

const CLIENT_PREFIX = 'pc'

let cachedFingerprint: string | null = null
let pendingFingerprint: Promise<string> | null = null

/** SHA256 十六进制，固定 64 字符，供注册等接口上报 */
export type DeviceFingerprint = string

function hashDeviceFingerprint(parts: string[]): DeviceFingerprint {
  const raw = parts.filter(Boolean).join('|')
  return CryptoJS.SHA256(raw).toString(CryptoJS.enc.Hex)
}

async function collectDeviceFingerprint(): Promise<DeviceFingerprint> {
  const agent = await FingerprintJS.load()
  const { visitorId } = await agent.get()
  return hashDeviceFingerprint([CLIENT_PREFIX, visitorId])
}

/**
 * 获取设备指纹（进程内缓存，并发调用共享同一 Promise）
 */
export async function getDeviceFingerprint(): Promise<DeviceFingerprint> {
  if (cachedFingerprint) {
    return cachedFingerprint
  }

  if (!pendingFingerprint) {
    pendingFingerprint = collectDeviceFingerprint()
      .then(fingerprint => {
        cachedFingerprint = fingerprint
        return fingerprint
      })
      .finally(() => {
        pendingFingerprint = null
      })
  }

  return pendingFingerprint
}

/** 清除进程内缓存（一般仅测试需要） */
export function clearDeviceFingerprintCache() {
  cachedFingerprint = null
  pendingFingerprint = null
}
