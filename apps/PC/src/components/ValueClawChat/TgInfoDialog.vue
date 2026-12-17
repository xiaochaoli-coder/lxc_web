<script setup lang="ts">
const props = defineProps<{
  botUsername: string | null | undefined
  unbindLoading: boolean
  overlayZIndex: number
}>()

const emit = defineEmits<{
  requestUnbind: []
}>()

const visible = defineModel<boolean>('visible', { required: true })

const normalizedBotUsername = computed(() => {
  const raw = props.botUsername?.trim()
  if (!raw)
    return ''
  return raw.replace(/^@/, '')
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('valueClaw.tgInfoTitle')"
    width="400px"
    placement="center"
    :z-index="overlayZIndex"
    :close-on-overlay-click="true"
    attach="body"
    destroy-on-close
  >
    <div class="flex flex-col gap-8px text-14px lh-[1.5] c-[var(--v-text-700)]">
      <p>{{ $t('valueClaw.tgInfoBoundText') }}</p>
      <p v-if="normalizedBotUsername" class="font-medium">
        Bot：@{{ normalizedBotUsername }}
      </p>
      <p v-else class="c-[var(--v-text-500)]">
        {{ $t('valueClaw.tgInfoBotUsernameMissing') }}
      </p>
    </div>
    <template #footer>
      <t-button variant="outline" @click="visible = false">
        {{ $t('common.close') }}
      </t-button>
      <t-button theme="danger" variant="outline" :loading="unbindLoading" @click="emit('requestUnbind')">
        {{ $t('valueClaw.tgUnbind') }}
      </t-button>
    </template>
  </t-dialog>
</template>
