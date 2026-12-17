<script setup lang="ts">
import { MessagePlugin } from 'tdesign-vue-next'
import { $t } from '@/utils'

interface RadioOption {
  label: string
  value: string
  [key: string]: any
}

interface FilterData {
  [key: string]: any
}

interface Props {
  title: string
  modelValue: FilterData
  fieldKeys: string[]
  selectOptions?: RadioOption[]
  radioOptions: RadioOption[]
}

const props = withDefaults(defineProps<Props>(), {
  selectOptions: () => []
})

const emit = defineEmits(['update:modelValue', 'selectChange', 'radioChange'])

const selectedValue = defineModel<any>('select')

const radioValue = computed({
  get: () => {
    const matchedOption = props.radioOptions.find(option => {
      return props.fieldKeys.every(key => props.modelValue[key] === option[key])
    })
    return matchedOption?.value
  },
  set: (value: string | undefined) => {
    if (!value) {
      const newFilterData = { ...props.modelValue }
      props.fieldKeys.forEach(key => {
        newFilterData[key] = undefined
      })
      emit('update:modelValue', newFilterData)
      return
    }

    const selectedOption = props.radioOptions.find(option => option.value === value)
    if (!selectedOption) return

    const newFilterData: FilterData = { ...props.modelValue }

    props.fieldKeys.forEach(key => {
      if (key in selectedOption) {
        newFilterData[key] = selectedOption[key]
      }
    })

    emit('update:modelValue', newFilterData)
  }
})

const isShowSelect = computed(() => {
  return props.selectOptions && props.selectOptions.length > 1
})

const isDisableRadio = computed(() => {
  return isShowSelect.value && !selectedValue.value
})

function handleSelectClear() {
  radioValue.value = undefined
}

function handleToggleRadio(value: string) {
  if (value === radioValue.value) {
    radioValue.value = undefined
  } else {
    radioValue.value = value
  }
}

function handleGroupClick() {
  if (isDisableRadio.value) {
    MessagePlugin.warning($t('common.pleaseSelectTime'))
  }
}
</script>

<template>
  <div class="ranking-filter">
    <t-select v-if="isShowSelect" v-model="selectedValue" :placeholder="$t('common.select')" clearable class="select" @clear="handleSelectClear">
      <t-option v-for="(item, index) in selectOptions" :key="index" :label="item.label" :value="item.value" />
    </t-select>
    <t-radio-group v-model="radioValue" :disabled="isDisableRadio" @click="handleGroupClick">
      <t-radio v-for="(item, index) in radioOptions" :key="index" :value="item.value" @click="handleToggleRadio(item.value)">
        {{ item.label }}
      </t-radio>
    </t-radio-group>
  </div>
</template>

<style lang="scss" scoped>
.ranking-filter {
  display: flex;
  align-items: center;
  column-gap: 24px;

  .select {
    width: 140px;
  }
}
</style>
