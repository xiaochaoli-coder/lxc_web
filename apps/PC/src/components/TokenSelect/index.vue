<script setup lang="ts">
import type { CapitalFlow } from '@valulu/enums'
import type { TdSelectProps } from 'tdesign-vue-next'
import { api_queryCoin } from '@valulu/api/vs-token'
import { useRequest } from 'alova/client'
import { useAppStore } from '@/stores/app'
import TokenOption from './TokenOption.vue'

interface Props {
  multiple?: boolean
  initOnFirstLoad?: boolean // 是否在首次加载数据时初始化 modelValue
  keyName?: 'vsTokenId' | 'keyword'
  queryParams?: Partial<{
    tradeType: CapitalFlow
    hasContractAddress: boolean
    isCmc: boolean
    isBinance: boolean
    hasBinanceType: boolean
    hasKeyword: boolean
  }>
}

const props = withDefaults(defineProps<Props>(), {
  multiple: false,
  initOnFirstLoad: false,
  keyName: 'vsTokenId',
  queryParams: () => ({})
})

const emit = defineEmits<{
  change: [context: any]
  empty: []
}>()

const appStore = useAppStore()

const modelValue = defineModel<string | number | Array<string | number> | undefined>()

const queryParams = reactive({
  search: ''
})

const { loading, data, send } = useRequest(() => api_queryCoin({
  ...queryParams,
  ...props.queryParams,
  // TODO 临时分页
  page: 1,
  pageSize: 100
}), {
  initialData: () => ({
    extend: '',
    list: [],
    total: 0
  })
}).onSuccess(({ data }) => {
  const firstItem = data.list[0]
  if (firstItem && props.initOnFirstLoad && !props.multiple && modelValue.value === undefined) {
    modelValue.value = firstItem[props.keyName]
    emit('change', firstItem)
  } else {
    emit('empty')
  }
})

watch([() => props.queryParams, queryParams], () => {
  send()
}, { immediate: true, deep: true })

const onSearch: TdSelectProps['onSearch'] = filterWords => {
  queryParams.search = filterWords
  send()
}

const onChange: TdSelectProps['onChange'] = (value, context) => {
  if (props.multiple) {
    modelValue.value = value as Array<string>
    emit('change', context.selectedOptions.map((v: any) => JSON.parse(v.content)))
  } else {
    modelValue.value = value as string
    if (context.option) {
      emit('change', JSON.parse((context.option as any).content))
    } else {
      emit('change', null)
    }
  }
}

const onBlur: TdSelectProps['onBlur'] = () => {
  queryParams.search = ''
}
</script>

<template>
  <t-select
    v-model="modelValue"
    filterable
    clearable
    :multiple="props.multiple"
    :loading
    v-bind="$attrs"
    :placeholder="$t('common.select')"
    @search="onSearch"
    @change="onChange"
    @blur="onBlur"
  >
    <template v-if="!props.multiple || (Array.isArray(modelValue) && !modelValue.length)" #prefixIcon>
      <v-svg-icon icon="MagnifyingGlass" size="20" :color="appStore.semanticColor.icon['500']" />
    </template>
    <t-option v-for="item in data.list" :key="item[props.keyName]" :label="item.symbol" :value="item[props.keyName]" :content="JSON.stringify(item)" v-bind="$attrs">
      <TokenOption :data="item" />
    </t-option>
  </t-select>
</template>

<style scoped lang="less"></style>
