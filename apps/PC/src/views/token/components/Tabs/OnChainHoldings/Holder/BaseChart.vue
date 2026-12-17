<script setup lang="ts" generic="T">
import type { HoldingItem } from '@valulu/api/track'
import { UserRole } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user.ts'

interface Props {
  row: HoldingItem
  address?: string
  coinKey?: string
  coinKeys?: string[]
  entityAddresses?: string[]
  entityId?: string
  apiFunction: (params: any) => Promise<T>
  optionFunction: (data: T) => any
}

const props = withDefaults(defineProps<Props>(), {})

const queryParams = computed(() => ({
  coinKeys: props.coinKeys ? props.coinKeys : [props.coinKey],
  addresses: props.entityAddresses ? props.entityAddresses : [props.row.address],
  entityId: props.entityId
}))

const chartOptions = ref<any>({})
const chartData = ref<any>(null)
const loading = ref(false)

const userStore = useUserStore()

function getChartData() {
  if (!queryParams.value.coinKeys || !queryParams.value.addresses) return

  if (userStore.userRole !== UserRole.VIP_PRO) return

  loading.value = true

  props
    .apiFunction(queryParams.value)
    .then(data => {
      chartData.value = data
      chartOptions.value = props.optionFunction(data)
    })
    .finally(() => {
      loading.value = false
    })
}

const appStore = useAppStore()

watch(
  () => appStore.isDark,
  () => {
    if (chartData.value) {
      chartOptions.value = props.optionFunction(chartData.value)
    }
  }
)

watch(
  () => props.row,
  () => {
    getChartData()
  },
  { immediate: true }
)
</script>

<template>
  <div class="h-400px flex items-center justify-center">
    <!-- <wd-loading v-if="loading" />
    <v-Echarts v-else :option="chartOptions" /> -->
    <v-echarts :option="chartOptions" :watermark="false" />
  </div>
</template>

<style lang="scss" scoped></style>
