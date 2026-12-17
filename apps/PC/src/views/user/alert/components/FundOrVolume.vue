<script setup lang="ts">
import { api_deleteCapitalFlowAlert, api_deleteCoinInflowConfigByVsToken, api_getCapitalFlowAlertCoin, api_saveCapitalFlowAlert } from '@valulu/api/monitor'
import { CapitalFlow, UserRole } from '@valulu/enums'
import { usePagination } from 'alova/client'
import { DialogPlugin, MessagePlugin } from 'tdesign-vue-next'
import { ref } from 'vue'
import Empty from '@/components/Empty'
import PriceTrendIcon from '@/components/PriceTrendIcon/index.vue'
import { useUserStore } from '@/stores/user.ts'
import { $b, $t, formatTime } from '@/utils'
import FundOrVolumeDialog from './FundOrVolumeDialog.vue'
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

const userStore = useUserStore()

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
    immediate: true,
    data: (response: any) => response.list,
    middleware: (context, next) => {
      if (userStore.userRole === UserRole.REGULAR) return
      next()
    }
  }
)

const fundOrVolumeDialogRef = ref<InstanceType<typeof FundOrVolumeDialog>>()

function onSuccess() {
  reload()
}

function handleAddToken() {
  fundOrVolumeDialogRef.value?.addToken()
}

function handleAdd(coinItem?: any) {
  fundOrVolumeDialogRef.value?.add(coinItem)
}

function handleEdit(item: any) {
  fundOrVolumeDialogRef.value?.edit(item)
}

function handleSwitch(item: any, value: boolean, dataItem: any) {
  const newItem = dataItem.coinInflowConfigs?.find((i: any) => i.id === item.id)
  api_saveCapitalFlowAlert(newItem)
    .then(() => {
      MessagePlugin.success($t('message.saveSuccess'))
    })
    .catch(() => {
      newItem.status = !value
    })
}

async function handleDelete(item: any, dataItem: any) {
  const dialog = DialogPlugin.confirm({
    header: $t('common.tips'),
    body: $t('message.confirmDeleteAlert'),
    cancelBtn: $t('common.cancel'),
    confirmBtn: $t('common.delete'),
    onConfirm: async () => {
      try {
        await api_deleteCapitalFlowAlert(item.id)
        MessagePlugin.success($t('message.deleteSuccess'))

        const itemIndex = dataItem.coinInflowConfigs?.findIndex((i: any) => i.id === item.id)
        if (itemIndex !== -1) {
          dataItem.coinInflowConfigs.splice(itemIndex, 1)

          if (dataItem.coinInflowConfigs.length === 0) {
            const tokenIndex = data.value?.findIndex((d: any) => d.vsTokenId === dataItem.vsTokenId)
            if (tokenIndex !== -1) {
              data.value.splice(tokenIndex, 1)
              // 更新总数
              total.value -= 1
            }
          }
        }

        dialog.destroy()
      } catch (error) {
        MessagePlugin.error($t('message.deleteFailed'))
      }
    }
  })
}

async function handleDeleteAlert(dataItem: any) {
  const dialog = DialogPlugin.confirm({
    header: $t('common.tips'),
    body: $t('message.confirmDeleteAlert'),
    confirmBtn: $t('common.confirm'),
    cancelBtn: $t('common.cancel'),
    onConfirm: async () => {
      try {
        await api_deleteCoinInflowConfigByVsToken({ vsTokenId: dataItem.vsTokenId, inflowType: props.type })
        MessagePlugin.success($t('message.deleteSuccess'))

        const index = data.value?.findIndex((i: any) => i.vsTokenId === dataItem.vsTokenId)
        if (index !== -1) {
          data.value.splice(index, 1)
          total.value -= 1
        }

        dialog.destroy()
      } catch (error) {
        MessagePlugin.error($t('message.deleteFailed'))
      }
    }
  })
}

const router = useRouter()

function handleToVIP() {
  router.push({ name: 'VIP' })
}
</script>

<template>
  <div class="flex-1 flex flex-col">
    <div v-if="data && data.length > 0" class="flex-1 flex flex-col">
      <t-button theme="default" variant="base" class="w-224px" @click="handleAddToken()">
        +{{ $t('monitor.addToken') }}
      </t-button>

      <div class="mt-16px flex-1">
        <MonitorItem
          v-for="(item, index) in data"
          :key="index"
          :data="item"
          :items="item.coinInflowConfigs"
          @add="handleAdd(item)"
          @switch="handleSwitch"
          @delete-alert="handleDeleteAlert"
          @delete="handleDelete"
          @edit="handleEdit"
        >
          <template #item-left="{ itemInfo }">
            <div class="flex items-center gap-32px">
              <div class="flex items-center gap-8px text-caption-1 color-text-950">
                <div v-if="itemInfo.gains" class="flex items-center gap-8px">
                  <PriceTrendIcon type="increase" />
                  <span class="">{{ $t('message.increase') }}{{ itemInfo.gains }}%</span>
                </div>
                <div v-if="itemInfo.decline" class="flex items-center gap-8px">
                  <PriceTrendIcon type="decrease" />
                  <span class="">{{ $t('message.decrease') }}{{ itemInfo.decline }}%</span>
                </div>
              </div>
              <div class="flex items-center text-caption-1 color-text-500">
                <span>{{ typeDisplayMap[itemInfo.tradeType as keyof typeof typeDisplayMap] }} / ${{ $b(itemInfo.threshold).toPrice() }}</span>
                &nbsp;/&nbsp;
                <span v-if="itemInfo.times.length > 0">
                  {{ reorderAlphaNumeric(itemInfo.times.map((time: string) => formatTime(time))).join('，') }}
                </span>
              </div>
            </div>
          </template>
        </MonitorItem>
      </div>

      <div class="flex justify-end mt-6">
        <t-pagination v-model:current="page" v-model:page-size="pageSize" :total="total" :page-size-options="[10, 20, 50]" show-page-size />
      </div>
    </div>
    <Empty v-else-if="!loading && (!data || data.length === 0)" class="flex-1">
      <template v-if="userStore.userRole === UserRole.REGULAR" #tip>
        <div class="mt-16px text-caption-1 color-text-500">
          {{ $t('vip.customTrackingVIPTip') }}
        </div>
        <t-link class="mt-8px" theme="primary" hover="color" @click="handleToVIP">
          {{ $t('vip.upgradeToPro') }}
        </t-link>
      </template>
      <template v-else #tip>
        <t-button theme="default" variant="base" class="w-224px !mt-32px" @click="handleAddToken()">
          +{{ $t('monitor.addToken') }}
        </t-button>
      </template>
    </Empty>

    <FundOrVolumeDialog ref="fundOrVolumeDialogRef" :type="props.type" @success="onSuccess" />
  </div>
</template>

<style lang="less" scoped></style>
