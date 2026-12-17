<script setup lang="ts">
import type { Mode, SessionType } from '../types'
import ModeTag from './ModeTag.vue'

interface Props {
  title: string
  mode: Mode | null
  sessionType?: SessionType | null
}

defineProps<Props>()
</script>

<template>
  <div class="header">
    <div class="main-column-content header-content">
      <div class="header-info">
        <span class="title">{{ title }}</span>
        <ModeTag v-if="mode" :mode="mode" :session-type="sessionType" active />
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';
@import './mainColumnContent.less';

.header {
  flex-shrink: 0;
  width: 100%;
  border-bottom: 1px solid var(--v-border-200);
  background: var(--v-bg-dialog-000);
}

.header-content {
  min-height: 52px;
  padding: 12px 20px;
  display: flex;
  align-items: center;
}

.title {
  .text-body-2b();
  color: var(--v-text-900);
  display: block;
  line-height: 1.4;
}

:deep(.mode-tag) {
  margin-top: 4px;
}
</style>
