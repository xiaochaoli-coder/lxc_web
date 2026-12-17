<script setup lang="ts">
import type { FormInstanceFunctions, FormProps } from 'tdesign-vue-next'
import { api_bindPhoneEmail } from '@valulu/api/account'
import Captcha from '@/components/Captcha/index.vue'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'

const appStore = useAppStore()
const userStore = useUserStore()

const visible = ref(false)

const formData = reactive({
  phoneOrEmail: '',
  code: ''
})

const formRef = useTemplateRef<FormInstanceFunctions>('form')

const rules: FormProps['rules'] = {
  phoneOrEmail: [
    { required: true, message: $t('user.enterEmail'), type: 'error', trigger: 'blur' },
    {
      email: { ignore_max_length: true },
      message: $t('user.emailError'),
      type: 'error',
      trigger: 'blur'
    }
  ],
  code: [{ required: true, message: $t('user.enterCode'), type: 'error', trigger: 'blur' }]
}

function openCaptcha(show: () => void) {
  formRef.value?.validate({ fields: ['phoneOrEmail'] }).then(res => {
    const valid = Object.values(res).every(arr => arr.every((item: any) => item.result))
    if (valid) {
      show()
    }
  })
}

const loading = ref(false)

function handleValidate(res: any) {
  if (res.validateResult === true) {
    loading.value = true
    api_bindPhoneEmail(formData)
      .then(res => {
        userStore.getUserInfo()
        visible.value = false
      })
      .finally(() => {
        loading.value = false
      })
  }
}

function handleClose() {
  formRef?.value?.reset()
}
</script>

<template>
  <div>
    <t-button @click="visible = true">
      {{ $t('user.bind') }}
    </t-button>
    <t-dialog v-model:visible="visible" :header="$t('user.bindingEmail')" :confirm-loading="loading" @confirm="() => formRef?.submit?.()" @close="handleClose">
      <t-form ref="form" :data="formData" label-align="top" :rules="rules" @validate="handleValidate">
        <t-form-item :label="$t('user.email')" name="phoneOrEmail">
          <t-input v-model="formData.phoneOrEmail" :placeholder="$t('user.enterEmail')">
            <template #prefixIcon>
              <v-svg-icon icon="MailSendEnvelope" size="24" :color="appStore.semanticColor.icon['950']" />
            </template>
          </t-input>
        </t-form-item>
        <t-form-item :label="$t('user.verificationCode')" name="code">
          <t-input v-model="formData.code" :placeholder="$t('user.enterCode')">
            <template #prefixIcon>
              <v-svg-icon icon="ShieldCheck" size="24" :color="appStore.semanticColor.icon['950']" />
            </template>
            <template #suffix>
              <Captcha :account="formData.phoneOrEmail" @open="openCaptcha" />
            </template>
          </t-input>
        </t-form-item>
      </t-form>
    </t-dialog>
  </div>
</template>

<style scoped lang="scss"></style>
