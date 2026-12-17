<script setup lang="ts">
import type { CapitalFlow } from '@valulu/enums'
import type { Time } from '@/components/TimeSelect'
import { api_getTimeTradePage, api_getTradeUpdateDate } from '@valulu/api/trade'
import { useStorage } from '@vueuse/core'
import { usePagination } from 'alova/client'
import Table from '@/components/Table'
import TimeSelect from '@/components/TimeSelect/index.vue'
import TokenSelect from '@/components/TokenSelect'
import UpdateTime from '@/components/UpdateTime'
import { trackAlovaHook } from '@/utils/analytics/alovaTrack'
import { useWhaleFlow } from '@/views/data/fundFlow/whaleFlow/useWhaleFlow.ts'
import Advantages from './Advantages.vue'
import { useColumns } from './useColumns'

const props = defineProps<{
  type: CapitalFlow
}>()

const tagList = useStorage<Array<Time>>('whale-flow-tags', ['m5', 'm15', 'm30', 'H1', 'H2', 'H4', 'H8', 'H12', 'H24', 'D3', 'D7', 'D15', 'D30'])

const queryParams = reactive<{
  vsTokenId?: string
  time: Time
}>({
  vsTokenId: void 0,
  time: tagList.value[0]
})

const sorter = ref({
  column: 'tradeInflow',
  asc: false
})

const filters = ref([])

const updateTimeRef = useTemplateRef<InstanceType<typeof UpdateTime>>('updateTime')

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) => api_getTimeTradePage({
    page,
    pageSize,
    order: [sorter.value],
    filters: filters.value,
    ...queryParams,
    type: props.type
  }),
  {
    initialData: {
      total: 0,
      data: []
    },
    initialPageSize: 20,
    data: (response: any) => response.list,
    middleware: async (context, next) => {
      next()
      updateTimeRef.value?.refresh()
    }
  }
).onSuccess(trackAlovaHook)

watch(queryParams, reload, {
  deep: true
})

const { columns } = useColumns(props.type)

async function refreshFn() {
  try {
    return await api_getTradeUpdateDate({
      type: props.type
    })
  } catch (err) {
    console.log(err)
    throw err
  }
}

const router = useRouter()

function onRowClick(rowData: any) {
  router.push({
    name: 'Token',
    query: {
      keyword: rowData.keyword
    }
  })
}

const { onLayoutDialogOpen } = useWhaleFlow()

const LayoutDialog = defineAsyncComponent(() => import('@/views/data/fundFlow/components/LayoutDialog.vue'))
const layoutDialogRef = useTemplateRef<InstanceType<typeof LayoutDialog>>('layoutDialog')

onLayoutDialogOpen(type => {
  if (type !== props.type) return
  layoutDialogRef.value?.open([...tagList.value])
})

function onLayoutChange(list: Array<Time>) {
  tagList.value = list
  if (list.includes(queryParams.time)) return
  queryParams.time = list[0]
}

const tokenSelectQueryParams = computed(() => ({
  tradeType: props.type,
  isBinance: true,
  hasBinanceType: true
}))
</script>

<template>
  <div class="fund-main-table">
    <Advantages class="mt-16px" :type="props.type" />
    <div class="mt-16px flex flex-items-center flex-justify-between gap-32px">
      <TimeSelect v-model="queryParams.time" :options="tagList" />
      <div class="flex-shrink-0 flex flex-items-center gap-16px">
        <TokenSelect v-model="queryParams.vsTokenId" style="width: 200px;" :query-params="tokenSelectQueryParams" />
        <UpdateTime
          ref="updateTime"
          :refresh-fn="refreshFn"
          :track-api="api_getTimeTradePage"
          auto
          @reload="reload"
        />
      </div>
    </div>
    <Table
      v-model:page="page"
      v-model:page-size="pageSize"
      v-model:sorter="sorter"
      class="mt-16px"
      :data
      :columns
      :total
      :loading
      data-key="keyword"
      @row-click="onRowClick"
      @reload="reload"
    />
    <LayoutDialog ref="layoutDialog" @change="onLayoutChange" />
  </div>
</template>

<style lang="scss" scoped>

</style>
