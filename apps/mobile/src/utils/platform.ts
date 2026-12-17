export enum PlatformType {
  H5 = 'h5',
  APP = 'app',
  MP_WEIXIN = 'mp-weixin',
  MP_ALIPAY = 'mp-alipay',
  MP_BAIDU = 'mp-baidu',
  MP_TOUTIAO = 'mp-toutiao',
  MP_QQ = 'mp-qq',
  QUICKAPP_WEBVIEW = 'quickapp-webview',
  UNKNOWN = 'unknown'
}

export const isH5 = (() => {
  // #ifdef H5
  return true
  // #endif
  return false
})()

export const isApp = (() => {
  // #ifdef APP
  return true
  // #endif
  return false
})()

export const isWechat = (() => {
  // #ifdef MP-WEIXIN
  return true
  // #endif
  return false
})()

export const isAlipay = (() => {
  // #ifdef MP-ALIPAY
  return true
  // #endif
  return false
})()

export const isBaidu = (() => {
  // #ifdef MP-BAIDU
  return true
  // #endif
  return false
})()

export const isToutiao = (() => {
  // #ifdef MP-TOUTIAO
  return true
  // #endif
  return false
})()

export const isQQ = (() => {
  // #ifdef MP-QQ
  return true
  // #endif
  return false
})()

export const isQuickApp = (() => {
  // #ifdef QUICKAPP-WEBVIEW
  return true
  // #endif
  return false
})()

export const isMP = (() => {
  // #ifdef MP
  return true
  // #endif
  return false
})()

export const isVue3 = (() => {
  // #ifdef VUE3
  return true
  // #endif
  return false
})()

// 获取当前平台类型
export function getPlatform(): PlatformType {
  // #ifdef H5
  return PlatformType.H5
  // #endif

  // #ifdef APP
  return PlatformType.APP
  // #endif

  // #ifdef MP-WEIXIN
  return PlatformType.MP_WEIXIN
  // #endif

  // #ifdef MP-ALIPAY
  return PlatformType.MP_ALIPAY
  // #endif

  // #ifdef MP-BAIDU
  return PlatformType.MP_BAIDU
  // #endif

  // #ifdef MP-TOUTIAO
  return PlatformType.MP_TOUTIAO
  // #endif

  // #ifdef MP-QQ
  return PlatformType.MP_QQ
  // #endif

  // #ifdef QUICKAPP-WEBVIEW
  return PlatformType.QUICKAPP_WEBVIEW
  // #endif

  return PlatformType.UNKNOWN
}

/** 埋点上报 platform：App 端为 ios / android / harmonyos 等，H5 / 小程序为运行端标识 */
export function getAnalyticsPlatform(): string {
  const runtime = getPlatform()

  if (runtime === PlatformType.APP) {
    const os = getSystemInfo()?.platform?.toLowerCase()
    if (os === 'ios') return 'ios'
    if (os === 'android') return 'android'
    if (os === 'harmonyos') return 'harmonyos'
    return os || 'app'
  }

  if (runtime !== PlatformType.UNKNOWN) {
    return runtime
  }

  const os = getSystemInfo()?.platform?.toLowerCase()
  return os || runtime
}

// 获取系统信息
export function getSystemInfo(): UniApp.GetSystemInfoResult | null {
  try {
    return uni.getSystemInfoSync()
  } catch (error) {
    console.error('获取系统信息失败:', error)
    return null
  }
}

// 判断设备类型
export function isMobile(): boolean {
  const systemInfo = getSystemInfo()
  return systemInfo ? systemInfo.deviceType === 'phone' : false
}

export function isTablet(): boolean {
  const systemInfo = getSystemInfo()
  return systemInfo ? systemInfo.deviceType === 'tablet' : false
}

// 判断操作系统
export function isIOS(): boolean {
  const systemInfo = getSystemInfo()
  return systemInfo ? systemInfo.platform === 'ios' : false
}

export function isAndroid(): boolean {
  const systemInfo = getSystemInfo()
  return systemInfo ? systemInfo.platform === 'android' : false
}

// 判断微信浏览器（H5环境）
export function isWechatBrowser(): boolean {
  // #ifdef H5
  if (typeof window !== 'undefined' && window.navigator) {
    const ua = window.navigator.userAgent.toLowerCase()
    return ua.includes('micromessenger')
  }
  // #endif
  return false
}

// 判断是否为PC浏览器（H5环境）
export function isPC(): boolean {
  // #ifdef H5
  if (typeof window !== 'undefined' && window.navigator) {
    const userAgent = window.navigator.userAgent
    const mobileKeywords = ['Android', 'iPhone', 'iPad', 'iPod', 'BlackBerry', 'Windows Phone']
    return !mobileKeywords.some(keyword => userAgent.includes(keyword))
  }
  // #endif
  return false
}

// 平台信息对象
export const platformInfo = {
  get type() {
    return getPlatform()
  },
  get isH5() {
    return isH5
  },
  get isApp() {
    return isApp
  },
  get isMP() {
    return isMP
  },
  get isWechat() {
    return isWechat
  },
  get isMobile() {
    return isMobile()
  },
  get isIOS() {
    return isIOS()
  },
  get isAndroid() {
    return isAndroid()
  }
}
