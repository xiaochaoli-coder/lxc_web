<script setup lang="ts">
import type { CustomValidator, FormInstanceFunctions, FormProps } from 'tdesign-vue-next/esm'
import { api_checkRegisterEmail, api_register } from '@valulu/api/account'
import { PUBLIC_KEY } from '@valulu/config'
import { EndpointEnum } from '@valulu/enums'
import JSEncrypt from 'jsencrypt'
import { MessagePlugin } from 'tdesign-vue-next/esm'
import Captcha from '@/components/Captcha/index.vue'
import SvgIcon from '@/components/SvgIcon/index'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user.ts'
import { $t, getDeviceFingerprint, getURLQuery } from '@/utils'
import { checkEmail, checkPassword } from '@/utils/validators'

const props = defineProps<{
  agreement?: boolean
}>()

const emit = defineEmits(['succeed'])

const crypt = new JSEncrypt()
crypt.setPublicKey(PUBLIC_KEY)

const appStore = useAppStore()

const loading = ref(false)

const formRef = ref<FormInstanceFunctions>()

const userStore = useUserStore()

const { inviteCode } = getURLQuery(window.location.href)

const formData = reactive({
  endpoint: EndpointEnum.WEB,
  phoneOrEmail: '',
  password: '',
  parentInviteCode: inviteCode || '',
  code: '',
  chCode: userStore.utmSource || ''
})

/** 命中注册邮箱黑名单时禁用验证码入口，修改邮箱后重置 */
const emailRegisterBlocked = ref(false)

watch(
  () => formData.phoneOrEmail,
  () => {
    emailRegisterBlocked.value = false
  }
)

const checkEmailNotBlocked: CustomValidator = async (value: string) => {
  emailRegisterBlocked.value = false
  if (checkEmail(value) !== true) {
    return true
  }
  try {
    const { blocked } = await api_checkRegisterEmail({ email: value.trim() })
    if (blocked) {
      emailRegisterBlocked.value = true
      return { result: false, message: $t('login.emailBlockedForRegister'), type: 'error' as const }
    }
    return true
  } catch {
    return true
  }
}

const rules: FormProps['rules'] = {
  phoneOrEmail: [
    { required: true, message: $t('login.enterEmail'), trigger: 'blur' },
    { validator: checkEmail, trigger: 'blur' },
    { validator: checkEmailNotBlocked, trigger: 'blur' }
  ],
  password: [
    { required: true, message: $t('login.enterPassword'), trigger: 'blur' },
    { validator: checkPassword, trigger: 'blur' }
  ],
  code: [{ required: true, message: $t('login.enterCode'), trigger: 'blur' }]
  // parentInviteCode: [{ validator: checkInviteCode, message: $t('login.enterInviteCode'), trigger: 'blur' }]
}

async function handleRegiste() {
  const valid = await formRef.value?.validate()
  if (valid !== true) return

  if (props.agreement === false) {
    MessagePlugin.warning({ content: $t('login.agreementTip') })
    return
  }

  loading.value = true
  try {
    const deviceCode = await getDeviceFingerprint()
    const res = await api_register({
      ...formData,
      password: `$$##==${crypt.encrypt(formData.password)}`,
      deviceCode
    })
    MessagePlugin.success({
      content: $t('login.registerSuccess'),
      duration: 1000
    }).then()
    await userStore.localLogin({
      account_token: res.account_token,
      refresh_token: res.refresh_token
    })
    userStore.clearUtmSource()
    emit('succeed')
  } finally {
    loading.value = false
  }
}

function openCaptcha(show: () => void) {
  formRef.value?.validate({ fields: ['phoneOrEmail', 'password', 'parentInviteCode'] }).then(res => {
    const valid = Object.values(res).every(arr => arr.every((item: any) => item.result))
    if (valid === true) {
      show()
    }
  })
}

onMounted(() => {
  const { email, invite } = getURLQuery(window.location.href)
  if (email) {
    formData.phoneOrEmail = decodeURIComponent(email)
    formData.parentInviteCode = invite
  }
})
</script>

<template>
  <t-form ref="formRef" :data="formData" :rules="rules" label-align="top" @keyup.enter="handleRegiste">
    <t-form-item :label="$t('login.email')" name="phoneOrEmail" style="margin-bottom: 24px">
      <t-input v-model="formData.phoneOrEmail" size="large" clearable :placeholder="$t('login.enterEmail')" autocomplete="off">
        <template #prefixIcon>
          <SvgIcon icon="MailSendEnvelope" size="24px" :color="appStore.semanticColor.icon['950']" />
        </template>
      </t-input>
    </t-form-item>
    <t-form-item :label="$t('login.password')" name="password" style="margin-bottom: 24px">
      <t-input v-model="formData.password" size="large" clearable :placeholder="$t('login.enterPassword')" type="password" autocomplete="new-password">
        <template #prefixIcon>
          <SvgIcon icon="PadlockSquare1" size="24px" :color="appStore.semanticColor.icon['950']" />
        </template>
      </t-input>
    </t-form-item>
    <t-form-item :label="`${$t('login.inviteCode')}${$t('login.optional')}`" name="parentInviteCode" style="margin-bottom: 24px">
      <t-input
        v-model="formData.parentInviteCode"
        size="large"
        clearable
        :disabled="!!inviteCode"
        :placeholder="$t('login.enterInviteCode')"
        autocomplete="off"
      >
        <template #prefixIcon>
          <SvgIcon icon="UserMultipleGroup" size="24px" :color="appStore.semanticColor.icon['950']" />
        </template>
      </t-input>
    </t-form-item>
    <t-form-item :label="$t('login.verifyCode')" name="code" style="margin-bottom: 24px">
      <t-input v-model="formData.code" size="large" clearable :placeholder="$t('login.enterCode')" autocomplete="off">
        <template #prefixIcon>
          <SvgIcon icon="ShieldCheck" size="24px" :color="appStore.semanticColor.icon['950']" />
        </template>
        <template #suffix>
          <Captcha :account="formData.phoneOrEmail" :trigger-disabled="emailRegisterBlocked" @open="openCaptcha" />
        </template>
      </t-input>
    </t-form-item>

    <t-form-item>
      <t-button class="w-full" theme="primary" size="large" :loading="loading" @click="handleRegiste">
        {{ $t('login.registerClaimVip') }}
      </t-button>
    </t-form-item>
  </t-form>
</template>

<style scoped lang="scss"></style>
