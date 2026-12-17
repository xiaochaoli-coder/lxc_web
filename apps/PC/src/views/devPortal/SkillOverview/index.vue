<script setup lang="ts">
import OverviewEnUS from '@markdown/SkillOverview/en-US.md'
import OverviewViVN from '@markdown/SkillOverview/vi-VN.md'
import OverviewZhCN from '@markdown/SkillOverview/zh-CN.md'
import OverviewZhTW from '@markdown/SkillOverview/zh-TW.md'
import MarkdownDocViewer from '@/components/MarkdownDocViewer'

const modules = {
  'en-US': OverviewEnUS,
  'vi-VN': OverviewViVN,
  'zh-CN': OverviewZhCN,
  'zh-TW': OverviewZhTW
}
</script>

<template>
  <MarkdownDocViewer :modules="modules" />
</template>
