<script setup lang="ts">
import type { CapitalFlow } from '@valulu/enums'
import type { VIPMaskOption } from '@/components/VIPMask'
import { api_timeParticleTradeTage } from '@valulu/api/trade'
import { UserRole } from '@valulu/enums'
import { useRequest } from 'alova/client'
import Mock from 'mockjs'
import SvgIcon from '@/components/SvgIcon'
import Table from '@/components/Table'
import { useFullSwitch } from '@/hooks/useFullSwitch'
import { timeKeys } from '@/pages/home/components/FundFlow/components/configs'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { parseI18nString } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics'
import { getNodeBoundingClientRect } from '@/utils/mobile'
import { useColumns } from './useColumns'

interface Props {
  type: CapitalFlow
}

const props = defineProps<Props>()

const sorter = ref({
  column: 'D30',
  asc: false
})

const { loading, data, send } = useRequest(() => api_timeParticleTradeTage({
  type: props.type
}), {
  initialData: () => []
}).onSuccess(res => {
  trackAlovaHook(res, '/FundFlow/Categories')
})

const localData = computed(() => {
  if (!Array.isArray(data.value)) return []
  return [...data.value].sort((a, b) => {
    const { column, asc } = sorter.value
    const valueA = Number.parseFloat(String(a[column]))
    const valueB = Number.parseFloat(String(b[column]))

    if (asc) {
      return valueA - valueB
    } else {
      return valueB - valueA
    }
  })
})

const { categoriesColumns: columns } = useColumns(props.type)

const router = useRouter()

function onRowClick(rowData: any) {
  router.push({
    path: '/pages/categories/index',
    query: {
      type: props.type.toString(),
      tagName: rowData.tagName,
      title: parseI18nString(rowData.tags)
    }
  })
}

const appStore = useAppStore()

const id = useId()
const VIPMaskProps = reactive<VIPMaskOption>({
  position: null
})

const userStore = useUserStore()
const { isFullscreen, handleFullSwitch, safeAreaTop } = useFullSwitch()

watch([data, loading], () => {
  if (loading.value || [UserRole.VIP, UserRole.VIP_PRO].includes(userStore.userRole)) {
    return VIPMaskProps.position = null
  }
  const set = new Set()
  data.value.map((value: Record<typeof timeKeys[number], any>) => {
    timeKeys.map(key => {
      if (!value[key]) return
      set.add(key)
    })
  })
  if (!set.size) {
    return VIPMaskProps.position = null
  }
  timeKeys.filter(v => !set.has(v)).map(key => {
    data.value.map((value: Record<typeof timeKeys[number], any>) => {
      value[key] = Mock.Random.integer(-1000000, 1000000)
    })
  })
  const getWidth = async (key: string) => {
    const node = await getNodeBoundingClientRect(`#${id} [data-colkey="${key}"]`)
    if (!node) return 0
    return node.width!
  }
  async function mask() {
    const width = (await Promise.all([...set].map(key => new Promise<number>(resolve => {
      getNodeBoundingClientRect(`#${id} [data-colkey="${key}"]`).then(node => {
        if (node) resolve(node.width!)
        else resolve(0)
      })
    })))).reduce((a, b) => a + b, 0) + await getWidth('tags')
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
  <view
    :id="id"
    class="categories-table"
    :class="{ fullscreen: isFullscreen }"
    :style="isFullscreen ? { paddingTop: `${safeAreaTop + 16}rpx` } : undefined"
  >
    <Table
      v-model:sorter="sorter"
      :data="localData"
      :columns="columns"
      :loading
      :pagination="false"
      :VIPMaskProps="VIPMaskProps"
      :water-mark="!VIPMaskProps.position"
      data-key="tag"
      padding-bottom="var(--tabbar-height)"
      @row-click="onRowClick"
    >
      <template #head.tags="{ title }">
        <SvgIcon icon="FullSwitch" size="48rpx" :color="appStore.semanticColor.icon['950']" @click="handleFullSwitch" />
        {{ title }}
      </template>
    </Table>
  </view>
</template>

<style scoped lang="less">
.categories-table {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  .table {
    height: 100%;
  }
  &.fullscreen {
    width: 100vw;
    height: 100vh;
    position: fixed;
    padding: 0 32rpx 0;
    top: 0;
    left: 0;
    z-index: 9999;
    background: var(--v-bg-000);
  }
}
</style>
