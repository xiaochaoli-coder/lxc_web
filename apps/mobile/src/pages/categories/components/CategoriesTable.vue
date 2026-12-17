<script setup lang="ts">
import type { CapitalFlow } from '@valulu/enums'
import type { Column } from '@/components/Table'
import type { Time } from '@/components/TimeSelectPopup'
import type { VIPMaskOption } from '@/components/VIPMask'
import { api_getTagCoinTradeHistory } from '@valulu/api/trade'
import { UserRole } from '@valulu/enums'
import { useRequest } from 'alova/client'
import Mock from 'mockjs'
import Table from '@/components/Table'
import { timeKeys } from '@/pages/home/components/FundFlow/components/configs'
import { useUserStore } from '@/stores/user'
import { $t, formatTime } from '@/utils'
import { getNodeBoundingClientRect } from '@/utils/mobile'
import { renderNumberChange, renderSymbol } from '@/utils/tableColumnRender'

interface Props {
  tagName: string
  type: CapitalFlow
}

const props = defineProps<Props>()

const sorter = ref({
  column: 'timeParticleData.D30',
  asc: false
})

const { loading, data, send } = useRequest(() => api_getTagCoinTradeHistory({
  tagName: props.tagName,
  tradeType: props.type
}), {
  initialData: () => []
})

function getValueByPath(obj: { [key: string]: any }, path: any) {
  return path.split('.').reduce((v: { [key: string]: any }, key: string) => {
    return v && v[key] !== void 0 ? v[key] : ''
  }, obj)
}

const localData = computed(() => {
  if (!Array.isArray(data.value)) return []
  return [...data.value].sort((a, b) => {
    const { column, asc } = sorter.value
    const valueA = Number.parseFloat(getValueByPath(a, column))
    const valueB = Number.parseFloat(getValueByPath(b, column))

    if (asc) {
      return valueA - valueB
    } else {
      return valueB - valueA
    }
  })
})

function createTimeColumn(time: Time): Column {
  return {
    title: formatTime(time),
    dataIndex: `timeParticleData.${time}`,
    align: 'right',
    sort: true,
    render: renderNumberChange
  }
}

const columns = computed<Array<Column>>(() => [
  {
    title: $t('common.token'),
    dataIndex: 'symbol',
    render: renderSymbol,
    fixed: 'left'
  },
  createTimeColumn('m5'),
  createTimeColumn('m15'),
  createTimeColumn('m30'),
  createTimeColumn('H1'),
  createTimeColumn('H4'),
  createTimeColumn('H12'),
  createTimeColumn('H24'),
  createTimeColumn('D3'),
  createTimeColumn('D7'),
  createTimeColumn('D15'),
  createTimeColumn('D30')
])

const router = useRouter()

function onRowClick(rowData: any) {
  router.push({
    path: '/pages/token/index',
    query: {
      keyword: rowData.keyword
    }
  })
}

const id = useId()
const VIPMaskProps = reactive<VIPMaskOption>({
  position: null
})

const userStore = useUserStore()

watch([data, loading], () => {
  if (loading.value || [UserRole.VIP, UserRole.VIP_PRO].includes(userStore.userRole)) {
    return VIPMaskProps.position = null
  }
  const set = new Set()
  data.value.map((value: Record<string, any>) => {
    timeKeys.map(key => {
      if (!value.timeParticleData[key]) return
      set.add(key)
    })
  })
  if (!set.size) {
    return VIPMaskProps.position = null
  }
  timeKeys.filter(v => !set.has(v)).map(key => {
    localData.value.map((value: Record<string, any>) => {
      value.timeParticleData[key] = Mock.Random.integer(-1000000, 1000000)
    })
  })
  const getWidth = async (number: number) => {
    const node = await getNodeBoundingClientRect(`#${id} .base-table_head_tr_th:nth-child(${number})`)
    if (!node) return 0
    return node.width!
  }
  async function mask() {
    const width = (await Promise.all([...set].map(key => new Promise<number>(resolve => {
      getNodeBoundingClientRect(`#${id} [data-colkey="timeParticleData.${key}"]`).then(node => {
        if (node) resolve(node.width!)
        else resolve(0)
      })
    })))).reduce((a, b) => a + b, 0) + await getWidth(1)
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
  <view :id="id" class="categories-table">
    <Table
      v-model:sorter="sorter"
      :data="localData"
      :columns
      :loading
      :pagination="false"
      :VIPMaskProps="VIPMaskProps"
      :water-mark="!VIPMaskProps.position"
      data-key="keyword"
      padding-bottom="var(--tabbar-height)"
      @row-click="onRowClick"
    />
  </view>
</template>

<style scoped lang="less">
.categories-table {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 0 32rpx;

  .table {
    height: 100%;
  }
}
</style>
