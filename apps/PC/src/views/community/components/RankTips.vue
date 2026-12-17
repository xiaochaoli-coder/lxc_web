<script setup lang="tsx">
import type { DynamicMarkdownStrategyMap } from '@/utils/dynamicMarkdown'
import DocEnUS from '@markdown/Community/en-US.md?raw'
import DocViVN from '@markdown/Community/vi-VN.md?raw'
import DocZhCN from '@markdown/Community/zh-CN.md?raw'
import DocZhTW from '@markdown/Community/zh-TW.md?raw'
import { api_getCommunityRankingRewardConfig } from '@valulu/api/community'
import { StorageKeyType } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { sanitizeCommunityHtml } from '@/utils/communitySecurity'
import { buildDynamicMarkdownChunks } from '@/utils/dynamicMarkdown'
import { VLocalStorage } from '@/utils/storage'

const appStore = useAppStore()
const markdownModules: Record<string, string> = {
  'en-US': DocEnUS,
  'vi-VN': DocViVN,
  'zh-CN': DocZhCN,
  'zh-TW': DocZhTW
}
const visible = ref(false)
const config = ref<any>(null)
async function initConfig() {
  try {
    const res = await api_getCommunityRankingRewardConfig()
    config.value = res
  } catch (error) {
    console.error(error)
  }
}
function open() {
  visible.value = true
}
function handleClose() {
  visible.value = false
  if (VLocalStorage.get(StorageKeyType.RANK_TIP_VISIBLE)) return
  VLocalStorage.set(StorageKeyType.RANK_TIP_VISIBLE, true)
}
const weekConfig = computed(() => config.value?.weekConfig?.rankRewardDays ?? {})
const monthConfig = computed(() => config.value?.monthConfig?.rankRewardDays ?? {})
const quarterConfig = computed(() => config.value?.quarterConfig?.rankRewardDays ?? {})
const strategyMap = computed<DynamicMarkdownStrategyMap>(() => ({
  WEEK_FIRST_SVIP: () => weekConfig.value?.[1]?.svipDays ?? 0,
  WEEK_FIRST_VIP: () => weekConfig.value?.[1]?.vipDays ?? 0,
  WEEK_SECOND_SVIP: () => weekConfig.value?.[2]?.svipDays ?? 0,
  WEEK_SECOND_VIP: () => weekConfig.value?.[2]?.vipDays ?? 0,
  WEEK_THIRD_SVIP: () => weekConfig.value?.[3]?.svipDays ?? 0,
  WEEK_THIRD_VIP: () => weekConfig.value?.[3]?.vipDays ?? 0,
  MONTH_FIRST_SVIP: () => monthConfig.value?.[1]?.svipDays ?? 0,
  MONTH_FIRST_VIP: () => monthConfig.value?.[1]?.vipDays ?? 0,
  MONTH_SECOND_SVIP: () => monthConfig.value?.[2]?.svipDays ?? 0,
  MONTH_SECOND_VIP: () => monthConfig.value?.[2]?.vipDays ?? 0,
  MONTH_THIRD_SVIP: () => monthConfig.value?.[3]?.svipDays ?? 0,
  MONTH_THIRD_VIP: () => monthConfig.value?.[3]?.vipDays ?? 0,
  QUARTER_FIRST_SVIP: () => quarterConfig.value?.[1]?.svipDays ?? 0,
  QUARTER_FIRST_VIP: () => quarterConfig.value?.[1]?.vipDays ?? 0,
  QUARTER_SECOND_SVIP: () => quarterConfig.value?.[2]?.svipDays ?? 0,
  QUARTER_SECOND_VIP: () => quarterConfig.value?.[2]?.vipDays ?? 0,
  QUARTER_THIRD_SVIP: () => quarterConfig.value?.[3]?.svipDays ?? 0,
  QUARTER_THIRD_VIP: () => quarterConfig.value?.[3]?.vipDays ?? 0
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

watch(() => visible.value, (newVal: boolean) => {
  if (newVal) initConfig()
}, { immediate: true })
defineExpose({
  open
})
</script>

<template>
  <div class="rank-tips flex items-center justify-center cursor-pointer text-caption-1 color-text-brand-1" @click="visible = true">
    {{ $t('community.rankTips') }}
  </div>
  <t-dialog v-model:visible="visible" :header="$t('community.rankTips')" width="880" :top="100" @confirm="handleClose" @close="handleClose">
    <div class="rank-tips-content markdown-doc-viewer-md markdown-body">
      <template v-for="(chunk, index) in markdownChunks" :key="index">
        <div v-if="chunk.type === 'html'" class="dynamic-markdown-html" v-html="chunk.html" />
        <component :is="chunk.component" v-else v-bind="chunk.props" />
      </template>
    </div>
    <template #footer>
      <t-button theme="primary" @click="handleClose">
        {{ $t('common.confirm') }}
      </t-button>
    </template>
  </t-dialog>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';
.rank-tips-content {
  max-height: 65vh;
  .scrollbar();

  :deep(table) {
    width: 100%;
    table-layout: fixed;
    border-collapse: collapse;
    margin: 12px 0;
  }

  :deep(th),
  :deep(td) {
    border: 1px solid var(--v-bg-150);
    padding: 12px;
    line-height: 20px;
    text-align: left;
    vertical-align: top;
    white-space: normal;
    word-break: break-word;
    overflow-wrap: anywhere;
  }

  :deep(th) {
    background: var(--v-bg-100);
  }

  :deep(th:first-child),
  :deep(td:first-child) {
    width: 72px;
    white-space: nowrap;
  }
}
</style>

<style lang="less">
@import '@/components/MarkdownDocViewer/markdown-content.less';
</style>
