<script setup lang="ts">
import { openUrl } from '@/utils'
import { useFastApiStart } from '../hooks/useFastApiBind'

const visible = ref(false)
const bitgetRegisterUrl = import.meta.env.VITE_FAST_API_BITGET_REGISTER_URL

const { fastApiStarting, startFastApiBind } = useFastApiStart()

function open() {
  visible.value = true
}

function handleClose() {
  visible.value = false
}

function handleConfirm() {
  startFastApiBind()
}

function handleOpenBitgetRegister() {
  if (!bitgetRegisterUrl)
    return

  openUrl(bitgetRegisterUrl)
}

defineExpose({
  open
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('user.fastApiRedirectConfirmTitle')"
    width="480px"
    placement="center"
    destroy-on-close
  >
    <div class="flex flex-col gap-12px">
      <p class="text-body-3 color-text-600">
        {{ $t('user.fastApiRedirectConfirmContent') }}
      </p>
      <i18n-t keypath="user.fastApiRegisterBitget" tag="p" class="text-body-3 color-text-600">
        <template #link>
          <t-link theme="primary" @click="handleOpenBitgetRegister">
            {{ $t('user.fastApiRegisterBitgetLink') }}
          </t-link>
        </template>
      </i18n-t>
    </div>

    <template #footer>
      <t-button theme="default" @click="handleClose">
        {{ $t('common.cancel') }}
      </t-button>
      <t-button theme="primary" :loading="fastApiStarting" @click="handleConfirm">
        {{ $t('user.fastApiRedirectConfirmBtn') }}
      </t-button>
    </template>
  </t-dialog>
</template>
