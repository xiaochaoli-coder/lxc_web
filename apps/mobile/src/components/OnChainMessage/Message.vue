<script setup lang="tsx">
import type { FunctionalComponent } from 'vue'
import { LocaleType } from '@valulu/enums'
import templateMap, { OnChainTemplateType } from '@valulu/on-chain-template'
import dayjs from 'dayjs'
import { UniText } from '@/components/TsxHelper'
import { useAppStore } from '@/stores/app'
import { $b, likeBTC, centerEllipsis as utilsCenterEllipsis } from '@/utils'
import TemplateParser from '@/utils/templateParser'

interface Props {
  data: any
  title?: boolean
  content?: boolean
  noEllipsis?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: true,
  content: true
})

const emit = defineEmits<{
  (e: 'symbolClick'): void
}>()

function centerEllipsis(text: string) {
  return props.noEllipsis ? text : utilsCenterEllipsis(text, 8, 4)
}

const appStore = useAppStore()

const isBTC = computed(() => {
  const { coinInfo } = props.data
  return likeBTC(coinInfo.chainName) && coinInfo.coinKey !== 'BTC_USDT'
})

const Message: FunctionalComponent<{ type: 'title' | 'content' }> = ({ type }) => {
  let onChainTemplateType = 0
  if (isBTC.value) {
    onChainTemplateType |= OnChainTemplateType.IS_BTC
  }
  if (props.data.fromExchangeName) {
    onChainTemplateType |= OnChainTemplateType.IS_WITHDREW
  }
  const template = templateMap.get(onChainTemplateType)![type][appStore.locale]
  const templateParser = new TemplateParser(template)
  templateParser.setStrategy('exchangeName', () => {
    if (props.data.exchangeInfo.exchangeCount === 1) {
      return props.data.exchangeInfo.name
    } else {
      switch (appStore.locale) {
        case LocaleType.ZH_CN:
          return '多个交易所'
        case LocaleType.ZH_TW:
          return '多個交易所'
        case LocaleType.EN_US:
          return 'several exchanges'
        case LocaleType.VI_VN:
          return 'Nhiều sàn giao dịch'
        default:
          return 'several exchanges'
      }
    }
  })
  templateParser.setStrategy('time', () => {
    return dayjs(new Date(props.data.blockTime)).format('YYYY-MM-DD HH:mm:ss')
  })
  templateParser.setStrategy('money', () => {
    return (
      <UniText>
        <UniText class="color-text-brand-1">{`${$b(props.data.exchangeInfo.amount || props.data.amount).toFormat(2)} `}</UniText>
        <UniText>{props.data.coinInfo.symbol}</UniText>
      </UniText>
    )
  })
  templateParser.setStrategy('price', () => {
    return (
      <UniText>
        {'1 '}
        {props.data.coinInfo.symbol}
        {' = '}
        {$b(props.data.coinInfo.price).toPrice()}
        {' USD'}
      </UniText>
    )
  })
  templateParser.setStrategy('dollars', () => {
    return (
      <UniText class="color-text-brand-1">
        {`$${$b(props.data.exchangeInfo.amount || props.data.amount)
          .times(props.data.coinInfo.price)
          .toFormat(2)}`}
      </UniText>
    )
  })
  templateParser.setStrategy('hash', () => {
    return (
      <UniText>
        {centerEllipsis(props.data.transHash)}
      </UniText>
    )
  })
  templateParser.setStrategy('address', () => {
    return (
      <UniText>
        {centerEllipsis(props.data.addressInfo.address)}
      </UniText>
    )
  })
  templateParser.setStrategy('balance', () => {
    return `${$b(props.data.addressInfo.balance).toFormat(2)} ${props.data.coinInfo.symbol}`
  })
  return templateParser.parser()
}
</script>

<template>
  <view class="on-chain-message">
    <Message v-if="props.title" class="title" type="title" />
    <Message v-if="props.content" class="content" type="content" />
  </view>
</template>

<style scoped lang="less">
.on-chain-message {
}
</style>
