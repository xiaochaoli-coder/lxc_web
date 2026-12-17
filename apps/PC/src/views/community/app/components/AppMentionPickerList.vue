<script setup lang="ts">
import type { AppMentionFeedItem, AppMentionType } from '../composables/useAppMentionPicker'
import { SkeletonCircle, SkeletonParagraph, SkeletonText } from '@/components/Skeleton'

defineOptions({
  name: 'AppMentionPickerList'
})

const props = withDefaults(defineProps<{
  visible: boolean
  loading?: boolean
  mentionType?: AppMentionType | null
  items: AppMentionFeedItem[]
  renderItemHtml: (item: AppMentionFeedItem) => string
}>(), {
  loading: false,
  mentionType: null
})

const emit = defineEmits<{
  select: [item: AppMentionFeedItem]
}>()

const SKELETON_COUNT = 5
</script>

<template>
  <div v-show="props.visible" class="app-mention-picker">
    <template v-if="props.loading">
      <div
        v-for="index in SKELETON_COUNT"
        :key="index"
        class="app-mention-picker__skeleton"
        :class="props.mentionType === 'topic'
          ? 'app-mention-picker__skeleton--topic'
          : 'app-mention-picker__skeleton--coin'"
      >
        <template v-if="props.mentionType === 'topic'">
          <SkeletonText class="app-mention-picker__skeleton-name" font="text-body-3" />
          <SkeletonText class="app-mention-picker__skeleton-heat" font="text-body-3" />
        </template>
        <template v-else>
          <div class="app-mention-picker__skeleton-left">
            <SkeletonCircle size="28" />
            <div class="app-mention-picker__skeleton-info">
              <SkeletonParagraph class="app-mention-picker__skeleton-sub" font="text-body-3" :row="2" />
            </div>
          </div>
          <SkeletonText class="app-mention-picker__skeleton-cap" font="text-body-3" />
        </template>
      </div>
    </template>
    <template v-else>
      <div
        v-for="item in props.items"
        :key="item.id"
        class="app-mention-picker__item"
        @click="emit('select', item)"
        v-html="props.renderItemHtml(item)"
      />
    </template>
  </div>
</template>

<style scoped lang="less">
.app-mention-picker {
  height: 100%;
  overflow-y: auto;
  padding: 12px 16px;

  &__item {
    cursor: pointer;

    :deep(.app-coin-mention-item),
    :deep(.app-topic-mention-item) {
      width: 100%;
    }
  }

  &__skeleton {
    display: flex;
    align-items: center;
    justify-content: space-between;

    &--coin {
      margin-bottom: 12px;
      gap: 0;
    }

    &--topic {
      margin-bottom: 4px;
      padding: 8px 0;
      gap: 24px;
    }
  }

  &__skeleton-left {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    flex: 1;
  }

  &__skeleton-info {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    min-width: 0;
    flex: 1;
  }

  &__skeleton-sub {
    width: 72px;
  }

  &__skeleton-cap {
    width: 48px;
    flex-shrink: 0;
  }

  &__skeleton-name {
    width: 120px;
    max-width: 175px;
    flex: 1;
    min-width: 0;
  }

  &__skeleton-heat {
    width: 40px;
    flex-shrink: 0;
  }
}
</style>
