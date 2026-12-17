<script setup lang="tsx">
import type { CapitalFlow } from '@valulu/enums'
import { api_getAllTagName } from '@valulu/api/trade'
import { useRequest } from 'alova/client'
import { useAnalyticsPageTrackingStore } from '@/stores/analyticsPageTracking'
import { useAppStore } from '@/stores/app'
import { $t, parseI18nString } from '@/utils'
import CategoriesTable from './components/CategoriesTable.vue'

defineOptions({
  name: 'Categories'
})

definePage({
  layout: false
})

const defaultTitle = ref('Categories')

const queryParams = reactive<{
  tagName: string
  tradeType?: CapitalFlow
}>({
  tagName: '',
  tradeType: void 0
})

const tagOptions = ref<Array<{
  label: string
  value: string
}>>([])

const appStore = useAppStore()

const { loading, send } = useRequest(api_getAllTagName).onSuccess(({ data }) => {
  tagOptions.value = data.map((v: any) => ({
    label: parseI18nString(v.tags),
    value: v.tagName
  }))
})

const title = computed(() => {
  const index = tagOptions.value.findIndex(v => v.value === queryParams.tagName)
  if (~index) return tagOptions.value[index].label
  return ''
})

const tabs = [
  { title: $t('route.Spot'), key: 0, component: () => <CategoriesTable type={1} tagName={queryParams.tagName} /> },
  { title: $t('route.Futures'), key: 1, component: () => <CategoriesTable type={2} tagName={queryParams.tagName} /> }
]

const renderSet = reactive(new Set())

const currentTab = ref<number | string>(0)

onLoad(options => {
  if (!options) return
  const { type, tagName, title } = options
  defaultTitle.value = title
  queryParams.tagName = tagName
  currentTab.value = (Number(type) - 1) as CapitalFlow
})

watchEffect(() => {
  renderSet.add(currentTab.value)
})

const analyticsPageTrackingStore = useAnalyticsPageTrackingStore()
onShow(() => {
  analyticsPageTrackingStore.routerTracker.track({
    urlPath: '/FundFlow/Categories/Categories',
    title: 'Categories'
  })
})
</script>

<template>
  <uni-layout name="default">
    <template #title>
      {{ title || defaultTitle }}
    </template>
    <view class="categories">
      <wd-tabs v-model="currentTab" custom-class="tabs" animated slidable="always">
        <wd-tab v-for="item in tabs" :key="item.key" :name="item.key" :title="item.title">
          <scroll-view class="h-full" :scroll-y="true">
            <component :is="item.component" v-if="renderSet.has(item.key)" />
          </scroll-view>
        </wd-tab>
      </wd-tabs>
    </view>
  </uni-layout>
</template>

<style scoped lang="less">
.categories {
  height: 100%;

  .tabs {
    height: 100%;

    :deep(.wd-tabs__container) {
      height: calc(100% - var(--tabs-nav-height));
    }

    :deep(.wd-tab__body) {
      height: 100%;
    }
  }
}
</style>
