<script lang="ts" setup>
import type { FormInstanceFunctions, FormProps } from 'tdesign-vue-next/esm'
import { api_create } from '@valulu/api/openApp'
import Copy from '@/components/Copy'
import SvgIcon from '@/components/SvgIcon'
import { FadeTransition } from '@/components/Transition'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'

const emit = defineEmits<{
  success: []
}>()

const visible = ref(false)

const step = ref<'form' | 'success'>('form')

const dialogHeader = computed(() =>
  step.value === 'form'
    ? $t('devPortal.newProject')
    : $t('devPortal.createSuccess'))

function getDefaultFormData() {
  return {
    name: '',
    description: ''
  }
}

const formData = reactive(getDefaultFormData())
const resultData = ref<any>(null)

const formRef = useTemplateRef<FormInstanceFunctions>('form')

const rules: FormProps['rules'] = {
  name: [{ required: true, message: $t('common.inputPlaceholder'), trigger: 'blur' }]
}

function open() {
  visible.value = true
  step.value = 'form'
  resultData.value = null
  Object.assign(formData, getDefaultFormData())
}

function close() {
  visible.value = false
}

const confirmLoading = ref(false)

async function handleConfirm() {
  try {
    const valid = await formRef.value?.validate()
    if (valid !== true) return
    confirmLoading.value = true
    resultData.value = await api_create({
      ...formData
    })
    step.value = 'success'
  } catch (err) {
    console.error(err)
  } finally {
    confirmLoading.value = false
  }
}

function handleSuccessDone() {
  close()
  emit('success')
}

const appStore = useAppStore()

defineExpose({
  open,
  close
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :cancel-btn="null"
    :header="dialogHeader"
    destroy-on-close
    width="420"
    @close="close"
    @confirm="close"
  >
    <template #closeBtn>
      <SvgIcon :color="appStore.semanticColor.icon['950']" icon="Delete1" size="24" />
    </template>
    <template #footer>
      <template v-if="step === 'form'">
        <t-button theme="default" variant="outline" @click="close">
          {{ $t('common.cancel') }}
        </t-button>
        <t-button :loading="confirmLoading" theme="primary" @click="handleConfirm">
          {{ $t('common.confirm') }}
        </t-button>
      </template>
      <t-button v-else theme="primary" @click="handleSuccessDone">
        {{ $t('common.done') }}
      </t-button>
    </template>
    <template #default>
      <FadeTransition>
        <t-form v-if="step === 'form'" ref="form" :data="formData" :rules="rules" label-align="top">
          <t-form-item :label="$t('devPortal.projectName')" name="name">
            <t-input v-model="formData.name" :placeholder="$t('common.inputPlaceholder')" />
          </t-form-item>
          <t-form-item :label="$t('devPortal.projectDescription')" name="description">
            <t-textarea v-model="formData.description" :placeholder="$t('common.inputPlaceholder')" />
          </t-form-item>
        </t-form>
        <t-form v-else label-align="top">
          <t-form-item label="API Key">
            <t-input v-model="resultData.apiKey" disabled>
              <template #suffixIcon>
                <Copy :content="resultData.apiKey" />
              </template>
            </t-input>
          </t-form-item>
          <t-form-item label="Secret Key">
            <t-input v-model="resultData.secretKey" disabled>
              <template #suffixIcon>
                <Copy :content="resultData.secretKey" />
              </template>
            </t-input>
          </t-form-item>
          <t-alert
            :title="$t('devPortal.importantNotice')"
            :message="$t('devPortal.secretKeyOnlyShownOnce')"
            theme="warning"
          >
            <template #icon>
              <SvgIcon
                :color="appStore.semanticColor.state.warning['500']"
                :fixed-color="false"
                class="line-height-0"
                icon="WarningTriangle"
                size="20"
              />
            </template>
          </t-alert>
        </t-form>
      </FadeTransition>
    </template>
  </t-dialog>
</template>

<style lang="less" scoped>
:deep(.t-input.t-is-disabled) {
  color: var(--v-text-950);
  cursor: default;
}

:deep(.t-input.t-is-disabled .t-input__inner) {
  color: var(--v-text-950);
  cursor: default;
}
</style>
