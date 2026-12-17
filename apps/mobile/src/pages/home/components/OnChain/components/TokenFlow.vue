<script setup lang="ts">
import type { Column } from '@/components/Table'
import type { Time } from '@/components/TimeSelectPopup'
import { api_getCoinExchangeFlowPage, api_getCoinExchangeFlowPageTime, api_getCoinExchangeUpdateDate } from '@valulu/api/analysis'
import { UserRole } from '@valulu/enums'
import { mockTokenFlow } from '@valulu/mock'
import { usePagination, useRequest } from 'alova/client'
import Table from '@/components/Table'
import TokenPopup from '@/components/TokenPopup'
import UpdateTime from '@/components/UpdateTime'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { trackAlovaHook } from '@/utils/analytics'
import {
  renderNumber,
  renderNumberChange,
  renderPercentTimes100Change,
  renderSymbol
} from '@/utils/tableColumnRender'

const userStore = useUserStore()

const appStore = useAppStore()

const queryParams = reactive<{
  time?: string
  vsTokenId?: string
}>({
  time: void 0,
  vsTokenId: void 0
})

const sorter = ref({
  column: 'inFlowValue',
  asc: false
})

const filters = ref([])

const updateTimeRef = useTemplateRef<InstanceType<typeof UpdateTime>>('updateTime')

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) =>
    api_getCoinExchangeFlowPage({
      page,
      pageSize,
      order: [sorter.value],
      filters: filters.value,
      ...queryParams
    }),
  {
    immediate: false,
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
).onSuccess(res => {
  trackAlovaHook(res, '/OnChain/TokenFlow')
})

loading.value = true

const DEFAULT_TIME: Time = [UserRole.ANONYMOUS, UserRole.REGULAR].includes(userStore.userRole) ? 'H1' : 'H12'
const { data: times } = useRequest(api_getCoinExchangeFlowPageTime).onSuccess(() => {
  queryParams.time = times.value.find(v => v === DEFAULT_TIME) || times.value[0]
})

watch(queryParams, onReload, {
  deep: true
})

const columns = computed<Array<Column>>(() => [
  {
    title: $t('common.token'),
    dataIndex: 'symbol',
    render: renderSymbol,
    fixed: 'left'
  },
  {
    title: `${$t('common.inflow')}($)`,
    dataIndex: 'inValue',
    align: 'right',
    sort: true,
    render: renderNumber
  },
  {
    title: `${$t('common.outflow')}($)`,
    dataIndex: 'outValue',
    align: 'right',
    sort: true,
    render: renderNumber
  },
  {
    title: `${$t('common.netInflow')}($)`,
    dataIndex: 'inFlowValue',
    align: 'right',
    sort: true,
    render: renderNumberChange
  },
  {
    title: $t('common.netInflowChange'),
    dataIndex: 'inFlowValueChange',
    align: 'right',
    sort: true,
    render: renderPercentTimes100Change
  }
])

async function refreshFn() {
  try {
    return await api_getCoinExchangeUpdateDate({
      timeParticleEnum: queryParams.time
    })
  } catch (err) {
    console.log(err)
    throw err
  }
}

const router = useRouter()

function onRowClick(rowData: any) {
  router.push({
    path: '/pages/token/index',
    query: {
      keyword: rowData.keyword
    }
  })
}

const tableRef = useTemplateRef<InstanceType<typeof Table>>('table')

function onReload() {
  tableRef.value?.reload()
}
</script>

<template>
  <view class="token-flow px-32rpx">
    <view class="flex gap-col-20rpx items-center">
      <v-time-select-popup v-model="queryParams.time" :options="times" class="w-200rpx">
        <template #activator="{ props: popupProps, option }">
          <view class="flex items-center justify-between gap-4rpx p-10rpx border border-solid border-border-200" v-bind="popupProps">
            <view class="flex items-center gap-16rpx h-48rpx">
              <text class="text-caption-1b color-text-950">
                {{ option?.label }}
              </text>
            </view>
            <v-svg-icon icon="TaillessLineArrowDown1" size="32rpx" :color="appStore.semanticColor.icon['300']" />
          </view>
        </template>
      </v-time-select-popup>

      <TokenPopup v-model="queryParams.vsTokenId" />
    </view>

    <view class="mt-32rpx flex flex-items-center flex-justify-between gap-64rpx">
      <view />
      <UpdateTime ref="updateTime" :refresh-fn="refreshFn" auto @reload="onReload" />
    </view>

    <view class="flex-1 overflow-hidden">
      <Table
        ref="table"
        v-model:page="page"
        v-model:page-size="pageSize"
        v-model:sorter="sorter"
        :data
        :columns
        :total
        :loading
        :mock="mockTokenFlow"
        data-key="keyword"
        @row-click="onRowClick"
        @reload="reload"
      />
    </view>
  </view>
</template>

<style lang="scss" scoped>
.token-flow {
  overflow: hidden;
  position: fixed;
  top: calc(128rpx + var(--status-bar-height));
  right: 0;
  bottom: var(--tabbar-height);
  left: 0;
  display: flex;
  flex-direction: column;
}
</style>
