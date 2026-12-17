<script setup lang="ts">
import type { Column } from '@/components/Table'
import { api_bindTgBotByMessageType, api_getTgBotBindList } from '@valulu/api/tgBot'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import { MessagePlugin } from 'tdesign-vue-next'
import { useAppStore } from '@/stores/app'

const emit = defineEmits<{
  (e: 'success'): void
}>()

const appStore = useAppStore()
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
    immediate: false,
    data: (response: any) => response.records
  }
)

const columns = computed<Array<Column>>(() => [
  {
    title: $t('user.operation'),
    dataIndex: 'operation',
    fixed: 'right',
    slot: 'operation'
  },
  {
    title: $t('user.botName'),
    dataIndex: 'botName',
    fixed: 'left',
    width: '120px',
    ellipsis: true
  },
  {
    title: $t('user.bindTime'),
    dataIndex: 'createTime',
    align: 'left',
    render: (row, column, cellValue, index) => {
      return dayjs(new Date(cellValue)).format('YYYY-MM-DD HH:mm:ss')
    }
  }
])
const dialogVisible = ref<boolean>(false)
const messageType = ref<number>(0)
const tgBotId = ref<string>('')
function open(type: number) {
  dialogVisible.value = true
  messageType.value = type
  reload()
}

function close() {
  dialogVisible.value = false
}
async function handleSave() {
  try {
    await api_bindTgBotByMessageType({ messageType: messageType.value as number, tgBotId: tgBotId.value })
    MessagePlugin.success($t('monitor.tgBotBindSuccess'))
    close()
    emit('success')
  } catch (error) {
    console.error(error)
  }
}
function handleSelectTgBot(rowData: any) {
  tgBotId.value = rowData.id
}
defineExpose({
  open,
  close
})
</script>

<template>
  <t-dialog
    v-model:visible="dialogVisible"
    :header="$t('user.editTgBot')"
    close-on-overlay-click
    close-on-esc-keydown
    width="560px"
  >
    <v-table v-model:page="page" v-model:page-size="pageSize" :data="data" :columns :total="Number(total)" :loading size="small" data-key="id" stripe>
      <template #body.operation="{ rowData }">
        <div class="flex items-center justify-start gap-8px">
          <t-radio :model-value="rowData.id === tgBotId" @click="handleSelectTgBot(rowData)" />
        </div>
      </template>
    </v-table>
    <template #footer>
      <t-button theme="default" @click="close">
        {{ $t('common.cancel') }}
      </t-button>
      <t-button theme="primary" :disabled="!tgBotId" @click="handleSave">
        {{ $t('common.save') }}
      </t-button>
    </template>
  </t-dialog>
</template>

<style scoped lang="less">
.t-tabs {
  background-color: var(--v-bg-dialog-000);
  width: 100% !important;
}
</style>
