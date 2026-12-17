<script setup lang="ts">
import { $t } from '@/utils'
</script>

<template>
  <div class="unlock">
    <div class="text-headline-2 color-text-950 text-center">
      {{ $t('home.starts') }}
    </div>
    <t-button style="margin-top: 32px;">
      {{ $t('home.unlock') }}
    </t-button>
  </div>
</template>

<style scoped lang="less">
.unlock {
  padding: 64px 0;
  height: 320px;
  background: linear-gradient(to top, var(--v-bg-brand-1-light) 0%, var(--v-bg-brand-1) 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
</style>
