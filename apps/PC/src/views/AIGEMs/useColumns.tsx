import type { Column, SortEvent } from '@/components/Table'
import type { Time } from '@/components/TimeSelect'
import type { TagValue } from '@/views/AIGEMs/types.ts'
import { AIGEMsType } from '@valulu/enums'
import RiskLevel from '@/components/AIScore/RiskLevel.vue'
import { RenderPercentChange } from '@/components/TableColumnRender'
import { formatTime } from '@/utils'
import {
  renderGainPercentChange,
  renderLongDate,
  renderLossPercentChange,
  renderMark,
  renderNumber,
  renderNumberChange,
  renderPercent,
  renderPercentChange,
  renderPrice,
  renderSymbol
} from '@/utils/tableColumnRender.tsx'
import {
  AIScoreType,
  HistoricalPricesType,
  HoldingCostType,
  MarketCapType,
  OnChainAddressType,
  PriceChangesType,
  PublicSentimentType
} from '@/views/AIGEMs/types.ts'

export function useColumns(type: AIGEMsType, tagList: Ref<Array<TagValue>>, expand = true) {
  const extraQueryParams = reactive<{
    volumes: Array<string>
    inflows: Array<string>
    [key: string]: any
  }>({
    volumes: [],
    inflows: []
  })

  function resetExtraQueryParams() {
    Object.keys(extraQueryParams).forEach(key => {
      extraQueryParams[key] = void 0
    })
    extraQueryParams.volumes = []
    extraQueryParams.inflows = []
  }

  const fixedColumns = computed<Array<Column>>(() => [
    {
      dataIndex: 'favor',
      render: renderMark,
      fixed: 'left'
    },
    {
      type: 'index',
      title: '#',
      render: (data, column, value, index) => index + 1,
      fixed: 'left'
    },
    {
      title: $t('common.token'),
      dataIndex: 'symbol',
      render: renderSymbol,
      fixed: 'left'
    }
    // {
    //   title: `${$t('common.price')}($)`,
    //   dataIndex: 'price',
    //   align: 'right',
    //   render: renderPrice
    // }
  ])

  const columnMap = reactive(new Map<TagValue, () => Column>())

  // AI评分
  columnMap.set(AIScoreType.AI_SCORE, () => ({
    title: $t('common.AIScore'),
    tip: $t('common.AIScoreTip'),
    dataIndex: 'total_score',
    align: 'right',
    sort: true,
    slot: 'AIScore'
  }))
  columnMap.set(AIScoreType.SCORE_CHANGES, () => ({
    title: $t('common.scoreChange'),
    tip: $t('common.scoreChangeTip'),
    dataIndex: 'beforeScore',
    align: 'right',
    render: (data, column, value, index) => {
      const result = data.score - value
      switch ($b(result).comparedTo(0)) {
        case 1:
          return <span class="color-state-success-500">{`+${result}`}</span>
        case -1:
          return <span class="color-state-error-500">{result}</span>
        default:
          return <span class="color-text-500">{result}</span>
      }
    }
  }))
  columnMap.set(AIScoreType.RISK_LEVEL, () => ({
    title: $t('common.riskLevel'),
    tip: $t('common.riskLevelTip'),
    dataIndex: 'grade',
    align: 'right',
    render: (data, column, value, index) => <RiskLevel level={value} />
  }))

  // 历史价格
  columnMap.set(HistoricalPricesType.PRICE, () => {
    return {
      title: `${$t('common.price')}($)`,
      dataIndex: 'price',
      align: 'right',
      render: renderPrice
    }
  })
  columnMap.set(HistoricalPricesType.ATH, () => {
    extraQueryParams.maxPrice = true
    return {
      title: 'ATH($)',
      dataIndex: 'maxPrice',
      align: 'right',
      render: renderPrice
    }
  })
  columnMap.set(HistoricalPricesType.ATL, () => {
    extraQueryParams.minPrice = true
    return {
      title: 'ATL($)',
      dataIndex: 'minPrice',
      align: 'right',
      render: renderPrice
    }
  })
  columnMap.set(HistoricalPricesType.MARK_TIME, () => ({
    title: $t('common.markTime'),
    tip: (function () {
      switch (type) {
        case AIGEMsType.LONG:
          return $t('common.markTimeTip1')
        case AIGEMsType.SHORT:
          return $t('common.markTimeTip3')
        case AIGEMsType.MARK:
          return $t('common.markTimeTip2')
        default:
          return ''
      }
    })(),
    dataIndex: 'date',
    align: 'right',
    sort: true,
    render: renderLongDate
  }))
  columnMap.set(HistoricalPricesType.MARK_PRICE, () => ({
    title: `${$t('common.markPrice')}($)`,
    tip: (function () {
      switch (type) {
        case AIGEMsType.LONG:
          return $t('common.markPriceTip1')
        case AIGEMsType.SHORT:
          return $t('common.markPriceTip3')
        case AIGEMsType.MARK:
          return $t('common.markPriceTip2')
        default:
          return ''
      }
    })(),
    dataIndex: 'oldPrice',
    align: 'right',
    render: renderPrice
  }))
  columnMap.set(HistoricalPricesType.MAX_GAIN, () => ({
    title: $t('common.maxGain'),
    tip: (function () {
      switch (type) {
        case AIGEMsType.LONG:
          return $t('common.maxGainTip1')
        case AIGEMsType.MARK:
          return $t('common.maxGainTip2')
        default:
          return ''
      }
    })(),
    dataIndex: 'gains',
    align: 'right',
    sort: true,
    render: renderGainPercentChange
  }))
  columnMap.set(HistoricalPricesType.MAX_LOSS, () => ({
    title: $t('common.maxLoss'),
    tip: (function () {
      switch (type) {
        case AIGEMsType.SHORT:
          return $t('common.maxLossTip1')
        case AIGEMsType.MARK:
          return $t('common.maxGainTip2')
        default:
          return ''
      }
    })(),
    dataIndex: 'decline',
    align: 'right',
    sort: true,
    render: renderGainPercentChange
  }))
  if ([AIGEMsType.LONG, AIGEMsType.MARK].includes(type)) {
    columnMap.set(HistoricalPricesType.DRAWDOWN, () => ({
      title: $t('common.drawdown'),
      tip: (function () {
        switch (type) {
          case AIGEMsType.LONG:
            return $t('common.drawdownTip1')
          case AIGEMsType.MARK:
            return $t('common.drawdownTip2')
          default:
            return ''
        }
      })(),
      dataIndex: 'decline',
      align: 'right',
      sort: true,
      render: renderLossPercentChange
    }))
  } else if (type === AIGEMsType.SHORT) {
    columnMap.set(HistoricalPricesType.DRAWDOWN, () => ({
      title: $t('common.drawdown'),
      tip: $t('common.drawdownTip3'),
      dataIndex: 'gains',
      align: 'right',
      sort: true,
      render: renderLossPercentChange
    }))
  }

  // 价格变化
  columnMap.set(PriceChangesType.H1, () => {
    extraQueryParams.percentChange1h = true
    return {
      title: `${$t('common.priceChange')}(1${$t('time.H')}%)`,
      dataIndex: 'percentChange1h',
      align: 'right',
      sort: true,
      slot: 'percentChange',
      render: renderPercentChange
    }
  })
  columnMap.set(PriceChangesType.H24, () => {
    extraQueryParams.percentChange24h = true
    return {
      title: `${$t('common.priceChange')}(24${$t('time.H')}%)`,
      dataIndex: 'percentChange24h',
      align: 'right',
      sort: true,
      slot: 'percentChange',
      render: renderPercentChange
    }
  })
  columnMap.set(PriceChangesType.D7, () => {
    extraQueryParams.percentChange7d = true
    return {
      title: `${$t('common.priceChange')}(7${$t('time.D')}%)`,
      dataIndex: 'percentChange7d',
      align: 'right',
      sort: true,
      slot: 'percentChange',
      render: renderPercentChange
    }
  })
  columnMap.set(PriceChangesType.D30, () => {
    extraQueryParams.percentChange30d = true
    return {
      title: `${$t('common.priceChange')}(30${$t('time.D')}%)`,
      dataIndex: 'percentChange30d',
      align: 'right',
      sort: true,
      slot: 'percentChange',
      render: renderPercentChange
    }
  })
  columnMap.set(PriceChangesType.D60, () => {
    extraQueryParams.percentChange60d = true
    return {
      title: `${$t('common.priceChange')}(60${$t('time.D')}%)`,
      dataIndex: 'percentChange60d',
      align: 'right',
      sort: true,
      slot: 'percentChange',
      render: renderPercentChange
    }
  })
  columnMap.set(PriceChangesType.D90, () => {
    extraQueryParams.percentChange90d = true
    return {
      title: `${$t('common.priceChange')}(90${$t('time.D')}%)`,
      dataIndex: 'percentChange90d',
      align: 'right',
      sort: true,
      slot: 'percentChange',
      render: renderPercentChange
    }
  })

  // 持仓成本
  columnMap.set(HoldingCostType.HOLDING_COST, () => {
    extraQueryParams.cost = true
    return {
      title: `${$t('common.holdingCost')}($)`,
      dataIndex: 'cost',
      align: 'right',
      sort: true,
      render: renderPrice
    }
  })
  columnMap.set(HoldingCostType.COST_CHANGE, () => {
    extraQueryParams.costChange = true
    return {
      title: $t('common.costChange'),
      dataIndex: 'costChange',
      align: 'right',
      sort: true,
      render: renderPercentChange
    }
  })
  columnMap.set(HoldingCostType.DEVIATION, () => {
    extraQueryParams.deviation = true
    return {
      title: $t('common.deviation'),
      dataIndex: 'deviation',
      align: 'right',
      sort: true,
      render: renderPercentChange
    }
  })

  // 市值
  columnMap.set(MarketCapType.MARKET_CAP, () => {
    extraQueryParams.marketCap = true
    return {
      title: $t('common.marketCap'),
      dataIndex: 'marketCap',
      align: 'right',
      sort: true,
      slot: 'marketCap',
      render: renderNumber
    }
  })
  columnMap.set(MarketCapType.CIRCULATION_RATE, () => {
    extraQueryParams.circulationRate = true
    return {
      title: $t('common.circulationRate'),
      dataIndex: 'circulationRate',
      align: 'right',
      sort: true,
      render: renderPercent
    }
  })

  // 链上地址
  columnMap.set(OnChainAddressType.ACTIVE_ADDRESSES, () => {
    extraQueryParams.active = true
    return {
      title: $t('common.activeAddresses'),
      tip: $t('common.activeAddressesTip'),
      dataIndex: 'active',
      align: 'right',
      sort: true,
      render: renderNumber
    }
  })
  columnMap.set(OnChainAddressType.NEW_ADDRESSES, () => {
    extraQueryParams.newly = true
    return {
      title: $t('common.newAddresses'),
      tip: $t('common.newAddressesTip'),
      dataIndex: 'newly',
      align: 'right',
      sort: true,
      render: renderNumber
    }
  })

  // 大众情绪
  columnMap.set(PublicSentimentType.LONG, () => {
    return {
      title: $t('common.bullishSentiment'),
      tip: $t('common.bullishSentimentTip'),
      dataIndex: 'bullishRatio',
      align: 'right',
      render: (data, column, value, index) => {
        if (!Number(value) && value !== 0) return '--'
        const result = value * 100
        const type = result >= 50 ? 'gain' : 'loss'
        return <RenderPercentChange percent={result} type={type} />
      }
    }
  })
  columnMap.set(PublicSentimentType.SHORT, () => {
    return {
      title: $t('common.bearishSentiment'),
      tip: $t('common.bearishSentimentTip'),
      dataIndex: 'bearishRatio',
      align: 'right',
      render: (data, column, value, index) => {
        if (!Number(value) && value !== 0) return '--'
        const result = value * 100
        const type = result >= 50 ? 'gain' : 'loss'
        return <RenderPercentChange percent={result} type={type} />
      }
    }
  })

  const asyncColumnMap = reactive(new Map<string, (timeKey: string) => Column>())

  // 交易量
  asyncColumnMap.set('volume', (timeKey: string) => {
    extraQueryParams.volumes.push(timeKey)
    const unit = formatTime(timeKey as Time)
    return {
      title: `${$t('common.volume')}(${unit})`,
      dataIndex: `volume-${timeKey}`,
      align: 'right',
      sort: true,
      slot: 'volume',
      render: (data, column, value, index) => {
        if (!Array.isArray(data.tradeTimeVos)) return '--'
        const i = data.tradeTimeVos.findIndex((v: any) => v.time === timeKey)
        if (!~i) return '--'
        const result = data.tradeTimeVos[i].tradeAmount
        return renderNumberChange(data, column, result, index)
      }
    }
  })

  // 净流入
  asyncColumnMap.set('netInflow', (timeKey: string) => {
    extraQueryParams.inflows.push(timeKey)
    const unit = formatTime(timeKey as Time)
    return {
      title: `${$t('common.netInflow')}(${unit})`,
      dataIndex: `netInflow-${timeKey}`,
      align: 'right',
      sort: true,
      slot: 'netInflow',
      render: (data, column, value, index) => {
        if (!Array.isArray(data.tradeTimeVos)) return '--'
        const i = data.tradeTimeVos.findIndex((v: any) => v.time === timeKey)
        if (!~i) return '--'
        const result = data.tradeTimeVos[i].tradeInflow
        return renderNumberChange(data, column, result, index)
      }
    }
  })

  const columns = computed<Array<Column>>(() => {
    resetExtraQueryParams()
    return [
      ...fixedColumns.value,
      ...tagList.value.map(v => {
        if (columnMap.has(v)) {
          return columnMap.get(v)!()
        } else if (~v.indexOf('-')) {
          const [type, timeKey] = v.split('-')
          return asyncColumnMap.get(type)!(timeKey)
        } else {
          return null
        }
      }).filter(Boolean),
      expand
        ? {
            type: 'expand',
            fixed: 'right'
          }
        : null
    ].filter(Boolean) as Column[]
  })

  function getOrder(sorter: SortEvent) {
    const order = { ...sorter }
    extraQueryParams.isVolume = void 0
    if (typeof order.column === 'string' && ~order.column.indexOf('-')) {
      const [type, timeKey] = order.column.split('-')
      order.column = timeKey
      extraQueryParams.isVolume = type === 'volume'
    }
    return order
  }

  return {
    fixedColumns,
    columnMap,
    extraQueryParams,
    resetExtraQueryParams,
    asyncColumnMap,
    columns,
    getOrder
  }
}
