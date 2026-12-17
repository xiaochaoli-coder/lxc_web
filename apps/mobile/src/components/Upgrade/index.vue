<script setup lang="ts">
// TODO: dialogPage
import { useWotToast } from '@/hooks/useWotMessage'
// import ConfigProvider from '@/layouts/components/ConfigProvider.vue'
import { useAppStore } from '@/stores/app'
import { openUrl, parseI18nString } from '@/utils'
import { isIOS } from '@/utils/platform'
import UpdateUtils from '@/utils/upgrade'

const emit = defineEmits<{
  (e: 'close'): void
}>()

const toast = useWotToast()

const appStore = useAppStore()

const visible = ref(false)
const versionInfo = ref()
const currentVersion = ref('--')
const latestVersion = ref('--')
const allUpdate = ref(false)
const downloadProgress = ref(0)
const loading = ref(false)

function open() {
  if (UpdateUtils.hasNewVersion) {
    visible.value = true
    versionInfo.value = UpdateUtils.versionInfo
    currentVersion.value = UpdateUtils.currentVersion
    latestVersion.value = UpdateUtils.latestVersion
    allUpdate.value = UpdateUtils.allUpdate
    downloadProgress.value = 0
    loading.value = false
  }
}

function close() {
  visible.value = false
  UpdateUtils.reset()
  emit('close')
}

function handleCancel() {
  visible.value = false
  UpdateUtils.cancelDownload()
  UpdateUtils.reset()
  emit('close')
}

async function handleWGTUpgrade() {
  if (isIOS()) return handleAPkUpgrade()
  try {
    loading.value = true
    await UpdateUtils.download(progress => {
      downloadProgress.value = progress
    })
    await handleInstall()
  } catch (error) {
    toast.show({ iconName: 'error', msg: `${error}` })
  } finally {
    loading.value = false
    close()
  }
}

function handleAPkUpgrade() {
  openUrl(isIOS() ? 'https://testflight.apple.com/join/5QZJZ9e5' : import.meta.env.VITE_WEB_URL)
  // #ifdef APP
  plus.runtime.quit()
  // #endif
}

async function handleInstall() {
  try {
    await UpdateUtils.install()
  } catch (error) {
    toast.show({ iconName: 'error', msg: `${error}` })
  } finally {
    close()
  }
}

const updateLogs = computed(() => parseI18nString(versionInfo.value?.versionInfo))

defineExpose({
  open,
  close
})
</script>

<template>
  <!-- <wd-root-portal> -->
  <!-- <ConfigProvider> -->
  <wd-popup v-model="visible" :z-index="100" :close-on-click-modal="false" custom-style="overflow:visible;" @close="close">
    <view class="content">
      <view class="header">
        <view class="text-body-2b color-text-950">
          {{ $t('upgrade.newVersionFound') }}
        </view>
        <view class="version text-caption-1 color-brans-1">
          {{ $t('upgrade.newVersion') }} {{ `V${latestVersion}` }}
        </view>
        <image class="upgrade-img" src="/static/images/upgrade/upgrade.png" alt="" style="width: 314rpx; height: 238rpx" />
      </view>

      <view class="p-32rpx">
        <view class="text-body-3b color-text-950">
          {{ $t('upgrade.newFeatures') }}
        </view>
        <view class="flex flex-col gap-24rpx mt-16rpx max-h-40vh overflow-y-auto">
          <template v-if="updateLogs">
            <view class="text-caption-1 color-text-950 flex items-start gap-10rpx">
              <!-- <v-svg-icon class="flex-shrink-0" icon="Star2" size="32rpx" :color="appStore.semanticColor.icon['brand-1']" />
                <text>{{ log }}</text> -->
              <!-- eslint-disable-next-line vue/no-v-text-v-html-on-component -->
              <view v-html="updateLogs" />
            </view>
          </template>
          <v-empty v-else />
        </view>

        <view v-if="downloadProgress === 0" class="mt-48rpx flex flex-col gap-32rpx">
          <!-- 整包更新 -->
          <wd-button v-if="allUpdate" type="primary" size="large" :loading="loading" @click="handleAPkUpgrade">
            <text v-if="isIOS()">
              {{ $t('upgrade.jumpTestFlightDownload') }}
            </text>
            <text v-else>
              {{ $t('upgrade.jumpBrowserDownload') }}
            </text>
          </wd-button>
          <!-- 热更新 -->
          <wd-button v-else type="primary" size="large" :loading="loading" @click="handleWGTUpgrade">
            <text v-if="isIOS()">
              {{ $t('upgrade.jumpTestFlightDownload') }}
            </text>
            <text v-else>
              {{ $t('upgrade.updateNow') }}
            </text>
          </wd-button>
          <wd-button v-if="!versionInfo.forceUpdate" variant="text">
            <text class="color-text-500" @click="handleCancel">
              {{ $t('upgrade.updateLater') }}
            </text>
          </wd-button>
        </view>
        <view v-else class="mt-48rpx flex flex-col items-center gap-32rpx">
          <wd-progress :percentage="downloadProgress" :duration="0" hide-text />
          <text class="text-caption-1 color-text-500">
            {{ downloadProgress === 100 ? $t('upgrade.downloadComplete') : $t('upgrade.downloading') }}
          </text>
        </view>
      </view>
    </view>
  </wd-popup>
  <!-- </ConfigProvider> -->
  <!-- </wd-root-portal> -->
</template>

<style lang="less" scoped>
@import '@valulu/style/mixins.uni.less';

.content {
  width: 590rpx;
  background-color: var(--v-bg-000);

  .header {
    position: relative;
    padding: 48rpx 32rpx 0;

    html[v-theme='light'] & {
      background: linear-gradient(180deg, #c2d1ff 0%, rgba(194, 209, 255, 0.3) 50%, rgba(194, 209, 255, 0) 100%);
    }
    html[v-theme='dark'] & {
      background: linear-gradient(180deg, #1f317a 0%, rgba(31, 49, 122, 0.3) 50%, rgba(31, 49, 122, 0) 100%);
    }

    .version {
      display: inline-block;
      margin-top: 16rpx;
      padding: 8rpx 16rpx;
      background: var(--v-state-brand-1-200);
      color: var(--v-text-brand-1);
    }

    .upgrade-img {
      position: absolute;
      top: -50rpx;
      right: 0;
    }
  }

  &:deep(p) {
    .text-caption-1();
    color: var(--v-text-950);
    padding: 10rpx 0;
  }
}
</style>
