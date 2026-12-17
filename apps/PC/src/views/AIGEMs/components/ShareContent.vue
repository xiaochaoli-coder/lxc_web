<script setup lang="ts">
import fomoImg from '@/assets/images/common/fomo.png'
import CoinImage from '@/components/CoinImage'
import Tag from '@/components/Tag'
import { $b, $t } from '@/utils'

const props = defineProps<{
  rowData: Record<string, any>
}>()

function formatShareMarketCap(value: unknown) {
  if (!Number(value) && value !== 0) return '--'
  return $b(String(value)).toFormatKMB()
}

function tradeTypeLabel(tradeType: unknown) {
  if (tradeType === 1) return $t('common.spot')
  if (tradeType === 2) return $t('common.futures')
  return null
}

const typeLabel = computed(() => tradeTypeLabel(props.rowData.tradeType))

const showTagRow = computed(
  () => typeLabel.value || props.rowData.observe || props.rowData.fomo
)

const symbolClass = computed(() =>
  [
    'max-w-120px text-body-2b overflow-hidden text-ellipsis',
    props.rowData.fomoEscalation ? 'color-state-warning-500' : 'color-text-950'
  ].join(' ')
)

const headerPrice = computed(() => {
  const price = props.rowData.price
  if (!Number(price) && price !== 0) return '--'
  return `${$b(String(price)).toPrice()}$`
})
</script>

<template>
  <div class="flex flex-col gap-12px pr-8px">
    <div class="flex flex-items-center flex-justify-between gap-8px">
      <div class="flex flex-items-center gap-16px">
        <CoinImage :src="rowData.icon" :size="40" />
        <div class="min-w-0">
          <div :class="symbolClass">
            {{ rowData.symbol ?? '--' }}
          </div>
          <div v-if="showTagRow" class="alert-tags">
            <Tag v-if="typeLabel" class="teal">
              {{ typeLabel }}
            </Tag>
            <Tag v-if="rowData.observe" class="mark">
              Alpha
            </Tag>
            <img
              v-if="rowData.fomo"
              class="fomo-icon h-16px w-16px"
              :src="fomoImg"
              alt=""
            >
          </div>
        </div>
      </div>
      <div class="flex shrink-0 flex-col flex-items-end gap-4px text-right">
        <div class="text-body-1b color-text-950">
          {{ headerPrice }}
        </div>
      </div>
    </div>
    <div class="flex flex-col gap-8px text-caption-1 color-text-950">
      <slot name="details" :row-data="rowData" />
    </div>
  </div>
</template>

<style scoped lang="less">
.alert-tags {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;

  @import '@valulu/alert-template/styles';

  :deep(.tag) {
    border-radius: 0;
  }
}

.fomo-icon {
  border-radius: 0;
}
</style>
