<script setup lang="ts">
import type { StrategyDetailResult } from '@valulu/api/strategy'
import Empty from '@/components/Empty'

interface Props {
  strategyDetail?: StrategyDetailResult
}

interface MonthlyReturnRecord {
  year: number
  monthlyReturns: Array<string | null>
}

const props = defineProps<Props>()

const monthLabels = Array.from({ length: 12 }, (_, index) => index + 1)

const monthlyReturnRecords = computed<MonthlyReturnRecord[]>(() => {
  const recordsByYear = new Map<number, Array<string | null>>()

  for (const item of props.strategyDetail?.analytics?.monthlyReturns ?? []) {
    const [yearText, monthText] = item.month.split('-')
    const year = Number(yearText)
    const month = Number(monthText)

    if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12)
      continue

    const monthlyReturns = recordsByYear.get(year)
      ?? Array.from<string | null>({ length: 12 }).fill(null)

    monthlyReturns[month - 1] = item.returnRate
    recordsByYear.set(year, monthlyReturns)
  }

  return [...recordsByYear.entries()]
    .sort(([firstYear], [secondYear]) => secondYear - firstYear)
    .map(([year, monthlyReturns]) => ({ year, monthlyReturns }))
})

function getReturnCellClass(value: string | null) {
  if (value === null) return 'monthly-return-cell--empty'
  return $b(value).gte(0)
    ? 'monthly-return-cell--profit'
    : 'monthly-return-cell--loss'
}

function getReturnDisplayValue(value: string | null) {
  if (value === null) return null

  const percentage = $b(value).times(100)
  return `${percentage.gt(0) ? '+' : ''}${percentage.toFixed(2)}%`
}

function getReturnLabel(year: number, month: number, value: string | null) {
  if (value === null) return $t('strategy.monthlyReturnNoData', { year, month })

  return $t('strategy.monthlyReturnValue', {
    year,
    month,
    value: getReturnDisplayValue(value)
  })
}
</script>

<template>
  <div class="p-20px b-solid b-1px border-border-200">
    <div class="text-body-3b color-text-950">
      {{ $t('strategy.monthlyReturns') }}
    </div>

    <Empty v-if="monthlyReturnRecords.length === 0" class="mt-16px" />
    <div v-else class="mt-16px">
      <div
        class="monthly-return-grid text-caption-3b color-text-500"
        role="grid"
      >
        <div class="h-14px" aria-hidden="true" />
        <div
          v-for="month in monthLabels"
          :key="month"
          class="h-14px flex items-center justify-center"
          role="columnheader"
        >
          {{ month }}
        </div>

        <template v-for="record in monthlyReturnRecords" :key="record.year">
          <div class="h-14px flex items-center" role="rowheader">
            {{ record.year }}
          </div>
          <div
            v-for="(value, monthIndex) in record.monthlyReturns"
            :key="`${record.year}-${monthIndex}`"
            class="monthly-return-cell py-8px px-16px text-caption-3b text-center"
            :class="getReturnCellClass(value)"
            role="gridcell"
            :aria-label="getReturnLabel(record.year, monthIndex + 1, value)"
            :title="getReturnLabel(record.year, monthIndex + 1, value)"
          >
            {{ getReturnDisplayValue(value) }}
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.monthly-return-grid {
  display: grid;
  grid-template-columns: 36px repeat(12, minmax(40px, 1fr));
  gap: 4px;
}

.monthly-return-cell {
  &--profit {
    color: var(--v-state-success-500);
    background-color: var(--v-state-success-50);
  }

  &--loss {
    color: var(--v-state-error-500);
    background-color: var(--v-state-error-50);
  }

  &--empty {
    background-color: var(--v-bg-100);
  }
}
</style>
