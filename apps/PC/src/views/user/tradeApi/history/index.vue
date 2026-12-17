<script setup lang="ts">
import Usable from '../components/Usable.vue'
import CurrentTable from './components/CurrentTable.vue'
import HistoryTable from './components/HistoryTable.vue'

const currentTab = ref(1)

const currentTableRef = useTemplateRef<InstanceType<typeof CurrentTable>>('currentTable')
const historyTableRef = useTemplateRef<InstanceType<typeof HistoryTable>>('historyTable')

watch(currentTab, tab => {
  if (tab === 1)
    currentTableRef.value?.refresh()
  else if (tab === 2)
    historyTableRef.value?.refresh()
})
</script>

<template>
  <div class="log">
    <Usable>
      <t-tabs v-model="currentTab">
        <t-tab-panel :value="1" :label="$t('mock.openOrders')" :destroy-on-hide="false">
          <div class="p-16px">
            <CurrentTable ref="currentTable" />
          </div>
        </t-tab-panel>
        <t-tab-panel :value="2" :label="$t('mock.orderHistory')" :destroy-on-hide="false">
          <div class="p-16px">
            <HistoryTable ref="historyTable" />
          </div>
        </t-tab-panel>
      </t-tabs>
    </Usable>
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
