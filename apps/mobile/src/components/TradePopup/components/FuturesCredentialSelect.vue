<script setup lang="ts">
import SelectPopup from '@/components/SelectPopup'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { setSelectedCredential, tradeState } from '../tradeState'
import { TRADE_POPUP_SELECT_Z_INDEX, TRADE_SHOW_BIND_API_GUIDE } from '../utils/config'

const appStore = useAppStore()
const router = useRouter()

const selectedCredentialId = computed({
  get: () => tradeState.selectedCredential?.credentialId ?? null,
  set: (credentialId: string | null) => {
    setSelectedCredential(
      tradeState.credentialList.find(item => item.credentialId === credentialId) ?? null
    )
  }
})

const selectedCredentialLabel = computed(() =>
  tradeState.selectedCredential?.label
  || tradeState.selectedCredential?.apiKeyMasked
  || ''
)

const credentialOptions = computed(() =>
  tradeState.credentialList.map(item => ({
    label: item.label || item.apiKeyMasked || item.credentialId,
    value: item.credentialId
  }))
)

function handleBindApi() {
  router.push({ path: '/pages/tradeAPI/bind' })
}
</script>

<template>
  <view v-if="tradeState.credentialListLoading" class="futures-credential-select text-caption-1 color-text-500">
    <text>{{ $t('common.loading') }}</text>
  </view>
  <SelectPopup
    v-else-if="tradeState.credentialList.length"
    v-model="selectedCredentialId"
    :title="$t('user.tradeDialogTradeAccount')"
    :options="credentialOptions"
    :z-index="TRADE_POPUP_SELECT_Z_INDEX"
  >
    <template #activator="{ props: popupProps }">
      <view class="futures-credential-select text-caption-1 color-text-950" v-bind="popupProps">
        <text class="color-text-500">
          {{ selectedCredentialLabel }}
        </text>
        <SvgIcon icon="TaillessLineArrowDown1" size="28" :color="appStore.semanticColor.icon['950']" />
      </view>
    </template>
  </SelectPopup>
  <wd-button v-else-if="TRADE_SHOW_BIND_API_GUIDE" class="futures-credential-select__bind-api" block type="primary" @click="handleBindApi">
    {{ $t('user.tradeApiEmptyBindApiKey') }}
  </wd-button>
  <view v-else class="futures-credential-select text-caption-1 color-text-950">
    <text class="color-text-500">
      {{ $t('user.tradeApiApiPlaceholder') }}
    </text>
    <SvgIcon icon="TaillessLineArrowDown1" size="28" :color="appStore.semanticColor.icon['950']" />
  </view>
</template>

<style scoped lang="less">
.futures-credential-select {
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
  height: 72rpx;
  padding: 0 16rpx;
  border: 2rpx solid var(--v-border-200);
}

.futures-credential-select__bind-api {
  height: 72rpx;
}
</style>
