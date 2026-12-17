<script setup lang="ts">
import { api_recommendFollow } from '@valulu/api/community'
import { useRequest } from 'alova/client'
import Skeleton from '@/components/Skeleton'
import { useAppStore } from '@/stores/app'
import User from './User.vue'

const props = withDefaults(defineProps<{
  size?: number
  title?: string
  showFans?: boolean
  showIntroduction?: boolean
  border?: boolean
  ellipsisWidth?: number
}>(), {
  size: 3,
  title: '',
  showFans: true,
  showIntroduction: true,
  border: true
})

const appStore = useAppStore()
const page = ref<number>(1)

const { loading, data, send: getRecommendFollow } = useRequest(() => api_recommendFollow({
  page: page.value,
  limit: props.size
}), {
  initialData: () => []
})
function handleLoadMore() {
  if (loading.value) return
  page.value++
  getRecommendFollow()
}
</script>

<template>
  <div class="recommend-list-wrapper" :class="{ 'have-border': border }">
    <div class="flex items-center justify-between mb-16px">
      <p class="title text-body-2b color-text-950">
        {{ title }}
      </p>
      <span class="load-more flex items-center gap-4px cursor-pointer color-text-brand-1 text-caption-1" @click="handleLoadMore()">
        <v-svg-icon
          icon="LineArrowSynchronize2"
          size="16px"
          :color="appStore.semanticColor.icon['brand-1']"
          :spin="loading"
        />
        {{ $t('community.loadMore') }}
      </span>
    </div>
    <template v-if="loading">
      <div v-for="item in size" :key="item" class="w-full flex flex-items-center gap-12px mb-16px">
        <Skeleton.Circle size="42" />
        <div class="flex-1">
          <Skeleton.Text font="text-caption-1b" />
          <Skeleton.Text font="text-caption-2" />
        </div>
      </div>
    </template>
    <template v-else>
      <template v-for="item in data" :key="item.userId">
        <User :user-info="item" :show-fans="showFans" :show-introduction="showIntroduction" :ellipsis-width="ellipsisWidth" class="mb-16px" />
      </template>
    </template>
  </div>
</template>

<style scoped lang="less">
.recommend-list-wrapper {
  .load-more {
    white-space: nowrap;
  }
  &.have-border {
    border: 1px solid var(--v-border-200);
    padding: 16px 16px 0px 16px;
  }
}
</style>
