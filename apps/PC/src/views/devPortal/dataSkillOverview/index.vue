<script setup lang="ts">
import DocEnUS from '@markdown/DataSkillOverview/en-US.md'
import DocViVN from '@markdown/DataSkillOverview/vi-VN.md'
import DocZhCN from '@markdown/DataSkillOverview/zh-CN.md'
import DocZhTW from '@markdown/DataSkillOverview/zh-TW.md'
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
