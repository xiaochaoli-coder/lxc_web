<script setup lang="tsx">
import type { Column } from '@/components/Table'
import { api_getAddressProfitPage } from '@valulu/api/track'
import { LocaleType } from '@valulu/enums'
import { useWatcher } from 'alova/client'
import { NativeSvgIcon } from '@/components/SvgIcon'
import Table from '@/components/Table'
import { useAppStore } from '@/stores/app'
import { centerEllipsis } from '@/utils'
import { renderPercentChange, renderPrice } from '@/utils/tableColumnRender'

const appStore = useAppStore()

const route = useRoute()

const visible = ref(false)

const date = ref('')

const currentTab = ref(1)

const tabs = computed(() => [
  { label: $t('token.exit'), value: 1 },
  { label: $t('token.new'), value: 2 }
])

const exitList = ref<any[]>([]) // 出逃大户
const newList = ref<any[]>([]) // 新大户

const { data, loading } = useWatcher<any>(
  () =>
    api_getAddressProfitPage({
      keyword: route.query.keyword,
      date: date.value
    }),
  [date],
  {
    immediate: true,
    initialData: [],
    middleware: (context, next) => {
      if (!date.value) return
      next()
    }
  }
)

watchEffect(() => {
  if (!data.value) return
  exitList.value = data.value.filter((v: any) => v.type === 1)
  newList.value = data.value.filter((v: any) => v.type === 2)
})

const columns = computed<Column[]>(() => {
  return [
    {
      type: 'index',
      title: '#',
      render: (data, column, value, index) => index + 1,
      fixed: 'left'
    },
    {
      title: $t('common.address'),
      dataIndex: 'address',
      render: (data, column, value, index) => {
        return (
          <t-tooltip content={value}>
            <div class="flex items-center gap-8px">
              <span>{centerEllipsis(value, 8)}</span>
              <v-copy content={value} />
            </div>
          </t-tooltip>
        )
      },
      fixed: 'left'
    },
    {
      title: $t('common.chain'),
      dataIndex: 'coinKey',
      render: (data, column, value, index) => {
        const chainName = value.split('_')[0]
        return <v-chain-icon chain-name={chainName} size="32" />
      }
    },
    {
      title: $t('token.currentBalance'),
      dataIndex: 'balance',
      align: 'right',
      render: renderPrice
    },
    {
      title: $t('token.prevBalance'),
      dataIndex: 'preBalance',
      align: 'right',
      render: renderPrice
    },
    {
      title: $t('token.valueChanged'),
      dataIndex: 'changeValue',
      align: 'right',
      render: renderPrice
    },
    {
      title: $t('token.balanceChange'),
      dataIndex: 'balanceRate',
      align: 'right',
      render: renderPercentChange
    },
    {
      title: $t('token.currentCost'),
      dataIndex: 'data',
      align: 'right',
      render: renderPrice
    },
    {
      title: $t('common.costChange'),
      dataIndex: 'profitRate',
      align: 'right',
      render: renderPercentChange
    },
    {
      title: $t('mock.side'),
      dataIndex: 'type',
      align: 'right',
      render: (data, column, value, index) => {
        return value === 1 ? $t('common.inflow') : $t('common.outflow')
      }
    },
    {
      title: $t('token.counterparty'),
      dataIndex: '',
      align: 'right',
      render: (data, column, value, index) => {
        return (
          <a
            href={`https://www.chainface.io/virtual/judge?chainName=${data.chainName}&address=${data.address}&activeTab=3`}
            style="color: unset"
            target="_blank"
          >
            <NativeSvgIcon icon="TaillessLineArrowRight1" size="16" />
          </a>
        )
      }
    }
  ]
})

function handleClose() {
  currentTab.value = 1
  date.value = ''
}

defineExpose({
  open(dateString: string) {
    date.value = dateString
    visible.value = true
  }
})
</script>

<template>
  <t-dialog v-model:visible="visible" :header="date" :footer="false" width="1200" placement="center" @close="handleClose">
    <t-tabs v-model="currentTab">
      <t-tab-panel v-for="tab in tabs" :key="tab.value" :value="tab.value">
        <template #label>
          <span class="text-body-3b color-text-950">{{ tab.label }}</span>
        </template>
        <template #default>
          <div class="mt-16px text-caption-1 color-text-500">
            <template v-if="currentTab === 1">
              <template v-if="appStore.locale === LocaleType.ZH_CN">
                我们定义每条链上持仓量较大且排名靠前的地址（非交易所或合约）为持仓大户地址，当监控到大户的持仓数量大幅减少时，定义大户出逃。请关注市场行情变化。
              </template>
              <template v-else-if="appStore.locale === LocaleType.ZH_TW">
                我們定義每條鏈上持倉量較大且排名靠前的地址（非交易所或合約）為持倉大戶地址，當監控到大戶的持倉數量大幅減少時，定義大戶出逃。請關註市場行情變化。
              </template>
              <template v-else-if="appStore.locale === LocaleType.EN_US">
                We define top-ranked addresses with significant on-chain token holdings (excluding exchange and contract addresses) as whale addresses. When a
                whale’s token balance drops significantly within a short period, we flag this as a whale exit event. Please pay close attention to corresponding
                market movements.
              </template>
            </template>

            <template v-if="currentTab === 2">
              <template v-if="appStore.locale === LocaleType.ZH_CN">
                新大户是指有鲸鱼减仓出逃或新鲸鱼增持代币而导致其地址被监控的新大户。大户在当日进入监控范围，并参与次日平均持仓成本的计算。
              </template>
              <template v-else-if="appStore.locale === LocaleType.ZH_TW">
                新大戶是指有鯨魚減倉出逃或新鯨魚增持代幣而導致其地址被監控的新大戶。大戶在當日進入監控範圍，併參與次日平均持倉成本的計算。
              </template>
              <template v-else-if="appStore.locale === LocaleType.EN_US">
                The new whales are the new large holders whose addresses are monitored due to whales reducing their holdings or new whales increasing their
                holdings. The whales enter the monitoring range on the same day and participate in the calculation of the average holding cost on the next day.
              </template>
            </template>
          </div>
        </template>
      </t-tab-panel>
    </t-tabs>

    <div class="table-container">
      <Table :data="currentTab === 1 ? exitList : newList" :columns :loading :pagination="false" data-key="address" />
    </div>
  </t-dialog>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.table-container {
  margin-top: 16px;
  max-height: 500px;
  overflow-y: auto;
  .scrollbar();
}
</style>
