/**
 * 千分位格式化
 * @param value - 输入值
 * @returns 格式化后的字符串
 * @example formatThousandth(1234567.89) => "1,234,567.89"
 * @example formatThousandth(-1234.5) => "-1,234.5"
 */
export function formatThousandth(value: string | number): string {
  if (!value && value !== 0) return ''

  const numStr = value.toString().replace(/,/g, '')
  if (!/^-?\d*(?:\.\d*)?$/.test(numStr)) return ''

  const isNegative = numStr.startsWith('-')
  const absoluteNumStr = isNegative ? numStr.slice(1) : numStr
  const parts = absoluteNumStr.split('.')

  // 整数部分添加千分位分隔符
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')

  return isNegative ? `-${parts.join('.')}` : parts.join('.')
}

/**
 * 清理输入，只保留合法的数字字符
 * @param input - 原始输入
 * @returns 清理后的字符串
 * @example sanitizeInput("123abc") => "123"
 * @example sanitizeInput("-0.5") => "-0.5"
 * @example sanitizeInput("1.2.3") => "1.23"
 */
export function sanitizeInput(input: string): string {
  if (!input) return ''

  const isNegative = input.startsWith('-')
  let cleanedInput = isNegative ? input.slice(1) : input

  // 移除所有非数字和小数点的字符
  cleanedInput = cleanedInput.replace(/[^0-9.]/g, '')

  // 只保留第一个小数点
  cleanedInput = cleanedInput.replace(/\.(?=.*\.)/g, '')

  // 处理前导零
  if (!cleanedInput.includes('.')) {
    // 没有小数点：00123 -> 123, 0 -> 0
    cleanedInput = cleanedInput.replace(/^0+(\d)/, '$1')
  } else {
    // 有小数点：01.5 -> 1.5, 0.5 -> 0.5
    const parts = cleanedInput.split('.')
    parts[0] = parts[0].replace(/^0+(\d)/, '$1') || (parts[0] ? '0' : '')
    cleanedInput = parts.join('.')
  }

  return cleanedInput === '' ? (isNegative ? '-' : '') : isNegative ? `-${cleanedInput}` : cleanedInput
}

/**
 * 标准化数字格式
 * @param value - 输入值
 * @returns 标准化后的字符串
 * @example normalizeNumber(".5") => "0.5"
 * @example normalizeNumber("1.000") => "1"
 * @example normalizeNumber("1.200") => "1.2"
 * @example normalizeNumber("-") => ""
 */
export function normalizeNumber(value: string): string {
  if (!value) return ''

  let normalized = value

  // 处理以点开头的情况：.5 -> 0.5
  if (normalized.startsWith('.')) {
    normalized = `0${normalized}`
  } else if (normalized.startsWith('-.')) {
    normalized = `-0${normalized.slice(1)}`
  }

  // 去掉尾随的无意义零：1.000 -> 1, 1.200 -> 1.2
  normalized = normalized.replace(/\.(\d*[1-9])?0+$/, (match, group) => (group ? `.${group}` : ''))

  // 去掉末尾孤立的小数点：1. -> 1
  normalized = normalized.replace(/\.$/, '')

  // 处理不完整的输入：只有负号或负号加零
  if (['-', '-0'].includes(normalized)) {
    return ''
  }

  return normalized
}

/**
 * 范围限制
 * @param value - 输入值
 * @param min - 最小值
 * @param max - 最大值
 * @returns 限制后的字符串
 * @example clampValue("100", 0, 50) => "50"
 * @example clampValue("-10", 0, 100) => "0"
 */
export function clampValue(value: string, min: number, max: number): string {
  if (min === -Infinity && max === Infinity) return value
  if (!value) return ''
  if (min > max) throw new Error('min must be less than max')

  const num = Number(value)
  // 如果不是有效数字，返回空字符串（防御性编程）
  if (Number.isNaN(num)) return ''

  const clamped = Math.min(Math.max(num, min), max)
  return String(clamped)
}
