<script setup lang="ts">
import { api_deleteCoinPriceConfigByVsToken, api_deletePriceAlert, api_getPriceAlertCoin, api_savePriceAlert } from '@valulu/api/monitor'
import { UserRole } from '@valulu/enums'
import { usePagination } from 'alova/client'
import { DialogPlugin, MessagePlugin } from 'tdesign-vue-next'
import { ref } from 'vue'
import Empty from '@/components/Empty'
import PriceTrendIcon from '@/components/PriceTrendIcon/index.vue'
import { useUserStore } from '@/stores/user.ts'
import { $b, $t } from '@/utils'
import MonitorItem from './components/MonitorItem.vue'
import PriceDialog from './components/PriceDialog.vue'
import { tradeTypeMap } from './messageConfig'

const userStore = useUserStore()

const { loading, data, page, pageSize, total, reload } = usePagination<any, any[], any[]>(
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
    immediate: true,
    data: (res: any) => res.list,
    middleware: (context, next) => {
      if (userStore.userRole === UserRole.REGULAR) return
      next()
    }
  }
)

const priceDialogRef = ref<InstanceType<typeof PriceDialog>>()

function onSuccess() {
  reload()
}

function handleAddToken() {
  priceDialogRef.value?.addToken()
}

function handleAdd(coinItem?: any) {
  priceDialogRef.value?.add(coinItem)
}

function handleEdit(item: any) {
  priceDialogRef.value?.edit(item)
}

function handleSwitch(item: any, value: boolean, dataItem: any) {
  const newItem = dataItem.coinPriceConfigList?.find((i: any) => i.id === item.id)
  api_savePriceAlert(newItem)
    .then(() => {
      MessagePlugin.success($t('message.saveSuccess'))
    })
    .catch(() => {
      newItem.status = !value
    })
}

function handleDelete(item: any, dataItem: any) {
  const dialog = DialogPlugin.confirm({
    header: $t('common.tips'),
    body: $t('message.confirmDeleteAlert'),
    confirmBtn: $t('common.confirm'),
    cancelBtn: $t('common.cancel'),
    onConfirm: async () => {
      try {
        await api_deletePriceAlert(item.id)
        MessagePlugin.success($t('message.deleteSuccess'))

        const itemIndex = dataItem.coinPriceConfigList?.findIndex((i: any) => i.id === item.id)
        if (itemIndex !== -1) {
          dataItem.coinPriceConfigList.splice(itemIndex, 1)

          if (dataItem.coinPriceConfigList.length === 0) {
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

function handleDeleteAlert(dataItem: any) {
  const dialog = DialogPlugin.confirm({
    header: $t('common.tips'),
    body: $t('message.confirmDeleteAlert'),
    confirmBtn: $t('common.confirm'),
    cancelBtn: $t('common.cancel'),
    onConfirm: async () => {
      try {
        await api_deleteCoinPriceConfigByVsToken({ vsTokenId: dataItem.vsTokenId })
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
  <div class="flex flex-col">
    <t-button v-if="data && data.length > 0" theme="default" variant="base" class="w-224px" @click="handleAddToken()">
      +{{ $t('monitor.addToken') }}
    </t-button>

    <div v-if="!loading && data && data.length > 0">
      <div class="flex flex-col mt-16px">
        <MonitorItem
          v-for="(item, index) in data"
          :key="index"
          :data="item"
          :items="item.coinPriceConfigList"
          @add="handleAdd(item)"
          @switch="handleSwitch"
          @delete-alert="handleDeleteAlert"
          @delete="handleDelete"
          @edit="handleEdit"
        >
          <template #item-left="{ itemInfo }">
            <div class="flex items-center gap-6px">
              <PriceTrendIcon :type="itemInfo.timeType?.includes('GAINS') ? 'increase' : 'decrease'" :size="20" />
              <span class="text-caption-1 color-text-950">{{ tradeTypeMap.get(itemInfo.timeType) }}</span>
              <span v-if="itemInfo.timeType.includes('FIXED')" class="text-caption-1 color-text-950">${{ $b(itemInfo.fixed).toPrice() }}</span>
              <span v-else class="text-caption-1 color-text-950">{{ itemInfo.change }}%</span>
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

    <PriceDialog ref="priceDialogRef" @success="onSuccess" />
  </div>
</template>

<style lang="less" scoped></style>
