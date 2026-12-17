import type { Column } from '@/components/Table'
import { UserRole } from '@valulu/enums'
import dayjs from 'dayjs'
import {
  RenderMark,
  RenderNumberChange,
  RenderPercent,
  RenderPercentChange,
  RenderPrice,
  RenderSetting,
  RenderSymbol
} from '@/components/TableColumnRender'
import { useUserStore } from '@/stores/user.ts'
import { $b, formateShortDate } from '@/utils'

type Render = Required<Column>['render']

export function adaptedQueryRender(render: Render = (rowData, column, value, index) => value): Render {
  return (rowData, column, value, index) => {
    return <span class="p-r-24px">{render(rowData, column, value, index)}</span>
  }
}

export const renderMark: Render = (rowData, column, value, index) => {
  const userStore = useUserStore()
  return (
    <div class="flex flex-items-center gap-4px">
      <RenderMark favor={rowData.favor} keyword={rowData.keyword} symbol={rowData.symbol} />
      { userStore.userRole === UserRole.VIP && (
        <RenderSetting
          vsTokenId={rowData.keyword}
          symbol={rowData.symbol}
          icon={rowData.icon}
        />
      ) }
    </div>
  )
}

export const renderSetting: Render = (rowData, column, value, index) => {
  return (
    <RenderSetting
      vsTokenId={rowData.keyword}
      symbol={rowData.symbol}
      icon={rowData.icon}
    />
  )
}

export const renderSymbol: Render = (rowData, column, value, index) => {
  return (
    <RenderSymbol
      src={rowData.icon}
      symbol={rowData.symbol}
      alpha={rowData.observe}
      fomo={rowData.fomo}
      fomoEscalation={rowData.fomoEscalation}
    />
  )
}

export const renderDate: Render = (rowData, column, value, index) => {
  if (!Number(value) && value !== 0) return '--'
  return dayjs(new Date(value)).format('YYYY-MM-DD')
}

export const renderLongDate: Render = (rowData, column, value, index) => {
  if (!Number(value) && value !== 0) return '--'
  return dayjs(new Date(value)).format('YYYY-MM-DD HH:mm')
}

export const renderShortDate: Render = (rowData, column, value, index) => {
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
