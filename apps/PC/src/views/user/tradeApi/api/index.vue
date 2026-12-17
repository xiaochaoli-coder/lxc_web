<script setup lang="tsx">
import type { Column } from '@/components/Table'
import { api_deleteTradeApi, api_getTradeApiList, api_setDefaultTradeApi } from '@valulu/api/tradeApi'
import { AccountType, AuthMode, CredentialStatus } from '@valulu/enums'
import { usePagination, useRequest } from 'alova/client'
import dayjs from 'dayjs'
import { MessagePlugin } from 'tdesign-vue-next'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { useAppStore } from '@/stores/app'
import { openUrl } from '@/utils'
import Usable from '../components/Usable.vue'
import AddOrEditApi from './components/AddOrEditApi.vue'
import ApiEditDialog from './components/ApiEditDialog.vue'
import FastApiBindConfirmDialog from './components/FastApiBindConfirmDialog.vue'
import FastApiResultDialog from './components/FastApiResultDialog.vue'
import { FAST_API_RESULT_QUERY_KEY, useFastApiStart } from './hooks/useFastApiBind'

const appStore = useAppStore()
const operationId = ref<string>('')
const isEdit = ref<boolean>(false)
const editData = ref<any>(null)
const setDefault = ref<boolean>(false)
const apiEditDialogRef = useTemplateRef<InstanceType<typeof ApiEditDialog>>('apiEditDialogRef')
const fastApiBindConfirmDialogRef = useTemplateRef<InstanceType<typeof FastApiBindConfirmDialog>>('fastApiBindConfirmDialogRef')
const fastApiResultDialogRef = useTemplateRef<InstanceType<typeof FastApiResultDialog>>('fastApiResultDialogRef')
const route = useRoute()
const { fastApiEnabled } = useFastApiStart()
const { loading, data, send, total, page, pageSize } = usePagination(
  (page, pageSize) => api_getTradeApiList({ page, pageSize }),
  {
    initialData: { total: 0, data: [] },
    data: (response: any) => response.list
  }
)

const { loading: setDefaultLoading, send: setDefaultSend } = useRequest(
  () => api_setDefaultTradeApi({ id: operationId.value }),
  {
    immediate: false
  }
).onSuccess(() => {
  operationId.value = ''
  setDefault.value = false
  MessagePlugin.success($t('user.setDefaultSuccess'))
  send()
})

const { loading: deleteLoading, send: deleteSend } = useRequest(
  () => api_deleteTradeApi({ id: operationId.value }),
  {
    immediate: false
  }
).onSuccess(() => {
  operationId.value = ''
  MessagePlugin.success($t('common.deleteSuccess'))
  send()
})

const columns = computed<Array<Column>>(() => [
  {
    title: $t('user.tradeFormExchange'),
    dataIndex: 'exchange',
    fixed: 'left',
    slot: 'exchange',
    ellipsis: true
  },
  {
    title: $t('user.tradeFormLabel'),
    dataIndex: 'label',
    fixed: 'left',
    width: '120px',
    ellipsis: true
  },
  {
    title: $t('user.tradeFormApiKey'),
    dataIndex: 'apiKeyMasked',
    fixed: 'left',
    width: '220px',
    ellipsis: true
  },
  {
    title: $t('user.tradeApiStatus'),
    dataIndex: 'status',
    fixed: 'left',
    render: (row, column, cellValue, index) => {
      return <span class={cellValue === CredentialStatus.ACTIVE ? 'status-success-tag color-state-success-500' : 'status-error-tag color-state-error-500'}>{cellValue === CredentialStatus.ACTIVE ? $t('user.tradeApiStatusActive') : $t('user.tradeApiStatusInactive')}</span>
    }
  },
  {
    title: $t('user.authTime'),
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
const accountTypeMap = computed(() => {
  return {
    [AccountType.CLASSIC]: $t('user.tradeApiAccountTypeClassic'),
    [AccountType.UTA]: $t('user.tradeApiAccountTypeUta')
  }
})
function handleBack(isRefresh: boolean) {
  isEdit.value = false
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
  if (isRefresh) {
    send()
  }
}
function handleSetDefault(id: string) {
  operationId.value = id
  setDefaultSend()
}

function isDefaultRadioDisabled(status: CredentialStatus) {
  return status !== CredentialStatus.ACTIVE
}

function handleEdit(rowData: any) {
  apiEditDialogRef.value?.open(rowData.label, rowData.id)
}
function handleDelete(rowData: any) {
  operationId.value = rowData.id
  const dialog = ConfirmDialog({
    type: 'error',
    title: $t('user.deleteApiConfirmTitle'),
    content: $t('user.deleteApiConfirmMessage'),
    onConfirm: async () => {
      await deleteSend()
      dialog.destroy()
    },
    onClosed: () => {
      operationId.value = ''
    }
  })
}

const bitgetRegisterUrl = import.meta.env.VITE_FAST_API_BITGET_REGISTER_URL

function handleOpenBitgetRegister() {
  if (!bitgetRegisterUrl)
    return

  openUrl(bitgetRegisterUrl)
}

onMounted(() => {
  if (route.query[FAST_API_RESULT_QUERY_KEY]) {
    fastApiResultDialogRef.value?.openFromRedirect()
  }
})
</script>

<template>
  <div class="trade-api-management-wrapper">
    <Usable>
      <template v-if="!isEdit">
        <v-card>
          <template #title>
            <p class="text-body-1b color-text-950">
              {{ $t('user.tradeApiManagement') }}
            </p>
          </template>
          <template #action>
            <div class="flex items-center justify-end gap-8px">
              <t-button
                size="medium"
                variant="outline"
                @click="isEdit = true"
              >
                {{ $t('user.addApi') }}
              </t-button>
              <t-button
                v-if="fastApiEnabled"
                size="medium"
                theme="primary"
                @click="fastApiBindConfirmDialogRef?.open()"
              >
                {{ $t('user.fastApiBind') }}
              </t-button>
            </div>
          </template>
          <div class="text-caption-1 color-text-600">
            {{ $t('user.tradeApiManagementDescription') }}
            <br>
            <i18n-t keypath="user.fastApiRegisterBitget" tag="p" class="text-body-3 color-text-600">
              <template #link>
                <t-link theme="primary" @click="handleOpenBitgetRegister">
                  {{ $t('user.fastApiRegisterBitgetLink') }}
                </t-link>
              </template>
            </i18n-t>
          </div>
          <div class="api-list-wrapper mt-16px">
            <div class="api-list-title text-body-1b color-text-950 mb-16px">
              {{ $t('user.tradeApiListTitle') }}
            </div>
            <v-table v-model:page="page" v-model:page-size="pageSize" :total="total" :data="data" :columns :loading="loading || setDefaultLoading" size="small" data-key="id" stripe>
              <template #body.exchange="{ rowData }">
                <div class="flex items-center justify-start gap-8px">
                  <v-svg-icon icon="Bitget" size="28" />
                  <span>
                    {{ rowData.exchange }}
                    ({{ accountTypeMap[rowData.accountType as keyof typeof accountTypeMap] }})
                  </span>
                  <span
                    v-if="rowData.authMode === AuthMode.FAST_API"
                    class="status-success-tag color-state-success-500"
                  >
                    {{ $t('user.fastApiAuthMode') }}
                  </span>
                </div>
              </template>
              <template #body.operation="{ rowData }">
                <div class="flex items-center justify-start gap-8px">
                  <div>
                    <t-radio v-if="rowData.isDefault" checked :disabled="isDefaultRadioDisabled(rowData.status)">
                      {{ $t('user.setDefault') }}
                    </t-radio>
                    <t-radio
                      v-else
                      v-model="setDefault"
                      :disabled="isDefaultRadioDisabled(rowData.status)"
                      @change="handleSetDefault(rowData.id)"
                    >
                      {{ $t('user.setDefault') }}
                    </t-radio>
                  </div>
                  <v-svg-icon v-if="rowData.status === CredentialStatus.ACTIVE" icon="PencilSquare" size="20" :color="appStore.semanticColor.icon['950']" @click="handleEdit(rowData)" />
                  <v-svg-icon icon="Delete2" size="20" :color="appStore.semanticColor.icon['950']" @click="handleDelete(rowData)" />
                </div>
              </template>
            </v-table>
          </div>
        </v-card>
      </template>
      <template v-else>
        <AddOrEditApi :edit-data="editData" @back="handleBack" />
      </template>
      <ApiEditDialog ref="apiEditDialogRef" @success="handleBack(true)" />
      <FastApiBindConfirmDialog ref="fastApiBindConfirmDialogRef" />
      <FastApiResultDialog ref="fastApiResultDialogRef" @close="send" />
    </Usable>
  </div>
</template>

<style lang="less">
@import '@valulu/style/mixins.uni.less';

.status-success-tag {
  background: var(--v-state-success-50);
  padding: 1px 12px;
  .text-caption-1b();
}
.status-error-tag {
  background: var(--v-state-error-50);
  padding: 1px 12px;
  .text-caption-1b();
}
</style>
