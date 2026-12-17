import { StorageKeyType } from '@valulu/enums'
import CryptoJS from 'crypto-js'
import { VUniStorage } from '@/utils/storage'

const CLIENT_PREFIX = 'app'

let cachedFingerprint: string | null = null
let pendingFingerprint: Promise<string> | null = null

/** SHA256 十六进制，固定 64 字符，供注册等接口上报 */
export type DeviceFingerprint = string

function hashDeviceFingerprint(parts: string[]): DeviceFingerprint {
  const raw = parts.filter(Boolean).join('|')
  return CryptoJS.SHA256(raw).toString(CryptoJS.enc.Hex)
}

function getOrCreateInstallId(): string {
  const stored = VUniStorage.get(StorageKeyType.DEVICE_INSTALL_ID)
  if (stored) {
    return stored
  }

  const installId = `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`
  VUniStorage.set(StorageKeyType.DEVICE_INSTALL_ID, installId)
  return installId
}

function getNativeDeviceUuid(): string {
  // #ifdef APP-PLUS
  try {
    return plus.device?.uuid ?? ''
  } catch {
    return ''
  }
  // #endif
  return ''
}

function collectDeviceFingerprint(): DeviceFingerprint {
  const { deviceId, deviceBrand, deviceModel, platform, system } = uni.getDeviceInfo()
  const installId = getOrCreateInstallId()
  const nativeUuid = getNativeDeviceUuid()

  return hashDeviceFingerprint([
    CLIENT_PREFIX,
    deviceId,
    deviceBrand,
    deviceModel,
    platform,
    system,
    installId,
    nativeUuid
  ])
}

/**
 * 获取设备指纹（进程内缓存，并发调用共享同一 Promise）
 */
export async function getDeviceFingerprint(): Promise<DeviceFingerprint> {
  if (cachedFingerprint) {
    return cachedFingerprint
  }

  if (!pendingFingerprint) {
    pendingFingerprint = Promise.resolve()
      .then(() => collectDeviceFingerprint())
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
