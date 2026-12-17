<script lang="tsx" setup>
import type { FunctionalComponent } from 'vue'
import type { Column } from '@/components/Table'
import { api_getCoinMessageConfig, api_setCoinMessageConfig } from '@valulu/api/analysis'
import WdSwitch from '@wot-ui/ui/components/wd-switch/wd-switch.vue'
import { useRequest } from 'alova/client'
import CoinImage from '@/components/CoinImage'
import Popup from '@/components/Popup'
import Table from '@/components/Table'
import { UniView } from '@/components/TsxHelper'
import { useAppStore } from '@/stores/app'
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
    <UniView class="flex flex-items-center flex-justify-end">
      <WdSwitch
        v-model={configInfo.value[rowKey][colKey]}
        disabled={loading.value}
        size="medium"
        {
          ...(switchProps.props || {})
        }
      />
    </UniView>
  )
}

const columns = computed<Array<Column>>(() => [
  {
    title: '',
    dataIndex: 'title',
    minWidth: 160
  },
  {
    title: $t('AIGEMs.AITracking'),
    dataIndex: 'history',
    align: 'right',
    render: (data, column, value, index) => (
      <Switch
        rowKey={data.key}
        colKey={column.dataIndex as string}
        props={{
          onChange() {
            configInfo.value[data.key].popUps = false
            configInfo.value[data.key].email = false
          }
        }}
      />
    )
  },
  {
    title: $t('AIGEMs.popup'),
    dataIndex: 'popUps',
    align: 'right',
    render: (data, column, value, index) => (
      <Switch
        rowKey={data.key}
        colKey={column.dataIndex as string}
        props={{
          disabled: !configInfo.value[data.key].history
        }}
      />
    )
  },
  {
    title: $t('AIGEMs.email'),
    dataIndex: 'email',
    align: 'right',
    render: (data, column, value, index) => (
      <Switch
        rowKey={data.key}
        colKey={column.dataIndex as string}
        props={{
          disabled: !configInfo.value[data.key].history
        }}
      />
    )
  }
])

const confirmLoading = ref(false)

const toast = useToast()

async function handleConfirm() {
  try {
    confirmLoading.value = true
    await api_setCoinMessageConfig({
      ...configInfo.value,
      vsTokenId: configInfo.value.vsTokenId || tokenInfo.value.keyword.toString()
    })
    close()
    toast.success({ msg: $t('common.saveSuccess'), duration: 0 })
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
  <Popup v-model="visible" :title="$t('common.quickAlertSettings')">
    <view class="setting-popup">
      <view class="px-32rpx">
        <view v-if="tokenInfo" class="flex flex-items-center gap-8rpx">
          <CoinImage :src="tokenInfo.icon" size="40" />
          <view class="text-body-3 color-text-950">
            {{ tokenInfo.symbol }}
          </view>
        </view>
        <Table
          :columns
          :data
          :loading
          :page-size="data.length"
          :pagination="false"
          :total="data.length"
          :water-mark="false"
          data-key="key"
          size="small"
        />
      </view>
      <wd-divider :color="appStore.semanticColor.border['200']" />
      <view class="footer">
        <wd-button
          class="flex-1"
          variant="plain"
          size="large"
          type="info"
          @click="close"
        >
          {{ $t('common.cancel') }}
        </wd-button>
        <wd-button
          :loading="confirmLoading || loading"
          class="flex-1"
          size="large"
          @click="handleConfirm"
        >
          {{ $t('common.confirm') }}
        </wd-button>
      </view>
    </view>
  </Popup>
</template>

<style lang="less" scoped>
.setting-popup {
  .footer {
    padding: 0 32rpx 48rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 32rpx;
  }
}
</style>
