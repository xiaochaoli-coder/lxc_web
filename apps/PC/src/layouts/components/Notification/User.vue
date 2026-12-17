<script setup lang="ts">
import { templateMap as paymentMessageTemplateMap } from '@valulu/alert-template/paymentMessage.ts'
import { api_page } from '@valulu/api/account'
import { usePagination } from 'alova/client'
import Pagination from '@/components/Pagination'
import SkeletonText from '@/components/Skeleton/Text.vue'
import { Timeline, TimelineItem } from '@/components/Timeline'
import UserMessage from './UserMessage.vue'

const emit = defineEmits<{
  orderClick: []
  benefitsCenterClick: []
}>()

const {
  loading,
  data,
  page,
  pageSize,
  pageCount,
  total,
  send,
  reload
} = usePagination((page, pageSize) => api_page({
  page,
  pageSize
}), {
  initialData: {
    total: 0,
    data: []
  },
  data: (response: any) => response.list,
  middleware: async (context, next) => {
    const res = await next()
    const list = res.list.filter((v: any) => {
      return paymentMessageTemplateMap.has(`${v.messageType}-${v.content?.innerMap?.noticeType}`)
    })
    return {
      ...res,
      list,
      total: res.list.length === list.length ? res.total : 0 // 出现了需要兼容的数据，不再加载
    }
  }
})

const paginationRef = useTemplateRef<InstanceType<typeof Pagination>>('pagination')

function onReload() {
  paginationRef.value?.reload()
}

function onOrderClick() {
  emit('orderClick')
}

function onBenefitsCenterClick() {
  emit('benefitsCenterClick')
}

defineExpose({
  reload: onReload
})
</script>

<template>
  <div class="user">
    <Pagination
      ref="pagination"
      v-model:page="page"
      v-model:page-size="pageSize"
      class="h-full"
      :data="data"
      :loading="loading"
      :total
      data-key="id"
      @reload="reload"
    >
      <template #default="{ data }">
        <Timeline>
          <TimelineItem v-for="item in data" :key="item.id" :time="item.createTime">
            <UserMessage
              class="mt-8px mb-16px"
              :data="item"
              @order-click="onOrderClick"
              @benefits-center-click="onBenefitsCenterClick"
            />
          </TimelineItem>
        </Timeline>
      </template>
      <template #loading>
        <Timeline>
          <TimelineItem v-for="item in 3" :key="item">
            <template #time>
              <SkeletonText class="w-48px" font="text-body-3b" />
            </template>
            <SkeletonText class="mt-8px mb-16px" font="text-caption-1b" />
          </TimelineItem>
        </Timeline>
      </template>
    </Pagination>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.user {
  height: 100%;

  :deep(.user-message) {
    .title {
      color: var(--v-text-700);
      .text-caption-1b();
    }
    .content {
      margin-top: 4px;
      color: var(--v-text-500);
      .text-caption-1();
    }
  }
}
</style>
