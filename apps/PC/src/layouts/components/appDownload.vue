<script setup lang="ts">
import type { PopupPlacement } from 'tdesign-vue-next'
import { useAppStore } from '@/stores/app'
import { $t, copyText } from '@/utils'

const props = withDefaults(
  defineProps<{
    placement?: PopupPlacement
  }>(),
  {
    placement: 'bottom'
  }
)

const appStore = useAppStore()

const VITE_ANDROID_DOWNLOAD_URL = import.meta.env.VITE_ANDROID_DOWNLOAD_URL
const VITE_IOS_DOWNLOAD_URL = import.meta.env.VITE_IOS_DOWNLOAD_URL

function handleAndroidDownload() {
  const link = document.createElement('a')
  link.href = VITE_ANDROID_DOWNLOAD_URL
  link.download = 'ValueScan'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function handleCopy() {
  copyText(VITE_IOS_DOWNLOAD_URL)
}
</script>

<template>
  <t-popup :placement="props.placement" destroy-on-close>
    <div class="hover-trigger">
      <slot name="trigger">
        <t-button shape="circle" variant="text">
          <v-svg-icon icon="ScanCode" size="22" :color="appStore.semanticColor.icon['950']" />
        </t-button>
      </slot>
    </div>
    <template #content>
      <div class="hover-download-app-wrapper">
        <div class="qr-code-wrapper flex flex-col flex-items-center gap-8px">
          <t-qrcode :value="VITE_ANDROID_DOWNLOAD_URL" :size="195" />
          <p class="text-caption-1 color-text-950">
            {{ $t('common.downloadAppTip') }}
          </p>
          <t-button theme="primary" class="w-full" @click="handleAndroidDownload">
            {{ $t('common.downloadAndroidAPP') }}
          </t-button>
          <t-button theme="primary" class="w-full" @click="handleCopy">
            {{ $t('common.downloadIOSAPP') }}
          </t-button>
        </div>
      </div>
    </template>
  </t-popup>
</template>

<style scoped lang="less">
.hover-download-app-wrapper {
  .qr-code-wrapper {
    padding: 16px;
    text-align: center;
    width: 220px;
  }
}
</style>
