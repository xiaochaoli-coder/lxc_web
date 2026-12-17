<script lang="ts" setup>
import { api_getFeedbackNoticeList, api_page } from '@valulu/api/community'
import { usePagination } from 'alova/client'
import Pagination from '@/components/Pagination/index.ts'
import Skeleton from '@/components/Skeleton'
import { useUserStore } from '@/stores/user.ts'
import { NoticeType } from '@/views/community/components/NoticeList/types.ts'
import { useReadAll } from '@/views/community/components/NoticeList/useReadAll.ts'
import NoticeListItem from './NoticeListItem.vue'

interface Props {
  noticeType?: NoticeType
  showAvatar?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showAvatar: true
})

const userStore = useUserStore()

function fetchNoticePage(page: number, pageSize: number) {
  if (props.noticeType === NoticeType.FEEDBACK) {
    return api_getFeedbackNoticeList({ page, pageSize })
  }
  return api_page({
    page,
    pageSize,
    noticeType: props.noticeType
  })
}

const {
  loading,
  data,
  page,
  pageSize,
  pageCount,
  total,
  send,
  reload
} = usePagination(fetchNoticePage, {
  initialData: {
    total: 0,
    data: []
  },
  data: (response: any) => response.list,
  middleware: async (context, next) => {
    if (!userStore.isLogin) return
    next()
  }
})

const paginationRef = useTemplateRef<InstanceType<typeof Pagination>>('pagination')

const { onReadAll } = useReadAll()

onReadAll(() => {
  paginationRef.value?.reload()
})
</script>

<template>
  <div class="notice-list">
    <Pagination
      ref="pagination"
      v-model:page="page"
      v-model:page-size="pageSize"
      :data
      :loading
      :total
      class="list"
      data-key="ids"
      @reload="reload"
    >
      <template #default="{ data }">
        <div>
          <NoticeListItem v-for="item in data" :key="item.ids" :data="item" :show-avatar="props.showAvatar" />
        </div>
      </template>
      <template #loading>
        <div v-for="item in 3" :key="item" class="item">
          <div class="w-24px" />
          <div class="flex-1">
            <div class="flex flex-items-center gap-12px">
              <Skeleton.Circle v-for="i in 2" :key="i" size="36" />
            </div>
            <Skeleton.Text class="mt-12px" font="text-body-3b" />
            <Skeleton.Paragraph class="mt-12px" font="text-body-3" row="3" />
          </div>
        </div>
      </template>
    </Pagination>
  </div>
</template>

<style lang="less" scoped>
.notice-list {
  padding: 16px 20px;
  height: 100%;

  .pagination {
    height: 100%;
  }
}
</style>
