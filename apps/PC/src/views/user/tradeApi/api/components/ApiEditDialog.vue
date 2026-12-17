<script setup lang="ts">
import { api_editTradeApiName } from '@valulu/api/tradeApi'
import { MessagePlugin } from 'tdesign-vue-next'

const emit = defineEmits<{
  (e: 'success'): void
}>()
const dialogVisible = ref<boolean>(false)
const label = ref<string>('')
const apiId = ref<string>('')
function open(name: string, id: string) {
  dialogVisible.value = true
  label.value = name
  apiId.value = id
}

function close() {
  dialogVisible.value = false
}
async function handleSave() {
  try {
    await api_editTradeApiName({ id: apiId.value, label: label.value })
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
    :header="$t('user.editTradeApiLabel')"
    close-on-overlay-click
    close-on-esc-keydown
    width="430px"
  >
    <div class="pt-12px">
      <p class="text-body-3 color-text-950 mb-8px">
        {{ $t('user.botName') }}
      </p>
      <t-input v-model="label" :placeholder="$t('user.tradeFormLabel')" :maxlength="30" />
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
