<script setup lang="ts">
import { ChatMarkdownBubble } from '@/components/ChatMarkdownBubble'
import ScrollView from '@/components/ScrollView'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'

const visible = ref(false)

const title = ref('')

const markdown = ref('')

const appStore = useAppStore()

function open(markdownText?: string, titleText?: string) {
  if (markdownText !== undefined) {
    markdown.value = markdownText
  }
  if (titleText) {
    title.value = titleText
  }
  visible.value = true
}

function close() {
  visible.value = false
}

defineExpose({
  open,
  close
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="title || $t('common.details')"
    :cancel-btn="null"
    width="640"
    destroy-on-close
    @confirm="close"
    @close="close"
  >
    <template #closeBtn>
      <SvgIcon icon="Delete1" size="24" :color="appStore.semanticColor.icon['950']" />
    </template>

    <ScrollView class="markdown-dialog-body">
      <ChatMarkdownBubble v-if="markdown.trim()" :markdown="markdown" />
    </ScrollView>

    <template #footer>
      <t-button theme="primary" @click="close">
        {{ $t('common.confirm') }}
      </t-button>
    </template>
  </t-dialog>
</template>

<style scoped lang="less">
.markdown-dialog-body {
  max-height: min(480px, 70vh);
  overflow-x: hidden;
  overflow-y: auto;
  padding-right: 4px;
  margin-right: -4px;
  color: var(--v-text-500);

  :deep(.chat-md-bubble table) {
    width: 100%;
    border-collapse: collapse;
    margin: 6px 0;
    border: 1px solid var(--v-border-200);
  }

  :deep(.chat-md-bubble th),
  :deep(.chat-md-bubble td) {
    border: 1px solid var(--v-border-200);
    padding: 6px 8px;
    text-align: left;
    vertical-align: top;
  }
}
</style>
