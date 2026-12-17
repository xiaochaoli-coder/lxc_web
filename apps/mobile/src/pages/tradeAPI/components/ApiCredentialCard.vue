<script setup lang="ts">
import type { TradeApiOverviewPageResult } from '@valulu/api/tradeApi'
import { AccountType, AuthMode, CredentialStatus } from '@valulu/enums'
import dayjs from 'dayjs'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'

const props = defineProps<{
  credential: TradeApiOverviewPageResult
  settingDefault: boolean
}>()

const emit = defineEmits<{
  setDefault: []
  edit: []
  delete: []
}>()

const appStore = useAppStore()

const isActive = computed(() => Number(props.credential.status) === CredentialStatus.ACTIVE)
const isDefault = computed(() => Number(props.credential.isDefault) === 1)
const accountTypeLabel = computed(() => {
  return props.credential.accountType === AccountType.UTA
    ? $t('user.tradeApiAccountTypeUta')
    : $t('user.tradeApiAccountTypeClassic')
})
const authorizedAt = computed(() => dayjs(props.credential.createTime).format('YYYY/MM/DD HH:mm:ss'))

function handleSetDefault() {
  if (!isActive.value || isDefault.value || props.settingDefault) {
    return
  }
  emit('setDefault')
}
</script>

<template>
  <view class="api-credential-card">
    <view class="api-credential-card__header">
      <view class="api-credential-card__exchange">
        <SvgIcon icon="Bitget" size="48" :fixed-color="false" />
        <text class="text-body-3b color-text-950">
          Bitget
        </text>
        <text class="text-caption-1 color-text-500">
          {{ accountTypeLabel }}
        </text>
        <text
          v-if="credential.authMode === AuthMode.FAST_API"
          class="api-credential-card__fast-auth text-caption-1 color-state-success-500"
        >
          {{ $t('user.fastApiAuthMode') }}
        </text>
      </view>
    </view>

    <view class="api-credential-card__details">
      <view class="api-credential-card__row">
        <text class="text-caption-1 color-text-500">
          {{ $t('user.tradeFormLabel') }}
        </text>
        <text class="text-caption-1 color-text-950">
          {{ credential.label }}
        </text>
      </view>
      <view class="api-credential-card__row">
        <text class="text-caption-1 color-text-500">
          {{ $t('user.tradeFormApiKey') }}
        </text>
        <text class="text-caption-1 color-text-950">
          {{ credential.apiKeyMasked }}
        </text>
      </view>
      <view class="api-credential-card__row">
        <text class="text-caption-1 color-text-500">
          {{ $t('user.tradeApiStatus') }}
        </text>
        <text :class="isActive ? 'color-state-success-500' : 'color-state-error-500'" class="text-caption-1">
          {{ isActive ? $t('user.tradeApiStatusActive') : $t('user.tradeApiStatusInactive') }}
        </text>
      </view>
      <view class="api-credential-card__row">
        <text class="text-caption-1 color-text-500">
          {{ $t('user.authTime') }}
        </text>
        <text class="text-caption-1 color-text-950">
          {{ authorizedAt }}
        </text>
      </view>
    </view>

    <view class="api-credential-card__footer">
      <wd-radio-group
        :model-value="isDefault ? credential.id : ''"
        type="dot"
        placement="left"
        :disabled="!isActive || settingDefault"
        @change="handleSetDefault"
      >
        <wd-radio :value="credential.id">
          {{ $t('user.setDefault') }}
        </wd-radio>
      </wd-radio-group>
      <view class="api-credential-card__actions">
        <SvgIcon
          v-if="isActive"
          icon="PencilSquare"
          size="40"
          :color="appStore.semanticColor.icon['950']"
          @click="emit('edit')"
        />
        <SvgIcon
          icon="Delete2"
          size="40"
          :fixed-color="false"
          :color="appStore.semanticColor.icon['950']"
          @click="emit('delete')"
        />
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.api-credential-card {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
  padding: 32rpx;
  border-bottom: 2rpx solid var(--v-border-200);
  background-color: var(--v-bg-000);

  &__header,
  &__footer,
  &__row,
  &__exchange,
  &__actions {
    display: flex;
    align-items: center;
  }

  &__header,
  &__footer,
  &__row {
    justify-content: space-between;
  }

  &__exchange {
    gap: 16rpx;
    min-width: 0;
  }

  &__fast-auth {
    padding: 4rpx 12rpx;
    background-color: var(--v-state-success-50);
  }

  &__details {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
  }

  &__row {
    gap: 16rpx;

    text:last-child {
      min-width: 0;
      text-align: right;
      overflow-wrap: break-word;
    }
  }

  &__actions {
    gap: 16rpx;
  }
}
</style>
