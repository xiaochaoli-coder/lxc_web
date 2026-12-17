<script setup lang="ts">
import type { FormInstanceFunctions, FormProps } from 'tdesign-vue-next/esm'
import { api_update } from '@valulu/api/account'
import { api_updateInviteCodeStatus } from '@valulu/api/authority'
import { router } from '@/plugins/router'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils/index'
import { checkInviteCode } from '@/utils/validators'

const props = defineProps<{
  onClose?: () => void
}>()
const emit = defineEmits(['onClose'])

const visible = ref(true)

const formData = reactive({
  inviteCode: ''
})

const loading = ref(false)
const formRef = ref<FormInstanceFunctions>()

const rules: FormProps['rules'] = {
  inviteCode: [{ validator: checkInviteCode, message: $t('login.enterInviteCode'), trigger: 'blur' }]
}

const userStore = useUserStore()

async function handleConfirm() {
  if (!formRef.value) return

  const result = await formRef.value.validate()
  if (result !== true) return

  loading.value = true

  try {
    await api_update({ parentInviteCode: formData.inviteCode })
    await userStore.getUserInfo()
    visible.value = false
    props.onClose?.()
    initLandPage()
  } catch (err) {
    console.error('updateUserInfo error', err)
  } finally {
    loading.value = false
  }
}

async function handleCancel() {
  try {
    await api_updateInviteCodeStatus()
    await userStore.getUserInfo()
  } catch (err) {
    console.error('updateUserInfo error', err)
  } finally {
    visible.value = false
    props.onClose?.()
    initLandPage()
  }
}

function initLandPage() {
  const urlObj = new URL(window.location.href)
  const redirect = urlObj.searchParams.get('redirect')
  const redirectPath = redirect || '/AIGEMs/longInflowAlert'
  router.push(redirectPath)
}

onMounted(() => {
  document.body.style.overflowY = 'hidden'
  document.body.style.width = 'calc(100% - 15px)'
})

onUnmounted(() => {
  document.body.style.overflowY = ''
  document.body.style.width = ''
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('login.enterInviteCode')"
    :close-on-overlay-click="false"
    :close-on-esc-keydown="false"
    :close-btn="false"
    v-bind="$attrs"
    width="400"
  >
    <t-form ref="formRef" :data="formData" :rules="rules" label-align="top">
      <t-form-item label="" name="inviteCode">
        <t-input v-model="formData.inviteCode" type="text" clearable :placeholder="$t('login.enterInviteCode')" @enter="handleConfirm" />
      </t-form-item>
    </t-form>

    <template #footer>
      <t-button theme="default" variant="outline" @click="handleCancel">
        {{ $t('common.skip') }}
      </t-button>
      <t-button theme="primary" :loading="loading" @click="handleConfirm">
        {{ $t('common.confirm') }}
      </t-button>
    </template>
  </t-dialog>
</template>

<style lang="scss" scoped></style>
