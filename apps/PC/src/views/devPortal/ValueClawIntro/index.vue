<script setup lang="ts">
import DocEnUS from '@markdown/ValueClaw/en-US.md'
import DocViVN from '@markdown/ValueClaw/vi-VN.md'
import DocZhCN from '@markdown/ValueClaw/zh-CN.md'
import DocZhTW from '@markdown/ValueClaw/zh-TW.md'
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
