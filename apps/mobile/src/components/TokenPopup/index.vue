<script setup lang="ts">
import type { CapitalFlow } from '@valulu/enums'
import { api_queryCoin } from '@valulu/api/vs-token'
import { useRequest } from 'alova/client'
import CoinImage from '@/components/CoinImage'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import LoadingTokenOption from './LoadingTokenOption.vue'
import TokenOption from './TokenOption.vue'

defineOptions({ name: 'TokenPopup' })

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

const appStore = useAppStore()

const modelValue = defineModel<string | number | Array<string | number> | undefined>()

const queryParams = reactive({
  search: ''
})

const selectCoin = ref<any>(null)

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
    selectCoin.value = firstItem
    emit('change', firstItem)
  } else if (props.initOnFirstLoad && !props.multiple) {
    emit('empty')
  }
})

// mobile

const visible = defineModel<boolean>('visible', {
  type: Boolean,
  default: false
})

watch(visible, value => {
  if (value) return
  setTimeout(() => {
    queryParams.search = ''
  }, 300)
})

function onClear() {
  modelValue.value = void 0
  selectCoin.value = null
  emit('change', null)
}

watch([() => props.queryParams, queryParams], () => {
  send()
}, { immediate: true, deep: true })

function onChange(context: any) {
  if (props.multiple) {
    // TODO 多选逻辑
  } else {
    modelValue.value = context[props.keyName] as string
    selectCoin.value = context
    emit('change', context)
  }
  visible.value = false
}
</script>

<template>
  <v-popup v-model="visible" style="display: block;" class="token-popup" position="bottom" :header="false">
    <template #activator="{ props }">
      <slot name="activator" :props="props" :item="selectCoin" @clear="onClear">
        <view class="search" v-bind="props">
          <template v-if="selectCoin">
            <view class="flex flex-items-center gap-16rpx">
              <CoinImage :src="selectCoin?.icon" size="32" />
              <view class="color-text-950 text-caption-1b">
                {{ selectCoin?.symbol }}
              </view>
            </view>
            <SvgIcon
              icon="DeleteCircle"
              size="38"
              :fixed-color="false"
              :color="appStore.semanticColor.icon['300']"
              @click.stop="onClear"
            />
          </template>
          <template v-else>
            <view class="color-text-500 text-body-3">
              {{ $t('common.search') }}
            </view>
            <SvgIcon
              icon="MagnifyingGlass"
              size="38"
              :fixed-color="false"
              :color="appStore.semanticColor.icon['500']"
            />
          </template>
        </view>
      </slot>
    </template>
    <template #default>
      <view>
        <view class="p-t-32rpx">
          <view class="p-x-32rpx flex justify-between">
            <text class="text-body-3b">
              {{ $t('common.search') }}
            </text>
            <v-svg-icon icon="Delete1" :color="appStore.semanticColor.icon['950']" size="48" @tap="visible = false" />
          </view>
        </view>
        <view class="p-32rpx">
          <wd-input v-model="queryParams.search" clearable :placeholder="$t('common.search')" @confirm="send">
            <template #suffix>
              <v-svg-icon
                class="ml-12rpx"
                icon="MagnifyingGlass"
                size="38"
                :fixed-color="false"
                :color="appStore.semanticColor.icon['500']"
                @click="send"
              />
            </template>
          </wd-input>
        </view>
        <div v-if="loading" class="h-[960rpx] px-16rpx">
          <LoadingTokenOption v-for="item in 5" :key="item" />
        </div>
        <scroll-view v-else class="h-[960rpx] px-16rpx" :scroll-y="true">
          <TokenOption
            v-for="item in data.list"
            :key="item[props.keyName]"
            :data="item"
            :class="{ active: modelValue === item[props.keyName] }"
            class="item"
            @tap="onChange(item)"
          />
        </scroll-view>
      </view>
    </template>
  </v-popup>
</template>

<style scoped lang="scss">
.token-popup {
  width: 100%;
}

.search {
  height: 72rpx;
  padding: 0 24rpx;
  border: 2rpx solid var(--v-border-200);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.token-option {
  padding: 16rpx;

  &.active {
    background-color: var(--v-bg-50);
  }
}

//.item {
//  padding: 0 32rpx;
//  display: flex;
//  align-items: center;
//  height: 128rpx;
//  &.active {
//    background-color: var(--v-bg-50);
//  }
//  & + .item {
//    margin-top: 24rpx;
//  }
//}
</style>
