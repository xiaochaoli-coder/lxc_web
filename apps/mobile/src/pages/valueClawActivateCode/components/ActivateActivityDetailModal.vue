<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon'
import ConfigProvider from '@/layouts/components/ConfigProvider.vue'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const visible = defineModel<boolean>({ default: false })

const appStore = useAppStore()

const iconColor = computed(() => appStore.semanticColor.icon['950'])
</script>

<template>
  <wd-root-portal>
    <ConfigProvider>
      <wd-overlay :z-index="100" :show="visible" @click="visible = false">
        <view class="guide-modal" @click.stop>
          <view class="mt-32rpx mx-32rpx color-text-950 text-body-3b text-align-center">
            {{ $t('valueClawActivate.activitySectionTitle') }}
          </view>
          <scroll-view class="mt-16rpx px-32rpx max-h-600rpx color-text-600 text-caption-1" :scroll-y="true">
            <view class="flex flex-col gap-32rpx text-caption-1 color-text-500 text-left">
              <view>
                <view class="mb-16rpx flex flex-items-center gap-12rpx">
                  <view class="detail-icon-wrap flex flex-items-center flex-justify-center">
                    <SvgIcon icon="LightbulbOn" size="40rpx" :color="iconColor" />
                  </view>
                  <text class="text-caption-1b color-text-950">
                    {{ $t('valueClawActivate.cardHowTitle') }}
                  </text>
                </view>
                <view class="pl-8rpx flex flex-col gap-12rpx color-text-950">
                  <text>1. {{ $t('valueClawActivate.cardHowStep1') }}</text>
                  <text>2. {{ $t('valueClawActivate.cardHowStep2') }}</text>
                  <text>3. {{ $t('valueClawActivate.cardHowStep3') }}</text>
                </view>
              </view>
              <view>
                <view class="mb-16rpx flex flex-items-center gap-12rpx">
                  <view class="detail-icon-wrap flex flex-items-center flex-justify-center">
                    <SvgIcon icon="UserIdentifierCard" size="40rpx" :color="iconColor" />
                  </view>
                  <text class="text-caption-1b color-text-950">
                    {{ $t('valueClawActivate.cardRulesTitle') }}
                  </text>
                </view>
                <view class="pl-8rpx flex flex-col gap-12rpx color-text-950">
                  <text>{{ $t('valueClawActivate.cardRulesLine1') }}</text>
                  <text>{{ $t('valueClawActivate.cardRulesLine2') }}</text>
                  <text>{{ $t('valueClawActivate.cardRulesLine3') }}</text>
                </view>
              </view>
              <view>
                <view class="mb-16rpx flex flex-items-center gap-12rpx">
                  <view class="detail-icon-wrap flex flex-items-center flex-justify-center">
                    <SvgIcon icon="SmartContract" size="40rpx" :color="iconColor" />
                  </view>
                  <text class="text-caption-1b color-text-950">
                    {{ $t('valueClawActivate.cardPermissionTitle') }}
                  </text>
                </view>
                <view class="pl-8rpx flex flex-col gap-12rpx color-text-950">
                  <text>{{ $t('valueClawActivate.cardPermLine1') }}</text>
                  <text>
                    {{ $t('valueClawActivate.cardPermLine2a') }}
                    <text class="text-caption-1b color-text-950">
                      {{ $t('valueClawActivate.cardPermBold2') }}
                    </text>
                    {{ $t('valueClawActivate.cardPermLine2b') }}
                  </text>
                  <text>{{ $t('valueClawActivate.cardPermLine3') }}</text>
                </view>
              </view>
            </view>
          </scroll-view>
          <wd-button class="mt-32rpx w-full" type="info" size="large" variant="plain" @click="visible = false">
            {{ $t('welcome.iKnow') }}
          </wd-button>
        </view>
      </wd-overlay>
    </ConfigProvider>
  </wd-root-portal>
</template>

<style scoped lang="scss">
.wd-overlay {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.guide-modal {
  width: 600rpx;
  background-color: var(--v-bg-dialog-000);

  :deep(.wd-button.is-plain.is-info) {
    color: var(--v-text-brand-1);
    border: none;
    border-top: 2rpx solid var(--wot-button-info-plain-border);
    background-color: transparent !important;
  }
}

.detail-icon-wrap {
  width: 64rpx;
  height: 64rpx;
  flex-shrink: 0;
  background-color: var(--v-bg-brand-1-light);
  border-radius: 0;
}
</style>
