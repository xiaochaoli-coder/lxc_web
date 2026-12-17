import CryptoJS from 'crypto-js'

export function buildReportId(
  deviceFingerprint: string,
  sessionId: string,
  windowStartTime: number
): string {
  const raw = `${deviceFingerprint}${sessionId}${windowStartTime}`
  return CryptoJS.SHA256(raw).toString(CryptoJS.enc.Hex)
}

export function normalizeApiPath(url: string): string {
  const withoutQuery = url.split('?')[0]

  try {
    if (withoutQuery.startsWith('http://') || withoutQuery.startsWith('https://')) {
      return new URL(withoutQuery).pathname
    }
  } catch {
    // ignore invalid URL
  }

  return withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`
}

export function getTargetKey(target: EventTarget | null): string {
  if (!(target instanceof Element)) {
    return 'unknown'
  }

  const tag = target.tagName.toLowerCase()
  const id = target.id ? `#${target.id}` : ''
  const className = typeof target.className === 'string' && target.className
    ? `.${target.className.trim().split(/\s+/)[0]}`
    : ''

  return `${tag}${id}${className}`.slice(0, 64)
}

export function getInputFieldKey(target: EventTarget | null): string {
  if (!(target instanceof Element)) {
    return 'unknown'
  }

  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
    const name = target.name ? `@${target.name}` : ''
    const id = target.id ? `#${target.id}` : ''
    return `${target.tagName.toLowerCase()}${id}${name}`.slice(0, 64)
  }

  return getTargetKey(target)
}
