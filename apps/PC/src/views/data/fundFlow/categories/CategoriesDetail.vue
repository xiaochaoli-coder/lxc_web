<script setup lang="ts">
import type { CapitalFlow } from '@valulu/enums'
import type { Column } from '@/components/Table'
import type { Time } from '@/components/TimeSelect'
import type { VIPMaskOption } from '@/components/VIPMask'
import { api_getAllTagName, api_getTagCoinTradeHistory } from '@valulu/api/trade'
import { UserRole } from '@valulu/enums'
import { useStorage, useWindowSize } from '@vueuse/core'
import { useRequest } from 'alova/client'
import Mock from 'mockjs'
import { useId } from 'vue'
import Header from '@/components/Header'
import Page from '@/components/Page'
import SvgIcon from '@/components/SvgIcon'
import Table from '@/components/Table'
import Tabs from '@/components/Tabs'
import TokenSelect from '@/components/TokenSelect'
import { useAppStore } from '@/stores/app.ts'
import { useUserStore } from '@/stores/user.ts'
import { $t, parseI18nString } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics/alovaTrack'
import { renderMark, renderSymbol } from '@/utils/tableColumnRender.tsx'
import { timeKeys } from '@/views/data/fundFlow/categories/configs.ts'
import TagDropdown from './components/TagDropdown.vue'
import { useCategories } from './useCategories.ts'

const defaultTitle = ref('Categories')

const queryParams = reactive<{
  tagName: string
  tradeType?: CapitalFlow
}>({
  tagName: '',
  tradeType: 1
})

const route = useRoute()

watch(route, value => {
  const { type, tagName, title } = value.query
  defaultTitle.value = title as string
  queryParams.tagName = tagName as string
  queryParams.tradeType = Number(type) as CapitalFlow
}, { deep: true, immediate: true })

const tagOptions = ref<Array<{
  label: string
  value: string
}>>([])

const { loading: TagLoading, send: TagSend } = useRequest(api_getAllTagName).onSuccess(({ data }) => {
  tagOptions.value = data.map((v: any) => ({
    label: parseI18nString(v.tags),
    value: v.tagName
  }))
})

const sorter = ref({
  column: 'timeParticleData.D30',
  asc: false
})

const { loading, data, send } = useRequest(() => api_getTagCoinTradeHistory({
  ...queryParams
}), {
  initialData: () => []
}).onSuccess(trackAlovaHook)

watch(queryParams, send, {
  deep: true
})

const extraQueryParams = reactive<{
  keyword?: string
}>({
  keyword: void 0
})

const { options, localData, getTimeColumnCreator } = useCategories(data, sorter, v => {
  if (extraQueryParams.keyword) {
    return v.keyword.toString() === extraQueryParams.keyword
  } else {
    return true
  }
})

const createTimeColumn = getTimeColumnCreator((time: string) => `timeParticleData.${time}`)

const tagList = useStorage<Array<Time>>('categories-tags', [
  'm5',
  'm15',
  'm30',
  'H1',
  'H4',
  'H12',
  'H24',
  'D3',
  'D7',
  'D15',
  'D30'
])

const columns = computed<Array<Column>>(() => [
  {
    dataIndex: 'favor',
    render: renderMark,
    fixed: 'left'
  },
  {
    type: 'index',
    title: '#',
    render: (data, column, value, index) => index + 1,
    fixed: 'left'
  },
  {
    title: $t('common.token'),
    dataIndex: 'symbol',
    render: renderSymbol,
    fixed: 'left'
  },
  ...tagList.value.map(v => createTimeColumn(v))
])

const router = useRouter()

function onRowClick(rowData: any) {
  router.push({
    name: 'Token',
    query: {
      keyword: rowData.keyword
    }
  })
}

const LayoutDialog = defineAsyncComponent(() => import('@/views/data/fundFlow/components/LayoutDialog.vue'))
const layoutDialogRef = useTemplateRef<InstanceType<typeof LayoutDialog>>('layoutDialog')

function handleLayoutDialog() {
  layoutDialogRef.value?.open([...tagList.value])
}

function onLayoutChange(list: Array<Time>) {
  tagList.value = list
}

const backs = computed(() => [
  {
    title: $t('route.Categories'),
    to: '/data/fundFlow/categories'
  },
  {
    title: $t('common.details')
  }
])

const tokenSelectQueryParams = computed(() => ({
  isBinance: true,
  hasBinanceType: true,
  tradeType: queryParams.tradeType
}))

const appStore = useAppStore()

const id = useId()
const VIPMaskProps = reactive<VIPMaskOption>({
  position: null
})

const { width } = useWindowSize()
const userStore = useUserStore()

watch([() => queryParams.tradeType, tagList, data, width, loading], () => {
  if (loading.value || [UserRole.VIP, UserRole.VIP_PRO].includes(userStore.userRole)) {
    return VIPMaskProps.position = null
  }
  const set = new Set()
  data.value.map((value: Record<string, any>) => {
    timeKeys.map(key => {
      if (!value.timeParticleData[key]) return
      set.add(key)
    })
  })
  if (!set.size) {
    return VIPMaskProps.position = null
  }
  timeKeys.filter(v => !set.has(v)).map(key => {
    localData.value.map((value: Record<string, any>) => {
      value.timeParticleData[key] = Mock.Random.integer(-1000000, 1000000)
    })
  })
  const getWidth = (number: number) => (document.querySelector(`#${id} th:nth-child(${number})`)!).getBoundingClientRect().width
  function mask() {
    const width = [...set].map(key => {
      const th = document.querySelector(`#${id} [data-colkey="timeParticleData.${key}"]`)
      if (!th) return 0
      const rect = th.getBoundingClientRect()
      return rect.width
    }).reduce((a, b) => a + b, 0) + getWidth(1) + getWidth(2) + getWidth(3)
    VIPMaskProps.position = {
      top: '0',
      right: '0',
      bottom: '0',
      left: `${width}px`
    }
  }
  setTimeout(mask, 0)
}, { immediate: true })
</script>

<template>
  <Page :id="id" max-width="100%">
    <Header :backs>
      <template #title>
        <TagDropdown
          v-model="queryParams.tagName"
          :default-title="defaultTitle"
          :options="tagOptions"
        />
      </template>
    </Header>
    <div class="flex flex-items-center flex-justify-between">
      <Tabs v-model="queryParams.tradeType" class="mt-16px" :options />
      <div class="flex-shrink-0 flex flex-items-center gap-16px">
        <SvgIcon
          class="cursor-pointer"
          icon="TimeSet3"
          size="28"
          :color="appStore.semanticColor.icon['950']"
          @click="handleLayoutDialog"
        />
        <TokenSelect v-model="extraQueryParams.keyword" :query-params="tokenSelectQueryParams" style="width: 200px;" />
      </div>
    </div>
    <Table
      v-model:sorter="sorter"
      class="mt-16px"
      :data="localData"
      :columns
      :loading
      :pagination="false"
      :VIPMaskProps="VIPMaskProps"
      :water-mark="!VIPMaskProps.position"
      data-key="keyword"
      @row-click="onRowClick"
    />
    <LayoutDialog ref="layoutDialog" @change="onLayoutChange" />
  </Page>
</template>

<style scoped lang="less">

</style>
