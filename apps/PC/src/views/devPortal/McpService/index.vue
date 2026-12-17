<script setup lang="ts">
import DocEnUS from '@markdown/MCP/en-US.md'
import DocViVN from '@markdown/MCP/vi-VN.md'
import DocZhCN from '@markdown/MCP/zh-CN.md'
import DocZhTW from '@markdown/MCP/zh-TW.md'
import MarkdownDocViewer from '@/components/MarkdownDocViewer'

const modules = {
  'en-US': DocEnUS,
  'vi-VN': DocViVN,
  'zh-CN': DocZhCN,
  'zh-TW': DocZhTW
}
</script>

<template>
  <MarkdownDocViewer :modules="modules" />
</template>
