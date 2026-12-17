<script setup lang="ts">
import { useAppStore } from '@/stores/app'
import { useFastApiResultDialog } from '../hooks/useFastApiBind'
import FastApiBindConfirmDialog from './FastApiBindConfirmDialog.vue'

const emit = defineEmits<{
  close: []
}>()

const appStore = useAppStore()
const fastApiBindConfirmDialogRef = useTemplateRef<InstanceType<typeof FastApiBindConfirmDialog>>('fastApiBindConfirmDialogRef')
const {
  visible,
  pageState,
  statusResult,
  failReason,
  handleClose,
  openFromRedirect
} = useFastApiResultDialog({
  onClose: () => emit('close')
})

const showFooter = computed(() => pageState.value !== 'processing')

function onDialogClose() {
  handleClose()
}

function handleRetry() {
  fastApiBindConfirmDialogRef.value?.open()
}

defineExpose({
  openFromRedirect
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('user.fastApiBind')"
    width="480px"
    placement="center"
    :footer="showFooter"
    :close-on-overlay-click="pageState !== 'processing'"
    :close-btn="pageState !== 'processing'"
    destroy-on-close
  >
    <div class="flex flex-col items-center gap-16px py-8px">
      <template v-if="pageState === 'processing'">
        <t-loading size="large" />
        <p class="text-body-1 color-text-600">
          {{ $t('user.fastApiProcessing') }}
        </p>
      </template>

      <template v-else-if="pageState === 'success'">
        <v-svg-icon icon="CheckCircle" size="48" :color="appStore.semanticColor.state.success['500']" />
        <p class="text-body-1b color-text-950">
          {{ $t('user.fastApiSuccess') }}
        </p>
        <p v-if="statusResult?.apiKeyMasked" class="text-body-3 color-text-600">
          {{ statusResult.apiKeyMasked }}
        </p>
      </template>

      <template v-else-if="pageState === 'fail' || pageState === 'expired'">
        <v-svg-icon icon="WarningCircle" size="48" :color="appStore.semanticColor.state.error['500']" />
        <p class="text-body-1b color-text-950">
          {{ pageState === 'expired' ? $t('user.fastApiExpired') : $t('user.fastApiFail') }}
        </p>
        <p v-if="failReason" class="text-body-3 color-text-600 text-center">
          {{ failReason }}
        </p>
      </template>

      <template v-else>
        <v-svg-icon icon="WarningCircle" size="48" :color="appStore.semanticColor.state.warning['500']" />
        <p class="text-body-1b color-text-950">
          {{ $t('user.fastApiInvalidRedirect') }}
        </p>
        <p v-if="failReason" class="text-body-3 color-text-600 text-center">
          {{ failReason }}
        </p>
      </template>
    </div>

    <template #footer>
      <t-button v-if="pageState === 'success'" theme="primary" @click="onDialogClose">
        {{ $t('common.close') }}
      </t-button>
      <template v-else>
        <t-button theme="default" @click="onDialogClose">
          {{ $t('common.close') }}
        </t-button>
        <t-button theme="primary" @click="handleRetry">
          {{ $t('user.fastApiRetry') }}
        </t-button>
      </template>
    </template>
  </t-dialog>

  <FastApiBindConfirmDialog ref="fastApiBindConfirmDialogRef" />
</template>
