<script setup lang="ts">
import { LocaleType } from '@valulu/enums'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $t, openUrl } from '@/utils'

const appStore = useAppStore()
const router = useRouter()
const contentList = [
  {
    label: $t('tutorial.result1'),
    desc: $t('tutorial.result1Tip')
  },
  {
    label: $t('tutorial.result2'),
    desc: $t('tutorial.result2Tip')
  },
  {
    label: $t('tutorial.result3'),
    desc: $t('tutorial.result3Tip')
  },
  {
    label: $t('tutorial.result4'),
    desc: $t('tutorial.result4Tip')
  }
]
function finsh() {
  router.replace({ path: '/pages/home/index' })
}
</script>

<template>
  <view class="finsh-wrapper">
    <view class="finsh-header flex justify-center">
      <view class="text-headline-4 max-w-65%">
        {{ $t('tutorial.congratulationsApp') }}
        <view class="text-body-1b">
          {{ $t('tutorial.victory') }}
        </view>
      </view>
      <image src="/static/images/tour/finsh.png" mode="widthFix" />
    </view>
    <view class="finsh-content">
      <view class="content-list flex flex-col gap-16rpx max-h-52vh overflow-y-auto">
        <view class="content-list-title text-body-3b text-center">
          {{ $t('tutorial.harvest') }}
        </view>
        <template v-for="item in contentList" :key="item.label">
          <view class="content-list-item flex flex-items-center gap-16rpx" :class="[LocaleType.EN_US, LocaleType.VI_VN].includes(appStore.locale) ? 'flex-col' : ''">
            <view class="label text-caption-1b flex flex-items-center justify-center">
              {{ item.label }}
            </view>
            <view class="desc text-caption-1 flex flex-items-center text-center">
              {{ item.desc }}
            </view>
          </view>
        </template>
      </view>
    </view>
    <view class="finsh-footer flex flex-col items-center mt-32rpx">
      <wd-button theme="primary" size="large" block @click="finsh">
        {{ $t('tutorial.done') }}
      </wd-button>
      <view class="footer-social flex justify-center items-center gap-8rpx mt-16rpx text-caption-1" @click="openUrl('https://t.me/valuescanCN')">
        <SvgIcon icon="Social-Telegram" size="48" />
        <view class="text-link">
          {{ $t('tutorial.social') }}
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.finsh-wrapper {
  padding: 16rpx;
  .finsh-header {
    padding: 16rpx 24rpx;
    align-items: flex-start;
    justify-content: center;
    color: var(--v-neutral-950);
    image {
      width: 226rpx !important;
      height: 204rpx !important;
    }
  }
  .finsh-content {
    .content-list {
      width: 100%;
      background-color: var(--v-primitive-brand-primary-200);
      padding: 32rpx 16rpx;
      .content-list-title {
        color: var(--v-primitive-brand-primary-500);
      }
      .content-list-item {
        background-color: var(--v-neutral-0);
        padding: 16rpx;
        .label {
          min-width: 180rpx;
          width: fit-content;
          padding: 8rpx 16rpx;
          background-color: var(--v-primitive-brand-primary-50);
          color: var(--v-primitive-brand-primary-500);
        }
        .desc {
          color: var(--v-neutral-500);
        }
      }
    }
  }
  .finsh-footer {
    .wd-button {
      width: calc(100% - 48rpx);
    }
    .footer-social {
      color: var(--v-primitive-brand-primary-500);
      .text-link {
        border-bottom: 1px solid var(--v-primitive-brand-primary-500);
      }
    }
  }
}
</style>
