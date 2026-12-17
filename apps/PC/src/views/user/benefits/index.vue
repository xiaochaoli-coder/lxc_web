<script lang="ts" setup>
import type { ActivityCenterStatus } from '@valulu/api/activityCenter'
import { api_activityCenterStatus } from '@valulu/api/activityCenter'
import { SkeletonParagraph } from '@/components/Skeleton'
import Activities from './activities.vue'
import Benefits from './benefits.vue'

type TabKey = 'activity' | 'benefit'

const activeTab = ref<TabKey>('activity')
const loading = ref(true)
const status = shallowRef<ActivityCenterStatus | null>(null)

/** settlementEnabled=false 表示活动关闭，不展示活动中心 */
const activityEnabled = computed(() => status.value?.settlementEnabled === true)

const tabs = computed(() => {
  const list: { key: TabKey, labelKey: string }[] = [
    { key: 'benefit', labelKey: 'benefit.tabBenefit' }
  ]
  if (activityEnabled.value)
    list.push({ key: 'activity', labelKey: 'benefit.tabActivity' })
  return list
})

async function loadStatus() {
  loading.value = true
  try {
    status.value = await api_activityCenterStatus()
  } catch {
    status.value = null
  } finally {
    loading.value = false
  }
}

watch(activityEnabled, (enabled: boolean) => {
  if (!enabled && activeTab.value === 'activity')
    activeTab.value = 'benefit'
})

onMounted(() => {
  void loadStatus()
})
</script>

<template>
  <div class="benefits-page flex flex-col gap-24px">
    <template v-if="loading">
      <SkeletonParagraph font="text-body-3" row="2" />
    </template>

    <template v-else>
      <div v-if="activityEnabled" class="benefits-page__tabs flex items-center gap-12px">
        <t-button
          v-for="tab in tabs"
          :key="tab.key"
          class="tab-btn text-body-3b px-12px h-32px"
          :theme="activeTab === tab.key ? 'primary' : 'default'"
          :variant="activeTab === tab.key ? undefined : 'outline'"
          @click="activeTab = tab.key"
        >
          {{ $t(tab.labelKey) }}
        </t-button>
      </div>

      <Activities
        v-if="activityEnabled && activeTab === 'activity' && status"
        :status="status"
        @refresh="loadStatus"
      />
      <Benefits v-else />
    </template>
  </div>
</template>

<style scoped lang="less">
</style>
