<script setup lang="ts">
import Empty from '@/components/Empty'
import ScrollView from '@/components/ScrollView'
import { $t } from '@/utils'

defineOptions({
  name: 'Pagination'
})

const props = withDefaults(defineProps<Props>(), {
  data: () => [],
  showEmpty: true
})

const emit = defineEmits<{
  reload: []
}>()

interface Props {
  // common
  dataKey: string
  data?: Array<any>
  loading?: boolean
  total?: number
  noMore?: boolean
  backToTop?: boolean
  showEmpty?: boolean
}

const allData = ref<Array<any>>([])

const page = defineModel<number>('page', {
  default: 1
})
const pageSize = defineModel<number>('pageSize', {
  default: 10
})
let previousData: any = null
const bottomLoading = ref(false)
const isCompleted = ref(false)

watch(
  [() => props.data, () => props.loading],
  async ([data, loading]) => {
    if (loading) return
    await nextTick()
    if (previousData === data) {
      bottomLoading.value = false
    } else {
      previousData = data
      if (typeof props.total === 'number') {
        isCompleted.value = page.value * pageSize.value >= props.total
      } else if (typeof props.noMore === 'boolean') {
        isCompleted.value = props.noMore
      } else {
        isCompleted.value = false
      }
      allData.value = [...allData.value, ...data]
      bottomLoading.value = false
    }
  },
  { immediate: true }
)

const scrollViewRef = useTemplateRef<InstanceType<typeof ScrollView>>('scrollView')

function reload() {
  bottomLoading.value = true
  clear()
  emit('reload')
}

function clear() {
  allData.value = []
  page.value = 1
}

function addDataFromTop(data: Array<any>, scrollToTop?: boolean, animate?: boolean) {
  allData.value = [...data, ...allData.value]
  if (scrollToTop) {
    scrollViewRef.value?.scrollToTop(animate ? 'smooth' : 'instant')
  }
}

function onScrollBottom() {
  if (!allData.value.length) return
  if (isCompleted.value) return
  bottomLoading.value = true
  page.value++
}

defineExpose({
  reload,
  clear,
  addDataFromTop
})
</script>

<template>
  <div class="pagination">
    <ScrollView ref="scrollView" @scroll-to-bottom="onScrollBottom">
      <slot v-if="props.loading && !allData.length" name="loading" />
      <slot v-else-if="props.showEmpty && !allData.length" name="empty">
        <Empty />
      </slot>
      <slot :data="allData" />
      <t-divider v-if="allData.length">
        <span class="text-caption-2 color-text-300">
          {{ isCompleted ? $t('common.noMoreData') : $t('common.viewMore') }}
        </span>
      </t-divider>
    </ScrollView>
  </div>
</template>

<style scoped lang="less">
.pagination {
  .scroll-view {
    height: 100%;
  }
}
</style>
