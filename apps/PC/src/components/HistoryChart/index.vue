<script setup lang="ts">
import type { Props } from './types'
import type { VIPMaskOption } from '@/components/VIPMask'
import { UserRole } from '@valulu/enums'
import dayjs from 'dayjs'
import Empty from '@/components/Empty'
import VIPMask from '@/components/VIPMask'
import { useUserStore } from '@/stores/user.ts'
import FundFlowChart from './FundHistoryChart.vue'
import { ChartType } from './types'
import VolumeHistory from './VolumeHistory.vue'

const props = withDefaults(defineProps<Props>(), {
  data: () => [],
  loading: false,
  chartType: ChartType.BAR
})

const sortedData = computed(() => [...props.data].sort((a, b) => dayjs(a.date).valueOf() - dayjs(b.date).valueOf()))
const timeList = computed(() => sortedData.value.map(item => dayjs(item.date).format('MM/DD HH:mm:ss')))
const particleList = computed(() => sortedData.value.map(item => item.timeParticleData[props.timeParticle]))
const priceList = computed(() => sortedData.value.map(item => item.coinPrice))

const mockPosition = ref<VIPMaskOption['position']>(null)

const userStore = useUserStore()

watch(particleList, value => {
  mockPosition.value = null
  if ([UserRole.VIP, UserRole.VIP_PRO].includes(userStore.userRole)) return
  if (~value.findIndex(Boolean)) return
  mockPosition.value = {
    top: '0',
    right: '0',
    bottom: '0',
    left: '0'
  }
})
</script>

<template>
  <div class="h-full min-h-360px">
    <Empty v-if="!props.loading && (props.data.length === 0 || !props.data)" />
    <VIPMask v-else :position="mockPosition">
      <FundFlowChart v-if="flow" :time-list="timeList" :particle-list="particleList" :price-list="priceList" :chart-type="chartType" />
      <VolumeHistory v-else :time-list="timeList" :particle-list="particleList" :price-list="priceList" :chart-type="chartType" />
    </VIPMask>
  </div>
</template>

<style scoped lang="scss">
.vip-mask {
  height: 100%;
}
</style>
