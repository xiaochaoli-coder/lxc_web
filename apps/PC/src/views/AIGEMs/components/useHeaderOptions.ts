import type { TagValue } from '@/views/AIGEMs/types.ts'
import { api_getTradePageTime } from '@valulu/api/trade'
import { AIGEMsType } from '@valulu/enums'
import { useRequest } from 'alova/client'
import { formatTime } from '@/utils'
import {
  AIScoreType,
  HistoricalPricesType,
  HoldingCostType,
  MarketCapType,
  OnChainAddressType,
  PriceChangesType,
  PublicSentimentType
} from '@/views/AIGEMs/types.ts'

export interface Tag {
  label: () => string
  value: TagValue
  show?: Array<AIGEMsType>
}

export interface Option {
  title: string
  key: string
  options: Array<{
    label: string
    value: TagValue
  }>
}

export function useHeaderOptions(type: AIGEMsType) {
  function filterTags(tag: Tag) {
    if (Array.isArray(tag.show)) {
      return tag.show.includes(type)
    } else {
      return true
    }
  }

  function getAIScoreOptions(): Array<Tag> {
    return [
      {
        label: () => $t('common.AIScore'),
        value: AIScoreType.AI_SCORE,
        show: [AIGEMsType.LONG, AIGEMsType.SHORT]
      },
      {
        label: () => $t('common.scoreChange'),
        value: AIScoreType.SCORE_CHANGES,
        show: [AIGEMsType.LONG]
      },
      {
        label: () => $t('common.riskLevel'),
        value: AIScoreType.RISK_LEVEL,
        show: [AIGEMsType.LONG]
      }
    ].filter(filterTags)
  }

  function getHistoricalPricesOptions(): Array<Tag> {
    return [
      {
        label: () => $t('common.price'),
        value: HistoricalPricesType.PRICE
      },
      {
        label: () => 'ATH',
        value: HistoricalPricesType.ATH
      },
      {
        label: () => 'ATL',
        value: HistoricalPricesType.ATL
      },
      {
        label: () => $t('common.markTime'),
        value: HistoricalPricesType.MARK_TIME,
        show: [AIGEMsType.LONG, AIGEMsType.SHORT, AIGEMsType.MARK]
      },
      {
        label: () => $t('common.markPrice'),
        value: HistoricalPricesType.MARK_PRICE,
        show: [AIGEMsType.LONG, AIGEMsType.SHORT, AIGEMsType.MARK]
      },
      {
        label: () => $t('common.maxGain'),
        value: HistoricalPricesType.MAX_GAIN,
        show: [AIGEMsType.LONG, AIGEMsType.MARK]
      },
      {
        label: () => $t('common.maxLoss'),
        value: HistoricalPricesType.MAX_LOSS,
        show: [AIGEMsType.SHORT]
      },
      {
        label: () => $t('common.drawdown'),
        value: HistoricalPricesType.DRAWDOWN,
        show: [AIGEMsType.LONG, AIGEMsType.SHORT, AIGEMsType.MARK]
      }
    ].filter(filterTags)
  }

  function getPriceChangesOptions(): Array<Tag> {
    return [
      {
        label: () => `${$t('common.priceChange')}(1${$t('time.H')}%)`,
        value: PriceChangesType.H1
      },
      {
        label: () => `${$t('common.priceChange')}(24${$t('time.H')}%)`,
        value: PriceChangesType.H24
      },
      {
        label: () => `${$t('common.priceChange')}(7${$t('time.D')}%)`,
        value: PriceChangesType.D7
      },
      {
        label: () => `${$t('common.priceChange')}(30${$t('time.D')}%)`,
        value: PriceChangesType.D30
      },
      {
        label: () => `${$t('common.priceChange')}(60${$t('time.D')}%)`,
        value: PriceChangesType.D60
      },
      {
        label: () => `${$t('common.priceChange')}(90${$t('time.D')}%)`,
        value: PriceChangesType.D90
      }
    ]
  }

  function getHoldingCostOptions(): Array<Tag> {
    return [
      {
        label: () => $t('common.holdingCost'),
        value: HoldingCostType.HOLDING_COST
      },
      {
        label: () => $t('common.costChange'),
        value: HoldingCostType.COST_CHANGE
      },
      {
        label: () => $t('common.deviation'),
        value: HoldingCostType.DEVIATION
      }
    ]
  }

  function getMarketCapOptions(): Array<Tag> {
    return [
      {
        label: () => $t('common.marketCap'),
        value: MarketCapType.MARKET_CAP
      },
      {
        label: () => $t('common.circulationRate'),
        value: MarketCapType.CIRCULATION_RATE
      }
    ]
  }

  function getOnChainAddressOptions(): Array<Tag> {
    return [
      {
        label: () => $t('common.activeAddresses'),
        value: OnChainAddressType.ACTIVE_ADDRESSES
      },
      {
        label: () => $t('common.newAddresses'),
        value: OnChainAddressType.NEW_ADDRESSES
      }
    ]
  }

  function getPublicSentiment(): Array<Tag> {
    return [
      {
        label: () => $t('common.bullishSentiment'),
        value: PublicSentimentType.LONG,
        show: [AIGEMsType.LONG, AIGEMsType.SHORT, AIGEMsType.MARK]
      },
      {
        label: () => $t('common.bearishSentiment'),
        value: PublicSentimentType.SHORT,
        show: [AIGEMsType.LONG, AIGEMsType.SHORT, AIGEMsType.MARK]
      }
    ].filter(filterTags)
  }

  /**
   * Promise.withResolvers()
   * es 2024 polyfill
   */
  function promiseWithResolvers<T>() {
    let resolve!: (value: (T | PromiseLike<T>)) => void
    let reject!: (reason?: any) => void
    const promise = new Promise<T>((res, rej) => {
      resolve = res
      reject = rej
    })
    return { promise, resolve, reject }
  }

  const {
    promise,
    resolve
  } = promiseWithResolvers<Array<string>>()

  function formateAsyncOptions(list: Array<string>) {
    const volumeOptions: Array<Tag> = list.map(v => ({
      label: () => `${$t('common.volume')}(${formatTime(v)})`,
      value: `volume-${v}` as TagValue
    }))

    const netInflowOptions: Array<Tag> = list.map(v => ({
      label: () => `${$t('common.netInflow')}(${formatTime(v)})`,
      value: `netInflow-${v}` as TagValue
    }))

    return {
      volumeOptions,
      netInflowOptions
    }
  }

  async function getTags(value?: Array<TagValue | string>) {
    try {
      const data = await promise
      const { volumeOptions, netInflowOptions } = formateAsyncOptions(data)

      const tags = [
        ...getAIScoreOptions(),
        ...getHistoricalPricesOptions(),
        ...getPriceChangesOptions(),
        ...getHoldingCostOptions(),
        ...getMarketCapOptions(),
        ...getOnChainAddressOptions(),
        ...getPublicSentiment(),
        ...volumeOptions,
        ...netInflowOptions
      ]

      if (Array.isArray(value)) {
        return value.map(v => tags.find(tag => tag.value === v)!)
      } else {
        return tags
      }
    } catch (err) {
      console.error(err)
      return []
    }
  }

  const { loading, data } = useRequest(api_getTradePageTime, {
    initialData: () => []
  }).onSuccess(({ data }) => {
    resolve(data)
  })

  const options = computed<Array<Option>>(() => {
    const { volumeOptions, netInflowOptions } = formateAsyncOptions(data.value)
    return [
      {
        title: $t('common.AIScore'),
        key: 'AIScore',
        options: getAIScoreOptions()
      },
      {
        title: $t('common.tokenPrice'),
        key: 'historicalPrices',
        options: getHistoricalPricesOptions()
      },
      {
        title: $t('common.priceChanges'),
        key: 'priceChanges',
        options: getPriceChangesOptions()
      },
      {
        title: $t('common.holdingCost'),
        key: 'holdingCost',
        options: getHoldingCostOptions()
      },
      {
        title: $t('common.marketCap'),
        key: 'marketCap',
        options: getMarketCapOptions()
      },
      {
        title: $t('common.onChainAddress'),
        key: 'onChainAddress',
        options: getOnChainAddressOptions()
      },
      {
        title: $t('signal.publicSentiment'),
        key: 'publicSentiment',
        options: getPublicSentiment()
      },
      {
        title: $t('common.volume'),
        key: 'volume',
        options: [...volumeOptions]
      },
      {
        title: $t('common.netInflow'),
        key: 'netInflow',
        options: [...netInflowOptions]
      }
    ].filter(v => v.options.length).map(value => ({
      ...value,
      options: value.options.map(v => ({
        label: v.label(),
        value: v.value
      }))
    }))
  })

  return {
    loading,
    options,
    getTags
  }
}
