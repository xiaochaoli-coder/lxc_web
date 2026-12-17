<script setup lang="ts">
import { SkeletonText } from '@/components/Skeleton'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'

interface Props {
  questions: readonly string[]
  /** 请求推荐接口过程中展示骨架（与 `text-caption-1` 行高一致） */
  loading?: boolean
  /** 骨架条数 */
  skeletonRows?: number
  /** `message`：对话内推荐区；`landing`：起始页纵向铺满主列 */
  presentation?: 'message' | 'landing'
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  skeletonRows: 3,
  presentation: 'message'
})

const emit = defineEmits<{
  select: [question: string]
}>()

const appStore = useAppStore()

const skeletonWidths = ['w-220px', 'w-180px', 'w-240px', 'w-160px'] as const

function handleSelect(text: string) {
  emit('select', text)
}
</script>

<template>
  <div
    v-if="props.loading || props.questions.length"
    class="ai-chat-recommend-questions"
    :class="props.presentation === 'landing' && 'ai-chat-recommend-questions--landing'"
  >
    <div class="ai-chat-recommend-questions__inner">
      <div class="quick-label">
        {{ $t('aiChatDialog.recommendSectionTitle') }}
      </div>
      <template v-if="props.loading">
        <div
          v-for="index in Number(props.skeletonRows)"
          :key="`sk-${index}`"
          class="quick-item skeleton-item"
        >
          <SkeletonText
            :class="skeletonWidths[(index - 1) % skeletonWidths.length]"
            font="text-caption-1"
          />
        </div>
      </template>
      <template v-else>
        <div
          v-for="(item, index) in props.questions"
          :key="index"
          class="quick-item"
          role="button"
          tabindex="0"
          @click="handleSelect(item)"
          @keydown.enter.prevent="handleSelect(item)"
        >
          <span class="quick-text">{{ item }}</span>
          <span class="quick-item__arrow" aria-hidden="true">
            <!-- svgLibrary：TaillessLineArrowRight1；SvgIcon 需实色值，var() 在 data URL 内不生效 -->
            <SvgIcon
              icon="TaillessLineArrowRight1"
              :size="14"
              :color="appStore.semanticColor.icon['500']"
            />
          </span>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';
@import '@/styles/mixin';

.ai-chat-recommend-questions {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  margin-top: 24px;
  margin-bottom: 8px;

  &__inner {
    display: flex;
    flex-direction: column;
    gap: 8px;
    flex: 1;
    min-width: 0;
    max-width: 80%;
  }

  &--landing {
    flex-direction: column;
    align-items: stretch;
    margin-top: 0;
    margin-bottom: 0;

    .ai-chat-recommend-questions__inner {
      max-width: 100%;
    }

    .quick-label {
      color: var(--v-text-600);
    }

    .quick-item {
      max-width: none !important;
    }
  }

  .quick-label {
    .text-caption-1();
    color: var(--v-text-500);
  }

  .quick-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    box-sizing: border-box;
    width: 100%;
    padding: 10px 12px;
    border: none;
    border-radius: 8px;
    background: var(--v-bg-100);
    cursor: pointer;
    transition:
      background-color 0.2s,
      box-shadow 0.2s;

    &:hover {
      background: var(--v-alpha-primary);
    }

    .quick-text {
      flex: 1;
      min-width: 0;
      .text-caption-1();
      line-height: 22px;
      color: var(--v-text-800);
    }

    &__arrow {
      display: flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
    }

    &.skeleton-item {
      cursor: default;
      pointer-events: none;
    }
  }
}
</style>
