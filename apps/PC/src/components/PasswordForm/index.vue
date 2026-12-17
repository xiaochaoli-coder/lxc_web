<script setup lang="ts">
import type { FormInstanceFunctions, FormProps } from 'tdesign-vue-next/esm'
import { api_updatePassword } from '@valulu/api/account'
import { PUBLIC_KEY } from '@valulu/config'
import JSEncrypt from 'jsencrypt'
import { MessagePlugin } from 'tdesign-vue-next/esm'
import Captcha from '@/components/Captcha/index.vue'
import SvgIcon from '@/components/SvgIcon/index'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import { checkEmail, checkPassword } from '@/utils/validators'

const props = defineProps<{
  phoneOrEmail?: string
}>()

const emit = defineEmits(['succeed'])

const crypt = new JSEncrypt()
crypt.setPublicKey(PUBLIC_KEY)

const appStore = useAppStore()
const userStore = useUserStore()

const loading = ref(false)

const formRef = ref<FormInstanceFunctions>()

const formData = reactive({
  phoneOrEmail: '',
  password: '',
  code: ''
})

watch(
  () => props.phoneOrEmail,
  newVal => {
    if (newVal) {
      formData.phoneOrEmail = newVal
    }
  },
  {
    immediate: true
  }
)

const rules: FormProps['rules'] = {
  phoneOrEmail: [{ validator: checkEmail, message: $t('login.enterEmail'), trigger: 'blur' }],
  code: [{ required: true, message: $t('login.enterCode'), trigger: 'blur' }],
  password: [{ validator: checkPassword, message: $t('login.enterNewPassword'), trigger: 'blur' }]
}

function handleSubmit() {
  formRef.value?.validate().then(valid => {
    if (valid === true) {
      loading.value = true
      api_updatePassword({
        ...formData,
        password: `$$##==${crypt.encrypt(formData.password)}`
      }).then(() => {
        MessagePlugin.success({
          content: $t('common.saveSuccess'),
          duration: 1000,
          onClose() {
            emit('succeed')
          }
        })

        if (userStore.isLogin) {
          userStore.logout()
        }
      }).finally(() => {
        loading.value = false
      })
    }
  })
}

function openCaptcha(show: () => void) {
  formRef.value?.validate({ fields: ['phoneOrEmail'] }).then(res => {
    const valid = Object.values(res).every(arr => arr.every((item: any) => item.result))
    if (valid) {
      show()
    }
  })
}
</script>

<template>
  <t-form ref="formRef" :data="formData" :rules="rules" label-align="top" @keyup.enter="handleSubmit">
    <t-form-item :label="$t('login.email')" name="phoneOrEmail" style="margin-bottom: 24px">
      <t-input v-model="formData.phoneOrEmail" size="large" clearable :placeholder="$t('login.enterEmail')" autocomplete="off">
        <template #prefixIcon>
          <SvgIcon icon="MailSendEnvelope" size="24px" :color="appStore.semanticColor.icon['950']" />
        </template>
      </t-input>
    </t-form-item>
    <t-form-item :label="$t('login.verifyCode')" name="code" style="margin-bottom: 24px">
      <t-input v-model="formData.code" size="large" clearable :placeholder="$t('login.enterCode')" autocomplete="off">
        <template #prefixIcon>
          <SvgIcon icon="ShieldCheck" size="24px" :color="appStore.semanticColor.icon['950']" />
        </template>
        <template #suffix>
          <Captcha :account="formData.phoneOrEmail" @open="openCaptcha" />
        </template>
      </t-input>
    </t-form-item>
    <t-form-item :label="$t('login.newPassword')" name="password" style="margin-bottom: 24px">
      <t-input
        v-model="formData.password"
        size="large"
        clearable
        :placeholder="$t('login.enterNewPassword')"
        type="password"
        autocomplete="new-password"
      >
        <template #prefixIcon>
          <SvgIcon icon="PadlockSquare1" size="24px" :color="appStore.semanticColor.icon['950']" />
        </template>
      </t-input>
    </t-form-item>
    <t-form-item>
      <t-button class="w-full" theme="primary" size="large" :loading="loading" @click="handleSubmit">
        {{ $t('login.resetPassword') }}
      </t-button>
    </t-form-item>
  </t-form>
</template>

<style scoped lang="scss"></style>
