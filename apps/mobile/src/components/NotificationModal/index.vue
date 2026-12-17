<script setup lang="ts">
import dayjs from 'dayjs'
import ConfigProvider from '@/layouts/components/ConfigProvider.vue'
import { useMobileStore } from '@/stores/mobile'
import { $t, parseI18nString } from '@/utils'

const mobileStore = useMobileStore()

const formatTitle = computed(() => {
  if (!mobileStore.data) return ''
  return parseI18nString(mobileStore.data.title)
})

const formatContent = computed(() => {
  if (!mobileStore.data) return ''
  return parseI18nString(mobileStore.data.content).replace(/&ndash;/g, '-')
})
</script>

<template>
  <wd-root-portal>
    <ConfigProvider>
      <wd-overlay :z-index="100" :show="mobileStore.visible" @click="mobileStore.close">
        <view v-if="mobileStore.data" class="notification-modal">
          <view class="mt-32rpx mx-32rpx color-text-950 text-body-3b text-align-center">
            {{ $t('common.notification') }}
          </view>
          <view class="px-32rpx text-body-3 text-color-950">
            <rich-text :nodes="formatTitle" />
          </view>
          <view class="mt-8rpx px-32rpx text-caption-3 text-color-950">
            {{ dayjs(mobileStore.data.publishTime).format('YYYY/MM/DD HH:mm:ss') }}
          </view>
          <scroll-view class="mt-16rpx px-32rpx max-h-400rpx color-text-600 text-caption-1" :scroll-y="true">
            <rich-text :nodes="formatContent" />
          </scroll-view>
          <wd-button class=" mt-32rpx w-full" type="info" size="large" variant="plain">
            {{ $t('common.confirm') }}
          </wd-button>
        </view>
      </wd-overlay>
    </ConfigProvider>
  </wd-root-portal>
</template>

<style scoped lang="less">
.wd-overlay {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.notification-modal {
  width: 600rpx;
  background-color: var(--v-bg-dialog-000);

  strong {
    color: var(--v-text-brand-1);
    font-weight: 600;
  }

  :deep(.wd-button.is-plain.is-info) {
    color: var(--v-text-brand-1);
    border: none;
    border-top: 2rpx solid var(--wot-button-info-plain-border);
    background-color: transparent !important;
  }
}
</style>
