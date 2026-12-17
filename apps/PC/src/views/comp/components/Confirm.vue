<script setup lang="ts">
import type { ConfirmDialogType } from '@/components/ConfirmDialog/types'
import { ConfirmDialog } from '@/components/ConfirmDialog'

function open(type: ConfirmDialogType) {
  const dialogInstance = ConfirmDialog({
    type,
    title: 'Enter your title here',
    content: 'Enter the description here. It would look better as two lines of text.',
    onConfirm: () => {
      dialogInstance.destroy()
    },
    onCancel: () => {
    }
  })
}
</script>

<template>
  <div class="flex flex-col gap-16px max-wdith-600px">
    <div>
      <div class="text-body-1b">
        类型
      </div>
      <t-space direction="horizontal" class="p-y-16px">
        <t-button @click="open('info')">
          Info
        </t-button>
        <t-button @click="open('success')">
          Success
        </t-button>
        <t-button @click="open('warning')">
          Warning
        </t-button>
        <t-button @click="open('error')">
          Error
        </t-button>
      </t-space>
    </div>
  </div>
</template>

<style scoped lang="scss"></style>
