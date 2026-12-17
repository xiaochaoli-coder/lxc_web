<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { VALUE_CLAW_CHAT_INPUT_MAX_LENGTH } from '../chatConfig'

interface Props {
  disabled?: boolean
  sendDisabled?: boolean
  placeholder?: string
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  sendDisabled: false,
  placeholder: ''
})

const emit = defineEmits<{ send: [] }>()

const model = defineModel<string>({ required: true })

const appStore = useAppStore()

function trySend() {
  if (props.disabled || props.sendDisabled)
    return
  emit('send')
}

const lineCount = ref(1)

const composeFieldStyle = computed(() => ({
  lineHeight: lineCount.value === 1 ? '64rpx' : ''
}))

function onLinecange(event: any) {
  lineCount.value = event.detail.lineCount
}
</script>

<template>
  <view class="vc-compose flex flex-row items-end gap-16rpx border border-solid border-[var(--v-border-200)] bg-bg-000 p-16rpx" @click="focusComposeField">
    <textarea
      v-model="model"
      class="vc-compose-field flex-1 py-8rpx text-caption-1 color-text-800"
      :style="composeFieldStyle"
      :disabled="props.disabled"
      :placeholder="props.placeholder"
      :maxlength="VALUE_CLAW_CHAT_INPUT_MAX_LENGTH"
      :rows="1"
      :adjust-position="false"
      :auto-height="true"
      :ignore-composition-event="false"
      confirm-type="send"
      @confirm="trySend"
      @linechange="onLinecange"
    />
    <view
      class="vc-compose-send flex h-64rpx w-64rpx flex-shrink-0 items-center justify-center bg-bg-brand-1"
      :class="(props.disabled || props.sendDisabled) && 'vc-compose-send--off'"
      @click.stop="trySend"
    >
      <SvgIcon
        icon="PapeAirplane3"
        size="40"
        :color="appStore.semanticColor.icon['static-0']"
        :fixed-color="false"
      />
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.vc-compose-field {
  box-sizing: border-box;
  width: 0;
  border: none;
  outline: none;
  background: transparent;
  min-height: 64rpx;
  max-height: 120rpx;
  resize: none;
  padding: 0;

  &::placeholder {
    color: var(--v-text-300);
  }

  &:disabled {
    opacity: 0.55;
  }
}

.vc-compose-send--off {
  opacity: 0.4;
}
</style>
