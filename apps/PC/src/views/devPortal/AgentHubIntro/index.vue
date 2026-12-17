<script setup lang="ts">
import DocEnUS from '@markdown/AgentHub/en-US.md'
import DocViVN from '@markdown/AgentHub/vi-VN.md'
import DocZhCN from '@markdown/AgentHub/zh-CN.md'
import DocZhTW from '@markdown/AgentHub/zh-TW.md'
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
