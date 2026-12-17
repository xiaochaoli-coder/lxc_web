<script setup lang="ts">
import type { ChartType } from '../types'
import type { Column } from '@/components/Table'
import type { VIPMaskOption } from '@/components/VIPMask/types'
import Table from '@/components/Table'
import { FadeTransition } from '@/components/Transition'
import { useAppStore } from '@/stores/app'
import { getNodeBoundingClientRect } from '@/utils/mobile'
import { ShowType } from '../types'
import ColumnDialog from './ColumnDialog.vue'
import TradeHistoryChart from './TradeHistoryChart.vue'

interface Props {
  showType: ShowType
  chartType: ChartType
  timeParticle: string
  data: Array<any>
  tableData: Array<any>
  columns: Array<Column>
  loading: boolean
  mockNumber: number
  tagList: Array<string>
  flow?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  flow: true
})

const emit = defineEmits<{
  tagListChange: [Array<string>]
}>()

const appStore = useAppStore()
const columnDialogRef = useTemplateRef<InstanceType<typeof ColumnDialog>>('columnDialog')
const id = useId()

const VIPMaskProps = reactive<VIPMaskOption>({
  position: null,
  opacity: 64
})

watch([() => props.columns, () => props.mockNumber, () => props.loading, () => props.tableData], async () => {
  VIPMaskProps.position = null
  if (props.loading || !props.tableData.length || !props.mockNumber) return

  await nextTick()

  const getWidth = async (key: string) => {
    const node = await getNodeBoundingClientRect(`#${id} [data-colkey="${key}"]`)
    return node?.width ?? 0
  }

  const maskBaseKeys = ['date', 'm5', 'm15', 'm30']
  const width = (await Promise.all(maskBaseKeys.map(key => getWidth(key)))).reduce((sum, item) => sum + item, 0)

  VIPMaskProps.position = {
    top: '0',
    right: '0',
    bottom: '0',
    left: `${width}px`
  }
}, { immediate: true })

function openColumnDialog() {
  columnDialogRef.value?.open([...props.tagList])
}

function onTagListChange(list: Array<string>) {
  emit('tagListChange', list)
}
</script>

<template>
  <view :id="id" class="trade-history-panel">
    <FadeTransition>
      <Table
        v-if="showType === ShowType.TABLE"
        key="table"
        class="trade-history-panel__table"
        :data="tableData"
        :columns
        :loading
        :pagination="false"
        :VIPMaskProps="VIPMaskProps"
        :water-mark="!VIPMaskProps.position"
        data-key="date"
        padding-bottom="var(--tabbar-height)"
      >
        <template #head.date="{ title }">
          <!-- <SvgIcon icon="TimeSet3" size="32" :color="appStore.semanticColor.icon['600']" @click.stop="openColumnDialog" /> -->
          {{ title }}
        </template>
        <template #body.date="{ rowData }">
          <text class="text-caption-1 color-text-600">
            {{ rowData.date }}
          </text>
        </template>
      </Table>
      <TradeHistoryChart
        v-else
        key="chart"
        :flow
        :data
        :loading
        :time-particle
        :chart-type
      />
    </FadeTransition>
    <ColumnDialog ref="columnDialog" @change="onTagListChange" />
  </view>
</template>

<style scoped lang="less">
.trade-history-panel {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  &__table {
    flex: 1;
    overflow: hidden;
  }
}
</style>
