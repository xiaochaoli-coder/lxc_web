const GA4_NAME_PATTERN = /^[A-Z]\w*$/i
const RESERVED_PREFIXES = ['_', 'firebase_', 'ga_', 'google_', 'gtag.']

const MAX_EVENT_NAME_LENGTH = 40
const MAX_PARAM_KEY_LENGTH = 40
const MAX_USER_PROPERTY_KEY_LENGTH = 24
const MAX_EVENT_PARAMS = 25
const MAX_USER_PROPERTIES = 25

function hasReservedPrefix(key: string) {
  return RESERVED_PREFIXES.some(prefix => key.startsWith(prefix))
}

function warn(message: string) {
  if (import.meta.env.DEV) {
    console.warn(`[Analytics] ${message}`)
  }
}

export function validateEventName(name: string) {
  if (!GA4_NAME_PATTERN.test(name)) {
    warn(`事件名 "${name}" 不符合 GA4 命名规则`)
  }
  if (name.length > MAX_EVENT_NAME_LENGTH) {
    warn(`事件名 "${name}" 超过 ${MAX_EVENT_NAME_LENGTH} 字符`)
  }
}

export function validateParamKey(key: string) {
  if (!GA4_NAME_PATTERN.test(key)) {
    warn(`参数名 "${key}" 不符合 GA4 命名规则`)
  }
  if (key.length > MAX_PARAM_KEY_LENGTH) {
    warn(`参数名 "${key}" 超过 ${MAX_PARAM_KEY_LENGTH} 字符`)
  }
  if (hasReservedPrefix(key)) {
    warn(`参数名 "${key}" 使用了 GA4 保留前缀`)
  }
}

export function validateEventParams(params: Record<string, unknown>) {
  const keys = Object.keys(params)
  if (keys.length > MAX_EVENT_PARAMS) {
    warn(`事件参数数量 ${keys.length} 超过上限 ${MAX_EVENT_PARAMS}`)
  }
  keys.forEach(validateParamKey)
}

export function validateUserProperties(properties: Record<string, unknown>) {
  const keys = Object.keys(properties)
  if (!keys.length) {
    warn('用户属性不能为空')
  }
  if (keys.length > MAX_USER_PROPERTIES) {
    warn(`用户属性数量 ${keys.length} 超过上限 ${MAX_USER_PROPERTIES}`)
  }
  keys.forEach(key => {
    if (!GA4_NAME_PATTERN.test(key)) {
      warn(`用户属性名 "${key}" 不符合 GA4 命名规则`)
    }
    if (key.length > MAX_USER_PROPERTY_KEY_LENGTH) {
      warn(`用户属性名 "${key}" 超过 ${MAX_USER_PROPERTY_KEY_LENGTH} 字符`)
    }
    if (hasReservedPrefix(key)) {
      warn(`用户属性名 "${key}" 使用了 GA4 保留前缀`)
    }
  })
}
