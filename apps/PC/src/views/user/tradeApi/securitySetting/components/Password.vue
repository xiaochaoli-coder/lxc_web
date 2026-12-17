<script setup lang="ts">
import type { FormInstanceFunctions, TdFormProps } from 'tdesign-vue-next'
import { api_deleteTradePassword, api_editTradePassword, api_resetTradePassword, api_sendResetPasswordEmailCode, api_setTradePassword } from '@valulu/api/tradeApi'
import { MessagePlugin } from 'tdesign-vue-next'
import { useAppStore } from '@/stores/app'

type PasswordDialogType = 'set' | 'edit' | 'reset' | 'delete'

const emit = defineEmits<{
  success: []
}>()

const appStore = useAppStore()
const dialogVisible = ref(false)
const type = ref<PasswordDialogType>('set')
const formRef = useTemplateRef<FormInstanceFunctions>('form')

const setForm = ref({
  password: '',
  confirmPassword: ''
})
const editForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})
const resetForm = ref({
  verifyCode: '',
  newPassword: '',
  confirmPassword: ''
})
const deleteForm = ref({
  password: ''
})
const activeForm = computed(() => {
  switch (type.value) {
    case 'set':
      return setForm.value
    case 'edit':
      return editForm.value
    case 'reset':
      return resetForm.value
    case 'delete':
      return deleteForm.value
    default:
      return setForm.value
  }
})

const passwordRequiredRule = { required: true, message: $t('user.tradeApiTradingPasswordRequired'), trigger: 'blur' as const }

const activeRules = computed<TdFormProps['rules']>(() => {
  switch (type.value) {
    case 'set':
      return {
        password: [passwordRequiredRule],
        confirmPassword: [passwordRequiredRule]
      }
    case 'edit':
      return {
        oldPassword: [passwordRequiredRule],
        newPassword: [passwordRequiredRule],
        confirmPassword: [passwordRequiredRule]
      }
    case 'reset':
      return {
        verifyCode: [{ required: true, message: $t('login.enterCode'), trigger: 'blur' }],
        newPassword: [{ required: true, message: $t('login.enterNewPassword'), trigger: 'blur' }],
        confirmPassword: [{ required: true, message: $t('login.enterNewPassword'), trigger: 'blur' }]
      }
    case 'delete':
      return {
        password: [passwordRequiredRule]
      }
    default:
      return {}
  }
})

const headerText = computed(() => {
  switch (type.value) {
    case 'set':
      return $t('user.setTradePassword')
    case 'edit':
      return $t('user.editTradePassword')
    case 'reset':
      return $t('user.resetTradePassword')
    case 'delete':
      return $t('user.deleteTradePassword')
    default:
      return ''
  }
})

const primaryButtonText = computed(() => type.value === 'delete' ? $t('common.confirm') : $t('common.save'))

const COUNTDOWN_SECONDS = 60
const verifyCodeCountdown = ref(0)
const sendVerifyCodeLoading = ref(false)
let verifyCodeCountdownTimer: ReturnType<typeof setInterval> | null = null

const canSendVerifyCode = computed(() => verifyCodeCountdown.value === 0 && !sendVerifyCodeLoading.value)

const verifyCodeSuffixText = computed(() => {
  if (verifyCodeCountdown.value) {
    return `${$t('login.resend')}(${verifyCodeCountdown.value}S)`
  }
  return $t('login.sendCaptcha')
})

function clearVerifyCodeCountdown() {
  if (verifyCodeCountdownTimer) {
    clearInterval(verifyCodeCountdownTimer)
    verifyCodeCountdownTimer = null
  }
  verifyCodeCountdown.value = 0
  sendVerifyCodeLoading.value = false
}

function startVerifyCodeCountdown() {
  clearVerifyCodeCountdown()
  verifyCodeCountdown.value = COUNTDOWN_SECONDS
  verifyCodeCountdownTimer = setInterval(() => {
    verifyCodeCountdown.value--
    if (!verifyCodeCountdown.value && verifyCodeCountdownTimer) {
      clearInterval(verifyCodeCountdownTimer)
      verifyCodeCountdownTimer = null
    }
  }, 1000)
}

async function sendVerifyCode() {
  if (!canSendVerifyCode.value) return
  try {
    sendVerifyCodeLoading.value = true
    await api_sendResetPasswordEmailCode()
    MessagePlugin.success($t('message.operationSuccess')).then()
    startVerifyCodeCountdown()
  } catch (err) {
    console.error(err)
    MessagePlugin.error($t('message.operationFailed')).then()
  } finally {
    sendVerifyCodeLoading.value = false
  }
}

function resetForms() {
  setForm.value = { password: '', confirmPassword: '' }
  editForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' }
  resetForm.value = { verifyCode: '', newPassword: '', confirmPassword: '' }
  deleteForm.value = { password: '' }
}

function open(openType: PasswordDialogType) {
  resetForms()
  type.value = openType
  dialogVisible.value = true
}

function close() {
  dialogVisible.value = false
  clearVerifyCodeCountdown()
  resetForms()
  formRef.value?.reset()
}

onUnmounted(() => {
  clearVerifyCodeCountdown()
})

async function handleSave() {
  const valid = await formRef.value?.validate()
  if (valid !== true) return
  switch (type.value) {
    case 'set':
      await api_setTradePassword(setForm.value)
      break
    case 'edit':
      await api_editTradePassword(editForm.value)
      break
    case 'reset':
      await api_resetTradePassword(resetForm.value)
      break
    case 'delete':
      await api_deleteTradePassword(deleteForm.value)
      break
    default:
      break
  }
  const successMessage = type.value === 'delete' ? $t('common.deleteSuccess') : $t('common.saveSuccess')
  MessagePlugin.success(successMessage).then()
  close()
  emit('success')
}

defineExpose({
  open,
  close
})
</script>

<template>
  <t-dialog
    v-model:visible="dialogVisible"
    :header="headerText"
    close-on-overlay-click
    close-on-esc-keydown
    width="430px"
  >
    <div class="pt-12px">
      <t-form
        ref="form"
        :key="type"
        :data="activeForm"
        :rules="activeRules"
        :required-mark="false"
        label-align="top"
      >
        <template v-if="type === 'set'">
          <t-form-item :label="$t('user.tradeApiTradingPassword')" name="password">
            <t-input
              v-model="setForm.password"
              type="password"
              :placeholder="$t('user.tradeApiTradingPasswordRequired')"
              :maxlength="30"
            >
              <template #prefix-icon>
                <v-svg-icon icon="PadlockSquare1" size="24" :color="appStore.semanticColor.icon['950']" />
              </template>
            </t-input>
          </t-form-item>
          <t-form-item :label="$t('login.repeatPassword')" name="confirmPassword">
            <t-input
              v-model="setForm.confirmPassword"
              type="password"
              :placeholder="$t('login.repeatPassword')"
              :maxlength="30"
            >
              <template #prefix-icon>
                <v-svg-icon icon="PadlockSquare1" size="24" :color="appStore.semanticColor.icon['950']" />
              </template>
            </t-input>
          </t-form-item>
        </template>

        <template v-else-if="type === 'edit'">
          <t-form-item :label="$t('user.tradeApiTradingPassword')" name="oldPassword">
            <t-input
              v-model="editForm.oldPassword"
              type="password"
              :placeholder="$t('user.tradeApiTradingPasswordRequired')"
              :maxlength="30"
            >
              <template #prefix-icon>
                <v-svg-icon icon="PadlockSquare1" size="24" :color="appStore.semanticColor.icon['950']" />
              </template>
            </t-input>
          </t-form-item>
          <t-form-item :label="$t('login.newPassword')" name="newPassword">
            <t-input
              v-model="editForm.newPassword"
              type="password"
              :placeholder="$t('login.enterNewPassword')"
              :maxlength="30"
            >
              <template #prefix-icon>
                <v-svg-icon icon="PadlockSquare1" size="24" :color="appStore.semanticColor.icon['950']" />
              </template>
            </t-input>
          </t-form-item>
          <t-form-item :label="$t('login.repeatPassword')" name="confirmPassword">
            <t-input
              v-model="editForm.confirmPassword"
              type="password"
              :placeholder="$t('login.repeatPassword')"
              :maxlength="30"
            >
              <template #prefix-icon>
                <v-svg-icon icon="PadlockSquare1" size="24" :color="appStore.semanticColor.icon['950']" />
              </template>
            </t-input>
          </t-form-item>
        </template>

        <template v-else-if="type === 'delete'">
          <div class="text-body-3 color-text-950 mb-16px flex flex items-center gap-8px">
            <v-svg-icon icon="InformationCircle" size="22" :color="appStore.semanticColor.icon['950']" />
            {{ $t('user.tradeApiTradingPasswordDelete') }}
          </div>
          <t-form-item :label="$t('user.tradeApiTradingPassword')" name="password">
            <t-input
              v-model="deleteForm.password"
              type="password"
              :placeholder="$t('user.tradeApiTradingPasswordRequired')"
              :maxlength="30"
            >
              <template #prefix-icon>
                <v-svg-icon icon="PadlockSquare1" size="24" :color="appStore.semanticColor.icon['950']" />
              </template>
            </t-input>
          </t-form-item>
        </template>

        <template v-else-if="type === 'reset'">
          <t-form-item :label="$t('login.newPassword')" name="newPassword">
            <t-input
              v-model="resetForm.newPassword"
              type="password"
              :placeholder="$t('login.enterNewPassword')"
              :maxlength="30"
            >
              <template #prefix-icon>
                <v-svg-icon icon="PadlockSquare1" size="24" :color="appStore.semanticColor.icon['950']" />
              </template>
            </t-input>
          </t-form-item>
          <t-form-item :label="$t('login.repeatPassword')" name="confirmPassword">
            <t-input
              v-model="resetForm.confirmPassword"
              type="password"
              :placeholder="$t('login.repeatPassword')"
              :maxlength="30"
            >
              <template #prefix-icon>
                <v-svg-icon icon="PadlockSquare1" size="24" :color="appStore.semanticColor.icon['950']" />
              </template>
            </t-input>
          </t-form-item>
          <t-form-item :label="$t('login.verifyCode')" name="verifyCode">
            <t-input
              v-model="resetForm.verifyCode"
              :placeholder="$t('login.enterCode')"
              :maxlength="30"
            >
              <template #prefix-icon>
                <v-svg-icon icon="ShieldCheck" size="24" :color="appStore.semanticColor.icon['950']" />
              </template>
              <template #suffix>
                <span
                  class="text-body-3 select-none"
                  :class="canSendVerifyCode ? 'color-text-brand-1 cursor-pointer' : 'color-text-400 cursor-not-allowed'"
                  @click="sendVerifyCode"
                >
                  {{ verifyCodeSuffixText }}
                </span>
              </template>
            </t-input>
          </t-form-item>
        </template>
      </t-form>
    </div>
    <template #footer>
      <t-button theme="default" @click="close">
        {{ $t('common.cancel') }}
      </t-button>
      <t-button theme="primary" @click="handleSave">
        {{ primaryButtonText }}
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
