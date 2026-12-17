<script setup lang="tsx">
import type { ColumnItem } from '@/components/CopyTable'
import type { Column } from '@/components/Table'
import { api_getExchangeFlowDetail } from '@valulu/api/token'
import { UserRole } from '@valulu/enums'
import { useWatcher } from 'alova/client'
import dayjs from 'dayjs'
import CopyTable from '@/components/CopyTable'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user.ts'
import { formatTime } from '@/utils'
import { renderNumber, renderPercentTimes100Change } from '@/utils/tableColumnRender'
import * as InjectionKeys from '../../injectionKeys'

const coinInfo = inject(InjectionKeys.coinInfo)

const appStore = useAppStore()

const columns = computed<Column[]>(() => {
  return [
    {
      title: `${$t('common.interval')}`,
      dataIndex: 'timeEnumString',
      render: (data, column, value: string) => {
        value = value
          .replace('h', 'H')
          .replace('d', 'D')
          .replace('y', 'Y')
        return formatTime(
          value.replace(/(\d+)(\D+)/, (match, p1, p2) => `${p2}${p1}`)
        )
      },
      fixed: 'left'
    },
    {
      title: `${$t('token.inflowAmount')}`,
      dataIndex: 'inAmount',
      align: 'right',
      render: renderNumber
    },
    {
      title: `${$t('token.inflowValue')}($)`,
      dataIndex: 'inValue',
      align: 'right',
      render: renderNumber
    },
    {
      title: `${$t('token.outflowAmount')}`,
      dataIndex: 'outAmount',
      align: 'right',
      render: renderNumber
    },
    {
      title: `${$t('token.outflowValue')}($)`,
      dataIndex: 'outValue',
      align: 'right',
      render: renderNumber
    },
    {
      title: $t('token.netInflowAmount'),
      align: 'right',
      render: (row: any, column: any, cellValue: any, index: number) => {
        const result = row.inAmount - row.outAmount
        return renderNumber(row, column, result, index)
      }
    },
    {
      title: `${$t('token.netInflowValue')}($)`,
      dataIndex: 'inFlowValue',
      align: 'right',
      render: (data, column, value, index) => (
        <span style={`color: ${value < 0 ? appStore.semanticColor.state.error['500'] : appStore.semanticColor.state.success['500']}`}>
          {renderNumber(data, column, value, index)}
        </span>
      )
    },
    {
      title: $t('token.netInflowChange'),
      tip: $t('common.netInflowChangeTip'),
      dataIndex: 'inFlowValueChange',
      align: 'right',
      render: renderPercentTimes100Change
    },
    {
      title: $t('token.nimc'),
      dataIndex: 'inFlowValue',
      align: 'right',
      render: (data, column, value, index) => {
        const marketCap = Number(coinInfo?.value?.marketCap)
        if (!marketCap) return '--'
        const result = (Number(value) * 100) / marketCap
        return (
          <span style={`color: ${result < 0 ? appStore.semanticColor.state.error['500'] : appStore.semanticColor.state.success['500']}`}>
            {`${$b(result).toPrice({
              ellipsis: true,
              validNumber: 2
            })}%`}
          </span>
        )
      }
    }
  ]
})

const time = ref(Date.now())

const { loading, data, send } = useWatcher<any>(
  () =>
    api_getExchangeFlowDetail({
      keyword: coinInfo?.value?.keyword
    }),
  [() => coinInfo?.value],
  {
    immediate: true,
    initialData: {
      list: []
    },
    middleware: (context, next) => {
      if (!coinInfo?.value?.keyword) return
      next()
    },
    onComplete() {
      time.value = Date.now()
    }
  }
)

const headersColumns = computed(() => {
  return [
    `${$t('common.dataSource')}: ${location.origin}`,
    `${$t('common.tokenName')}：${coinInfo?.value?.symbol}`,
    `${$t('common.dataType')}: ${$t('common.exchangeInflow')}`,
    () => `${$t('common.time')}: ${dayjs(new Date(time.value)).format('YYYY/MM/DD HH:mm:ss')}`
  ]
})

const copyColumns: Array<ColumnItem> = [
  {
    title: $t('common.interval'),
    key: 'timeEnumString',
    formatter: value => formatTime(value)
  },
  {
    title: `${$t('token.netInflowValue')}($)`,
    key: 'inFlowValue',
    formatter: value => (!Number(value) && value !== 0 ? '--' : $b(value).toFormatKMB())
  },
  {
    title: $t('common.netInflowChange'),
    key: 'inFlowValueChange',
    formatter: value => `${(Number(value) * 100).toFixed(2)}%`
  }
]

const userStore = useUserStore()

function getTotal() {
  if ([UserRole.ANONYMOUS, UserRole.REGULAR].includes(userStore.userRole)) {
    return 16
  } else {
    return 0
  }
}

const tableList = computed(() => Array.isArray(data.value?.list) ? data.value.list : [])
</script>

<template>
  <div class="token-liquid">
    <div class="m-b-8px flex justify-end items-center gap-4px">
      <t-tooltip :content="$t('token.flowDescription')" placement="left" :show-arrow="false">
        <v-svg-icon icon="InformationCircle" size="16" :fixed-color="false" :color="appStore.semanticColor.icon['300']" />
      </t-tooltip>
      <CopyTable :data="tableList" :columns="copyColumns" :headers="headersColumns" />
    </div>
    <v-table :data="tableList" :columns :loading :pagination="false" :page-size="getTotal()" :total="getTotal()" data-key="timeEnumString" size="small" />
  </div>
</template>

<style lang="scss" scoped>
.token-liquid {
}
</style>
