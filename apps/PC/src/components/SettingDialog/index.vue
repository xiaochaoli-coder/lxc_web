<script lang="tsx" setup>
import type { SettingData } from '@/hooks/useSetting.ts'
import { api_getCoinContinuedConfig, api_setCoinContinuedConfig } from '@valulu/api/analysis'
import { useRequest } from 'alova/client'
import { MessagePlugin } from 'tdesign-vue-next'
import CoinImage from '@/components/CoinImage'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { useTrackingStore } from '@/stores/tracking.ts'
import { $t } from '@/utils'
import UpgradeVipTip from './UpgradeVIPTip.vue'

const visible = ref(false)
const tokenInfo = ref<SettingData | null>(null)

const { loading, data, send } = useRequest(() => api_getCoinContinuedConfig({
  vsTokenId: tokenInfo.value?.vsTokenId
}), {
  immediate: false,
  initialData: () => ({})
})

function open(data?: SettingData) {
  visible.value = true
  tokenInfo.value = data || null
  if (!data) return
  send()
}

function close() {
  visible.value = false
  setTimeout(() => {
    tokenInfo.value = null
    data.value = {}
  }, 300)
}

const trackingStore = useTrackingStore()
const confirmLoading = ref(false)

async function handleConfirm() {
  try {
    if (!tokenInfo.value) return
    confirmLoading.value = true
    await api_setCoinContinuedConfig({
      ...data.value,
      vsTokenId: tokenInfo.value?.vsTokenId,
      dayTracking: trackingStore.isTracking(tokenInfo.value.vsTokenId) || Boolean(data.value.dayStatus)
    })
    close()
    await MessagePlugin.success($t('common.saveSuccess'))
    await trackingStore.refresh()
  } catch (err) {
    console.error(err)
  } finally {
    confirmLoading.value = false
  }
}

const appStore = useAppStore()

defineExpose({
  open,
  close
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('common.settings')"
    :confirm-loading="confirmLoading || loading"
    :cancel-btn="$t('common.cancel')"
    :confirm-btn="tokenInfo ? $t('common.confirm') : null"
    destroy-on-close
    width="440"
    @close="close"
    @confirm="handleConfirm"
  >
    <template #closeBtn>
      <SvgIcon :color="appStore.semanticColor.icon['950']" icon="Delete1" size="24" />
    </template>
    <div class="setting-dialog">
      <UpgradeVipTip @route="close" />
      <template v-if="tokenInfo">
        <div class="mt-12px flex flex-items-center gap-8px">
          <CoinImage :src="tokenInfo.icon" size="24" />
          <div class="text-body-3 color-text-950">
            {{ tokenInfo.symbol }}
          </div>
        </div>
        <div class="mt-12px flex flex-items-center flex-justify-between gap-8px">
          <div class="text-caption-1b color-text-950">
            {{ $t('common.todaySTracking') }}
          </div>
          <div class="flex flex-items-center gap-8px max-w-280px">
            <div v-show="data.dayStatus" class="text-caption-2 color-text-400">
              {{ $t('common.todaySTrackingTip') }}
            </div>
            <t-switch v-model="data.dayStatus" :loading="loading" @change="data.tracking = false" />
          </div>
        </div>
        <div class="mt-12px flex flex-items-center flex-justify-between gap-8px">
          <div class="text-caption-1b color-text-950">
            {{ $t('common.ongoingTracking') }}
          </div>
          <div class="flex flex-items-center gap-8px max-w-280px">
            <div v-show="data.tracking" class="text-caption-2 color-text-400">
              {{ $t('common.ongoingTrackingTip') }}
            </div>
            <t-switch v-model="data.tracking" :loading="loading" :disabled="!data.dayStatus" />
          </div>
        </div>
        <div v-show="data.dayStatus" class="mt-12px text-right text-caption-2 color-state-error-500">
          {{ $t('common.trackingNote') }}
        </div>
      </template>
      <div v-else class="mt-16px flex flex-items-center flex-justify-center">
        <img src="@/assets/images/common/no-permission.png" alt="">
      </div>
    </div>
  </t-dialog>
</template>

<style lang="less" scoped>

</style>
