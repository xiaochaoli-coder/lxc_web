<script setup lang="ts">
import type { LoginRequest } from '@valulu/api/authority'
import type { FormInstanceFunctions, FormProps } from 'tdesign-vue-next/esm'
import { EndpointEnum, LoginTypeEnum } from '@valulu/enums'
import { MessagePlugin } from 'tdesign-vue-next/esm'
import SvgIcon from '@/components/SvgIcon/index'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import { checkEmail, checkPassword } from '@/utils/validators'

const props = defineProps<{
  agreement?: boolean
}>()

const emit = defineEmits(['succeed', 'forget'])

const appStore = useAppStore()

const formRef = ref<FormInstanceFunctions>()

const formData = reactive<LoginRequest>({
  phoneOrEmail: '',
  code: '',
  loginTypeEnum: LoginTypeEnum.PASSWORD,
  endpointEnum: EndpointEnum.WEB
})

const rules: FormProps['rules'] = {
  phoneOrEmail: [{ validator: checkEmail, message: $t('login.enterEmail'), trigger: 'blur' }],
  code: [{ validator: checkPassword, message: $t('login.enterPassword'), trigger: 'blur' }]
}

const userStore = useUserStore()
const loading = ref(false)

function handlelogin() {
  formRef.value?.validate().then(valid => {
    if (valid === true) {
      if (props.agreement === false) {
        MessagePlugin.warning({ content: $t('login.agreementTip') })
        return
      }

      loading.value = true
      userStore.login(formData)
        .then(() => {
          emit('succeed')
        })
        .finally(() => {
          loading.value = false
        })
    }
  })
}
</script>

<template>
  <t-form ref="formRef" :data="formData" :rules="rules" label-align="top" @keyup.enter="handlelogin">
    <t-form-item :label="$t('login.email')" name="phoneOrEmail" style="margin-bottom: 24px">
      <t-input v-model="formData.phoneOrEmail" size="large" clearable :placeholder="$t('login.enterEmail')">
        <template #prefixIcon>
          <SvgIcon icon="MailSendEnvelope" size="24px" :color="appStore.semanticColor.icon['950']" />
        </template>
      </t-input>
    </t-form-item>
    <t-form-item name="code" style="margin-bottom: 24px">
      <template #label>
        <div class="w-full inline-flex items-center justify-between">
          <span>{{ $t('login.password') }}</span>
          <t-link :underline="false" theme="primary" @click="$emit('forget')">
            {{ $t('login.forgotPassword') }}?
          </t-link>
        </div>
      </template>
      <t-input v-model="formData.code" size="large" clearable :placeholder="$t('login.enterPassword')" type="password">
        <template #prefixIcon>
          <SvgIcon icon="PadlockSquare1" size="24px" :color="appStore.semanticColor.icon['950']" />
        </template>
      </t-input>
    </t-form-item>

    <t-form-item>
      <t-button class="w-full" theme="primary" size="large" :loading="loading" @click="handlelogin">
        {{ $t('login.login') }}
      </t-button>
    </t-form-item>
  </t-form>
</template>

<style scoped lang="scss">
:deep(.t-form__label) {
  padding-right: 0;
}
</style>
