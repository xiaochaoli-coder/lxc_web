<script setup lang="ts">
import type { InviteRebateType } from '../types'
import type { Column } from '@/components/Table'
import { api_getRebateRecordsPage } from '@valulu/api/commission'
import { api_getInvitePageFriend } from '@valulu/api/partner'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import RenderPrice from '@/components/TableColumnRender/RenderPrice.vue'
import { $b } from '@/utils'
import { INVITE_TYPE_TO_REBATE_TYPE } from '../types'

const props = defineProps<{
  type: Extract<InviteRebateType, 'friendTrade' | 'subscription'>
}>()

type RecordTab = 'invite' | 'rebate'

const activeTab = ref<RecordTab>('invite')

const tabs = computed(() => [
  { value: 'invite' as const, label: $t('user.invitationRecord') },
  { value: 'rebate' as const, label: $t('user.rebateRecord') }
])

const { loading, data, page, pageSize, total, reload } = usePagination(
  (page, pageSize) => {
    if (activeTab.value === 'invite') {
      return api_getInvitePageFriend({
        page,
        pageSize
      })
    }
    return api_getRebateRecordsPage({
      page,
      pageSize,
      type: INVITE_TYPE_TO_REBATE_TYPE[props.type]
    }) as any
  },
  {
    initialData: {
      total: 0,
      data: []
    },
    initialPageSize: 10,
    data: (response: any) => response.list
  }
)

function formatSettleDate(value?: string | null) {
  if (!value) return '--'
  return dayjs(value).format('YYYY-MM-DD')
}

function formatDateTime(value?: string | number | Date | null) {
  if (!value) return '--'
  return dayjs(value).format('YYYY-MM-DD HH:mm:ss')
}

function renderFriendAccount(row: { email?: string | null, address?: string | null, username?: string | null }) {
  return row.email || row.address || row.username || '--'
}

const inviteColumns = computed<Column[]>(() => [
  {
    type: 'index',
    title: $t('user.serialNumber'),
    render: (_row, _column, _value, index) => index + 1
  },
  {
    title: $t('user.friendEmailOrAddress'),
    dataIndex: 'account',
    render: row => renderFriendAccount(row)
  },
  {
    title: $t('user.inviteTime'),
    dataIndex: 'inviteTime',
    render: (_row, _column, value) => formatDateTime(value)
  }
])

const rebateColumns = computed<Column[]>(() => {
  if (props.type === 'friendTrade') {
    return [
      {
        type: 'index',
        title: $t('user.serialNumber'),
        render: (_row, _column, _value, index) => index + 1
      },
      {
        title: $t('user.settlementDate'),
        dataIndex: 'settleDate',
        render: (_row, _column, value) => formatSettleDate(value)
      },
      {
        title: $t('user.friendAccount'),
        dataIndex: 'username',
        render: row => renderFriendAccount(row)
      },
      {
        title: $t('user.tradeVolume'),
        dataIndex: 'tradeAmount',
        render: (_row, _column, value) => {
          if (value === null || value === undefined || value === '') return '--'
          return `$${$b(value).toFormatKMB()}`
        }
      },
      {
        title: $t('user.rebateAmount'),
        dataIndex: 'amount',
        render: (_row, _column, value) => {
          if (!Number(value) && value !== 0) return '--'
          return h(RenderPrice, { price: value || 0, validNumber: 2 })
        }
      }
    ]
  }

  return [
    {
      type: 'index',
      title: $t('user.serialNumber'),
      render: (_row, _column, _value, index) => index + 1
    },
    {
      title: $t('user.friendEmailOrAddress'),
      dataIndex: 'username',
      render: row => renderFriendAccount(row)
    },
    {
      title: $t('user.rebateTime'),
      dataIndex: 'createTime',
      render: (_row, _column, value) => formatDateTime(value)
    },
    {
      title: $t('user.rebateAmount'),
      dataIndex: 'amount',
      render: (_row, _column, value) => {
        if (!Number(value) && value !== 0) return '--'
        return h(RenderPrice, { price: value || 0, validNumber: 2 })
      }
    }
  ]
})

const columns = computed(() =>
  activeTab.value === 'invite' ? inviteColumns.value : rebateColumns.value
)

const tableDataKey = computed(() =>
  activeTab.value === 'invite' ? 'inviteTime' : 'createTime'
)

watch(activeTab, () => {
  if (page.value === 1) {
    reload()
    return
  }
  page.value = 1
})

watch(
  () => props.type,
  () => {
    if (activeTab.value !== 'rebate') return
    if (page.value === 1) {
      reload()
      return
    }
    page.value = 1
  }
)
</script>

<template>
  <div class="flex flex-col gap-32px px-20px">
    <div class="flex items-start gap-16px">
      <div
        v-for="tab in tabs"
        :key="tab.value"
        class="flex flex-col gap-8px cursor-pointer"
        @click="activeTab = tab.value"
      >
        <span
          class="text-body-1b"
          :class="activeTab === tab.value ? 'color-text-950' : 'color-text-500'"
        >
          {{ tab.label }}
        </span>
        <div
          v-if="activeTab === tab.value"
          class="h-2px bg-bg-brand-1 w-full"
        />
      </div>
    </div>

    <v-table
      v-model:page="page"
      v-model:page-size="pageSize"
      :data="data"
      :columns="columns"
      :total="total"
      :loading="loading"
      size="small"
      :data-key="tableDataKey"
      stripe
    />
  </div>
</template>
