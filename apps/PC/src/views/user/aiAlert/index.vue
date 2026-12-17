<script setup lang="ts">
import { $t } from '@/utils'
import AIAlertMonitoring from './AIAlertMonitoring.vue'
import AIOpportunityMonitoring from './AIOpportunityMonitoring.vue'
import AIRiskMonitoring from './AIRiskMonitoring.vue'
import MarketAnalysis from './MarketAnalysis.vue'

const tabs = computed(() => [
  { label: $t('monitor.aiAlertMonitoring'), value: 'aiAlertMonitoring', component: markRaw(AIAlertMonitoring) },
  { label: $t('monitor.aiOpportunityMonitoring'), value: 'aiOpportunityMonitoring', component: markRaw(AIOpportunityMonitoring) },
  { label: $t('monitor.aiRiskMonitoring'), value: 'aiRiskMonitoring', component: markRaw(AIRiskMonitoring) },
  { label: $t('monitor.aiMarketAnalysis'), value: 'marketAnalysis', component: markRaw(MarketAnalysis) }
])

const activeTab = ref('aiAlertMonitoring')

const curComponent = computed(() => {
  return tabs.value.find(tab => tab.value === activeTab.value)?.component
})

const route = useRoute()

onMounted(() => {
  const tab = route.query.tab as string
  if (tab && tabs.value.some(item => item.value === tab)) {
    activeTab.value = tab
  }
})
</script>

<template>
  <v-card class="ai-alert-page">
    <t-tabs v-model="activeTab">
      <t-tab-panel v-for="tab in tabs" :key="tab.value" :value="tab.value" :label="tab.label" />
    </t-tabs>

    <component :is="curComponent" class="ai-alert-page__content" />
  </v-card>
</template>

<style lang="less" scoped>
.ai-alert-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;

  .ai-alert-page__content {
    margin-top: 16px;
    display: flex;
    flex-direction: column;
  }
}
</style>
