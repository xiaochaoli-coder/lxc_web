<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'

const appStore = useAppStore()
</script>

<template>
  <t-alert theme="warning" close-btn>
    <template #icon>
      <div class="w-20px h-20px mr-8px" />
    </template>
    <template #message>
      <div class="flex flex-items-center gap-8px">
        <SvgIcon
          class="line-height-0"
          icon="WarningTriangle"
          size="20"
          :color="appStore.semanticColor.state.warning['500']"
          :fixed-color="false"
        />
        <span class="text-caption-1b">{{ $t('layout.tip') }}</span>
      </div>
    </template>
  </t-alert>
</template>

<style scoped lang="less">

</style>
