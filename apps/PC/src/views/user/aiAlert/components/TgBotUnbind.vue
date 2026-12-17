<script setup lang="ts">
import { api_unbindTgBotBindByMessageType } from '@valulu/api/tgBot'
import { TgMessageType } from '@valulu/enums'
import { MessagePlugin } from 'tdesign-vue-next'

const emit = defineEmits<{
  (e: 'success'): void
}>()
const dialogVisible = ref<boolean>(false)
const messageType = ref<number>(0)
function open(type: number) {
  dialogVisible.value = true
  messageType.value = type
}
const messageTypeText = computed(() => {
  switch (messageType.value) {
    case TgMessageType.CHANCE:
      return $t('monitor.aiOpportunityMonitoring')
    case TgMessageType.RISK:
      return $t('monitor.aiRiskMonitoring')
    case TgMessageType.FUNDS:
      return $t('monitor.aiAlertMonitoring')
    case TgMessageType.MARKET_ANALYSIS:
      return $t('monitor.aiMarketAnalysis')
  }
  return ''
})
function close() {
  dialogVisible.value = false
}
async function handleSave() {
  try {
    await api_unbindTgBotBindByMessageType({ messageType: messageType.value as number })
    MessagePlugin.success($t('monitor.tgBotUnbindSuccess'))
    close()
    emit('success')
  } catch (error) {
    console.error(error)
  }
}
defineExpose({
  open,
  close
})
</script>

<template>
  <t-dialog
    v-model:visible="dialogVisible"
    :header="$t('monitor.tgBotUnbind')"
    close-on-overlay-click
    close-on-esc-keydown
    width="430px"
  >
    <div class="pt-12px">
      <p class="text-body-3 color-text-950 mb-8px">
        {{ $t('monitor.tgBotUnbindTips', { messageType: messageTypeText }) }}
      </p>
    </div>
    <template #footer>
      <t-button theme="default" @click="close">
        {{ $t('common.cancel') }}
      </t-button>
      <t-button theme="primary" @click="handleSave">
        {{ $t('monitor.tgBotUnbindBtn') }}
      </t-button>
    </template>
  </t-dialog>
</template>

<style scoped lang="less">
.t-tabs {
  background-color: var(--v-bg-dialog-000);
  width: 100% !important;
}
</style>
