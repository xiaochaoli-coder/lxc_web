import type { Template } from './types'
import { LocaleType } from '@valulu/enums'

const templateMap = new Map<number, Template>()

export enum OnChainTemplateType {
  IS_BTC = 1 << 0,
  IS_WITHDREW = 1 << 1
}

// BTC 提取
templateMap.set(OnChainTemplateType.IS_BTC | OnChainTemplateType.IS_WITHDREW, {
  title: {
    [LocaleType.ZH_CN]: '鲸鱼从{{exchangeName}}提取{{money}}',
    [LocaleType.ZH_TW]: '鯨魚從{{exchangeName}}提取{{money}}',
    [LocaleType.EN_US]: 'A whale withdrew {{money}} from {{exchangeName}}',
    [LocaleType.VI_VN]: 'Cá voi rút {{money}} từ {{exchangeName}}'
  },
  content: {
    [LocaleType.ZH_CN]: '某鲸鱼于{{time}}从{{exchangeName}}提取{{money}}，按提取时币价{{price}}计算，价值约为{{dollars}}，相关交易哈希为：{{hash}}。',
    [LocaleType.ZH_TW]: '某鯨魚於{{time}}從{{exchangeName}}提取{{money}}，按提取時幣價{{price}}計算，價值約為{{dollars}}，相關交易哈希為：{{hash}}。',
    [LocaleType.EN_US]: 'On {{time}}, A whale withdrew {{money}} from {{exchangeName}}. According to the currency price {{price}}, the value was ${{dollars}}. Transaction {{hash}}.',
    [LocaleType.VI_VN]: 'Một cá voi đã rút {{money}} từ {{exchangeName}} vào {{time}}, theo giá tại thời điểm rút {{price}}, giá trị ước tính khoảng {{dollars}}, mã hash giao dịch liên quan: {{hash}}.'
  }
})

// BTC 存入
templateMap.set(OnChainTemplateType.IS_BTC, {
  title: {
    [LocaleType.ZH_CN]: '鲸鱼向{{exchangeName}}存入{{money}}',
    [LocaleType.ZH_TW]: '鯨魚向{{exchangeName}}存入{{money}}',
    [LocaleType.EN_US]: 'A whale deposited {{money}} into {{exchangeName}}',
    [LocaleType.VI_VN]: 'Cá voi gửi {{money}} vào {{exchangeName}}'
  },
  content: {
    [LocaleType.ZH_CN]: '某鲸鱼于{{time}}向{{exchangeName}}存入{{money}}，按存入时币价{{price}}计算，价值约为{{dollars}}，相关交易哈希为：{{hash}}。',
    [LocaleType.ZH_TW]: '某鯨魚於{{time}}向{{exchangeName}}存入{{money}}，按存入時幣價{{price}}計算，價值約為{{dollars}}，相關交易哈希為：{{hash}}。',
    [LocaleType.EN_US]: 'On {{time}}, A whale deposited {{money}} into {{exchangeName}}. According to the currency price {{price}}, the value was ${{dollars}}. Transaction {{hash}}.',
    [LocaleType.VI_VN]: 'Một cá voi đã gửi {{money}} vào {{exchangeName}} vào {{time}}, theo giá tại thời điểm gửi {{price}}, giá trị ước tính khoảng {{dollars}}, mã hash giao dịch liên quan: {{hash}}.'
  }
})

// 非BTC 提取
templateMap.set(OnChainTemplateType.IS_WITHDREW, {
  title: {
    [LocaleType.ZH_CN]: '鲸鱼从{{exchangeName}}提取{{money}}',
    [LocaleType.ZH_TW]: '鯨魚從{{exchangeName}}提取{{money}}',
    [LocaleType.EN_US]: 'A whale withdrew {{money}} from {{exchangeName}}',
    [LocaleType.VI_VN]: 'Cá voi rút {{money}} từ {{exchangeName}}'
  },
  content: {
    [LocaleType.ZH_CN]: '某鲸鱼{{address}}于{{time}}从{{exchangeName}}提取{{money}}，截至目前该鲸鱼共持有{{balance}}。',
    [LocaleType.ZH_TW]: '某鯨魚{{address}}於{{time}}從{{exchangeName}}提取{{money}}，截至目前該鯨魚共持有{{balance}}。',
    [LocaleType.EN_US]: 'On {{time}}, A whale {{address}} withdrew {{money}} from {{exchangeName}}. The whale currently has a total of {{balance}}.',
    [LocaleType.VI_VN]: 'Cá voi {{address}} đã rút {{money}} từ {{exchangeName}} vào {{time}}, tính đến nay cá voi này đang nắm giữ tổng cộng {{balance}}.'
  }
})

// 非BTC 存入
templateMap.set(0, {
  title: {
    [LocaleType.ZH_CN]: '鲸鱼向{{exchangeName}}存入{{money}}',
    [LocaleType.ZH_TW]: '鯨魚向{{exchangeName}}存入{{money}}',
    [LocaleType.EN_US]: 'A whale deposited {{money}} into {{exchangeName}}',
    [LocaleType.VI_VN]: 'Cá voi gửi {{money}} vào {{exchangeName}}'
  },
  content: {
    [LocaleType.ZH_CN]: '某鲸鱼{{address}}于{{time}}向{{exchangeName}}存入{{money}}，按存入时币价{{price}}计算，价值约为{{dollars}}。交易后，该鲸鱼共持有{{balance}}。',
    [LocaleType.ZH_TW]: '某鯨魚{{address}}於{{time}}向{{exchangeName}}存入{{money}}，按存入時幣價{{price}}計算，價值約為{{dollars}}。交易後，該鯨魚共持有{{balance}}。',
    [LocaleType.EN_US]: 'On {{time}}, A whale {{address}} deposited {{money}} into {{exchangeName}}. According to the currency price {{price}}, the value was ${{dollars}}. The whale currently has a total of {{balance}}.',
    [LocaleType.VI_VN]: 'Cá voi {{address}} đã gửi {{money}} vào {{exchangeName}} vào {{time}}, theo giá tại thời điểm gửi {{price}}, giá trị ước tính khoảng {{dollars}}. Sau giao dịch, cá voi này đang nắm giữ tổng cộng {{balance}}.'
  }
})

export default templateMap
