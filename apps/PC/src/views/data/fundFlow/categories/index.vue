<script lang="ts" setup>
import type { Column } from '@/components/Table'
import type { Time } from '@/components/TimeSelect'
import type { VIPMaskOption } from '@/components/VIPMask'
import { api_timeParticleTradeTage } from '@valulu/api/trade'
import { CapitalFlow, UserRole } from '@valulu/enums'
import { guideCategories } from '@valulu/guide'
import { useStorage, useWindowSize } from '@vueuse/core'
import { useRequest } from 'alova/client'
import Mock from 'mockjs'
import { useId } from 'vue'
import Header from '@/components/Header'
import Page from '@/components/Page'
import SvgIcon from '@/components/SvgIcon'
import Table from '@/components/Table'
import Tabs from '@/components/Tabs'
import { useAppStore } from '@/stores/app.ts'
import { useUserStore } from '@/stores/user.ts'
import { $t, parseI18nString } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics/alovaTrack'
import { timeKeys } from '@/views/data/fundFlow/categories/configs.ts'
import { useCategories } from './useCategories.ts'

const queryParams = reactive<{
  type: CapitalFlow
}>({
  type: CapitalFlow.SPOT_AGGREGATION
})

const sorter = ref({
  column: 'D30',
  asc: false
})

const { loading, data, send } = useRequest(() => api_timeParticleTradeTage({
  ...queryParams
}), {
  initialData: () => []
}).onSuccess(trackAlovaHook)

watch(queryParams, send, {
  deep: true
})

const { options, localData, getTimeColumnCreator } = useCategories(data, sorter)

const createTimeColumn = getTimeColumnCreator()

const tagList = useStorage<Array<Time>>('categories-tags', [
  'm5',
  'm15',
  'm30',
  'H1',
  'H2',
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
    title: $t('common.classify'),
    dataIndex: 'tags',
    render: (data, column, value, index) => parseI18nString(value),
    fixed: 'left'
  },
  ...tagList.value.map(v => createTimeColumn(v))
])

const router = useRouter()

function onRowClick(rowData: any) {
  router.push({
    name: 'CategoriesDetail',
    query: { type: queryParams.type.toString(), tagName: rowData.tagName, title: parseI18nString(rowData.tags) }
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

const appStore = useAppStore()

const id = useId()
const VIPMaskProps = reactive<VIPMaskOption>({
  position: null
})

const { width } = useWindowSize()
const userStore = useUserStore()

watch([() => queryParams.type, tagList, data, width, loading], () => {
  if (loading.value || [UserRole.VIP, UserRole.VIP_PRO].includes(userStore.userRole)) {
    return VIPMaskProps.position = null
  }
  const set = new Set()
  data.value.map((value: Record<typeof timeKeys[number], any>) => {
    timeKeys.map(key => {
      if (!value[key]) return
      set.add(key)
    })
  })
  if (!set.size) {
    return VIPMaskProps.position = null
  }
  timeKeys.filter(v => !set.has(v)).map(key => {
    localData.value.map((value: Record<typeof timeKeys[number], any>) => {
      value[key] = Mock.Random.integer(-1000000, 1000000)
    })
  })
  function mask() {
    const width = [...set].map(key => {
      const th = document.querySelector(`#${id} [data-colkey="${key}"]`)
      if (!th) return 0
      const rect = th.getBoundingClientRect()
      return rect.width
    }).reduce((a, b) => a + b, 0) + (document.querySelector(`#${id} [data-colkey="tags"]`)!).getBoundingClientRect().width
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
    <Header :guide="guideCategories" :title="$t('route.Categories')" />
    <div class="flex flex-items-center flex-justify-between">
      <Tabs v-model="queryParams.type" :options="options" class="mt-16px" />
      <SvgIcon
        :color="appStore.semanticColor.icon['950']"
        class="cursor-pointer"
        icon="TimeSet3"
        size="28"
        @click="handleLayoutDialog"
      />
    </div>
    <Table
      v-model:sorter="sorter"
      :columns
      :data="localData"
      :loading
      :pagination="false"
      :VIPMaskProps="VIPMaskProps"
      :water-mark="!VIPMaskProps.position"
      class="mt-16px"
      data-key="tag"
      @row-click="onRowClick"
    />
    <LayoutDialog ref="layoutDialog" @change="onLayoutChange" />
  </Page>
</template>

<style lang="less" scoped>

</style>
