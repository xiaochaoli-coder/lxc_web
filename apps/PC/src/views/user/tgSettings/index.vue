<script setup lang="ts">
import type { Column } from '@/components/Table'
import { api_getTgBotBindList } from '@valulu/api/tgBot'
import { TgMessageType } from '@valulu/enums'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import { useAppStore } from '@/stores/app'
import TgBindDialog from './components/TgBindDialog.vue'
import TgEditDialog from './components/TgEditDialog.vue'

const { loading, data, page, pageSize, total, reload, refresh } = usePagination(
  (page, pageSize) =>
    api_getTgBotBindList({
      pageNum: page,
      pageSize
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    data: (response: any) => response.records
  }
)
const messageTextMap = computed<any>(() => {
  return {
    [TgMessageType.FUNDS]: $t('monitor.aiAlertMonitoring'),
    [TgMessageType.RISK]: $t('monitor.aiRiskMonitoring'),
    [TgMessageType.CHANCE]: $t('monitor.aiOpportunityMonitoring'),
    [TgMessageType.MARKET_ANALYSIS]: $t('monitor.aiMarketAnalysis')
  }
})
const columns = computed<Array<Column>>(() => [
  {
    title: $t('user.botName'),
    dataIndex: 'botName',
    fixed: 'left',
    width: '120px',
    ellipsis: true
  },
  {
    title: $t('user.bindStatus'),
    dataIndex: 'status',
    fixed: 'left',
    render: (row, column, cellValue, index) => {
      return cellValue === 200 ? $t('user.binding') : $t('user.unbind')
    }
  },
  {
    title: $t('user.messageTypes'),
    dataIndex: 'messageTypes',
    render: (row, column, cellValue, index) => {
      return cellValue.map((item: any) => messageTextMap.value[item]).join(',')
    }
  },
  {
    title: $t('user.bindTime'),
    dataIndex: 'createTime',
    align: 'left',
    render: (row, column, cellValue, index) => {
      return dayjs(new Date(cellValue)).format('YYYY-MM-DD HH:mm:ss')
    }
  },
  {
    title: $t('user.operation'),
    dataIndex: 'operation',
    fixed: 'right',
    slot: 'operation'
  }
])

const tgBindDialogRef = useTemplateRef<InstanceType<typeof TgBindDialog>>('tgBindDialogRef')
const tgEditDialogRef = useTemplateRef<InstanceType<typeof TgEditDialog>>('tgEditDialogRef')
const appStore = useAppStore()
function handleAddTgBot() {
  tgBindDialogRef.value?.open()
}
function handleEdit(rowData: any) {
  tgEditDialogRef.value?.open(rowData.botName, rowData.id)
}
function handleDelete(rowData: any) {
  tgBindDialogRef.value?.open(true, rowData)
}
</script>

<template>
  <v-card :title="$t('user.tgSettings')">
    <div class="tg-settings-tips flex justify-start text-caption-1 color-text-500 mb-16px">
      {{ $t('user.tgSettingsTips') }}
    </div>
    <div class="flex justify-start mb-16px">
      <t-button theme="primary" @click="handleAddTgBot">
        {{ $t('user.addTgBot') }}
      </t-button>
    </div>
    <v-table v-model:page="page" v-model:page-size="pageSize" :data="data" :columns :total="Number(total)" :loading size="small" data-key="id" stripe>
      <template #body.operation="{ rowData }">
        <div class="flex items-center justify-start gap-8px">
          <v-svg-icon icon="PencilSquare" size="20" :color="appStore.semanticColor.icon['950']" @click="handleEdit(rowData)" />
          <v-svg-icon icon="Delete2" size="20" :color="appStore.semanticColor.icon['950']" @click="handleDelete(rowData)" />
        </div>
      </template>
    </v-table>
    <TgBindDialog ref="tgBindDialogRef" @success="reload" />
    <TgEditDialog ref="tgEditDialogRef" @success="refresh" />
  </v-card>
</template>

<style scoped lang="less">
</style>
