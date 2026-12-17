<script setup lang="ts">
import { renderMarkdownToHtml } from '@/utils/markdown'

interface Props {
  markdown: string
  streaming?: boolean
}

interface RichTextNode {
  name?: string
  attrs?: Record<string, string | undefined>
}

interface RichTextItemClickEvent {
  detail?: {
    node?: RichTextNode
  }
}

const props = defineProps<Props>()

const html = computed(() => renderMarkdownToHtml(props.markdown))

const hasContent = computed(() => Boolean(props.markdown.trim()))

function handleItemClick(event: RichTextItemClickEvent) {
  const node = event.detail?.node
  if (node?.name !== 'img')
    return
  const src = node.attrs?.src?.trim()
  if (!src)
    return
  uni.previewImage({
    urls: [src],
    current: src
  })
}
</script>

<template>
  <view v-if="hasContent || streaming" class="vc-md-bubble">
    <rich-text
      v-if="hasContent"
      :nodes="html"
      @itemclick="handleItemClick"
    />
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.vc-md-bubble {
  .text-caption-1();
  color: var(--v-text-800);
  word-break: break-word;
  overflow-wrap: anywhere;

  :deep(h1) {
    .text-body-3b();
    margin: 0 0 8rpx;
    color: var(--v-text-900);
  }

  :deep(h2),
  :deep(h3) {
    .text-caption-1b();
    margin: 8rpx 0;
    color: var(--v-text-900);
  }

  :deep(h4),
  :deep(h5),
  :deep(h6) {
    .text-caption-2b();
    margin: 8rpx 0;
    color: var(--v-text-800);
  }

  :deep(p) {
    .text-caption-1();
    margin: 0 0 8rpx;
    color: var(--v-text-800);
  }

  :deep(p:last-child) {
    margin-bottom: 0;
  }

  :deep(ul),
  :deep(ol) {
    .text-caption-1();
    margin: 0 0 8rpx;
    padding-left: 32rpx;
    color: var(--v-text-800);
  }

  :deep(li) {
    margin: 4rpx 0;
  }

  :deep(strong),
  :deep(b) {
    font-weight: 600;
  }

  :deep(a) {
    color: var(--v-text-brand-1);
    text-decoration: none;
  }

  :deep(hr) {
    margin: 12rpx 0;
    border: none;
    border-top: 1px solid var(--v-border-200);
  }

  :deep(blockquote) {
    .text-caption-1();
    margin: 8rpx 0;
    padding: 8rpx 12rpx;
    border-left: 4rpx solid var(--v-border-brand-1);
    background: var(--v-bg-50);
    color: var(--v-text-600);
  }

  :deep(code) {
    .text-caption-2();
    padding: 2rpx 8rpx;
    border-radius: 4rpx;
    background: var(--v-bg-50);
    color: var(--v-text-800);
  }

  :deep(pre) {
    max-width: 100%;
    margin: 8rpx 0;
    padding: 12rpx;
    overflow-x: auto;
    border-radius: 8rpx;
    background: var(--v-bg-50);
  }

  :deep(pre code) {
    padding: 0;
    background: transparent;
    line-height: 32rpx;
  }

  :deep(img) {
    max-width: 100%;
    vertical-align: top;
  }
}
</style>
