<script setup lang="ts">
import Popup from '@/components/Popup'
import { $t } from '@/utils'
import { TRADE_POPUP_PASSWORD_Z_INDEX } from '../utils/config'

const props = defineProps<{ loading: boolean }>()
const emit = defineEmits<{ confirm: [password: string], cancel: [] }>()
const visible = defineModel<boolean>({ required: true })
const password = ref('')

function handleCancel() {
  if (!props.loading) {
    password.value = ''
    emit('cancel')
  }
}

function handleConfirm() {
  if (password.value) emit('confirm', password.value)
}
</script>

<template>
  <Popup
    v-model="visible"
    :header="false"
    position="center"
    :z-index="TRADE_POPUP_PASSWORD_Z_INDEX"
    :close-on-click-modal="!props.loading"
    @click-modal="handleCancel"
  >
    <view class="trade-password-popup bg-bg-50 w-640rpx max-w-85vw p-32rpx">
      <view class="text-body-3b color-text-950">
        {{ $t("user.tradeApiTradingPasswordRequired") }}
      </view>
      <wd-input
        v-model="password"
        class="mt-32rpx"
        type="text"
        show-password
        :maxlength="20"
        :placeholder="$t('user.tradeApiTradingPassword')"
        :disabled="loading"
      />
      <view class="mt-32rpx flex gap-24rpx">
        <wd-button
          class="flex-1"
          variant="plain"
          type="info"
          :disabled="loading"
          @click="handleCancel"
        >
          {{ $t("common.cancel") }}
        </wd-button>
        <wd-button
          class="flex-1"
          :loading="loading"
          :disabled="!password"
          @click="handleConfirm"
        >
          {{ $t("common.confirm") }}
        </wd-button>
      </view>
    </view>
  </Popup>
</template>

<style scoped lang="less">
.trade-password-popup {
  box-sizing: border-box;
}
</style>
