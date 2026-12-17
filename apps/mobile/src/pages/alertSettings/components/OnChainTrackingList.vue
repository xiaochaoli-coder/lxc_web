<script setup lang="ts">
import { api_deleteSignalCustomByAddress, api_deleteSignalCustomByToken } from '@valulu/api/monitor'
import { api_customSave, api_delCustomSignal, api_getOnChainTrackingList } from '@valulu/api/track'
import { CustomSignalType } from '@valulu/enums'
import { usePagination } from 'alova/client'
import CoinImage from '@/components/CoinImage'
import Pagination from '@/components/Pagination'
import { useAppStore } from '@/stores/app'
import { $b, $t, centerEllipsis } from '@/utils'
import AddressTrackingPopup from './AddressTrackingPopup.vue'
import MonitorItem from './MonitorItem.vue'
import TokenTrackingPopup from './TokenTrackingPopup.vue'

const props = defineProps<{
  type: CustomSignalType
}>()

const appStore = useAppStore()

const { loading, data, page, pageSize, pageCount, total, isLastPage, send, reload } = usePagination<any, any[], any[]>(
  (page, pageSize) =>
    api_getOnChainTrackingList({
      page,
      pageSize,
      type: props.type
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    data: (response: any) => response.list || response.data || []
  }
)

const tokenPopupRef = ref<InstanceType<typeof TokenTrackingPopup>>()
const addressPopupRef = ref<InstanceType<typeof AddressTrackingPopup>>()
const paginationRef = useTemplateRef<InstanceType<typeof Pagination>>('pagination')

const addText = computed(() => {
  return props.type === CustomSignalType.COIN ? $t('monitor.addToken') : $t('monitor.addAddress')
})

function handleAdd(item: any) {
  if (props.type === CustomSignalType.COIN) {
    tokenPopupRef.value?.edit(item)
  } else {
    addressPopupRef.value?.edit(item)
  }
}

function handleSwitch(dataItem: any, item: any, value: boolean) {
  api_customSave(item).then(() => {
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
      await api_delCustomSignal(item.id)
      toast.success($t('monitor.deleteSuccess'))

      if (pagingData.value) {
        const targetIndex = pagingData.value.findIndex((d: any) => {
          if (props.type === CustomSignalType.COIN) {
            return d.keyword === dataItem.keyword
          } else {
            return d.address === dataItem.address
          }
        })
        if (targetIndex !== -1) {
          const configList = pagingData.value[targetIndex].entitySignCustomVos
          const itemIndex = configList.findIndex((config: any) => config.id === item.id)
          if (itemIndex !== -1) {
            configList.splice(itemIndex, 1)
            // 如果配置列表为空，移除整个分组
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

function handleEdit(dataItem: any, item: any) {
  if (props.type === CustomSignalType.COIN) {
    tokenPopupRef.value?.edit(item)
  } else {
    addressPopupRef.value?.edit(item)
  }
}

const router = useRouter()

function goEdit() {
  if (props.type === CustomSignalType.COIN) {
    router.push({
      path: '/pages/alertSettings/tokenLargeTransferAdd'
    })
  } else {
    addressPopupRef.value?.open()
  }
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
      if (props.type === CustomSignalType.COIN) {
        await api_deleteSignalCustomByToken({ keyword: dataItem.keyword })
      } else {
        await api_deleteSignalCustomByAddress({ address: dataItem.address })
      }
      reload()
      toast.success($t('monitor.deleteSuccess'))
    } catch {
      toast.error($t('monitor.deleteFailed'))
    }
  } catch {}
}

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
      + {{ addText }}
    </wd-button>

    <Pagination
      ref="pagination"
      v-model:page="page"
      v-model:page-size="pageSize"
      :total="total"
      :data="data"
      :loading="loading"
      :data-key="props.type === CustomSignalType.COIN ? 'keyword' : 'address'"
      class="flex-1"
      @reload="reload"
    >
      <template #default="{ data }">
        <MonitorItem
          v-for="(item, index) in data"
          :key="index"
          :data="item"
          :items="item.entitySignCustomVos"
          :is-edit-mode="isEditMode"
          @add="handleAdd(item)"
          @switch="handleSwitch"
          @delete-alert="handleDeleteAlert"
          @delete="handleDelete"
          @edit="handleEdit"
        >
          <template #title>
            <!-- 代币类型 -->
            <view v-if="props.type === CustomSignalType.COIN" class="flex items-center gap-16rpx">
              <CoinImage :src="item.coinKeyword?.icon || item.icon" size="48rpx" />
              <text class="text-body-3b color-text-950">
                {{ item.coinKeyword?.symbol || item.symbol }}
              </text>
            </view>
            <!-- 地址类型 -->
            <view v-else-if="props.type === CustomSignalType.ADDRESS" class="flex items-center gap-16rpx">
              <text class="text-body-3b color-text-950">
                {{ centerEllipsis(item.address, 6) }}
              </text>
            </view>
          </template>
          <template #item-left="{ itemInfo }">
            <view>
              <!-- 金额范围 -->
              <view class="flex flex-wrap items-center gap-16rpx">
                <view class="text-caption-1 color-text-500 flex items-center gap-16rpx">
                  <v-svg-icon icon="MinimumAmount" :size="36" :color="appStore.semanticColor.icon['950']" />
                  <text class="color-text-950 break-all">
                    {{ itemInfo.minAmount ? `$${$b(itemInfo.minAmount).toPrice()}` : '--' }}
                  </text>
                </view>
                <view v-if="itemInfo.maxAmount" class="text-caption-1 color-text-500 flex items-center gap-16rpx">
                  <v-svg-icon icon="MinimumAmount" :size="36" :color="appStore.semanticColor.icon['950']" />
                  <text class="color-text-950 break-all">
                    {{ `$${$b(itemInfo.maxAmount).toPrice()}` }}
                  </text>
                </view>
              </view>
              <!-- 地址类型显示关联代币图标 -->
              <view
                v-if="props.type === CustomSignalType.ADDRESS && itemInfo.addressKeywords && itemInfo.addressKeywords.length > 0"
                class="flex items-center gap-8rpx mt-16rpx pl-46rpx flex-wrap"
              >
                <CoinImage v-for="(coin, idx) in itemInfo.addressKeywords" :key="idx" :src="coin.icon" size="40rpx" />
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

    <TokenTrackingPopup ref="tokenPopupRef" @success="handleSuccess" />
    <AddressTrackingPopup ref="addressPopupRef" @success="handleSuccess" />
  </view>
</template>

<style lang="scss" scoped></style>
