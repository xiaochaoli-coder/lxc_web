<script setup lang="ts">
import type { TradeApiOverviewPageResult } from '@valulu/api/tradeApi'
import { api_editTradeApiName } from '@valulu/api/tradeApi'

const props = defineProps<{
  credential: TradeApiOverviewPageResult | null
}>()

const emit = defineEmits<{
  success: []
}>()

const visible = defineModel<boolean>('visible', { required: true })
const label = ref('')
const submitting = ref(false)
const toast = useToast()

watch(
  () => [visible.value, props.credential] as const,
  ([isVisible, credential]) => {
    if (isVisible) {
      label.value = credential?.label ?? ''
    }
  }
)

function close() {
  visible.value = false
}

async function handleSave() {
  const nextLabel = label.value.trim()
  if (!nextLabel) {
    toast.warning($t('user.tradeFormLabelRequired'))
    return
  }
  if (!props.credential) {
    return
  }

  submitting.value = true
  try {
    await api_editTradeApiName({ id: props.credential.id, label: nextLabel })
    toast.success($t('common.saveSuccess'))
    close()
    emit('success')
  } catch {
    toast.error($t('user.operationFailed'))
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <wd-popup v-model="visible" position="center" :z-index="130" @close="close">
    <view class="edit-api-label-popup bg-bg-50 p-32rpx w-640rpx max-w-85vw">
      <view class="text-body-3b color-text-950">
        {{ $t('user.editTradeApiLabel') }}
      </view>
      <view class="mt-32rpx">
        <wd-input
          v-model="label"
          clearable
          no-border
          :maxlength="30"
          :placeholder="$t('user.tradeFormLabel')"
          class="edit-api-label-popup__input"
          @confirm="handleSave"
        />
      </view>
      <view class="mt-32rpx flex gap-24rpx">
        <wd-button class="flex-1" variant="plain" size="large" type="info" @click="close">
          {{ $t('common.cancel') }}
        </wd-button>
        <wd-button class="flex-1" size="large" :loading="submitting" @click="handleSave">
          {{ $t('common.save') }}
        </wd-button>
      </view>
    </view>
  </wd-popup>
</template>

<style scoped lang="less">
.edit-api-label-popup {
  box-sizing: border-box;

  &__input {
    min-height: 80rpx;
    padding: 0 24rpx;
    border: 1px solid var(--v-border-200);
    background-color: var(--v-bg-000);
  }
}
</style>
