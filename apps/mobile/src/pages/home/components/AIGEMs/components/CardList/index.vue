<script setup lang="ts">
import Pagination from '@/components/Pagination'
import UpgradeVIPTip from '@/pages/home/components/Alerts/UpgradeVIPTip.vue'
import { useUserStore } from '@/stores/user'
import Card from './Card.vue'
import CardLoading from './CardLoading.vue'

defineOptions({ name: 'CardList' })

const props = withDefaults(defineProps<Props>(), {
  data: () => [],
  total: 0,
  loading: false,
  dataKey: 'id',
  showEmpty: true,
  paddingBottom: 0
})

const emit = defineEmits<{
  reload: []
}>()

interface Props {
  data?: Array<any>
  total?: number
  loading?: boolean
  type: 'longInflowAlert' | 'long' | 'short'
  dataKey?: string
  showEmpty?: boolean
  paddingBottom?: number | string
}

const page = defineModel<number>('page', { default: 1 })
const pageSize = defineModel<number>('pageSize', { default: 10 })
const userStore = useUserStore()

const paginationRef = useTemplateRef<InstanceType<typeof Pagination>>('pagination')

// 未登录或者无权限后端不会返回全部数据，此时不需要激活分页滚动底部加载
const pageIsNotActive = computed(() => {
  const notFullPage = props.data.length < pageSize.value
  const notAllData = (page.value - 1) * pageSize.value + props.data.length < props.total
  return notFullPage && notAllData
})

const pageIsNotActiveTip = computed(() => {
  return userStore.isLogin ? $t('AIGEMs.upgradeToPro') : $t('AIGEMs.loginTip')
})
function handleReload() {
  emit('reload')
}

function reload() {
  return paginationRef.value?.reload()
}

defineExpose({
  reload
})
</script>

<template>
  <Pagination
    ref="pagination"
    v-model:page="page"
    v-model:page-size="pageSize"
    class="card-list-pagination h-full"
    :data="props.data"
    :loading="props.loading"
    :total="props.total"
    :data-key="props.dataKey"
    :padding-bottom="props.paddingBottom"
    :show-empty="props.showEmpty"
    :disable-load-more="pageIsNotActive"
    height="100%"
    @reload="handleReload"
  >
    <template v-if="pageIsNotActive" #top>
      <UpgradeVIPTip :tip="pageIsNotActiveTip" class="mb-32rpx" />
    </template>
    <template #default="{ data: list }">
      <view class="card-list flex flex-col gap-32rpx">
        <Card
          v-for="item in list"
          :key="item[props.dataKey]"
          :data="item"
          :type="props.type"
        />
      </view>
    </template>
    <template #loading>
      <CardLoading />
    </template>
  </Pagination>
</template>
