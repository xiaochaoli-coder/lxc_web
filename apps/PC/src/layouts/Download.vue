<script setup lang="ts">
import { neutral } from '@valulu/color'
import SvgIcon from '@/components/SvgIcon'
import { $t, openUrl } from '@/utils'

const isIOS = Boolean(
  /iPhone|iPad|iPod|iOS|Mac/i.test(navigator.userAgent)
  || (navigator.platform && /iPhone|iPad|iPod/i.test(navigator.platform))
)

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
  openUrl(VITE_IOS_DOWNLOAD_URL)
}
</script>

<template>
  <div class="download">
    <div class="container">
      <img class="points points1" src="@/assets/images/download/points.png" alt="">
      <img class="points points2" src="@/assets/images/download/points.png" alt="">
      <img class="points points3" src="@/assets/images/download/points.png" alt="">
      <img class="valulu" src="@/assets/images/download/valulu.png" alt="">
      <div class="bottom">
        <div class="bottom_container">
          <img class="bg" src="@/assets/images/download/bottom.png" alt="">
          <div class="operator">
            <div class="icon">
              <SvgIcon
                icon="Valulu"
                size="48"
              />
            </div>
            <SvgIcon
              class="mt-20px"
              icon="ValueScan"
              width="160"
              :color="neutral['0']"
            />
            <div class="mt-16px subtitle">
              Welcome to the New Value Frontier of Web3
            </div>
            <div v-if="isIOS" class="button" @click="handleCopy">
              TestFlight
            </div>
            <div v-else class="button" @click="handleAndroidDownload">
              {{ $t('common.downloadAndroidAPP') }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.download {
  position: fixed;
  top: 0;
  left: 0;
  width: 100dvw;
  min-width: 300px;
  height: 100dvh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: var(--v-neutral-0);
  z-index: 9999999;

  .container {
    width: 100%;
    height: 100dvh;
    min-height: 800px;
    position: relative;

    .points {
      width: 118px;
      position: absolute;
    }

    .points1 {
      left: -4px;
      top: -4px;
    }

    .points2 {
      left: 124px;
      top: -4px;
    }

    .points3 {
      top: 44%;
      right: 0;
    }

    .valulu {
      width: 100%;
      position: absolute;
      top: 9%;
    }

    .bottom {
      width: 100%;
      min-width: 300px;
      height: 311px;
      position: fixed;
      bottom: 0;

      &_container {
        width: 100%;
        height: 100%;
        position: relative;
      }

      .bg {
        width: 100%;
      }

      .operator {
        position: absolute;
        top: 0;
        left: 0;
        bottom: 0;
        right: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
      }

      .icon {
        margin-top: 16%;
        width: 68px;
        height: 68px;
        border-radius: 12px;
        border: 2px solid var(--v-neutral-200);
        background: var(--v-neutral-0);
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .subtitle {
        color: var(--v-neutral-0);
        font-size: 14px;
        font-style: normal;
        font-weight: 400;
        line-height: 20px;
      }

      .button {
        margin: 32px auto 0;
        max-width: 328px;
        width: calc(100% - 64px);
        background: var(--v-neutral-0);
        padding: 10px 0;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        overflow: hidden;
        color: var(--v-primitive-brand-primary-500);
        font-size: 16px;
        font-style: normal;
        font-weight: 400;
        line-height: 24px; /* 150% */
      }
    }
  }
}
</style>
