<script setup lang="ts">
import type { ChainCoin } from '@valulu/api/cmc'
import type { TdSelectProps } from 'tdesign-vue-next'
import { api_coinChainPage } from '@valulu/api/cmc'
import { usePagination } from 'alova/client'

const emit = defineEmits<{
  change: [context: any]
}>()

const modelValue = defineModel<string>()

const symbol = ref('')

const { data, page, pageSize, loading, send, isLastPage } = usePagination<any, any, any>(
  (page, pageSize) => api_coinChainPage({ symbol: symbol.value, page, pageSize }),
  {
    immediate: true,
    data: res => res.list,
    total: res => res.total,
    initialData: [],
    initialPage: 1,
    initialPageSize: 20,
    append: true
  }
)

const currentCoin = computed(() => {
  return data.value?.find((item: ChainCoin) => item.symbol === modelValue.value)
})

const onSearch: TdSelectProps['onSearch'] = filterWords => {
  page.value = 1
  data.value = []
  symbol.value = filterWords
  send()
}

const onChange: TdSelectProps['onChange'] = (value, context) => {
  modelValue.value = value as string
  if (context.option) {
    emit('change', JSON.parse((context.option as any).content))
  } else {
    emit('change', null)
  }
}

function handleScrollToBottom() {
  if (isLastPage.value) return
  page.value++
  send()
}
</script>

<template>
  <t-select
    v-model="modelValue"
    filterable
    clearable
    :loading
    v-bind="$attrs"
    :popup-props="{ onScrollToBottom: handleScrollToBottom }"
    :placeholder="$t('user.symbolRequired')"
    @search="onSearch"
    @change="onChange"
  >
    <template v-if="currentCoin?.icon" #prefixIcon>
      <img :src="currentCoin?.icon" class="w-24px h-24px">
    </template>
    <t-option v-for="item in data" :key="item.symbol" :label="item.symbol" :value="item.symbol" :content="JSON.stringify(item)">
      <div class="flex items-center gap-8px">
        <img :src="item.icon" class="w-24px h-24px">
        {{ item.symbol }}
      </div>
    </t-option>
  </t-select>
</template>

<style scoped lang="less"></style>
