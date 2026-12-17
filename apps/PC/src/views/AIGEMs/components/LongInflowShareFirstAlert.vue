<script setup lang="ts">
import alertTemplate from '@valulu/alert-template'
import { api_getFundsMovementMessagePage } from '@valulu/api/chance'
import { useWatcher } from 'alova/client'
import dayjs from 'dayjs'
import { Message } from '@/components/AlertMessage'
import { SkeletonParagraph } from '@/components/Skeleton'
import SkeletonText from '@/components/Skeleton/Text.vue'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'

const props = defineProps<{
  rowData: Record<string, any>
}>()

const { loading, data: pageResponse } = useWatcher(
  () =>
    api_getFundsMovementMessagePage({
      page: 1,
      pageSize: 10,
      order: {
        column: 'updateTime',
        asc: false
      },
      keyword: props.rowData.keyword,
      tradeType: props.rowData.tradeType
    }),
  [() => props.rowData.keyword, () => props.rowData.tradeType],
  {
    immediate: true,
    initialData: {
      list: [],
      total: 0
    },
    middleware(context, next) {
      if (!props.rowData?.keyword) return
      return next()
    }
  }
)

const firstMessage = computed(() => {
  const list = pageResponse.value?.list ?? []
  const filtered = list.filter((item: { messageType: number }) =>
    alertTemplate.alertMessageTemplateMap.has(item.messageType)
  )
  return filtered[0] ?? null
})

const appStore = useAppStore()
</script>

<template>
  <div class="long-inflow-share-first-alert">
    <template v-if="loading">
      <SkeletonParagraph font="text-caption-1" row="2" />
      <SkeletonText class="mt-16px w-160px" font="text-caption-1" />
    </template>
    <template v-else-if="firstMessage">
      <div class="flex flex-items-center gap-8px">
        <SvgIcon
          icon="Cyborg"
          size="20"
          :color="appStore.semanticColor.icon['950']"
        />
        <div class="text-caption-1b color-text-700">
          {{ $t('AIGEMs.aiValuluLatestReminder') }}
        </div>
      </div>
      <Message
        :symbol-click="false"
        :data="firstMessage"
        :title="false"
        type="alert"
      />
      <div class="mt-16px text-caption-1 color-text-500">
        {{ dayjs(new Date(Number(firstMessage.updateTime))).format('YYYY/MM/DD HH:mm') }}
      </div>
    </template>
    <div class="h-28px" />
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.long-inflow-share-first-alert {
  :deep(.alert-message) {
    .content {
      margin-top: 4px;
      color: var(--v-text-500);
      .text-caption-1();
    }
  }
}
</style>
