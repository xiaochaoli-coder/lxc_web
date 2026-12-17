<script setup lang="tsx">
import type { Column } from '@/components/Table'
import type { VIPMaskOption } from '@/components/VIPMask'
import { api_getCoinTradeInflow } from '@valulu/api/trade'
import { UserRole } from '@valulu/enums'
import { mockFund } from '@valulu/mock/token.ts'
import { useWindowSize } from '@vueuse/core'
import { useWatcher } from 'alova/client'
import { useId } from 'vue'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user.ts'
import { formatTime } from '@/utils'
import { renderNumber, renderPercentTimes100Change } from '@/utils/tableColumnRender'
import * as InjectionKeys from '../../injectionKeys'

const appStore = useAppStore()

const coinInfo = inject(InjectionKeys.coinInfo)

type TableType = 'spot' | 'contract'

function getColumns(type: TableType): Column[] {
  return [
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
      dataIndex: type === 'spot' ? 'stopTradeIn' : 'contractTradeIn',
      align: 'right',
      render: renderNumber
    },
    {
      title: `${$t('common.outflow')}($)`,
      dataIndex: type === 'spot' ? 'stopTradeOut' : 'contractTradeOut',
      align: 'right',
      render: renderNumber
    },
    {
      title: `${$t('common.netInflow')}($)`,
      dataIndex: type === 'spot' ? 'stopTradeInflow' : 'contractTradeInflow',
      align: 'right',
      render: (data, column, value, index) => (
        <span
          style={`color: ${value < 0 ? appStore.semanticColor.state.error['500'] : appStore.semanticColor.state.success['500']}`}
        >
          {renderNumber(data, column, value, index)}
        </span>
      )
    },
    {
      title: $t('common.netInflowChange'),
      tip: $t('common.netInflowChangeTip'),
      dataIndex:
        type === 'spot' ? 'stopTradeInflowChange' : 'contractTradeInflowChange',
      align: 'right',
      render: renderPercentTimes100Change
    },
    {
      title: $t('common.FMCapRatio'),
      dataIndex: type === 'spot' ? 'stopTradeInflow' : 'contractTradeInflow',
      align: 'right',
      render: (data, column, value, index) => {
        const marketCap = Number(coinInfo?.value?.marketCap)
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
          <span style={style}>
            {$b(result).abs().toPrice({ validNumber: 2 })}
            %
          </span>
        )
      }
    }
  ]
}

const { loading, data } = useWatcher<any>(
  () =>
    api_getCoinTradeInflow({
      keyword: coinInfo?.value?.keyword
    }),
  [() => coinInfo?.value],
  {
    immediate: true,
    initialData: {
      coinTradeInflowDtoList: []
    },
    middleware: (context, next) => {
      if (!coinInfo?.value?.keyword) return
      next()
    }
  }
)

function Title(props: { type: TableType }) {
  return (
    <div class="mb-8px flex items-center gap-4px text-caption-1">
      <v-coin-image
        src={coinInfo?.value?.icon}
        size="18"
        class="icon flex-[0_0_18px]"
      />
      {props.type === 'spot'
        ? $t('token.spotCapital')
        : $t('token.contractCapital')}
    </div>
  )
}

const userStore = useUserStore()

/**
 *
 * @param serverKey 服务端有拼写错误 stop
 */
function getTotal(serverKey: 'stop' | 'contract') {
  if ([UserRole.ANONYMOUS, UserRole.REGULAR].includes(userStore.userRole)) {
    return data.value[serverKey] ? 16 : 0
  }
}

const id = useId()

const mockNumber = reactive<Record<TableType, number>>({
  contract: 0,
  spot: 0
})

const VIPMaskProps = reactive<Record<TableType, VIPMaskOption>>({
  contract: {
    position: null
  },
  spot: {
    position: null
  }
})

function changePosition(type: TableType) {
  if (!mockNumber[type]) return
  const th = document.querySelector(`#${id} .${type} th:nth-child(1)`)
  if (!th) return
  const rect = th.getBoundingClientRect()
  VIPMaskProps[type].position = {
    right: '0',
    bottom: '0',
    height: `${36 * mockNumber[type]}px`,
    left: `${rect.width}px`
  }
}

watch([data, loading], async () => {
  VIPMaskProps.contract.position = null
  VIPMaskProps.spot.position = null
  if ([UserRole.VIP, UserRole.VIP_PRO].includes(userStore.userRole)) return
  if (loading.value) return
  const list = Array.isArray(data.value?.coinTradeInflowDtoList)
    ? data.value.coinTradeInflowDtoList
    : []
  await nextTick()
  mockNumber.contract = data.value?.contract
    ? list.filter((v: any) => !v.contractTradeIn).map((v: any) => {
      return Object.assign(v, mockFund('contract'))
    }).length
    : 0
  changePosition('contract')
  mockNumber.spot = data.value?.stop
    ? list.filter((v: any) => !v.stopTradeIn).map((v: any) => {
      return Object.assign(v, mockFund('stop'))
    }).length
    : 0
  changePosition('spot')
}, { immediate: true })

const { width } = useWindowSize()
watch(width, () => {
  changePosition('contract')
  changePosition('spot')
})
const tableList = computed(() =>
  Array.isArray(data.value?.coinTradeInflowDtoList)
    ? data.value.coinTradeInflowDtoList
    : []
)
</script>

<template>
  <div :id="id" class="flex gap-16px">
    <div class="flex-1">
      <Title type="spot" />
      <v-table
        :data="data.stop ? tableList : []"
        :columns="getColumns('spot')"
        :loading
        :pagination="false"
        :page-size="getTotal('stop')"
        :total="getTotal('stop')"
        :VIPMaskProps="VIPMaskProps.spot"
        :water-mark="!VIPMaskProps.spot.position"
        water-mark-repeat
        class="spot"
        data-key="time"
        stripe
        size="small"
      />
    </div>
    <div class="flex-1">
      <Title type="contract" />
      <v-table
        :data="data.contract ? tableList : []"
        :columns="getColumns('contract')"
        :loading
        :pagination="false"
        :page-size="getTotal('contract')"
        :total="getTotal('contract')"
        :VIPMaskProps="VIPMaskProps.contract"
        :water-mark="!VIPMaskProps.contract.position"
        water-mark-repeat
        class="contract"
        data-key="time"
        stripe
        size="small"
      />
    </div>
  </div>
</template>

<style scoped lang="less"></style>
