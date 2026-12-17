export type ChainSeries = 'BTC' | 'ETH' | 'TRON' | 'SOL'

// 前端地址格式校验
export function checkAddress(address: string): ChainSeries | undefined {
  address = address.replace(/^0X/, '0x')
  if ([isBTCAddress, isLitecoinAddress, isDashAddress, isDogecoinAddress, isBitcoinCashAddress].some(fn => fn(address))) {
    return 'BTC'
  } else if (isETHAddress(address)) {
    return 'ETH'
  } else if (address.startsWith('T') && address.length >= 34) {
    return 'TRON'
  } else if (isSOLAddress(address)) {
    return 'SOL'
  }
}

export function isETHAddress(address: string) {
  return /^0x[a-fA-F0-9]{40}$/.test(address)
}

export function isSOLAddress(address: string) {
  return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)
}

export function isBTCAddress(address: string) {
  if (
    (address.startsWith('1') && address.length <= 34 && address.length >= 26)
    || (address.startsWith('3') && address.length === 34)
    || (address.startsWith('bc1') && address.length > 34)
  ) {
    return true
  }
  return false
}

export function isLitecoinAddress(address: string) {
  if (address.length >= 26 && address.length <= 63 && (address.startsWith('L') || address.startsWith('l') || address.startsWith('M'))) {
    return true
  }
  return false
}

export function isDashAddress(address: string) {
  if (address.length >= 26 && address.length <= 35) {
    if (address.startsWith('X') || address.startsWith('7')) {
      return true
    }
    return false
  }
}

export function isDogecoinAddress(address: string) {
  if (address.length >= 26 && address.length <= 35) {
    if (address.startsWith('D') || address.startsWith('9') || address.startsWith('A')) {
      return true
    }
    return false
  }
}

export function isBitcoinCashAddress(address: string) {
  if (address.length >= 26 && address.length <= 62 && (address.startsWith('p') || address.startsWith('q'))) {
    return true
  }
  return false
}
