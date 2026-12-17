<script setup lang="ts">
import type { OverviewAccount } from './types'
import SelectPopup from '@/components/SelectPopup'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'

const props = defineProps<{
  accounts: OverviewAccount[]
}>()

const modelValue = defineModel<string>({ required: true })
const appStore = useAppStore()

const selectedAccount = computed(() => props.accounts.find(account => account.id === modelValue.value))
const accountOptions = computed(() => props.accounts.map(account => ({
  label: account.label || 'Bitget',
  value: account.id
})))
</script>

<template>
  <SelectPopup v-model="modelValue" :title="$t('user.tradeApiApiPlaceholder')" :options="accountOptions">
    <template #activator="{ props: popupProps }">
      <view class="account-selector" v-bind="popupProps">
        <text class="text-caption-1 color-text-500 text-ellipsis overflow-hidden">
          {{ selectedAccount?.label || $t('user.tradeApiApiPlaceholder') }}
        </text>
        <SvgIcon icon="TaillessLineArrowDown1" size="24" :color="appStore.semanticColor.icon['500']" />
      </view>
    </template>
  </SelectPopup>
</template>

<style scoped lang="less">
.account-selector {
  width: 100%;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8rpx;
  padding: 0 12rpx;
  border: 2rpx solid var(--v-border-200);
  background: var(--v-bg-000);
}
</style>
