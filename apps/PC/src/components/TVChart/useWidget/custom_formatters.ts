import type { CustomFormatters } from '../../../../public/charting_library'
import { $b } from '@/utils'

export const custom_formatters: CustomFormatters = {
  priceFormatterFactory: (symbolInfo, minTick) => {
    if (symbolInfo === null) {
      return null
    }
    return {
      format: (price, signPositive) => {
        return $b(price).toPrice()
      }
    }
  },
  studyFormatterFactory(format) {
    return {
      format: (value: number) => {
        if (format.type === 'volume') {
          return $b(value).toFormatKMB()
        }

        // 继承主图格式 → 走价格格式
        if (format.type === 'inherit') {
          return $b(value).toPrice()
        }

        if (format.type === 'price') {
          return $b(value).toPrice()
        }
        
        return value.toString()
      }
    }
  }
}
