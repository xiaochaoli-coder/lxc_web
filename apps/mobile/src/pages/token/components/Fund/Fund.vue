<script setup lang="tsx">
import type { ExchangeCoinInfo } from '@valulu/api/track'
import type { Column } from '@/components/Table'
import type { VIPMaskOption } from '@/components/VIPMask'
import { api_getCoinTradeInflow } from '@valulu/api/trade'
import { UserRole } from '@valulu/enums'
import { mockFund } from '@valulu/mock/token'
import { useWatcher } from 'alova/client'
import { UniText } from '@/components/TsxHelper'
import UpdateTime from '@/components/UpdateTime'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $b, formatTime } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics'
import { getNodeBoundingClientRect, px2rpx } from '@/utils/mobile'
import { renderNumber, renderPercentTimes100Change } from '@/utils/tableColumnRender'

const props = defineProps<{
  type: 'spot' | 'contract'
  coinInfo?: ExchangeCoinInfo
}>()

const appStore = useAppStore()

const updateTimeRef
  = useTemplateRef<InstanceType<typeof UpdateTime>>('updateTime')

const columns: Column[] = [
  {
    title: $t('common.time'),
    dataIndex: 'time',
    render: (data, column, value: string) => {
      value = value.replace('h', 'H').replace('d', 'D').replace('y', 'Y')
      return formatTime(
        value.replace(/(\d+)(\D+)/, (match, p1, p2) => `${p2}${p1}`)
      )
    },
    fixed: 'left'
  },
  {
    title: `${$t('common.inflow')}($)`,
    dataIndex: props.type === 'spot' ? 'stopTradeIn' : 'contractTradeIn',
    align: 'right',
    render: renderNumber
  },
  {
    title: `${$t('common.outflow')}($)`,
    dataIndex: props.type === 'spot' ? 'stopTradeOut' : 'contractTradeOut',
    align: 'right',
    render: renderNumber
  },
  {
    title: `${$t('common.netInflow')}($)`,
    dataIndex:
      props.type === 'spot' ? 'stopTradeInflow' : 'contractTradeInflow',
    align: 'right',
    render: (data, column, value, index) => (
      <UniText
        style={`color: ${value < 0 ? appStore.semanticColor.state.error['500'] : appStore.semanticColor.state.success['500']}`}
      >
        {renderNumber(data, column, value, index)}
      </UniText>
    )
  },
  {
    title: $t('common.netInflowChange'),
    dataIndex:
      props.type === 'spot'
        ? 'stopTradeInflowChange'
        : 'contractTradeInflowChange',
    align: 'right',
    render: renderPercentTimes100Change
  },
  {
    title: $t('common.FMCapRatio'),
    dataIndex:
      props.type === 'spot' ? 'stopTradeInflow' : 'contractTradeInflow',
    align: 'right',
    render: (data, column, value, index) => {
      const marketCap = Number(props.coinInfo?.marketCap)
      if (!marketCap) return '--'
      const result = (Number(value) * 100) / marketCap
      const style: any = {}
      switch ($b(result).comparedTo(0)) {
        case 1:
          style.color = 'var(--v-state-success-500)'
          break
        case -1:
          style.color = 'var(--v-state-error-500)'
          break
        default:
          style.color = 'var(--v-text-500)'
          break
      }
      return (
        <UniText style={style}>
          {$b(result).abs().toPrice({ validNumber: 2 })}
          %
        </UniText>
      )
    }
  }
]

const { loading, data, send } = useWatcher<any>(
  () =>
    api_getCoinTradeInflow({
      keyword: props.coinInfo?.keyword
    }),
  [() => props.coinInfo],
  {
    immediate: true,
    initialData: {
      coinTradeInflowDtoList: []
    },
    middleware: (context, next) => {
      if (!props.coinInfo?.keyword) return
      next()
      updateTimeRef.value?.refresh()
    }
  }
).onSuccess(res => {
  trackAlovaHook(res, '/Token')
})

async function refreshFn() {
  return Date.now()
}

function onReload() {
  send()
}

const userStore = useUserStore()

function getTotal() {
  if ([UserRole.ANONYMOUS, UserRole.REGULAR].includes(userStore.userRole)) {
    return data.value[props.type === 'spot' ? 'stop' : 'contract'] ? 10 : 0
  } else {
    return 0
  }
}

const id = useId()
const VIPMaskProps = reactive<VIPMaskOption>({
  position: null
})

watch([data, loading], async () => {
  VIPMaskProps.position = null
  if ([UserRole.VIP, UserRole.VIP_PRO].includes(userStore.userRole)) return
  if (loading.value) return
  await nextTick()
  const type = props.type === 'spot' ? 'stop' : 'contract'
  const mockNumber = data.value[type]
    ? data.value.coinTradeInflowDtoList.filter((v: any) => !v[`${type}TradeIn`]).map((v: any) => {
      return Object.assign(v, mockFund(type))
    }).length
    : 0
  if (mockNumber) {
    const node = await getNodeBoundingClientRect(`#${id} .base-table_body_tr_td`)
    if (!node) return
    VIPMaskProps.position = {
      right: '0',
      bottom: '0',
      height: `${88 * mockNumber + px2rpx(uni.getWindowInfo().safeAreaInsets.bottom)}rpx`,
      left: `${node.width}px`
    }
  }
}, { immediate: true })
</script>

<template>
  <view :id="id">
    <view class="flex flex-items-center flex-justify-between gap-64rpx p-b-8rpx">
      <UpdateTime
        ref="updateTime"
        :refresh-fn="refreshFn"
        auto
        @reload="onReload"
      />
    </view>

    <v-table
      :data="data[props.type === 'spot' ? 'stop' : 'contract'] ? data.coinTradeInflowDtoList : []"
      :columns
      :loading
      :pagination="false"
      :page-size="getTotal()"
      :total="getTotal()"
      :VIPMaskProps="VIPMaskProps"
      :water-mark="!VIPMaskProps.position"
      data-key="time"
      size="small"
    />
  </view>
</template>

<style scoped lang="less"></style>
