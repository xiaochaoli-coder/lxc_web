<script setup lang="ts">
import { api_getMaintenanceNotices } from '@valulu/api/system'
import { useRequest } from 'alova/client'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'

const { data, send } = useRequest(api_getMaintenanceNotices)

const interval = setInterval(send, 10 * 60 * 1000)

onUnmounted(() => {
  clearInterval(interval)
})

const appStore = useAppStore()
</script>

<template>
  <div v-if="data" class="alert">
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
          <span class="text-caption-1b">{{ $t('layout.warningAlert') }}</span>
        </div>
      </template>
    </t-alert>
  </div>
</template>

<style scoped lang="less">
.alert {
  :deep(.t-alert) {
    position: fixed;
    width: fit-content;
    max-width: 1400px;
    top: calc(64px + 8px);
    left: 50%;
    transform: translateX(-50%);
    z-index: 40;
  }
}
</style>
