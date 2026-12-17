<script setup lang="ts">
import type { FilterParamsT } from '@valulu/api/trade'
import type { FormInstanceFunctions, FormProps } from 'tdesign-vue-next'
import { api_saveCustomFilter } from '@valulu/api/trade'
import { $t } from '@/utils'

const props = defineProps<{
  data: FilterParamsT
}>()

const emit = defineEmits<{
  (e: 'success'): void
}>()

const visible = defineModel<boolean>('visible')

const formData = ref({
  name: props.data.name,
  remark: props.data.remark
})

const formRef = ref<FormInstanceFunctions>()

function checkName(value: string) {
  if (!/^(?!\s+$).{1,30}$/.test(value)) {
    return { result: false, message: $t('AIGEMs.nameRules') }
  }
  return { result: true, message: '' }
}

const rules = ref<FormProps['rules']>({
  name: [
    { required: true, message: $t('AIGEMs.enterProjectName'), trigger: 'change' },
    { validator: checkName, trigger: 'change' }
  ]
})

watch(visible, newVal => {
  if (!newVal) {
    formRef.value?.reset()
  }
})

watch(
  [() => props.data.name, () => props.data.remark],
  ([newName, newRemark]) => {
    formData.value = {
      name: newName || '',
      remark: newRemark || ''
    }
  },
  { immediate: true }
)

function handleClose() {
  visible.value = false
}

const loading = ref(false)

async function handleSave() {
  loading.value = true
  try {
    const result = await formRef.value?.validate()
    if (result === true) {
      const params = {
        ...props.data,
        name: formData.value.name,
        remark: formData.value.remark
      }
      await api_saveCustomFilter(params)
      MessagePlugin.success($t('common.saveSuccess'))
      handleClose()
      emit('success')
    }
  } catch (error) {
    MessagePlugin.error($t('monitor.saveFailed'))
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <t-dialog v-model:visible="visible" :header="$t('AIGEMs.saveFilter')" width="400px" placement="center">
    <template #header>
      <div class="text-body-1b">
        {{ $t('AIGEMs.saveFilter') }}
      </div>
      <div class="text-caption-1">
        x
      </div>
    </template>
    <t-form ref="formRef" :data="formData" label-align="top" :rules="rules">
      <t-form-item :label="$t('common.name')" name="name">
        <t-input v-model="formData.name" clearable maxlength="30" show-limit-number :placeholder="$t('AIGEMs.enterPlanName')" @enter="handleSave" />
      </t-form-item>
      <t-form-item :label="$t('common.remark')" name="remark">
        <t-textarea
          v-model="formData.remark"
          clearable
          maxlength="100"
          show-limit-number
          :autosize="{ minRows: 2, maxRows: 5 }"
          :placeholder="$t('AIGEMs.enterPlanRemark')"
          @enter="handleSave"
        />
      </t-form-item>
    </t-form>
    <template #footer>
      <t-button theme="default" variant="outline" @click="handleClose">
        {{ $t('common.cancel') }}
      </t-button>
      <t-button theme="primary" @click="handleSave">
        {{ $t('common.confirm') }}
      </t-button>
    </template>
  </t-dialog>
</template>

<style scoped lang="less"></style>
