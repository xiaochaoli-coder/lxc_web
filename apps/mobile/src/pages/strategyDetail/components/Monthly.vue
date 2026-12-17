<script setup lang="ts">
import type { StrategyDetailResult } from '@valulu/api/strategy'
import { $b, $t } from '@/utils'

const props = defineProps<{ strategyDetail?: StrategyDetailResult }>()

interface MonthlyRecord { year: number, values: Array<string | null> }

const monthLabels = Array.from({ length: 12 }, (_, index) => index + 1)
const records = computed<MonthlyRecord[]>(() => {
  const recordsByYear = new Map<number, Array<string | null>>()
  for (const item of props.strategyDetail?.analytics?.monthlyReturns ?? []) {
    const [yearText, monthText] = item.month.split('-')
    const year = Number(yearText)
    const month = Number(monthText)
    if (!Number.isInteger(year) || month < 1 || month > 12) continue
    const values = recordsByYear.get(year) ?? Array.from<string | null>({ length: 12 }).fill(null)
    values[month - 1] = item.returnRate
    recordsByYear.set(year, values)
  }
  return [...recordsByYear.entries()]
    .sort(([first], [second]) => second - first)
    .map(([year, values]) => ({ year, values }))
})

function getCellClass(value: string | null) {
  if (value === null) return 'monthly-cell--empty'
  return $b(value).gte(0) ? 'monthly-cell--profit' : 'monthly-cell--loss'
}
</script>

<template>
  <view class="section">
    <view class="text-caption-1b color-text-950">
      {{ $t('strategy.monthlyReturns') }}
    </view>
    <v-empty v-if="records.length === 0" class="mt-24rpx" />
    <view v-else class="monthly-grid mt-24rpx text-caption-2">
      <view />
      <view v-for="month in monthLabels" :key="month" class="monthly-label">
        {{ month }}
      </view>
      <template v-for="record in records" :key="record.year">
        <view class="monthly-year">
          {{ record.year }}
        </view>
        <view
          v-for="(value, index) in record.values"
          :key="`${record.year}-${index}`"
          class="monthly-cell"
          :class="getCellClass(value)"
        />
      </template>
    </view>
  </view>
</template>

<style scoped lang="less">
.section {
  padding: 32rpx;
  border-bottom: 1px solid var(--v-border-200);
}
.monthly-grid {
  display: grid;
  grid-template-columns: 60rpx repeat(12, minmax(0, 1fr));
  gap: 8rpx;
  align-items: center;
  color: var(--v-text-500);
}
.monthly-label {
  text-align: center;
}
.monthly-year {
  white-space: nowrap;
}
.monthly-cell {
  height: 16rpx;
}
.monthly-cell--profit {
  background: var(--v-state-success-500);
}
.monthly-cell--loss {
  background: var(--v-state-error-500);
}
.monthly-cell--empty {
  background: var(--v-bg-100);
}
</style>
