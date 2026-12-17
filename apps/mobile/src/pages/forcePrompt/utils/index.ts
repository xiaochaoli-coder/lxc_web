function requestWithTimeout(url: string, timeout: number) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('请求超时'))
    }, timeout)
    
    uni.request({
      url,
      method: 'GET',
      success: (res: any) => {
        clearTimeout(timer)
        if (res.statusCode === 200) {
          resolve(res.data)
        } else {
          reject(new Error(`HTTP ${res.statusCode}`))
        }
      },
      fail: (error: any) => {
        clearTimeout(timer)
        reject(error)
      }
    })
  })
}

export async function getPublicIP(timeout: number) {
  try {
    const data = await requestWithTimeout('https://ipapi.co/json/', timeout)
    return {
      ip: data.ip,
      country: data.country_name || data.country,
      region: data.region || data.region_code,
      city: data.city,
      isp: data.org || data.isp,
      latitude: data.latitude,
      longitude: data.longitude
    }
  } catch (error: any) {
    console.log('接口失败:', error)
    return null
  }
}
export async function collectUserContext(): Promise<Record<string, any>> {
  const timestampISO = new Date().toISOString()
  // const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const timezoneOffsetMinutes = new Date().getTimezoneOffset()
  const sysInfo = await uni.getSystemInfo()
  const deviceInfo = uni.getDeviceInfo()
  const windowInfo = uni.getWindowInfo()

  return {
    timestampISO,
    // timezone,
    timezoneOffsetMinutes,
    system: sysInfo,
    device: deviceInfo,
    window: windowInfo
  }
}
