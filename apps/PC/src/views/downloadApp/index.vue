<script setup lang="ts">
import Page from '@/components/Page'
import { useAppStore } from '@/stores/app.ts'
import { copyText } from '@/utils'
import Download from './components/Download.vue'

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

const appStore = useAppStore()

const iosImage = computed(() => {
  return appStore.isDark
    ? new URL('@/assets/images/download/dark/ios.png', import.meta.url).href
    : new URL('@/assets/images/download/light/ios.png', import.meta.url).href
})

const androidImage = computed(() => {
  return appStore.isDark
    ? new URL('@/assets/images/download/dark/android.png', import.meta.url).href
    : new URL('@/assets/images/download/light/android.png', import.meta.url).href
})
</script>

<template>
  <Page class="download-app">
    <template #default="{ size }">
      <div class="text-headline-3 color-text-950 text-center">
        {{ $t('common.downloadAppTitle') }}
      </div>
      <div v-if="['xl', 'lg', 'md'].includes(size)" class="mt-80px flex flex-items-center flex-justify-center gap-48px">
        <Download
          :qrcode-src="VITE_ANDROID_DOWNLOAD_URL"
          :qrcode-text="$t('common.downloadAppTip')"
          :button-text="$t('common.downloadAndroidAPP')"
          button-icon="Social-ExternalAndroidFill"
          @button-click="handleAndroidDownload"
        />
        <img style="width: 148px;" :src="androidImage" alt="">
        <img style="width: 160px;" :src="iosImage" alt="">
        <Download
          :qrcode-src="VITE_IOS_DOWNLOAD_URL"
          :qrcode-text="$t('common.openInBrowser')"
          :button-text="$t('common.downloadIOSAPP')"
          button-icon="Social-ExternalAppleFill"
          @button-click="handleCopy"
        />
      </div>
      <template v-else>
        <div class="mt-40px flex flex-items-center flex-justify-center gap-48px">
          <img style="width: 148px;" :src="androidImage" alt="">
          <Download
            :qrcode-src="VITE_ANDROID_DOWNLOAD_URL"
            :qrcode-text="$t('common.downloadAppTip')"
            :button-text="$t('common.downloadAndroidAPP')"
            button-icon="Social-ExternalAndroidFill"
            @button-click="handleAndroidDownload"
          />
        </div>
        <div class="mt-40px flex flex-items-center flex-justify-center gap-48px">
          <img style="width: 148px;" :src="iosImage" alt="">
          <Download
            :qrcode-src="VITE_IOS_DOWNLOAD_URL"
            :qrcode-text="$t('common.openInBrowser')"
            :button-text="$t('common.downloadIOSAPP')"
            button-icon="Social-ExternalAppleFill"
            @button-click="handleCopy"
          />
        </div>
      </template>
    </template>
  </Page>
</template>

<style scoped lang="less">
.download-app {
  height: calc(100vh - 64px);
  min-height: 600px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  :deep(.t-button--variant-base.t-button--theme-primary) {
    background: var(--v-bg-950);
    border: none;

    --ripple-color: var(--v-bg-brand-1-dark);
  }
}
</style>
