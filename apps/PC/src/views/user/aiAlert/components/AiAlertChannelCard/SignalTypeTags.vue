<script setup lang="ts">
import type { AiAlertChannelTagItem } from './types'
import { useVisibleInlineItems } from './useVisibleInlineItems'

interface Props {
  items: AiAlertChannelTagItem[]
  selectedList?: any[]
  maxRows?: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  tagClick: [item: AiAlertChannelTagItem]
}>()

const tagsAreaRef = useTemplateRef<HTMLDivElement>('tagsArea')
const hideRef = useTemplateRef<HTMLDivElement>('hide')
const itemsRef = computed(() => props.items)

const { visibleItems } = useVisibleInlineItems({
  items: itemsRef,
  containerRef: tagsAreaRef,
  hideRef,
  maxRows: props.maxRows ?? 7
})

function handleTagClick(item: AiAlertChannelTagItem) {
  emit('tagClick', item)
}
</script>

<template>
  <div ref="tagsArea" class="signal-type-tags">
    <div ref="hide" class="signal-type-tags__hide">
      <button
        v-for="(item, index) in props.items"
        :key="`${item.value}-${index}`"
        type="button"
        class="signal-type-tags__tag"
      >
        {{ item.label }}
      </button>
    </div>
    <div class="signal-type-tags__visible" :style="{ maxHeight: `calc(@tag-height * ${props.maxRows ?? 7} + @tag-gap)` }">
      <button
        v-for="(item, index) in visibleItems"
        :key="`${item.value}-${index}`"
        type="button"
        class="signal-type-tags__tag"
        :class="{ active: props.selectedList?.includes(item.value) }"
        @click="handleTagClick(item)"
      >
        {{ item.label }}
      </button>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

@tag-height: 24px;
@tag-gap: 4px;

.signal-type-tags {
  position: relative;
  min-width: 0;
  overflow: hidden;

  &__hide {
    position: absolute;
    display: flex;
    gap: @tag-gap;
    opacity: 0;
    pointer-events: none;
    white-space: nowrap;
  }

  &__visible {
    display: flex;
    flex-wrap: wrap;
    gap: @tag-gap;
    overflow: hidden;
  }

  &__tag {
    flex-shrink: 0;
    height: @tag-height;
    padding: 0 8px;
    border: 1px solid var(--v-border-200);
    background: var(--v-bg-000);
    color: var(--v-text-950);
    cursor: pointer;
    transition: background-color 0.2s ease;
    .text-caption-2();

    &:hover {
      background: var(--v-bg-50);
    }
    &.active {
      background: var(--v-alpha-primary);
      border-color: var(--v-bg-brand-1);
      color: var(--v-text-brand-1);
    }
  }
}
</style>
