<script setup lang="ts">
import { api_setAiMessageChannelConfig } from '@valulu/api/aicoin'
import { MessagePlugin } from 'tdesign-vue-next'
import { useMessageType } from '../useMessageType'
import SignalTypeTags from './AiAlertChannelCard/SignalTypeTags.vue'

const emit = defineEmits<{
  success: []
}>()
const { getSignalRows } = useMessageType()
const dialogVisible = ref<boolean>(false)
const messageList = ref<any[]>([])
const selectedList = ref<any[]>([])
const loading = ref<boolean>(false)
function open(list: any[]) {
  dialogVisible.value = true
  selectedList.value = JSON.parse(JSON.stringify(list))
  messageList.value = list.map(item => getSignalRows(item))
}
const canSave = computed(() => {
  return selectedList.value.some(item => item.isEnabled)
})
function close() {
  dialogVisible.value = false
}
function handleTagClick(item: any) {
  const clickItem = selectedList.value.find(selectItem => selectItem.userMessageType === item.value)
  if (clickItem) {
    clickItem.isEnabled = !clickItem.isEnabled
  }
}
async function handleSave() {
  loading.value = true
  try {
    await api_setAiMessageChannelConfig(selectedList.value)
    emit('success')
    MessagePlugin.success($t('message.saveSuccess'))
    close()
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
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
    :header="$t('monitor.messageSelect')"
    close-on-overlay-click
    close-on-esc-keydown
    width="420px"
  >
    <div class="message-select__body">
      <SignalTypeTags :items="messageList" :max-rows="7" :selected-list="selectedList.filter(item => item.isEnabled).map(item => item.userMessageType)" @tag-click="handleTagClick" />
    </div>
    <template #footer>
      <t-button theme="default" @click="close">
        {{ $t('common.cancel') }}
      </t-button>
      <t-button theme="primary" :disabled="loading" @click="handleSave">
        {{ $t('common.save') }}
      </t-button>
    </template>
  </t-dialog>
</template>

<style scoped lang="less">
</style>
