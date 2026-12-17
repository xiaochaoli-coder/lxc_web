<script lang="ts" setup>
import type { ActivityCenterStatus } from '@valulu/api/activityCenter'
import { api_activityCenterStatus } from '@valulu/api/activityCenter'
import { LocaleType } from '@valulu/enums'
import { guideBenefitApp } from '@valulu/guide'
import { SkeletonParagraph } from '@/components/Skeleton'
import { useGuide } from '@/hooks/useGuide'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import Activities from './components/Activities.vue'
import BenefitsPanel from './components/BenefitsPanel.vue'

definePage({
  layout: false
})

type TabKey = 'activity' | 'benefit'

const appStore = useAppStore()
const activeTab = ref<TabKey>('activity')
const loading = ref(true)
const status = shallowRef<ActivityCenterStatus | null>(null)

/** settlementEnabled=false 表示活动关闭，不展示活动中心 */
const activityEnabled = computed(() => status.value?.settlementEnabled === true)

const showGuideEntry = computed(() => !activityEnabled.value || activeTab.value === 'benefit')

const tabs = computed(() => {
  const list: { key: TabKey, labelKey: string }[] = [
    { key: 'benefit', labelKey: 'benefit.tabBenefit' }
  ]
  if (activityEnabled.value)
    list.unshift({ key: 'activity', labelKey: 'benefit.tabActivity' })
  return list
})

const { openGuide } = useGuide()

function showGuide() {
  openGuide(guideBenefitApp, $t('benefit.benefitDesc'))
}

async function loadStatus() {
  const isFirstLoad = !status.value
  if (isFirstLoad)
    loading.value = true
  try {
    status.value = await api_activityCenterStatus()
  } catch {
    if (isFirstLoad)
      status.value = null
  } finally {
    loading.value = false
  }
}

watch(activityEnabled, (enabled: boolean) => {
  if (!enabled && activeTab.value === 'activity')
    activeTab.value = 'benefit'
})

onShow(() => {
  void loadStatus()
})
</script>

<template>
  <uni-layout name="default">
    <template #title>
      {{ $t('route.Benefits') }}
    </template>
    <template #options>
      <view
        v-if="showGuideEntry"
        :class="{ 'is-offset': [LocaleType.VI_VN, LocaleType.EN_US].includes(appStore.locale) }"
        class="text-caption-1 color-text-950"
        @click="showGuide"
      >
        {{ $t('benefit.benefitDesc') }}
      </view>
    </template>

    <view class="benefits-page">
      <template v-if="loading && !status">
        <view class="px-32rpx pt-24rpx">
          <SkeletonParagraph font="text-body-3" row="3" />
        </view>
      </template>

      <template v-else>
        <view v-if="activityEnabled" class="benefits-page__tabs flex items-center gap-24rpx px-32rpx pt-32rpx pb-8rpx">
          <wd-button
            v-for="tab in tabs"
            :key="tab.key"
            class="tab-btn"
            size="small"
            type="primary"
            :variant="activeTab === tab.key ? undefined : 'plain'"
            @click="activeTab = tab.key"
          >
            {{ $t(tab.labelKey) }}
          </wd-button>
        </view>

        <scroll-view
          v-if="activityEnabled && activeTab === 'activity' && status"
          class="benefits-page__body"
          scroll-y
        >
          <view class="px-32rpx pt-24rpx pb-32rpx">
            <Activities :status="status" @refresh="loadStatus" />
          </view>
        </scroll-view>
        <view v-else class="benefits-page__body px-32rpx pt-24rpx">
          <BenefitsPanel />
        </view>
      </template>
    </view>
  </uni-layout>
</template>

<style lang="less" scoped>
.benefits-page {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.benefits-page__body {
  flex: 1;
  min-height: 0;
  height: 0;
}

.tab-btn {
  min-width: 176rpx;
}

.is-offset {
  max-width: 170rpx;
}
</style>
