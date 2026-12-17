<script setup lang="ts">
interface Props {
  data: Record<string, any>
}

const props = defineProps<Props>()
</script>

<template>
  <div class="token-option">
    <div class="flex-1 flex items-center gap-6px overflow-hidden">
      <v-coin-image :src="props.data.icon" size="32" />
      <div class="flex-1 overflow-hidden">
        <div class="text-caption-1b color-text-950">
          {{ props.data.symbol }}
        </div>
        <div class="coin-name text-caption-2 color-text-500" :title="props.data.name || props.data.symbol">
          {{ props.data.name || props.data.symbol }}
        </div>
      </div>
    </div>
    <div class="flex-shrink-0 text-right">
      <div class="text-caption-1b color-text-950">
        ${{ props.data.price ? $b(props.data.price).toPrice() : '--' }}
      </div>
      <div class="text-caption-2 color-text-500">
        {{ props.data.marketCap ? $b(props.data.marketCap).toFormatKMB() : '--' }}
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.token-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  overflow: hidden;

  .coin-name {
    .text-overflow-ellipsis();
  }
}
</style>
