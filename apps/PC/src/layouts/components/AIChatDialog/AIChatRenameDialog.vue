<script setup lang="ts">
import { AI_CHAT_CONVERSATION_TITLE_MAX } from './config.ts'

const emit = defineEmits<{
  confirm: []
  close: []
}>()
const visible = defineModel<boolean>('visible', { required: true })
const title = defineModel<string>('title', { required: true })

function onClose() {
  emit('close')
}

function onConfirm() {
  emit('confirm')
}
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('aiChatDialog.renameDialogHeader')"
    width="400px"
    placement="center"
    :close-on-overlay-click="false"
    :footer="false"
    @close="onClose"
  >
    <t-input
      v-model="title"
      :placeholder="$t('aiChatDialog.renamePlaceholder')"
      :maxlength="AI_CHAT_CONVERSATION_TITLE_MAX"
    />
    <div class="mt-12px flex justify-end gap-8px">
      <t-button theme="default" variant="outline" @click="onClose">
        {{ $t('aiChatDialog.cancel') }}
      </t-button>
      <t-button theme="primary" @click="onConfirm">
        {{ $t('aiChatDialog.confirm') }}
      </t-button>
    </div>
  </t-dialog>
</template>
