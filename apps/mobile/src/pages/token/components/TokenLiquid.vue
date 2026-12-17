<script setup lang="tsx">
import type { ExchangeCoinInfo } from '@valulu/api/track'
import type { Column } from '@/components/Table'
import { api_getExchangeFlowDetail } from '@valulu/api/token'
import { UserRole } from '@valulu/enums'
import { useWatcher } from 'alova/client'
import { UniText } from '@/components/TsxHelper'
import UpdateTime from '@/components/UpdateTime'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { formatTime } from '@/utils'
import { renderNumber, renderPercentTimes100Change } from '@/utils/tableColumnRender'

const props = defineProps<{
  coinInfo?: ExchangeCoinInfo
}>()

const userStore = useUserStore()

const appStore = useAppStore()

const updateTimeRef = useTemplateRef<InstanceType<typeof UpdateTime>>('updateTime')

const columns = computed<Column[]>(() => {
  return [
    {
      title: $t('common.interval'),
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
      title: $t('token.outflowAmount'),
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
      title: `${$t('token.netInflowValue')}($)`,
      dataIndex: 'inFlowValue',
      align: 'right',
      render: (data, column, value, index) => (
        <UniText style={`color: ${value < 0 ? appStore.semanticColor.state.error['500'] : appStore.semanticColor.state.success['500']}`}>
          {renderNumber(data, column, value, index)}
        </UniText>
      )
    },
    {
      title: $t('token.netInflowChange'),
      dataIndex: 'inFlowValueChange',
      align: 'right',
      render: renderPercentTimes100Change
    },
    {
      title: $t('token.nimc'),
      dataIndex: 'inFlowValue',
      align: 'right',
      render: (data, column, value, index) => {
        const marketCap = Number(props.coinInfo?.marketCap)
        if (!marketCap) return '--'
        const result = (Number(value) * 100) / marketCap
        return (
          <UniText style={`color: ${result < 0 ? appStore.semanticColor.state.error['500'] : appStore.semanticColor.state.success['500']}`}>
            {`${$b(result).toPrice({
              ellipsis: true,
              validNumber: 2
            })}%`}
          </UniText>
        )
      }
    }
  ]
})

const { loading, data, send } = useWatcher<any>(
  () =>
    api_getExchangeFlowDetail({
      keyword: props.coinInfo?.keyword
    }),
  [() => props.coinInfo],
  {
    immediate: userStore.isLogin,
    initialData: {
      list: []
    },
    middleware: (context, next) => {
      if (!props.coinInfo?.keyword) return
      next()
      updateTimeRef.value?.refresh()
    }
  }
)
async function refreshFn() {
  return Date.now()
}

function onReload() {
  send()
}

function getTotal() {
  if ([UserRole.ANONYMOUS, UserRole.REGULAR].includes(userStore.userRole)) {
    return 10
  } else {
    return 0
  }
}
</script>

<template>
  <view class="token-liquid">
    <view class="p-32rpx">
      <view class="flex flex-items-center flex-justify-between gap-64rpx">
        <view />
        <UpdateTime ref="updateTime" :refresh-fn="refreshFn" auto @reload="onReload" />
      </view>
      <v-table
        :data="data.list"
        :columns
        :loading
        :pagination="false"
        :page-size="getTotal()"
        :total="getTotal()"
        data-key="timeEnumString"
        size="small"
      />
    </view>
  </view>
</template>

<style lang="scss" scoped>
.token-liquid {
  //height: calc(100vh - var(--token-fixed-height));
}
</style>
