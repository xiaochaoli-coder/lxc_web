<script setup lang="ts">
import DocEnUS from '@markdown/MonitorSkillOverview/en-US.md'
import DocViVN from '@markdown/MonitorSkillOverview/vi-VN.md'
import DocZhCN from '@markdown/MonitorSkillOverview/zh-CN.md'
import DocZhTW from '@markdown/MonitorSkillOverview/zh-TW.md'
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
