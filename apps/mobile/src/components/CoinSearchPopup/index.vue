<script setup lang="ts">
import { api_getBinanceCoins } from '@valulu/api/monitor'
import { usePagination } from 'alova/client'
import CoinImage from '@/components/CoinImage'
import Pagination from '@/components/Pagination'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

interface CoinItem {
  vsTokenId: number | string
  symbol: string
  name?: string
  icon: string
  [key: string]: any
}

interface Props {
  multiple?: boolean
  showSearch?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  multiple: false,
  showSearch: true
})

const emit = defineEmits<{
  change: [value: CoinItem | CoinItem[] | null]
}>()

const appStore = useAppStore()

const modelValue = defineModel<CoinItem | CoinItem[] | null>({
  default: null
})

const popupVisible = ref(false)
const searchText = ref('')

const paginationRef = useTemplateRef<InstanceType<typeof Pagination>>('pagination')

watch(searchText, newVal => {
  paginationRef.value?.reload()
})

const { loading, data, page, pageSize, pageCount, total, isLastPage, send, reload } = usePagination<any, any[], any[]>(
  (page, pageSize) =>
    api_getBinanceCoins({
      page,
      pageSize,
      price: true,
      order: [{ column: '', asc: true }],
      symbol: searchText.value
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    data: (response: any) => response.list
  }
)

const selectedCoins = computed<CoinItem[]>(() => {
  if (!modelValue.value) return []

  if (props.multiple) {
    return Array.isArray(modelValue.value) ? modelValue.value : []
  } else {
    return Array.isArray(modelValue.value) ? [] : [modelValue.value]
  }
})

const displayText = computed(() => {
  if (selectedCoins.value.length === 0) {
    return $t('monitor.selectToken')
  }
  if (props.multiple) {
    return selectedCoins.value.map(coin => coin.symbol).join(', ')
  }
  return selectedCoins.value[0]?.symbol || ''
})

function isSelected(item: CoinItem): boolean {
  if (!modelValue.value) return false

  const itemId = String(item.vsTokenId)

  if (props.multiple) {
    const selectedItems = Array.isArray(modelValue.value) ? modelValue.value : []
    return selectedItems.some(selected => String(selected.vsTokenId) === itemId)
  } else {
    if (Array.isArray(modelValue.value)) return false
    return String(modelValue.value.vsTokenId) === itemId
  }
}

function handleClickItem(item: CoinItem) {
  const itemId = String(item.vsTokenId)

  if (props.multiple) {
    // 多选模式
    const currentValue = Array.isArray(modelValue.value) ? modelValue.value : []
    const index = currentValue.findIndex(selected => String(selected.vsTokenId) === itemId)

    let newValue: CoinItem[]
    if (index > -1) {
      // 已选中，取消选择
      newValue = currentValue.filter((_, i) => i !== index)
    } else {
      // 未选中，添加选择
      newValue = [...currentValue, { ...item }]
    }

    modelValue.value = newValue
    emit('change', newValue)
  } else {
    // 单选模式
    const coinItem: CoinItem = { ...item }
    modelValue.value = coinItem
    emit('change', coinItem)
    popupVisible.value = false
  }
}

function handleRemoveCoin(index: number) {
  if (!props.multiple || !Array.isArray(modelValue.value)) return

  const newValue = [...modelValue.value]
  newValue.splice(index, 1)
  modelValue.value = newValue
  emit('change', newValue)
}

function handleSearch() {
  paginationRef.value?.reload()
}

function openPopup() {
  popupVisible.value = true
  if (data.value.length === 0) {
    send()
  }
}

// 监听弹窗关闭，重置搜索
watch(popupVisible, val => {
  if (!val) {
    searchText.value = ''
  }
})
</script>

<template>
  <view class="drop-menu-trigger">
    <slot class="activator">
      <view class="trigger-button" @click="openPopup">
        <view v-if="multiple && selectedCoins.length > 0" class="selected-coins-inline">
          <view class="flex flex-wrap gap-10rpx">
            <view v-for="(coin, index) in selectedCoins" :key="coin.vsTokenId" class="coin-tag flex items-center gap-8rpx">
              <CoinImage :src="coin.icon" size="40rpx" />
              <text class="text-body-3 color-text-950">
                {{ coin.symbol }}
              </text>
              <v-svg-icon class="ml-8rpx" icon="DeleteCircle" size="32" :fixed-color="false" color="#999" @click.stop="handleRemoveCoin(index)" />
            </view>
          </view>
        </view>
        <view v-else class="trigger-text flex items-center justify-between">
          <text class="text-body-3" :class="selectedCoins.length === 0 ? 'color-text-500' : 'color-text-950'">
            {{ displayText }}
          </text>
          <v-svg-icon icon="TaillessLineArrowDown1" size="32" :fixed-color="false" :color="appStore.semanticColor.icon['500']" />
        </view>
      </view>
    </slot>

    <v-popup v-model="popupVisible" :title="$t('monitor.selectToken')" :z-index="202">
      <view class="px-32rpx pb-32rpx">
        <view class="drop-menu-content">
          <view v-if="showSearch" class="search-header">
            <wd-input v-model="searchText" clearable :placeholder="$t('common.search')" @confirm="handleSearch" @clear="handleSearch">
              <template #suffix>
                <v-svg-icon
                  class="ml-12rpx"
                  icon="MagnifyingGlass"
                  size="38"
                  :fixed-color="false"
                  :color="appStore.semanticColor.icon['500']"
                  @click="handleSearch"
                />
              </template>
            </wd-input>
          </view>

          <view class="list-container">
            <Pagination
              ref="pagination"
              v-model:page="page"
              v-model:page-size="pageSize"
              class="scroll-view"
              :total="total"
              :data="data"
              :loading="loading"
              data-key="vsTokenId"
              @reload="reload"
            >
              <template #default="{ data }">
                <view class="flex flex-col gap-32rpx">
                  <view v-for="item in data" :key="item.vsTokenId" class="coin-item" @click="handleClickItem(item)">
                    <view class="flex items-center justify-between">
                      <view class="flex items-center gap-12rpx">
                        <CoinImage size="48rpx" :src="item.icon" />
                        <text class="text-caption-1b color-text-950">
                          {{ item.symbol }}
                        </text>
                      </view>
                      <v-svg-icon v-if="isSelected(item)" icon="Check" size="36" :color="appStore.semanticColor.text['brand-1']" />
                    </view>
                  </view>
                </view>
              </template>
            </Pagination>
          </view>
        </view>
      </view>
    </v-popup>
  </view>
</template>

<style lang="scss" scoped>
.drop-menu-trigger {
  width: 100%;

  .trigger-button {
    width: 100%;
    min-height: 72rpx;
    padding: 6rpx 24rpx;
    border: 1px solid var(--v-border-200);
    background: var(--v-bg-000);
    transition: all 0.2s;

    &:active {
      opacity: 0.8;
    }

    .selected-coins-inline {
      .coin-tag {
        padding: 10rpx;
        background-color: var(--v-bg-brand-1-light);
        border-radius: 8rpx;
        transition: all 0.2s;

        &:active {
          opacity: 0.8;
        }
      }
    }

    .trigger-text {
      width: 100%;
    }
  }
}

.drop-menu-content {
  width: 100%;
  display: flex;
  flex-direction: column;

  .search-header {
    flex-shrink: 0;
    padding-bottom: 40rpx;
  }

  .list-container {
    height: 50vh;
    overflow: hidden;

    .scroll-view {
      width: 100%;
      height: 100%;
    }

    .coin-item {
      cursor: pointer;
      transition: opacity 0.2s;

      &:active {
        opacity: 0.7;
      }
    }
  }
}
</style>
