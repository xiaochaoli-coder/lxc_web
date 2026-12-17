<script setup lang="ts">
defineProps<{
  authLinkLoading: boolean
  overlayZIndex: number
}>()

const emit = defineEmits<{
  openTelegram: []
  alreadyBound: []
}>()

const visible = defineModel<boolean>('visible', { required: true })

function onOpenTelegram() {
  emit('openTelegram')
}

function onAlreadyBound() {
  visible.value = false
  emit('alreadyBound')
}
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('valueClaw.tgBindTitle')"
    width="400px"
    placement="center"
    :z-index="overlayZIndex"
    :close-on-overlay-click="true"
    attach="body"
    destroy-on-close
  >
    <div class="flex flex-col gap-12px text-14px lh-[1.5] c-[var(--v-text-700)]">
      <p>{{ $t('valueClaw.tgBindDescription') }}</p>
      <p class="c-[var(--v-text-500)] text-12px">
        {{ $t('valueClaw.tgBindExpiryHint') }}
      </p>
    </div>
    <template #footer>
      <div class="flex w-full flex-wrap justify-end gap-8px">
        <t-button variant="outline" @click="visible = false">
          {{ $t('valueClaw.cancel') }}
        </t-button>
        <t-button theme="primary" :loading="authLinkLoading" @click="onOpenTelegram">
          {{ $t('valueClaw.tgBindOpenButton') }}
        </t-button>
        <t-button variant="outline" @click="onAlreadyBound">
          {{ $t('valueClaw.tgBindAlreadyBound') }}
        </t-button>
      </div>
    </template>
  </t-dialog>
</template>
