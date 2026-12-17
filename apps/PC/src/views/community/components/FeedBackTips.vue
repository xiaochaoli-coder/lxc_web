<script setup lang="ts">
import type { DynamicMarkdownStrategyMap } from '@/utils/dynamicMarkdown'
import DocEnUS from '@markdown/FeedBack/en-US.md?raw'
import DocViVN from '@markdown/FeedBack/vi-VN.md?raw'
import DocZhCN from '@markdown/FeedBack/zh-CN.md?raw'
import DocZhTW from '@markdown/FeedBack/zh-TW.md?raw'
import { api_getCommunityFeedbackRewardConfig } from '@valulu/api/community'
import { useAppStore } from '@/stores/app'
import { sanitizeCommunityHtml } from '@/utils/communitySecurity'
import { buildDynamicMarkdownChunks } from '@/utils/dynamicMarkdown'

const config = ref<any>(null)
async function initConfig() {
  try {
    const res = await api_getCommunityFeedbackRewardConfig()
    config.value = res
  } catch (error) {
    console.error(error)
  }
}
onMounted(() => {
  initConfig()
})
const appStore = useAppStore()
const markdownModules: Record<string, string> = {
  'en-US': DocEnUS,
  'vi-VN': DocViVN,
  'zh-CN': DocZhCN,
  'zh-TW': DocZhTW
}
const S_CONFIG = computed(() => config.value?.rankRewardDays?.S ?? {})
const A_CONFIG = computed(() => config.value?.rankRewardDays?.A ?? {})
const B_CONFIG = computed(() => config.value?.rankRewardDays?.B ?? {})
const C_CONFIG = computed(() => config.value?.rankRewardDays?.C ?? {})
const strategyMap = computed<DynamicMarkdownStrategyMap>(() => ({
  SSVIP: () => S_CONFIG.value?.svipDays ?? 0,
  SVIP: () => S_CONFIG.value?.vipDays ?? 0,
  ASVIP: () => A_CONFIG.value?.svipDays ?? 0,
  AVIP: () => A_CONFIG.value?.vipDays ?? 0,
  BSVIP: () => B_CONFIG.value?.svipDays ?? 0,
  BVIP: () => B_CONFIG.value?.vipDays ?? 0,
  CSVIP: () => C_CONFIG.value?.svipDays ?? 0,
  CVIP: () => C_CONFIG.value?.vipDays ?? 0
}))

const markdownChunks = computed(() => {
  const chunks = buildDynamicMarkdownChunks(markdownModules[appStore.locale], strategyMap.value)
  return chunks.map(chunk => {
    if (chunk.type !== 'html') return chunk
    return {
      ...chunk,
      html: sanitizeCommunityHtml(chunk.html, 'product-markdown')
    }
  })
})
</script>

<template>
  <div class="feedback-tips-wrapper markdown-doc-viewer-md markdown-body mb-16px pt-16px">
    <template v-for="(chunk, index) in markdownChunks" :key="index">
      <div v-if="chunk.type === 'html'" class="dynamic-markdown-html" v-html="chunk.html" />
      <component :is="chunk.component" v-else v-bind="chunk.props" />
    </template>
  </div>
</template>

<style scoped lang="less">
.feedback-tips-wrapper {
  min-height: 0;
  border: 1px solid var(--v-border-200);
  padding: 16px;

  :deep(.feedback-inline-message) {
    margin: 12px 0;
    color: var(--v-text-secondary);
    font-size: 12px;
    line-height: 20px;
  }

  :deep(.markdown-doc-viewer-page) {
    min-height: 0;
  }
}
</style>

<style lang="less">
@import '../styles/markdown-content.less';
</style>
