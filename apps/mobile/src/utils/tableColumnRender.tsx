import type { Column } from '@/components/Table'
import { mockIcon } from '@valulu/mock'
import dayjs from 'dayjs'
import {
  RenderNumberChange,
  RenderPercent,
  RenderPercentChange,
  RenderPrice,
  RenderSymbol
} from '@/components/TableColumnRender'
import { UniText } from '@/components/TsxHelper'
import { $b, formateShortDate } from '@/utils'

type Render = Required<Column>['render']

export function adaptedQueryRender(render: Render = (rowData, column, value, index) => value): Render {
  return (rowData, column, value, index) => {
    return <UniText class="p-r-24rpx">{render(rowData, column, value, index)}</UniText>
  }
}

export const renderSymbol: Render = (rowData, column, value, index) => {
  return (
    <RenderSymbol
      src={rowData.icon}
      symbol={rowData.symbol}
      alpha={rowData.icon === mockIcon ? false : rowData.observe}
      fomo={rowData.fomo}
      fomoEscalation={rowData.fomoEscalation}
    />
  )
}

export const renderDate: Render = (rowData, column, value, index) => {
  return dayjs(new Date(value)).format('YYYY-MM-DD')
}

export const renderShortDate: Render = (rowData, column, value, index) => {
  if (!Number(value) && value !== 0) return '--'
  return formateShortDate(value)
}

export const renderPrice: Render = (rowData, column, value, index) => {
  if (!Number(value) && value !== 0) return '--'
  return <RenderPrice price={value} />
}

export const renderPercent: Render = (rowData, column, value, index) => {
  if (!Number(value) && value !== 0) return '--'
  return <RenderPercent percent={value} />
}

export const renderPercentChange: Render = (rowData, column, value, index) => {
  if (!Number(value) && value !== 0) return '--'
  return <RenderPercentChange percent={value} />
}

export const renderPercentTimes100Change: Render = (rowData, column, value, index) => {
  if (!Number(value) && value !== 0) return '--'
  return <RenderPercentChange percent={value * 100} />
}

export const renderGainPercentChange: Render = (rowData, column, value, index) => {
  if (!Number(value) && value !== 0) return '--'
  return <RenderPercentChange percent={value} type="gain" />
}

export const renderGainPercentTimes100Change: Render = (rowData, column, value, index) => {
  if (!Number(value) && value !== 0) return '--'
  return <RenderPercentChange percent={value * 100} type="gain" />
}

export const renderLossPercentChange: Render = (rowData, column, value, index) => {
  if (!Number(value) && value !== 0) return '--'
  return <RenderPercentChange percent={value} type="loss" />
}

export const renderLossPercentTimes100Change: Render = (rowData, column, value, index) => {
  if (!Number(value) && value !== 0) return '--'
  return <RenderPercentChange percent={value * 100} type="loss" />
}

export const renderNumber: Render = (rowData, column, value, index) => {
  if (!Number(value) && value !== 0) return '--'
  return $b(value).toFormatKMB()
}

export const renderNumberChange: Render = (rowData, column, value, index) => {
  if (!Number(value) && value !== 0) return '--'
  return <RenderNumberChange number={value} />
}
