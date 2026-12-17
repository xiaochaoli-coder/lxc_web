<script setup lang="ts">
import { renderMarkdownToHtml } from '@/utils/markdownBubble'

interface Props {
  /** Markdown 源码（空白视为无内容，不渲染根节点） */
  markdown: string
}

const props = defineProps<Props>()

const html = computed(() => renderMarkdownToHtml(props.markdown.trim()))

const hasContent = computed(() => Boolean(props.markdown.trim()))
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -->
  <div v-if="hasContent" class="chat-md-bubble" v-html="html" />
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.chat-md-bubble {
  word-break: break-word;
  overflow-wrap: anywhere;

  :deep(h1) {
    .text-body-3b();
    line-height: 22px;
    margin: 0 0 8px;
    color: var(--v-text-900);

    &:first-child {
      margin-top: 0;
    }
  }

  :deep(h2) {
    .text-caption-1b();
    line-height: 22px;
    margin: 10px 0 6px;
    color: var(--v-text-900);

    &:first-child {
      margin-top: 0;
    }
  }

  :deep(h3) {
    .text-caption-1b();
    line-height: 22px;
    margin: 8px 0 4px;
    color: var(--v-text-900);

    &:first-child {
      margin-top: 0;
    }
  }

  :deep(h4),
  :deep(h5),
  :deep(h6) {
    .text-caption-2b();
    line-height: 18px;
    margin: 6px 0 4px;
    color: var(--v-text-800);

    &:first-child {
      margin-top: 0;
    }
  }

  :deep(p) {
    .text-caption-1();
    line-height: 22px;
    margin: 0 0 6px;

    &:last-child {
      margin-bottom: 0;
    }
  }

  :deep(ul),
  :deep(ol) {
    .text-caption-1();
    line-height: 22px;
    margin: 0 0 6px;
    padding-left: 1.15em;
  }

  :deep(li) {
    margin: 2px 0;
  }

  :deep(strong),
  :deep(b) {
    font-weight: 600;
  }

  :deep(a) {
    color: var(--v-text-brand-1);
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }

  :deep(hr) {
    margin: 8px 0;
    border: none;
    border-top: 1px solid var(--v-border-200);
  }

  :deep(blockquote) {
    .text-caption-1();
    line-height: 22px;
    margin: 6px 0;
    padding: 6px 10px;
    border-left: 3px solid var(--v-border-brand-1);
    background: var(--v-bg-50);
    color: var(--v-text-600);
  }

  :deep(code) {
    .text-caption-2();
    font-family: ui-monospace, 'Cascadia Code', 'Source Code Pro', Menlo, Consolas, monospace;
    padding: 1px 4px;
    border-radius: 4px;
    background: var(--v-bg-150);
    color: var(--v-text-800);
  }

  :deep(pre) {
    max-width: 100%;
    margin: 6px 0;
    padding: 8px 10px;
    overflow-x: auto;
    border-radius: 6px;
    background: var(--v-bg-150);
  }

  :deep(pre code) {
    padding: 0;
    background: transparent;
    .text-caption-2();
    line-height: 18px;
  }
}
</style>
