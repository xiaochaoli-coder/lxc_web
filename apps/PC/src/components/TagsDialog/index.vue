<script setup lang="ts">
import type { ChainCoin } from '@valulu/api/cmc'
import type { CustomValidator, FormInstanceFunctions, FormProps } from 'tdesign-vue-next'
import type { FormData, Props } from './index.ts'
import { api_saveOrUpdateTags } from '@valulu/api/track'
import { $t } from '@/utils'
import { checkAddress } from '@/utils/chainInfo'
import ChainSelect from './ChainSelect.vue'
import CoinSelect from './CoinSelect.vue'

const props = defineProps<Props>()

const emits = defineEmits(['confirm', 'close'])

function defaultFormData() {
  return {
    symbol: '',
    address: '',
    chains: [],
    tag: '',
    desc: '',
    open: false
  }
}

const formData = ref<FormData>(defaultFormData())

const formRef = useTemplateRef<FormInstanceFunctions>('form')

watch(
  () => props.visible,
  newVal => {
    if (newVal) {
      if (props.data) {
        formData.value = props.data
      }
    } else {
      formRef?.value?.reset()
      formData.value.id = undefined
      formData.value.keyword = undefined
    }
  }
)

const idEdit = computed(() => !!formData.value.id)

const addressValidator: CustomValidator = val => {
  if (!checkAddress(val)) {
    return {
      result: false,
      message: $t('user.invalidAddress'),
      type: 'error'
    }
  }
  return {
    result: true,
    message: '',
    type: 'success'
  }
}
const rules: FormProps['rules'] = {
  address: [
    { required: true, message: $t('user.inputAddress'), type: 'error', trigger: 'blur' },
    { validator: addressValidator, trigger: 'blur' }
  ],
  symbol: [{ required: true, message: $t('user.symbolRequired'), type: 'error', trigger: 'change' }],
  chains: [
    {
      required: true,
      message: $t('user.chainRequired'),
      trigger: 'change'
    }
  ],
  tag: [{ required: true, message: $t('user.tagRequired'), type: 'error', trigger: 'blur' }]
}

const selectedCoin = ref<ChainCoin>()
function handleChangeCoin(coin: ChainCoin) {
  selectedCoin.value = coin
  formData.value.chains = []
}

const loading = ref(false)

function handleValidate(res: any) {
  if (res.validateResult === true) {
    const params = {
      id: formData.value.id,
      address: formData.value.address,
      keyword: formData.value.keyword || selectedCoin.value?.keyword,
      symbol: formData.value.symbol,
      tagKeys: props.allChains || selectedCoin.value?.chain,
      tags: formData.value.chains.reduce(
        (acc, chain) => {
          acc[chain] = {
            chain,
            tag: formData.value.tag,
            desc: formData.value.desc,
            open: formData.value.open
          }
          return acc
        },
        {} as Record<string, any>
      )
    }
    loading.value = true
    api_saveOrUpdateTags(params)
      .then(res => {
        emits('confirm')
      })
      .finally(() => {
        loading.value = false
      })
  }
}
</script>

<template>
  <t-dialog
    :visible="visible"
    :header="$t('user.addTag')"
    :confirm-loading="loading"
    :cancel-btn="$t('common.cancel')"
    :confirm-btn="$t('common.confirm')"
    @confirm="() => formRef?.submit?.()"
    @close="$emit('close')"
  >
    <t-form ref="form" :data="formData" label-align="top" :rules="rules" @validate="handleValidate">
      <t-form-item :label="$t('common.address')" name="address">
        <t-input v-model="formData.address" :placeholder="$t('user.inputAddress')" :disabled="idEdit || isSync" />
      </t-form-item>
      <t-form-item :label="$t('user.relatedToken')" name="symbol">
        <CoinSelect v-model="formData.symbol" :disabled="idEdit || isSync" @change="handleChangeCoin" />
      </t-form-item>
      <t-form-item :label="$t('user.belongChain')" name="chains">
        <ChainSelect v-model="formData.chains" :chain-names="allChains || selectedCoin?.chain" />
      </t-form-item>
      <t-form-item :label="$t('user.tag')" name="tag">
        <t-input v-model="formData.tag" :placeholder="$t('user.tagPlaceholder')" :maxlength="20" show-limit-number :disabled="isSync" />
      </t-form-item>
      <t-form-item :label="$t('common.remark')" name="desc">
        <t-input v-model="formData.desc" :placeholder="$t('user.remarkPlaceholder')" :maxlength="100" show-limit-number :disabled="isSync" />
      </t-form-item>
      <t-form-item :label="$t('user.isShared')" name="open">
        <t-switch v-model="formData.open" />
      </t-form-item>
    </t-form>
  </t-dialog>
</template>

<style scoped lang="scss"></style>
