<script setup lang="ts">
import { api_editTgBotBind } from '@valulu/api/tgBot'
import { MessagePlugin } from 'tdesign-vue-next'

const emit = defineEmits<{
  (e: 'success'): void
}>()
const dialogVisible = ref<boolean>(false)
const botName = ref<string>('')
const botId = ref<string>('')
function open(name: string, id: string) {
  dialogVisible.value = true
  botName.value = name
  botId.value = id
}

function close() {
  dialogVisible.value = false
}
async function handleSave() {
  try {
    await api_editTgBotBind({ botId: botId.value, newName: botName.value })
    MessagePlugin.success($t('common.saveSuccess'))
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
    :header="$t('user.editTgBot')"
    close-on-overlay-click
    close-on-esc-keydown
    width="430px"
  >
    <div class="pt-12px">
      <p class="text-body-3 color-text-950 mb-8px">
        {{ $t('user.botName') }}
      </p>
      <t-input v-model="botName" :placeholder="$t('user.botName')" :maxlength="30" />
    </div>
    <template #footer>
      <t-button theme="default" @click="close">
        {{ $t('common.cancel') }}
      </t-button>
      <t-button theme="primary" @click="handleSave">
        {{ $t('common.save') }}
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
