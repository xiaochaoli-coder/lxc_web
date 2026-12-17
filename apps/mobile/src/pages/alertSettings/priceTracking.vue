<script setup lang="ts">
import { api_deleteCoinPriceConfigByVsToken, api_deletePriceAlert, api_getPriceAlertCoin, api_savePriceAlert } from '@valulu/api/monitor'
import { usePagination } from 'alova/client'
import Pagination from '@/components/Pagination'
import PriceTrendIcon from '@/components/PriceTrendIcon'
import { useAnalyticsPageTrackingStore } from '@/stores/analyticsPageTracking'
import { useAppStore } from '@/stores/app'
import { $b } from '@/utils'
import { tradeTypeMap } from './components/messageConfig'
import MonitorItem from './components/MonitorItem.vue'
import PriceTrackingPopup from './components/PriceTrackingPopup.vue'

definePage({
  layout: false
})

const appStore = useAppStore()

const { loading, data, page, pageSize, pageCount, total, isLastPage, send, reload } = usePagination<any, any[], any[]>(
  (page, pageSize) =>
    api_getPriceAlertCoin({
      page,
      pageSize,
      order: [{ column: '', asc: true }],
      symbol: ''
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    immediate: false,
    data: (response: any) => response.list
  }
)

const priceTrackingPopupRef = ref<InstanceType<typeof PriceTrackingPopup>>()
const paginationRef = useTemplateRef<InstanceType<typeof Pagination>>('pagination')

const isGainsType = (timeType: string) => timeType?.includes('GAINS')

const isEditMode = ref(false)

function handleEditMode() {
  isEditMode.value = !isEditMode.value
}

const editModeButton = computed(() => {
  return isEditMode.value ? $t('common.done') : $t('common.edit')
})

function handleAdd(item: any) {
  priceTrackingPopupRef.value?.edit(item)
}

function handleSwitch(dataItem: any, item: any, value: boolean) {
  api_savePriceAlert(item).then(() => {
    reload()
  })
}

const dialog = useDialog()
const toast = useToast()

const pagingData = computed(() => paginationRef.value?.pagingData)

async function handleDelete(dataItem: any, item: any) {
  try {
    await dialog.confirm({
      title: $t('common.tips'),
      msg: $t('dialog.confirmDeleteAlert'),
      cancelButtonText: $t('common.cancel'),
      confirmButtonText: $t('common.delete')
    })

    try {
      await api_deletePriceAlert(item.id)

      if (pagingData.value) {
        const targetIndex = pagingData.value.findIndex((d: any) => d.vsTokenId === dataItem.vsTokenId)
        if (targetIndex !== -1) {
          const configList = pagingData.value[targetIndex].coinPriceConfigList
          const itemIndex = configList.findIndex((config: any) => config.id === item.id)
          if (itemIndex !== -1) {
            configList.splice(itemIndex, 1)
            if (configList.length === 0) {
              pagingData.value.splice(targetIndex, 1)
              if (pagingData.value.length === 0) {
                paginationRef.value?.reload()
              }
            }
          }
        }
      }

      toast.success($t('message.deleteSuccess'))
    } catch {
      toast.error($t('message.deleteFailed'))
    }
  } catch {}
}

async function handleDeleteAlert(dataItem: any) {
  try {
    await dialog.confirm({
      title: $t('common.tips'),
      msg: $t('dialog.confirmDeleteAlert'),
      cancelButtonText: $t('common.cancel'),
      confirmButtonText: $t('common.delete')
    })

    try {
      await api_deleteCoinPriceConfigByVsToken({ vsTokenId: dataItem.vsTokenId })
      reload()
      toast.success($t('message.deleteSuccess'))
    } catch {
      toast.error($t('message.deleteFailed'))
    }
  } catch {}
}

function handleEdit(dataItem: any, item: any) {
  priceTrackingPopupRef.value?.edit(item)
}

const router = useRouter()

function goPriceTrackingAdd() {
  router.push({
    path: '/pages/alertSettings/priceTrackingAdd'
  })
}

function handleSuccess() {
  reload()
}

const analyticsPageTrackingStore = useAnalyticsPageTrackingStore()

onShow(() => {
  nextTick(() => {
    paginationRef.value?.reload()
  })

  analyticsPageTrackingStore.routerTracker.track({
    urlPath: '/Me/AlertSettings/PriceTracking',
    title: 'PriceTracking'
  })
})
</script>

<template>
  <uni-layout name="default" :refresh="false">
    <template #title>
      {{ $t('monitor.priceTracking') }}
    </template>
    <template #navbar.options>
      <view @click="handleEditMode">
        {{ editModeButton }}
      </view>
    </template>

    <view class="h-full p-32rpx flex flex-col">
      <wd-button v-if="pagingData && pagingData.length > 0" type="info" block class="mb-32rpx bg-bg-brand-1-light" @click="goPriceTrackingAdd">
        + {{ $t('monitor.addToken') }}
      </wd-button>

      <Pagination
        ref="pagination"
        v-model:page="page"
        v-model:page-size="pageSize"
        :total="total"
        :data="data"
        :loading="loading"
        data-key="vsTokenId"
        class="flex-1"
        @reload="reload"
      >
        <template #default="{ data }">
          <MonitorItem
            v-for="(item, index) in data"
            :key="index"
            :data="item"
            :items="item.coinPriceConfigList"
            :is-edit-mode="isEditMode"
            @add="handleAdd(item)"
            @switch="handleSwitch"
            @delete-alert="handleDeleteAlert"
            @delete="handleDelete"
            @edit="handleEdit"
          >
            <template #item-left="{ itemInfo }">
              <view class="flex items-center gap-12rpx">
                <PriceTrendIcon :type="isGainsType(itemInfo.timeType) ? 'increase' : 'decrease'" />
                <view>
                  <text class="text-caption-1 color-text-950">
                    {{ `${tradeTypeMap.get(itemInfo.timeType)} ` }}
                  </text>
                  <text v-if="itemInfo.timeType.includes('FIXED')" class="text-caption-1 color-text-950">
                    ${{ $b(itemInfo.fixed).toPrice() }}
                  </text>
                  <text v-else class="text-caption-1 color-text-950">
                    {{ itemInfo.change }}%
                  </text>
                </view>
              </view>
            </template>
          </MonitorItem>
        </template>
        <template #empty>
          <v-empty>
            <template #tip>
              <wd-button type="info" class="mt-32rpx w-448rpx bg-bg-brand-1-light" @click="goPriceTrackingAdd">
                + {{ $t('monitor.addCustomAlert') }}
              </wd-button>
            </template>
          </v-empty>
        </template>
      </Pagination>
    </view>

    <PriceTrackingPopup ref="priceTrackingPopupRef" @success="handleSuccess" />
  </uni-layout>
</template>

<style lang="scss" scoped></style>
