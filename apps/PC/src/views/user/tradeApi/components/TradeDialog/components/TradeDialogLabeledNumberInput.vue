<script setup lang="ts">
import FormattedNumberInput from '../FormattedNumberInput.vue'

defineProps<{
  label: string
  placeholder?: string
  suffix?: string
  step?: string
  precision?: number
  disabled?: boolean
  marketMode?: boolean
  displayText?: string
}>()

const emit = defineEmits<{
  blur: []
  displayClick: []
}>()

const model = defineModel<string>({ required: true })

const formattedNumberInputRef = useTemplateRef<InstanceType<typeof FormattedNumberInput>>('formattedNumberInput')

async function handleDisplayClick() {
  emit('displayClick')
  await nextTick()
  formattedNumberInputRef.value?.focus()
}
</script>

<template>
  <div class="flex w-full flex-col gap-8px">
    <span class="text-caption-2 color-text-500">{{ label }}</span>
    <div
      v-if="marketMode"
      class="trade-dialog-market-price-field text-body-3 color-text-950"
    >
      {{ $t('user.tradeDialogMarketFill') }}
    </div>
    <div
      v-else-if="displayText"
      class="trade-dialog-display-field t-input t-size-m t-input--suffix"
      :class="disabled && 't-is-disabled'"
      @click="handleDisplayClick"
    >
      <div class="t-input__wrap">
        <input
          class="t-input__inner"
          :value="displayText"
          readonly
          :disabled="disabled"
        >
      </div>
      <span v-if="$slots.suffix" class="t-input__suffix trade-dialog-display-field__suffix">
        <slot name="suffix" />
      </span>
    </div>
    <FormattedNumberInput
      v-else
      ref="formattedNumberInput"
      v-model="model"
      :placeholder="placeholder"
      :suffix="suffix"
      :step="step"
      :precision="precision"
      :disabled="disabled"
      @blur="emit('blur')"
    >
      <template v-if="$slots.suffix" #suffix>
        <slot name="suffix" />
      </template>
    </FormattedNumberInput>
  </div>
</template>

<style scoped lang="less">
.trade-dialog-market-price-field {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  width: 100%;
  height: var(--td-input-number-inner-height, 36px);
}

.trade-dialog-display-field {
  width: 100%;

  .t-input__inner {
    cursor: text;
  }

  &.t-is-disabled .t-input__inner {
    cursor: not-allowed;
  }

  &__suffix {
    flex-shrink: 0;
    white-space: nowrap;
  }
}
</style>
