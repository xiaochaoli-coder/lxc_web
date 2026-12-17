<script lang="tsx" setup>
import type { TableProps } from 'tdesign-vue-next'
import type { FunctionalComponent } from 'vue'
import { api_getCoinMessageConfig, api_setCoinMessageConfig } from '@valulu/api/analysis'
import { useRequest } from 'alova/client'
import { MessagePlugin } from 'tdesign-vue-next'
import CoinImage from '@/components/CoinImage/index.ts'
import SvgIcon from '@/components/SvgIcon/index.ts'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'

const visible = ref(false)
const tokenInfo = ref<any>(null)

const data = computed(() => [
  {
    title: $t('route.LongInflowAlert'),
    key: 'funds'
  },
  {
    title: $t('route.Long'),
    key: 'chance'
  },
  {
    title: $t('route.Short'),
    key: 'risk'
  }
])

function getDefaultData() {
  return {
    vsTokenId: '',
    funds: {
      history: true,
      popUps: true,
      email: true
    },
    chance: {
      history: true,
      popUps: true,
      email: true
    },
    risk: {
      history: true,
      popUps: true,
      email: true
    },
    tracking: false
  }
}

const { loading, data: configInfo, send } = useRequest(() => api_getCoinMessageConfig({
  vsTokenId: tokenInfo.value.keyword
}), {
  immediate: false,
  initialData: getDefaultData
})

function open(token: any) {
  visible.value = true
  tokenInfo.value = token
  send()
}

function close() {
  visible.value = false
  setTimeout(() => {
    tokenInfo.value = null
    configInfo.value = getDefaultData()
  }, 300)
}

const Switch: FunctionalComponent<{ rowKey: string, colKey: string, props?: Record<string, any> }> = switchProps => {
  const rowKey = switchProps.rowKey || (switchProps as any)['row-key']
  const colKey = switchProps.colKey || (switchProps as any)['col-key']
  return (
    <t-switch
      v-model={configInfo.value[rowKey][colKey]}
      size="small"
      loading={loading.value}
      {
        ...(switchProps.props || {})
      }
    />
  )
}

const columns = computed<TableProps['columns']>(() => [
  {
    colKey: 'title',
    title: ''
  },
  {
    colKey: 'history',
    title: $t('AIGEMs.AITracking'),
    align: 'right',
    cell: (h, { row, rowIndex, col, colIndex }) => (
      <Switch
        rowKey={row.key}
        colKey={col.colKey as string}
        props={{
          onChange() {
            configInfo.value[row.key].popUps = false
            configInfo.value[row.key].email = false
          }
        }}
      />
    )
  },
  {
    colKey: 'popUps',
    title: $t('AIGEMs.popup'),
    align: 'right',
    cell: (h, { row, rowIndex, col, colIndex }) => (
      <Switch
        rowKey={row.key}
        colKey={col.colKey as string}
        props={{
          disabled: !configInfo.value[row.key].history
        }}
      />
    )
  },
  {
    colKey: 'email',
    title: $t('AIGEMs.email'),
    align: 'right',
    cell: (h, { row, rowIndex, col, colIndex }) => (
      <Switch
        rowKey={row.key}
        colKey={col.colKey as string}
        props={{
          disabled: !configInfo.value[row.key].history
        }}
      />
    )
  }
])

const confirmLoading = ref(false)

async function handleConfirm() {
  try {
    confirmLoading.value = true
    await api_setCoinMessageConfig({
      ...configInfo.value,
      vsTokenId: configInfo.value.vsTokenId || tokenInfo.value.keyword.toString()
    })
    close()
    await MessagePlugin.success($t('common.saveSuccess'))
  } catch (err) {
    console.error(err)
  } finally {
    confirmLoading.value = false
  }
}

const appStore = useAppStore()

defineExpose({
  open,
  close
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('common.quickAlertSettings')"
    :confirm-loading="confirmLoading || loading"
    :cancel-btn="$t('common.cancel')"
    :confirm-btn="$t('common.confirm')"
    destroy-on-close
    width="420"
    @close="close"
    @confirm="handleConfirm"
  >
    <template #closeBtn>
      <SvgIcon :color="appStore.semanticColor.icon['950']" icon="Delete1" size="24" />
    </template>
    <div class="quickly-setting-dialog">
      <div v-if="tokenInfo" class="flex flex-items-center gap-8px">
        <CoinImage :src="tokenInfo.icon" size="24" />
        <div class="text-body-3 color-text-950">
          {{ tokenInfo.symbol }}
        </div>
      </div>
      <t-table
        :columns="columns"
        :data="data"
        row-key="key"
        table-layout="auto"
      />
    </div>
  </t-dialog>
</template>

<style lang="less" scoped>
@import '@valulu/style/mixins.less';

.quickly-setting-dialog {
  :deep(.t-table) {
    white-space: nowrap;
    vertical-align: middle;

    td {
      border-bottom: none;
    }

    tr {
      background-color: var(--v-bg-dialog-000);
    }
  }
}
</style>
