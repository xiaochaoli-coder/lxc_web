<script setup lang="ts">
interface Props {
  html: string
}

defineProps<Props>()
</script>

<template>
  <view v-if="html" class="markdown-content">
    <!-- H5 / App 真机使用 v-html，完整支持表格等 GFM 标签 -->
    <!-- eslint-disable-next-line vue/no-v-text-v-html-on-component -->
    <view class="markdown-content__body" v-html="html" />
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.markdown-content {
  width: 100%;
  word-break: break-word;
  overflow-wrap: anywhere;

  &__body {
    width: 100%;
  }

  :deep(h1),
  :deep(h2),
  :deep(h3),
  :deep(h4),
  :deep(h5),
  :deep(h6) {
    color: var(--v-text-950);
    font-weight: 600;
  }

  :deep(h1) {
    .text-body-2b();
    margin: 0 0 16rpx;
  }

  :deep(h2) {
    .text-body-3b();
    margin: 24rpx 0 12rpx;
  }

  :deep(h3),
  :deep(h4),
  :deep(h5),
  :deep(h6) {
    .text-caption-1b();
    margin: 16rpx 0 8rpx;
  }

  :deep(p) {
    .text-caption-1();
    margin: 0 0 12rpx;
    color: var(--v-text-600);
    line-height: 1.6;
  }

  :deep(p:last-child) {
    margin-bottom: 0;
  }

  :deep(ul),
  :deep(ol) {
    .text-caption-1();
    margin: 0 0 12rpx;
    padding-left: 32rpx;
    color: var(--v-text-600);
  }

  :deep(li) {
    margin: 6rpx 0;
    line-height: 1.6;
  }

  :deep(strong),
  :deep(b) {
    color: var(--v-text-950);
    font-weight: 600;
  }

  :deep(a) {
    color: var(--v-text-brand-1);
    text-decoration: none;
  }

  :deep(hr) {
    margin: 16rpx 0;
    border: none;
    border-top: 1rpx solid var(--v-border-200);
  }

  :deep(blockquote) {
    .text-caption-1();
    margin: 12rpx 0;
    padding: 12rpx 16rpx;
    border-left: 4rpx solid var(--v-border-brand-1);
    background: var(--v-bg-brand-1-light);
    color: var(--v-text-600);
  }

  :deep(code) {
    .text-caption-2();
    padding: 2rpx 8rpx;
    border-radius: 4rpx;
    background: var(--v-bg-100);
    color: var(--v-text-800);
  }

  :deep(pre) {
    max-width: 100%;
    margin: 12rpx 0;
    padding: 16rpx;
    overflow-x: auto;
    border-radius: 8rpx;
    background: var(--v-bg-100);
  }

  :deep(pre code) {
    padding: 0;
    background: transparent;
  }

  :deep(table) {
    width: 100%;
    margin: 12rpx 0 16rpx;
    border-collapse: collapse;
    table-layout: fixed;
  }

  :deep(th),
  :deep(td) {
    .text-caption-2();
    padding: 12rpx 8rpx;
    border: 1rpx solid var(--v-border-200);
    color: var(--v-text-600);
    vertical-align: top;
    word-break: break-word;
  }

  :deep(thead th) {
    .text-caption-2b();
    background: var(--v-bg-100);
    color: var(--v-text-950);
  }

  :deep(img) {
    max-width: 100%;
    vertical-align: top;
  }
}
</style>
