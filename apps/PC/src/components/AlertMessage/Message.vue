<script lang="tsx" setup>
import type { FunctionalComponent } from 'vue'
import { AlertTimeType, LocaleType } from '@valulu/enums'
import dayjs from 'dayjs'
import { useAppStore } from '@/stores/app'
import { formatTime, parseI18nString, centerEllipsis as utilsCenterEllipsis } from '@/utils'
import TemplateParser from '@/utils/templateParser'
import { useMessage } from './useMessage'

interface Props {
  data: any
  type: 'risk' | 'alert'
  symbolClick?: boolean
  title?: boolean
  content?: boolean
  noEllipsis?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  symbolClick: true,
  title: true,
  content: true
})

const emit = defineEmits<{
  symbolClick: [any]
  announcementClick: [any]
}>()

function centerEllipsis(text: string) {
  return props.noEllipsis ? text : utilsCenterEllipsis(text, 8, 4)
}

const { templateMap, typeKey } = useMessage(props.type)

const appStore = useAppStore()

function formatePercent(percent: number | string) {
  return Number(Number(percent).toFixed(2))
}

const alertTimeTypeMap = new Map<AlertTimeType, () => string>([
  [AlertTimeType.GAINS_FIXED, () => $t('message.priceRiseTo')],
  [AlertTimeType.DECLINE_FIXED, () => $t('message.priceFallTo')],
  [AlertTimeType.GAINS_MINUTE_5, () => $t('message.gain5Min')],
  [AlertTimeType.DECLINE_MINUTE_5, () => $t('message.decline5Min')],
  [AlertTimeType.GAINS_DAY_1, () => $t('message.gain1Day')],
  [AlertTimeType.DECLINE_DAY_1, () => $t('message.decline1Day')],
  [AlertTimeType.GAINS_DAY_7, () => $t('message.gain7Day')],
  [AlertTimeType.DECLINE_DAY_7, () => $t('message.decline7Day')]
])

function handleSymbol() {
  if (!props.symbolClick) return
  emit('symbolClick', props.data)
}

const Message: FunctionalComponent<{ type: 'title' | 'content' }> = ({ type }) => {
  let template: string
  // BTC ETH 在 止损退榜1 有特殊标题
  if (props.data[typeKey] === 6 && type === 'title' && [1, 1027].includes(props.data.keyword)) {
    const BTCETHTitleTemplate = {
      [LocaleType.ZH_CN]: '{{symbol}} 看涨追踪结束，可用 AI 趋势分析实时追踪趋势动向',
      [LocaleType.ZH_TW]: '{{symbol}} 看漲追蹤結束，可用 AI 趨勢分析即時追蹤趨勢動向',
      [LocaleType.EN_US]: '{{symbol}} bullish tracking ended — use AI trend analysis to track trends in real time',
      [LocaleType.VI_VN]: '{{symbol}} đã kết thúc theo dõi tăng giá; dùng phân tích xu hướng AI để theo dõi xu hướng theo thời gian thực'
    }
    template = BTCETHTitleTemplate[appStore.locale]
  } else {
    template = templateMap.get(props.data[typeKey])![type][appStore.locale]
  }
  const templateParser = new TemplateParser(template)
  templateParser.setStrategy('symbol', () => {
    return (
      <span
        class={type === 'title' ? 'color-text-brand-1 cursor-pointer' : ''}
        {...{ onClick: handleSymbol }}
      >
        {props.data.symbol}
      </span>
    )
  })
  templateParser.setStrategy('percentChange24h', () => {
    const result = formatePercent(props.data.percentChange24h)
    return (
      <span class="text-nowrap">
        {result}
        %
      </span>
    )
  })
  templateParser.setStrategy('rebound', () => {
    return (
      <span class="text-nowrap">
        {formatePercent(props.data.rebound)}
        %
      </span>
    )
  })
  templateParser.setStrategy('gains', () => {
    return (
      <span class="text-nowrap">
        {formatePercent(props.data.extField?.gains || props.data.gains)}
        %
      </span>
    )
  })
  templateParser.setStrategy('decline', () => {
    return (
      <span class="text-nowrap">
        {formatePercent(props.data.extField?.decline || props.data.decline)}
        %
      </span>
    )
  })
  templateParser.setStrategy('riskDecline', () => {
    return (
      <span class="text-nowrap">
        {formatePercent(props.data.riskDecline)}
        %
      </span>
    )
  })
  templateParser.setStrategy('tradeType', () => {
    if (props.data.tradeType === 1) return $t('common.spot')
    else if (props.data.tradeType === 2) return $t('common.futures')
  })
  templateParser.setStrategy('price', () => (
    <span class="color-text-brand-1">
      $
      {$b(props.data.price).toPrice()}
    </span>
  ))
  templateParser.setStrategy('scoring', () => props.data.scoring)
  templateParser.setStrategy('grade', () => props.data.grade)
  templateParser.setStrategy('threshold', () => (
    <span class="color-text-brand-1">
      $
      {$b(props.data.threshold).toPrice()}
    </span>
  ))
  templateParser.setStrategy('change', () => {
    return (
      <span class="text-nowrap">
        {formatePercent(props.data.change)}
        %
      </span>
    )
  })
  templateParser.setStrategy('total', () => {
    if (props.data.inflowType === 'INFLOW') {
      return `$${$b(props.data.maxInflow).toPrice()}`
    } else if (props.data.inflowType === 'VOLUME') {
      return `$${$b(props.data.maxAmount).toPrice()}`
    } else {
      return '{{total}}'
    }
  })
  templateParser.setStrategy('value', () => {
    return `$${$b(props.data.price * props.data.amount).toPrice()}`
  })
  templateParser.setStrategy('address', () => centerEllipsis(props.data.address))
  templateParser.setStrategy('fundsMovementType', () => {
    switch (props.data.fundsMovementType) {
      case 1:
      case 10:
        return $t('common.Inside24H')
      case 2:
      case 11:
        return $t('common.Outside24H')
      case 3:
        return ''
      default:
        return '{{fundsMovementType}}'
    }
  })
  templateParser.setStrategy('title', () => parseI18nString(props.data.title))
  templateParser.setStrategy('timeType', () => alertTimeTypeMap.get(props.data.timeType)!())
  templateParser.setStrategy('times', () => {
    return props.data.times
      .map(formatTime)
      .join(' ')
  })
  templateParser.setStrategy('amount', () => $b(props.data.amount).toFormatKMB({ decimalPlaces: 2 }))
  templateParser.setStrategy('flow', () => {
    if (props.data.flow === 1) {
      switch (appStore.locale) {
        case LocaleType.ZH_CN:
          return '向'
        case LocaleType.ZH_TW:
          return '向'
        case LocaleType.EN_US:
          return 'to'
        default:
          return 'to'
      }
    } else if (props.data.flow === 2) {
      switch (appStore.locale) {
        case LocaleType.ZH_CN:
          return '从'
        case LocaleType.ZH_TW:
          return '從'
        case LocaleType.EN_US:
          return 'from'
        default:
          return 'from'
      }
    } else {
      return '{{flow}}'
    }
  })
  templateParser.setStrategy('action', () => {
    if (props.data.flow === 1) {
      switch (appStore.locale) {
        case LocaleType.ZH_CN:
          return '转出'
        case LocaleType.ZH_TW:
          return '轉出'
        default:
          return '{{action}}'
      }
    } else if (props.data.flow === 2) {
      switch (appStore.locale) {
        case LocaleType.ZH_CN:
          return '收到'
        case LocaleType.ZH_TW:
          return '收到'
        default:
          return '{{action}}'
      }
    } else {
      return '{{action}}'
    }
  })
  templateParser.setStrategy('fromAddress', () => centerEllipsis(props.data.fromAddress))
  templateParser.setStrategy('toAddress', () => centerEllipsis(props.data.toAddress))
  templateParser.setStrategy('tradeHash', () => centerEllipsis(props.data.tradeHash))
  templateParser.setStrategy('updateTime', () => dayjs(props.data.updateTime).format('YYYY-MM-DD HH:mm:ss'))
  templateParser.setStrategy('content', () => {
    return <t-link theme="primary" hover="color" onClick={handleToAnnouncement}>{$t('common.view')}</t-link>
  })
  templateParser.setStrategy('fiveMinPriceChange', () => {
    const result = formatePercent(props.data.extField.fiveMinPriceChange)
    return (
      <span class="text-nowrap">
        {result}
        %
      </span>
    )
  })
  templateParser.setStrategy('tradeAmount24HContent', () => {
    const tradeAmount24H = props.data.extField?.tradeAmount24H || void 0
    if (!tradeAmount24H) {
      return ''
    }
    const result = $b(tradeAmount24H).toFormatKMB()
    switch (appStore.locale) {
      case LocaleType.ZH_CN:
        return (
          <span>
            24小时交易量
            <span class="text-nowrap">{result}</span>
            ，
          </span>
        )
      case LocaleType.ZH_TW:
        return (
          <span>
            24小時交易量
            <span class="text-nowrap">{result}</span>
            ，
          </span>
        )
      case LocaleType.EN_US:
        return (
          <span>
            24H Vol:
            <span class="text-nowrap">{result}</span>
            ,
            {' '}
          </span>
        )
      default:
        return (
          <span>
            24H Vol:
            <span class="text-nowrap">{result}</span>
            ,
            {' '}
          </span>
        )
    }
  })
  return templateParser.parser()
}

async function handleToAnnouncement() {
  emit('announcementClick', props.data)
}
</script>

<template>
  <div class="alert-message">
    <template v-if="templateMap.has(props.data[typeKey])">
      <Message v-if="props.title" class="title" type="title" />
      <Message v-if="props.content" class="content" type="content" />
    </template>
  </div>
</template>

<style lang="less" scoped>
.alert-message {
}
</style>
