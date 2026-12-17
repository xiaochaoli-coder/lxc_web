<script setup lang="tsx">
import type { ExchangeCoinInfo } from '@valulu/api/track'
import type Table from '@/components/Table/Table.vue'
import type { Column } from '@/components/Table/types'
import { api_getHolderPage } from '@valulu/api/track'
import { usePagination } from 'alova/client'
import { UniText, UniView } from '@/components/TsxHelper'
import UpdateTime from '@/components/UpdateTime'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { addressEllipsis, textEllipsis } from '@/utils'
import { renderNumber, renderPrice } from '@/utils/tableColumnRender'
import Holder from './Holder'

const props = defineProps<{
  coinInfo?: ExchangeCoinInfo
}>()

const userStore = useUserStore()

const appStore = useAppStore()

const queryParams = reactive({
  address: '',
  coinKey: ''
})

watch(
  () => queryParams.address,
  newVal => {
    onReload()
  }
)

const sorter = reactive({
  column: 'tradeInflow',
  asc: false
})

const updateTimeRef = useTemplateRef<InstanceType<typeof UpdateTime>>('updateTime')

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) =>
    api_getHolderPage({
      order: [sorter],
      page,
      pageSize,
      ...queryParams
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    data: (response: any) => response.list,
    middleware: async (context, next) => {
      next()
      updateTimeRef.value?.refresh()
    }
  }
)

const contractAddressColumns = computed(() => {
  if (props.coinInfo?.contractAddresses) {
    return props.coinInfo.contractAddresses.map(item => ({
      ...item,
      label: item.chainName,
      value: item.coinKey
    }))
  }
  return []
})

watch(
  () => props.coinInfo,
  newVal => {
    if (newVal) {
      queryParams.coinKey = newVal.contractAddresses?.[0]?.coinKey || ''
    }
  },
  { immediate: true }
)

watch(
  () => queryParams.coinKey,
  newVal => {
    if (newVal && newVal.trim() !== '') {
      if (userStore.isLogin) onReload()
    }
  }
)

const chainName = computed(() => {
  const name = contractAddressColumns.value.find(item => item.value === queryParams.coinKey)?.label
  return name || ''
})

const pickerVisible = ref(false)

function handlePicker(item: any) {
  queryParams.coinKey = item.value
  pickerVisible.value = false
}

// 搜索历史记录
// const historyList = useStorage<Array<any>>('OnChainHoldingsHistorySearchList', [])

// const historyVisible = ref(false)

// function handleHistory(item: any) {
//   queryParams.address = item

//   historyList.value = historyList.value.filter((v: any) => v !== item)
//   historyList.value.unshift(item)

//   historyVisible.value = false
// }

// function handleClearHistory() {
//   historyList.value = []
// }

function handleInputConfirm() {
  onReload()
  // historyList.value = historyList.value.filter((v: any) => v !== queryParams.address)
  // historyList.value.unshift(queryParams.address)
}

function handleClear() {
  onReload()
}

const columns = computed<Array<Column>>(() => [
  {
    title: $t('common.address'),
    dataIndex: 'address',
    minWidth: '270rpx',
    render: (data, column, value, index) => {
      return (
        <UniView class="flex items-center">
          <UniText>{textEllipsis(data.label.labelName, 10) || addressEllipsis(data.address)}</UniText>
          <v-copy content={data.address} class="ml-12rpx" />
        </UniView>
      )
    },
    fixed: 'left'
  },
  {
    title: $t('common.holdings'),
    dataIndex: 'balance',
    render: renderNumber
  },
  {
    title: $t('common.holdingRatio'),
    dataIndex: '',
    render: (data, column, value, index) => {
      const totalSupply = Number(props.coinInfo?.totalSupply)
      if (!totalSupply) return '--'
      const result = (data.balance * 100) / totalSupply
      return (
        <UniText>
          {result.toFixed(2)}
          %
        </UniText>
      )
    }
  },
  {
    title: $t('common.holdingValue'),
    dataIndex: '',
    render: (data, column, value, index) => {
      const number = data.balance * data.price
      return renderNumber(data, column, number, index)
    }
  },
  {
    title: $t('common.profit'),
    dataIndex: 'profit',
    render: renderNumber
  },
  {
    title: `${$t('common.holdingCost')}($)`,
    dataIndex: 'cost',
    render: renderPrice
  },

  {
    type: 'expand',
    fixed: 'right'
  }
])

async function refreshFn() {
  return Date.now()
}

const tableRef = useTemplateRef<InstanceType<typeof Table>>('table')

function onReload() {
  tableRef.value?.reload()
}
</script>

<template>
  <view class="on-chain-hold">
    <view class="p-32rpx">
      <view class="flex gap-col-20rpx items-center">
        <v-popup v-model="pickerVisible" :title="$t('common.chain')" class="flex-1">
          <template #activator="{ props: activatorProps }">
            <view class="flex items-center justify-between gap-4rpx p-10rpx border border-solid border-border-200" v-bind="activatorProps">
              <view v-if="chainName" class="flex items-center gap-16rpx h-48rpx">
                <v-chain-icon :chain-name="chainName" size="32rpx" />
                <text class="text-caption-1b color-text-950">
                  {{ chainName }}
                </text>
              </view>
              <view v-else class="w-full h-48rpx" style="--wot-skeleton-text-height-default: 48rpx">
                <wd-skeleton animation="gradient" theme="text" :row-col="[1]" />
              </view>
              <v-svg-icon icon="TaillessLineArrowDown1" size="32rpx" :color="appStore.semanticColor.icon['300']" />
            </view>
          </template>
          <template #default>
            <view class="pb-32rpx max-h-80vh overflow-y-auto">
              <view class="flex flex-col gap-24rpx">
                <view
                  v-for="item in contractAddressColumns"
                  :key="item.value"
                  class="p-x-32rpx h-96rpx flex items-center gap-12rpx"
                  :class="{ active: queryParams.coinKey === item.value }"
                  @click="handlePicker(item)"
                >
                  <v-chain-icon :chain-name="item.label" size="64rpx" />
                  <text class="ml-16rpx">
                    {{ item.label }}
                  </text>
                </view>
              </view>
            </view>
          </template>
        </v-popup>

        <wd-input
          v-model="queryParams.address"
          class="flex-1"
          :placeholder="$t('common.search')"
          clearable
          @confirm="handleInputConfirm"
          @clear="handleClear"
        >
          <template #suffix>
            <v-svg-icon
              class="ml-12rpx"
              icon="MagnifyingGlass"
              size="48"
              :fixed-color="false"
              :color="appStore.semanticColor.icon['500']"
              @click="handleInputConfirm"
            />
          </template>
        </wd-input>
      </view>

      <view class="mt-32rpx flex flex-items-center flex-justify-between gap-64rpx">
        <view />
        <UpdateTime ref="updateTime" :refresh-fn="refreshFn" auto @reload="onReload" />
      </view>

      <v-Table
        ref="table"
        v-model:page="page"
        v-model:page-size="pageSize"
        v-model:sorter="sorter"
        :data
        :columns
        :total
        :loading
        data-key="address"
        expand-height="740"
        style="height: calc(100vh - 400rpx)"
        @reload="reload"
      >
        <template #expand="{ rowData }">
          <Holder :row="rowData" v-bind="queryParams" />
        </template>
      </v-Table>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.on-chain-hold {
  //height: calc(100vh - var(--token-fixed-height));
}
</style>
