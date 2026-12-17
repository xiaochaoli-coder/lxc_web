<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'
import TokenUseChart from '../components/TokenUseChart.vue'
import LogTable from './components/LogTable.vue'

const currentTab = ref(1)
const appStore = useAppStore()

const logTableRef = useTemplateRef<InstanceType<typeof LogTable>>('logTable')
const logChartRef = useTemplateRef<InstanceType<typeof TokenUseChart>>('logChartRef')

function handleRefresh() {
  if (currentTab.value === 1) {
    logTableRef.value?.refresh?.()
  } else {
    logChartRef.value?.refresh?.()
  }
}

function handleDownload() {
  if (currentTab.value === 1) {
    logTableRef.value?.download?.()
  } else {
    logChartRef.value?.download?.()
  }
}
</script>

<template>
  <div class="log">
    <t-tabs v-model="currentTab">
      <t-tab-panel :value="1" :label="$t('devPortal.logTabLatest')" :destroy-on-hide="false">
        <div class="p-16px">
          <LogTable ref="logTable" />
        </div>
      </t-tab-panel>
      <t-tab-panel :value="2" :label="$t('devPortal.logTabDashboard')" :destroy-on-hide="false">
        <div class="p-16px">
          <TokenUseChart ref="logChartRef" project-selector :border="false" :height="338" />
        </div>
      </t-tab-panel>
    </t-tabs>
    <div class="extra">
      <t-button variant="outline" size="small" @click="handleRefresh">
        <div class="flex flex-items-center gap-4px">
          <SvgIcon icon="LineArrowSynchronize2" :color="appStore.semanticColor.icon['950']" />
          <div>{{ $t('common.refresh') }}</div>
        </div>
      </t-button>
      <!--      <t-button variant="outline" size="small" @click="handleDownload"> -->
      <!--        <div class="flex flex-items-center gap-4px"> -->
      <!--          <SvgIcon icon="DownloadTray" :color="appStore.semanticColor.icon['950']" /> -->
      <!--          <div>{{ $t('common.download') }}</div> -->
      <!--        </div> -->
      <!--      </t-button> -->
    </div>
  </div>
</template>

<style scoped lang="less">
.log {
  border: 1px solid var(--v-border-200);
  position: relative;

  //:deep(.t-tabs__nav-scroll) {
  //  margin: 0 16px;
  //}

  :deep(.t-tabs__nav-container) {
    margin: 0 16px;
  }

  .extra {
    position: absolute;
    display: flex;
    align-items: center;
    gap: 16px;
    height: 48px;
    top: 0;
    right: 16px;
    z-index: 1;
  }

  .log-chart {
    padding: 0;
  }
}
</style>
