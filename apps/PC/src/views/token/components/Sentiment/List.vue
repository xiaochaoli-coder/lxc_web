<script setup lang="ts">
import type { SummarizeContent } from '@valulu/api/ai'
import { LocaleType } from '@valulu/enums'
import dayjs from 'dayjs'
import SkeletonText from '@/components/Skeleton/Text.vue'
import { useAppStore } from '@/stores/app'

defineProps<{
  loading: boolean
  data: SummarizeContent[]
}>()

const appStore = useAppStore()

const localeKey = computed(() => {
  const map: Record<LocaleType, keyof SummarizeContent> = {
    [LocaleType.ZH_CN]: 'chinese',
    [LocaleType.ZH_TW]: 'traditional',
    [LocaleType.EN_US]: 'english',
    [LocaleType.VI_VN]: 'vietnamese'
  }

  return map[appStore.locale]
})

function formateTime(value: number | string) {
  if (!value) return '--:--'
  const time = dayjs(value)
  if (time.isSame(dayjs(), 'day')) {
    return time.format('HH:mm')
  } else if (time.isSame(dayjs(), 'year')) {
    return time.format('MM/DD HH:mm')
  } else {
    return time.format('YYYY/MM/DD')
  }
}
</script>

<template>
  <div v-if="data.length" class="list">
    <t-timeline mode="same">
      <template v-if="!loading">
        <t-timeline-item v-for="(content, index) in data" :key="index">
          <template #label>
            <div class="inline-block text-body-3b color-text-600 p-x-5px bg-bg-200">
              {{ formateTime(content.updateTime) }}
            </div>
          </template>
          <template #content>
            <div v-html="content[localeKey]" />
          </template>
        </t-timeline-item>
      </template>
      <template v-else>
        <t-timeline-item v-for="(content, index) in data" :key="index">
          <div>
            <SkeletonText font="text-caption-1" />
            <SkeletonText font="text-caption-1" />
            <SkeletonText class="w-140px" font="text-caption-1" />
          </div>
        </t-timeline-item>
      </template>
    </t-timeline>
  </div>
  <div v-else class="flex-1 flex items-center justify-center">
    <t-empty />
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.list {
  flex: 1;
  overflow-y: auto;
  .scrollbar();
}
</style>
