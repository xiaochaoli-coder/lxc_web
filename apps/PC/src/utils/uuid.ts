function randomHexChar(): string {
  return Math.floor(Math.random() * 16).toString(16)
}

function randomHexSegment(charCount: number): string {
  let segment = ''
  for (let index = 0; index < charCount; index++)
    segment += randomHexChar()
  return segment
}

/** 无 crypto 时：多段随机 hex，横线拼接为 uuid 形态 */
function createUuidFromRandomSegments(): string {
  return [
    randomHexSegment(8),
    randomHexSegment(4),
    randomHexSegment(4),
    randomHexSegment(4),
    randomHexSegment(12)
  ].join('-')
}

/** uuid v4 version nibble（4） */
const UUID_V4_VERSION_MASK = 15
const UUID_V4_VERSION_BITS = 64
/** uuid v4 variant（RFC 4122） */
const UUID_V4_VARIANT_MASK = 63
const UUID_V4_VARIANT_BITS = 128

/** 无 randomUUID 时：getRandomValues 生成 uuid v4 形态字符串 */
function createUuidFromRandomValues(cryptoObj: Crypto): string {
  const bytes = new Uint8Array(16)
  cryptoObj.getRandomValues(bytes)
  bytes[6] = (bytes[6]! & UUID_V4_VERSION_MASK) | UUID_V4_VERSION_BITS
  bytes[8] = (bytes[8]! & UUID_V4_VARIANT_MASK) | UUID_V4_VARIANT_BITS
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

interface CryptoLike {
  randomUUID?: () => string
  getRandomValues?: (array: Uint8Array) => Uint8Array
}

/**
 * 生成 uuid 字符串。
 * 优先 `crypto.randomUUID`；其次 `crypto.getRandomValues`；最后多段随机 hex 横线拼接。
 */
export function createUuid(): string {
  const cryptoObj = globalThis.crypto as CryptoLike | undefined
  if (cryptoObj?.randomUUID)
    return cryptoObj.randomUUID()
  if (cryptoObj?.getRandomValues)
    return createUuidFromRandomValues(cryptoObj as Crypto)
  return createUuidFromRandomSegments()
}
