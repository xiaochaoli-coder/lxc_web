<script setup lang="ts">
import { api_deleteCapitalFlowAlert, api_deleteCoinInflowConfigByVsToken, api_getCapitalFlowAlertCoin, api_saveCapitalFlowAlert } from '@valulu/api/monitor'
import { CapitalFlow } from '@valulu/enums'
import { usePagination } from 'alova/client'
import CoinImage from '@/components/CoinImage'
import Pagination from '@/components/Pagination'
import PriceTrendIcon from '@/components/PriceTrendIcon'
import { $b, $t, formatTime } from '@/utils'
import CapitalFlowPopup from './CapitalFlowPopup.vue'
import MonitorItem from './MonitorItem.vue'

const props = defineProps<{
  type: 'INFLOW' | 'VOLUME'
}>()

const typeDisplayMap = {
  [CapitalFlow.SPOT_AGGREGATION]: $t('message.spotCapital'),
  [CapitalFlow.FUTURES_AGGREGATION]: $t('message.futuresCapital'),
  [CapitalFlow.DELIVERY_AGGREGATION]: $t('message.deliveryContract'),
  [CapitalFlow.SPOT_FUTURES_AGGREGATION]: $t('message.spotFuturesContract')
}

function reorderAlphaNumeric(arr: string[]): string[] {
  return arr.map(item => {
    const match = item.match(/([a-z]+)(\d+)/i)
    return match ? `${match[2]}${match[1]}` : item
  })
}

const symbol = ref<string>('')

const { loading, data, page, pageSize, pageCount, total, isLastPage, send, reload } = usePagination<any, any[], any[]>(
  (page, pageSize) =>
    api_getCapitalFlowAlertCoin({
      page,
      pageSize,
      order: [{ column: '', asc: true }],
      inflowType: props.type,
      keyword: symbol.value,
      type: ''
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

const capitalFlowPopupRef = ref<InstanceType<typeof CapitalFlowPopup>>()
const paginationRef = useTemplateRef<InstanceType<typeof Pagination>>('pagination')

function handleAdd(item: any) {
  capitalFlowPopupRef.value?.edit(item)
}

function handleEdit(dataItem: any, item: any) {
  capitalFlowPopupRef.value?.edit(item)
}

function handleSwitch(dataItem: any, item: any, value: boolean) {
  api_saveCapitalFlowAlert(item).then(() => {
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
      await api_deleteCapitalFlowAlert(item.id)
      toast.success($t('monitor.deleteSuccess'))

      if (pagingData.value) {
        const targetIndex = pagingData.value.findIndex((d: any) => d.vsTokenId === dataItem.vsTokenId)
        if (targetIndex !== -1) {
          const configList = pagingData.value[targetIndex].coinInflowConfigs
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
    } catch {
      toast.error($t('monitor.deleteFailed'))
    }
  } catch {}
}

const isEditMode = ref(false)

function handleEditMode() {
  isEditMode.value = !isEditMode.value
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
      await api_deleteCoinInflowConfigByVsToken({ vsTokenId: dataItem.vsTokenId, inflowType: props.type })
      reload()
      toast.success($t('message.deleteSuccess'))
    } catch {
      toast.error($t('message.deleteFailed'))
    }
  } catch {}
}

const router = useRouter()

const editRoutePath = computed(() => {
  return props.type === 'INFLOW' ? '/pages/alertSettings/fundTrackingAdd' : '/pages/alertSettings/transactionVolumeTrackingAdd'
})

function goEdit() {
  router.push({
    path: editRoutePath.value
  })
}

const i18nKeys = computed(() => {
  if (props.type === 'INFLOW') {
    return {
      maxLabel: 'monitor.maxCapital',
      maxChange: 'monitor.maxCapitalChange'
    }
  } else {
    return {
      maxLabel: 'monitor.maxVolume',
      maxChange: 'monitor.maxVolumeChange'
    }
  }
})

function handleSuccess() {
  reload()
}

onShow(() => {
  nextTick(() => {
    paginationRef.value?.reload()
  })
})

defineExpose({
  handleEditMode,
  reload: () => paginationRef.value?.reload(),
  isEditMode
})
</script>

<template>
  <view class="h-full p-32rpx flex flex-col">
    <wd-button v-if="pagingData && pagingData.length > 0" type="info" block class="mb-32rpx bg-bg-brand-1-light" @click="goEdit">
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
          :items="item.coinInflowConfigs"
          :is-edit-mode="isEditMode"
          @add="handleAdd(item)"
          @edit="handleEdit"
          @switch="handleSwitch"
          @delete-alert="handleDeleteAlert"
          @delete="handleDelete"
        >
          <template #title>
            <view class="flex items-center gap-16rpx">
              <CoinImage :src="item.icon" size="48rpx" />
              <text class="text-body-3b color-text-950">
                {{ item.symbol }}
              </text>
            </view>
          </template>
          <template #item-left="{ itemInfo }">
            <view>
              <view class="flex items-center gap-16rpx text-caption-1 color-text-950">
                <view v-if="itemInfo.gains" class="flex items-center gap-16rpx">
                  <PriceTrendIcon type="increase" />
                  <text class="">
                    {{ $t('message.increase') }}{{ itemInfo.gains }}%
                  </text>
                </view>
                <view v-if="itemInfo.decline" class="flex items-center gap-16rpx">
                  <PriceTrendIcon type="decrease" />
                  <text class="">
                    {{ $t('message.decrease') }}{{ itemInfo.decline }}%
                  </text>
                </view>
              </view>
              <view class="mt-16rpx pl-56rpx text-caption-1 color-text-500">
                {{ typeDisplayMap[itemInfo.tradeType as keyof typeof typeDisplayMap] }}/${{ $b(itemInfo.threshold).toPrice() }}
              </view>
              <view v-if="itemInfo.times.length > 0" class="mt-16rpx pl-56rpx text-caption-1 color-text-500">
                {{ reorderAlphaNumeric(itemInfo.times.map((time: string) => formatTime(time))).join('，') }}
              </view>
            </view>
          </template>
        </MonitorItem>
      </template>
      <template #empty>
        <v-empty>
          <template #tip>
            <wd-button type="info" class="mt-32rpx w-448rpx bg-bg-brand-1-light" @click="goEdit">
              + {{ $t('monitor.addCustomAlert') }}
            </wd-button>
          </template>
        </v-empty>
      </template>
    </Pagination>

    <CapitalFlowPopup ref="capitalFlowPopupRef" :type="type" @success="handleSuccess" />
  </view>
</template>

<style lang="scss" scoped></style>
