<script setup lang="tsx">
import type { TagValue } from '@/views/AIGEMs/types.ts'
import { api_getChangeCoinPage, api_getChangeCoinRiskPage, api_getChangeCoinUpdateTime } from '@valulu/api/chance'
import { AIGEMsType } from '@valulu/enums'
import { mockIcon } from '@valulu/mock'
import { useStorage } from '@vueuse/core'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import AIScore from '@/components/AIScore'
import SvgIcon from '@/components/SvgIcon'
import Table from '@/components/Table'
import { FadeTransition } from '@/components/Transition'
import UpdateTime from '@/components/UpdateTime'
import { useAppStore } from '@/stores/app.ts'

import { trackAlovaHook } from '@/utils/analytics/alovaTrack'
import History from '@/views/AIGEMs/components/History.vue'
import { injectChangeCoinShareColumn } from '@/views/AIGEMs/createChangeCoinShareRenderer.tsx'
import { AIScoreType, HistoricalPricesType, MarketCapType } from '@/views/AIGEMs/types.ts'
import { useAIGEMs } from '@/views/AIGEMs/useAIGEMs.ts'
import { useColumns } from '@/views/AIGEMs/useColumns.tsx'
import RiskExpand from './components/RiskExpand.vue'

const sorter = ref({
  column: 'date',
  asc: false
})

const tagList = useStorage<Array<TagValue>>('short-tags', [
  HistoricalPricesType.MARK_TIME,
  HistoricalPricesType.MARK_PRICE,
  HistoricalPricesType.PRICE,
  AIScoreType.AI_SCORE,
  HistoricalPricesType.MAX_LOSS,
  HistoricalPricesType.DRAWDOWN,
  // PublicSentimentType.SHORT,
  MarketCapType.MARKET_CAP,
  MarketCapType.CIRCULATION_RATE
])

const {
  extraQueryParams,
  columns: baseColumns,
  getOrder
} = useColumns(AIGEMsType.SHORT, tagList)

const columns = injectChangeCoinShareColumn(baseColumns, 'short')

const pushTime = ref(0)

const updateTimeRef = useTemplateRef<InstanceType<typeof UpdateTime>>('updateTime')

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) =>
    api_getChangeCoinRiskPage({
      page,
      pageSize,
      order: getOrder(sorter.value),
      ...extraQueryParams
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
      pushTime.value = await api_getChangeCoinUpdateTime({ chanceCoinType: 2 })
    }
  }
).onSuccess(trackAlovaHook)

const { onLayoutDialogOpen } = useAIGEMs()

const LayoutDialog = defineAsyncComponent(() => import('./components/LayoutDialog.vue'))
const layoutDialogRef = useTemplateRef<InstanceType<typeof LayoutDialog>>('layoutDialog')

// onLayoutDialogOpen(type => {
//   if (type !== AIGEMsType.SHORT) return
//   layoutDialogRef.value?.open([...tagList.value])
// })

function onLayoutChange(list: Array<TagValue>) {
  tagList.value = list
  reload()
}

async function refreshFn() {
  try {
    return await api_getChangeCoinUpdateTime()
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

function rowClassName(row: any, index: number) {
  if (pushTime.value !== row.date) return ''
  const diffInMinutes = dayjs(pushTime.value).diff(dayjs(), 'day')
  if (diffInMinutes <= 1 && row.icon !== mockIcon) {
    return 'mark-new'
  } else {
    return ''
  }
}

const isEmpty = computed(() => {
  if (loading.value) return false
  return !total.value
})

const appStore = useAppStore()

function handleDialogOpen() {
  layoutDialogRef.value?.open([...tagList.value])
}
</script>

<template>
  <div class="short">
    <FadeTransition>
      <History v-if="isEmpty" class="mt-16px" :type="AIGEMsType.SHORT" />
      <div v-else>
        <div class="mt-16px flex flex-items-center flex-justify-between gap-32px">
          <div />
          <div class="flex flex-items-center gap-16px">
            <SvgIcon
              class="cursor-pointer"
              icon="TimeSet3"
              size="28"
              :color="appStore.semanticColor.icon['950']"
              @click="handleDialogOpen"
            />
            <UpdateTime
              ref="updateTime"
              :refresh-fn="refreshFn"
              :track-api="api_getChangeCoinPage"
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
          :row-class-name="rowClassName"
          :stripe="false"
          data-key="keyword"
          @row-click="onRowClick"
          @reload="reload"
        >
          <template #body.AIScore="{ rowData }">
            <AIScore :score="rowData.score" />
          </template>
          <template #expand="{ rowData }">
            <RiskExpand :data="rowData" />
          </template>
        </Table>
      </div>
    </FadeTransition>
    <LayoutDialog ref="layoutDialog" :type="AIGEMsType.SHORT" @change="onLayoutChange" />
  </div>
</template>

<style scoped lang="less">
.short {
  :deep(.mark-new) {
    td {
      background: var(--v-state-brand-1-75);
    }

    &:hover {
      td {
        background: var(--v-state-brand-1-100);
      }
    }
  }
}
</style>
