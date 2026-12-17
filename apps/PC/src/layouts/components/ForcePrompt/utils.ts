export interface UserConsentContext {
  timestampISO: string
  timezone: string | undefined
  timezoneOffsetMinutes: number
  ip?: any
  device: {
    type: 'mobile' | 'tablet' | 'desktop' | 'unknown'
    isMobile: boolean
    isTablet: boolean
    isDesktop: boolean
    os?: string
    osVersion?: string
    model?: string
    memoryGB?: number
    cores?: number
  }
  browser: {
    name?: string
    version?: string
    userAgent: string
    brands?: Array<{ brand: string, version: string }>
    uaFullVersion?: string
    platform?: string
    platformVersion?: string
  }
  language: {
    locale?: string
    locales: string[]
  }
  screen: {
    width: number
    height: number
    availWidth: number
    availHeight: number
    pixelRatio: number
    colorDepth: number
  }
}

async function timeoutFetch(input: RequestInfo | URL, init: RequestInit = {}, ms = 3000) {
  const controller = new AbortController()
  const id = setTimeout(() => controller.abort(), ms)
  try {
    const res = await fetch(input, { ...init, signal: controller.signal })
    return res
  } finally {
    clearTimeout(id)
  }
}

export async function getPublicIP(timeout: number) {
  try {
    // First: ipapi.co (with geo info)
    const res1 = await timeoutFetch('https://ipapi.co/json/', { headers: { Accept: 'application/json' } }, timeout)
    if (res1.ok) {
      const data = await res1.json()
      return {
        address: data.ip as string | undefined,
        city: data.city as string | undefined,
        region: data.region as string | undefined,
        country: data.country_name as string | undefined,
        countryCode: data.country as string | undefined,
        latitude: typeof data.latitude === 'number' ? data.latitude : undefined,
        longitude: typeof data.longitude === 'number' ? data.longitude : undefined,
        asn: data.asn as string | undefined,
        org: data.org as string | undefined,
        source: 'ipapi.co'
      }
    }
  } catch {}

  return { error: 'unavailable', source: 'none' }
}

function detectOS(ua: string) {
  if (/windows phone/i.test(ua)) return 'Windows Phone'
  if (/windows/i.test(ua)) return 'Windows'
  if (/android/i.test(ua)) return 'Android'
  if (/iPad|iPhone|iPod/.test(ua)) return 'iOS'
  if (/Macintosh|Mac OS X/.test(ua)) return 'macOS'
  if (/Linux/.test(ua)) return 'Linux'
  return 'Unknown'
}

function parseBrowser(ua: string) {
  // Order matters
  const rules: Array<[RegExp, string]> = [
    [/(edg)\/([\w.]+)/i, 'Edge'],
    [/(opr)\/([\w.]+)/i, 'Opera'],
    [/(chrome)\/([\w.]+)/i, 'Chrome'],
    [/(version)\/([\w.]).*safari/i, 'Safari'],
    [/(safari)\/([\w.]+)/i, 'Safari'],
    [/(firefox)\/([\w.]+)/i, 'Firefox'],
    [/msie\s([\w.]+)/i, 'IE'],
    [/trident.*rv:([\w.]+)/i, 'IE']
  ]
  for (const [re, name] of rules) {
    const m = ua.match(re)
    if (m) return { name, version: m[2] ?? m[1] }
  }
  return { name: 'Unknown', version: undefined }
}

function detectDeviceType(ua: string, uaDataMobile?: boolean) {
  const isTablet
    = /iPad|Tablet|Nexus 7|Nexus 9|SM-T|Kindle|Silk|PlayBook/i.test(ua)
      || (!!uaDataMobile === false && /Android/.test(ua) && !/Mobile/.test(ua))
  const isMobile
    = uaDataMobile === true
      || (/Mobi|iPhone|Android.+Mobile|Phone|BlackBerry|IEMobile|Opera Mini/i.test(ua) && !isTablet)
  const isDesktop = !isMobile && !isTablet
  const type: 'mobile' | 'tablet' | 'desktop' | 'unknown'
    = isMobile ? 'mobile' : isTablet ? 'tablet' : isDesktop ? 'desktop' : 'unknown'
  return { isMobile, isTablet, isDesktop, type }
}

async function getUAData() {
  const nav = navigator as any
  const ua = navigator.userAgent || ''
  const uaData = nav.userAgentData
  let brands: Array<{ brand: string, version: string }> | undefined
  let uaFullVersion: string | undefined
  let platform: string | undefined
  let platformVersion: string | undefined
  let model: string | undefined
  let uaDataMobile: boolean | undefined

  if (uaData) {
    try {
      uaDataMobile = !!uaData.mobile
      brands = Array.isArray(uaData.brands) ? uaData.brands : uaData.uaList || uaData.brands
      platform = uaData.platform
      const high = await uaData.getHighEntropyValues?.([
        'architecture',
        'bitness',
        'model',
        'platformVersion',
        'uaFullVersion',
        'fullVersionList'
      ])
      uaFullVersion = high?.uaFullVersion
      platformVersion = high?.platformVersion
      model = high?.model
      if (!brands && high?.fullVersionList) {
        brands = high.fullVersionList
      }
    } catch {
      // ignore
    }
  }

  const { name, version } = parseBrowser(ua)
  return {
    ua,
    name,
    version,
    brands,
    uaFullVersion,
    platform,
    platformVersion,
    model,
    uaDataMobile
  }
}

export async function collectUserContext(): Promise<UserConsentContext> {
  const timestampISO = new Date().toISOString()
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const timezoneOffsetMinutes = new Date().getTimezoneOffset()

  const {
    ua,
    name: browserName,
    version: browserVersion,
    brands,
    uaFullVersion,
    platform,
    platformVersion,
    model,
    uaDataMobile
  } = await getUAData()

  const os = detectOS(ua)
  const { isMobile, isTablet, isDesktop, type } = detectDeviceType(ua, uaDataMobile)

  const languages = navigator.languages ? [...navigator.languages] : [navigator.language].filter(Boolean)

  const screenInfo = {
    width: window.screen?.width ?? 0,
    height: window.screen?.height ?? 0,
    availWidth: window.screen?.availWidth ?? 0,
    availHeight: window.screen?.availHeight ?? 0,
    pixelRatio: window.devicePixelRatio ?? 1,
    colorDepth: window.screen?.colorDepth ?? 0
  }

  return {
    timestampISO,
    timezone,
    timezoneOffsetMinutes,
    device: {
      type,
      isMobile,
      isTablet,
      isDesktop,
      os,
      osVersion: undefined, // UA 解析可加深，但易不准；保留空位
      model,
      memoryGB: (navigator as any).deviceMemory,
      cores: (navigator as any).hardwareConcurrency
    },
    browser: {
      name: browserName,
      version: browserVersion,
      userAgent: ua,
      brands,
      uaFullVersion,
      platform,
      platformVersion
    },
    language: {
      locale: navigator.language,
      locales: languages
    },
    screen: screenInfo
  }
}
