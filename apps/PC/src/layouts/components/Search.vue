<script setup lang="ts">
import type { StorageValueType } from '@valulu/enums'
import { api_queryCoin } from '@valulu/api/vs-token'
import { StorageKeyType, UserRole } from '@valulu/enums'
import { useMagicKeys, useStorage } from '@vueuse/core'
import { useWatcher } from 'alova/client'
import CoinImage from '@/components/CoinImage'
import ScrollView from '@/components/ScrollView'
import SearchInput from '@/components/SearchInput'
import SvgIcon from '@/components/SvgIcon'
import { RenderMark, RenderSetting } from '@/components/TableColumnRender'
import Tag from '@/components/Tag'
import { TokenOption } from '@/components/TokenSelect'
import { useSetting } from '@/hooks/useSetting.ts'
import { useAppStore } from '@/stores/app.ts'
import { useUserStore } from '@/stores/user.ts'
import { analytics } from '@/utils/analytics'

const props = withDefaults(defineProps<{
  showHistory?: boolean
  showDefault?: boolean
}>(), {
  showHistory: true,
  showDefault: false
})

const emit = defineEmits<{
  close: []
}>()

const queryParams = reactive({
  search: '',
  hasContractAddress: true
})

const current = ref('')

const data = ref<Array<any>>([])

const { loading, send } = useWatcher(() => api_queryCoin({
  ...queryParams,
  // TODO 临时分页
  page: 1,
  pageSize: 100
}), [() => queryParams.search], {
  immediate: props.showDefault,
  initialData: () => ({
    list: []
  }),
  debounce: 500,
  middleware: async (context, next) => {
    if (!queryParams.search && !props.showDefault) {
      data.value = []
      return
    }
    await next()
  }
}).onSuccess(async res => {
  data.value = res.data?.list || []
  if (!data.value.length) return
  await nextTick()
  current.value = data.value[0].vsTokenId
})

const StorageKey = StorageKeyType.SEARCH_HISTORY
type HistoryList = StorageValueType[typeof StorageKey]

const historyList = useStorage<HistoryList>(StorageKey, [], localStorage, {
  flush: 'sync'
})

const router = useRouter()

function handleToToken(rowData: any) {
  router.push({
    name: 'Token',
    query: {
      keyword: rowData.vsTokenId,
      symbol: rowData.symbol
    }
  })
  analytics.track('search', {
    search_text: rowData.symbol,
    search_type: 1
  })
  if (!rowData.vsTokenId) return
  const _historyList = [...historyList.value]
  const index = _historyList.findIndex(v => v.vsTokenId === rowData.vsTokenId)
  if (~index) _historyList.splice(index, 1)
  _historyList.unshift(rowData)
  historyList.value = _historyList.filter((_v, i) => i <= 10)
  emit('close')
}

function handleClearHistory() {
  historyList.value = []
}

const appStore = useAppStore()

const { arrowdown, arrowup, enter } = useMagicKeys()

watch(arrowdown, async value => {
  if (!value) return
  const index = data.value.findIndex((v: any) => v.vsTokenId === current.value)
  if (index === data.value.length - 1) return
  current.value = data.value[index + 1].vsTokenId
  await nextTick()
  document.querySelector('.item.active')?.scrollIntoView({
    behavior: 'smooth',
    block: 'nearest'
  })
})

watch(arrowup, async value => {
  if (!value) return
  const index = data.value.findIndex((v: any) => v.vsTokenId === current.value)
  if (index === 0) return
  current.value = data.value[index - 1].vsTokenId
  await nextTick()
  document.querySelector('.item.active')?.scrollIntoView({
    behavior: 'smooth',
    block: 'nearest'
  })
})

watch(enter, value => {
  if (!value) return
  if (!current.value) return
  handleToToken(data.value.find((v: any) => v.vsTokenId === current.value)!)
})

const { setting } = useSetting()

function onSetting(data: any) {
  emit('close')
  setting(data)
}

const userStore = useUserStore()
</script>

<template>
  <div class="search">
    <SearchInput v-model="queryParams.search" clearable />
    <ScrollView v-if="data.length || loading">
      <div
        v-for="item in data"
        :key="item.vsTokenId"
        class="item flex flex-items-center gap-4px"
        :class="item.vsTokenId === current ? 'active' : ''"
        @click="handleToToken(item)"
      >
        <RenderMark :favor="Boolean(item.favor)" :keyword="item.vsTokenId" :symbol="item.symbol" />
        <RenderSetting
          v-if="userStore.userRole === UserRole.VIP"
          :vs-token-id="item.vsTokenId"
          :symbol="item.symbol"
          :icon="item.icon"
          :on-setting="onSetting"
          :guide="false"
        />
        <TokenOption
          class="flex-1"
          :data="item"
        />
      </div>
    </ScrollView>
    <div v-else-if="showHistory" class="pt-16px px-16px">
      <div class="flex flex-items-center flex-justify-between ">
        <div class="text-body-3 color-text-950">
          {{ $t('layout.searchHistory') }}
        </div>
        <SvgIcon
          class="cursor-pointer"
          icon="Paintbrush1"
          size="20"
          :fixed-color="false"
          :color="appStore.semanticColor.icon['500']"
          @click="handleClearHistory"
        />
      </div>
      <div class="mt-8px flex flex-wrap gap-8px">
        <Tag
          v-for="item in historyList"
          :key="item.vsTokenId"
          style="padding: 0 8px"
          @click="handleToToken(item)"
        >
          <div class="flex flex-items-center gap-4px cursor-pointer">
            <CoinImage :src="item.icon" size="20" />
            {{ item.symbol }}
          </div>
        </Tag>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.search {
  width: 280px;
  padding: 16px 0;

  .search-input {
    width: calc(100% - 16px - 16px);
    margin: 0 16px;
  }

  .scroll-view {
    margin-top: 8px;
    max-height: 280px;

    .item {
      padding: 8px 16px;
      cursor: pointer;
      transition: background-color 0.2s cubic-bezier(0.38, 0, 0.24, 1);

      &:hover,
      &.active {
        background-color: var(--v-bg-150);
      }
    }
  }
}
</style>
