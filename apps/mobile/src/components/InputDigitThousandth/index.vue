<script setup lang="ts">
import { formatThousandth } from '@/utils'

defineOptions({
  inheritAttrs: false
})

const props = withDefaults(defineProps<Props>(), {
  suffixText: '',
  suffixClickable: false,
  displayValue: '',
  displayActive: false,
  displayFocusDelay: 0,
  placeholder: '',
  disabled: false
})

const emit = defineEmits<{
  input: [event: { value: string }]
  focus: [event: unknown]
  blur: [event: unknown]
  suffixClick: []
  displayClick: []
}>()

interface Props {
  suffixText?: string
  suffixClickable?: boolean
  /** Replaces the unfocused display while the digit input keeps its canonical value. */
  displayValue?: string
  displayActive?: boolean
  /** Waits before focusing after an interactive display is dismissed. */
  displayFocusDelay?: number
  placeholder?: string
  disabled?: boolean
}

const model = defineModel<string>({ required: true })
const attrs = useAttrs()
const focused = ref(false)
const focusInput = ref(false)
const dismissingDisplay = ref(false)
const dismissingDisplayValue = ref('')
let displayFocusTimer: ReturnType<typeof setTimeout> | null = null

const inputAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
})
const displayVisible = computed(() => props.displayActive || dismissingDisplay.value)
const formattedDisplayValue = computed(() => {
  if (props.displayActive) {
    return props.displayValue
  }

  if (dismissingDisplay.value) {
    return dismissingDisplayValue.value
  }

  return formatThousandth(model.value) || props.placeholder
})

function handleInput(event: { value: string }) {
  emit('input', event)
}

function handleFocus(event: unknown) {
  focused.value = true
  focusInput.value = true
  emit('focus', event)
}

function handleBlur(event: unknown) {
  focused.value = false
  focusInput.value = false
  emit('blur', event)
}

async function handleDisplayClick() {
  if (!props.displayActive || props.disabled) return

  if (displayFocusTimer) {
    clearTimeout(displayFocusTimer)
  }

  // Keep the percentage visible until the digit input has actually focused.
  dismissingDisplayValue.value = props.displayValue
  dismissingDisplay.value = true
  focusInput.value = false

  // Let the parent clear its canonical value before the input becomes visible.
  emit('displayClick')
  await nextTick()
  await new Promise<void>(resolve => {
    displayFocusTimer = setTimeout(resolve, props.displayFocusDelay)
  })
  displayFocusTimer = null
  focusInput.value = true
  await nextTick()
  dismissingDisplay.value = false
}

onBeforeUnmount(() => {
  if (displayFocusTimer) {
    clearTimeout(displayFocusTimer)
  }
})

function handleSuffixClick() {
  if (!props.disabled && props.suffixClickable) {
    emit('suffixClick')
  }
}
</script>

<template>
  <view class="input-digit-thousandth" :class="attrs.class" :style="attrs.style">
    <wd-input
      v-model="model"
      class="input-digit-thousandth__input"
      type="digit"
      :disabled="props.disabled"
      :focus="focusInput"
      :placeholder="props.placeholder"
      v-bind="inputAttrs"
      @input="handleInput"
      @focus="handleFocus"
      @blur="handleBlur"
    >
      <template v-if="props.suffixText || $slots.suffix" #suffix>
        <view
          class="input-digit-thousandth__suffix"
          :class="{ 'input-digit-thousandth__suffix--clickable': props.suffixClickable }"
          @click.stop="handleSuffixClick"
        >
          <slot name="suffix">
            {{ props.suffixText }}
          </slot>
        </view>
      </template>
    </wd-input>

    <view
      v-show="displayVisible || !focused"
      class="input-digit-thousandth__display"
      :class="{
        'input-digit-thousandth__display--interactive': props.displayActive && !props.disabled,
        'input-digit-thousandth__display--placeholder': !model,
        'input-digit-thousandth__display--disabled': props.disabled,
      }"
      @click.stop="handleDisplayClick"
    >
      <text class="input-digit-thousandth__display-value">
        {{ formattedDisplayValue }}
      </text>
      <view
        v-if="props.suffixText || $slots.suffix"
        class="input-digit-thousandth__suffix"
        :class="{ 'input-digit-thousandth__suffix--clickable': props.suffixClickable }"
        @click.stop="handleSuffixClick"
      >
        <slot name="suffix">
          {{ props.suffixText }}
        </slot>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.input-digit-thousandth {
  position: relative;

  &__input {
    height: 100%;
  }

  &__display {
    position: absolute;
    inset: var(--input-digit-thousandth-display-inset, 0);
    z-index: 1;
    display: flex;
    align-items: center;
    box-sizing: border-box;
    padding: var(--wot-input-padding, var(--wot-padding-loose, 12px));
    overflow: hidden;
    font-size: var(--wot-input-inner-font-size, var(--wot-typography-body-size-main, var(--wot-n-14, 14px)));
    color: var(--wot-input-inner-color, var(--wot-text-main, #1d2129));
    text-align: left;
    background: var(--wot-input-bg, var(--wot-filled-oppo, var(--wot-base-white, #fff)));
    pointer-events: none;
  }

  &__display--interactive {
    pointer-events: auto;
  }

  &__display-value {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__display--placeholder {
    color: var(--wot-input-inner-placeholder-color, var(--wot-text-placeholder, #c9cdd4));
  }

  &__display--disabled {
    color: var(--wot-input-disabled-color, var(--wot-text-disabled, #c9cdd4));
  }

  &__suffix {
    flex: none;
    display: flex;
    align-items: center;
    flex-shrink: 0;
    line-height: initial;

    &--clickable {
      pointer-events: auto;
    }
  }
}
</style>
