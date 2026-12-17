<script setup lang="ts">
import { api_deleteSignalCustomByToken } from '@valulu/api/monitor'
import { api_customSave, api_delCustomSignal, api_getOnChainTrackingList } from '@valulu/api/track'
import { CustomSignalType, UserRole } from '@valulu/enums'
import { usePagination } from 'alova/client'
import { DialogPlugin, MessagePlugin } from 'tdesign-vue-next'
import { ref } from 'vue'
import Empty from '@/components/Empty'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user.ts'
import { $b, $t } from '@/utils'
import MonitorItem from './components/MonitorItem.vue'
import TokenLargeTransferDialog from './components/TokenLargeTransferDialog.vue'

const appStore = useAppStore()
const userStore = useUserStore()

const { loading, data, page, pageSize, total, reload } = usePagination<any, any[], any[]>(
  (page, pageSize) =>
    api_getOnChainTrackingList({
      page,
      pageSize,
      type: CustomSignalType.COIN
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    immediate: true,
    data: (res: any) => res.list || res.data || [],
    middleware: (context, next) => {
      if (userStore.userRole === UserRole.REGULAR) return
      next()
    }
  }
)

const tokenDialogRef = ref<InstanceType<typeof TokenLargeTransferDialog>>()

function onSuccess() {
  reload()
}

function handleAddToken() {
  tokenDialogRef.value?.addToken()
}

function handleAdd(coinItem?: any) {
  tokenDialogRef.value?.add(coinItem)
}

function handleEdit(item: any) {
  tokenDialogRef.value?.edit(item)
}

function handleSwitch(item: any, value: boolean, dataItem: any) {
  const newItem = dataItem.entitySignCustomVos?.find((i: any) => i.id === item.id)
  api_customSave(newItem)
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
        await api_delCustomSignal(item.id)
        MessagePlugin.success($t('message.deleteSuccess'))

        const itemIndex = dataItem.entitySignCustomVos?.findIndex((i: any) => i.id === item.id)
        if (itemIndex !== -1) {
          dataItem.entitySignCustomVos.splice(itemIndex, 1)

          if (dataItem.entitySignCustomVos.length === 0) {
            const tokenIndex = data.value?.findIndex((d: any) => d.keyword === dataItem.keyword)
            if (tokenIndex !== -1) {
              data.value.splice(tokenIndex, 1)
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
        await api_deleteSignalCustomByToken({ keyword: dataItem.keyword })
        MessagePlugin.success($t('message.deleteSuccess'))

        const index = data.value?.findIndex((i: any) => i.keyword === dataItem.keyword)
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
      <t-button v-if="data && data.length > 0" theme="default" variant="base" class="w-224px" @click="handleAddToken()">
        +{{ $t('monitor.addToken') }}
      </t-button>

      <div class="mt-16px flex-1">
        <MonitorItem
          v-for="(item, index) in data"
          :key="index"
          :data="item"
          :items="item.entitySignCustomVos"
          @add="handleAdd(item)"
          @switch="handleSwitch"
          @delete-alert="handleDeleteAlert"
          @delete="handleDelete"
          @edit="handleEdit"
        >
          <template #item-left="{ itemInfo }">
            <div class="flex items-center gap-8px">
              <SvgIcon icon="MinimumAmount" :size="18" :color="appStore.semanticColor.icon['950']" />
              <span class="text-caption-1 color-text-950">${{ $b(itemInfo.minAmount).toPrice() }}</span>
              <template v-if="itemInfo.maxAmount">
                <SvgIcon icon="MinimumAmount" :size="18" :color="appStore.semanticColor.icon['950']" />
                <span class="text-caption-1 color-text-950">${{ $b(itemInfo.maxAmount).toPrice() }}</span>
              </template>
            </div>
          </template>
        </MonitorItem>
      </div>

      <!-- <div class="flex justify-end mt-6"> -->
      <t-pagination v-model:current="page" v-model:page-size="pageSize" :total="total" :page-size-options="[10, 20, 50]" show-page-size />
      <!-- </div> -->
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

    <TokenLargeTransferDialog ref="tokenDialogRef" @success="onSuccess" />
  </div>
</template>

<style lang="less" scoped></style>
