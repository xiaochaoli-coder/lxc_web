<script setup lang="ts">
import type { ValueClawFlashSaleMyRecord } from '@valulu/api/valueClaw'
import type { Column } from '@/components/Table'
import dayjs from 'dayjs'
import Copy from '@/components/Copy/index.vue'
import Table from '@/components/Table'
import { useAppStore } from '@/stores/app.ts'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import { renderLongDate } from '@/utils/tableColumnRender.tsx'

interface Props {
  records: ValueClawFlashSaleMyRecord[]
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

const userStore = useUserStore()

const sortedRecords = computed(() =>
  [...props.records].sort((a, b) => dayjs(b.grabTime).valueOf() - dayjs(a.grabTime).valueOf())
)

const columns = computed<Array<Column>>(() => [
  {
    title: $t('valueClawActivate.claimRecordsColCode'),
    dataIndex: 'activationCode',
    align: 'left',
    slot: 'code',
    minWidth: 220
  },
  {
    title: $t('valueClawActivate.claimRecordsColGrabTime'),
    dataIndex: 'grabTime',
    align: 'right',
    render: renderLongDate
  },
  {
    title: $t('valueClawActivate.claimRecordsColExpireTime'),
    dataIndex: 'expireTime',
    align: 'right',
    render: renderLongDate
  },
  {
    title: $t('valueClawActivate.claimRecordsColUseExpireTime'),
    dataIndex: 'useExpireTime',
    align: 'right',
    render: renderLongDate
  },
  {
    title: $t('valueClawActivate.claimRecordsColStatus'),
    dataIndex: 'status',
    align: 'right',
    slot: 'status'
  }
])

function statusText(status: ValueClawFlashSaleMyRecord['status']) {
  if (status === 1) return $t('valueClawActivate.claimRecordsStatusUnused')
  if (status === 2) return $t('valueClawActivate.claimRecordsStatusUsed')
  if (status === 3) return $t('valueClawActivate.claimRecordsStatusDisabled')
  return $t('valueClawActivate.claimRecordsStatusOccupied')
}

const appStore = useAppStore()
</script>

<template>
  <section class="activate-records mx-auto max-w-1440px px-16px pb-32px pt-8px">
    <h2 class="m-0 mb-24px text-center text-headline-3 color-text-brand-1">
      {{ $t('valueClawActivate.claimRecordsTitle') }}
    </h2>
    <div
      v-if="!sortedRecords.length && !loading"
      class="text-center text-caption-1 color-text-500"
    >
      {{ userStore.isLogin ? $t('valueClawActivate.claimRecordsEmpty') : $t('valueClawActivate.loginTip') }}
    </div>
    <div v-else-if="sortedRecords.length">
      <Table
        :data="sortedRecords"
        :columns
        data-key="activationCode"
        :pagination="false"
        :loading="loading"
        size="small"
      >
        <template #body.code="{ rowData }">
          <div class="flex flex-items-center gap-4px">
            <span>{{ rowData.activationCode }}</span>
            <Copy :content="rowData.activationCode" :color="appStore.semanticColor.icon['500']" />
          </div>
        </template>

        <template #body.status="{ rowData }">
          <span
            class="inline-block border border-solid px-8px py-2px text-caption-1"
            :class="rowData.status === 2
              ? 'border-[var(--v-border-brand-1)] bg-[var(--v-bg-brand-1-light)] text-body-3b color-text-brand-1'
              : 'border-[var(--v-border-200)] color-text-500'"
          >
            {{ statusText(rowData.status) }}
          </span>
        </template>
      </Table>
    </div>
    <div v-else class="text-center text-caption-1 color-text-500">
      {{ $t('common.loading') }}
    </div>
  </section>
</template>
