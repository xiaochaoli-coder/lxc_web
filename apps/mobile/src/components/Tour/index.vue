<script setup lang="ts">
import { LocaleType } from '@valulu/enums'
import SvgIcon from '@/components/SvgIcon/index'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
const router = useRouter()

const visible = ref<boolean>(false)
const contentList = [
  {
    label: $t('tutorial.longInflowAlert'),
    desc: $t('tutorial.longInflowAlertTip')
  },
  {
    label: $t('tutorial.short'),
    desc: $t('tutorial.shortTip')
  },
  {
    label: $t('tutorial.long'),
    desc: $t('tutorial.longTip')
  },
  {
    label: $t('tutorial.detail'),
    desc: $t('tutorial.detailTip')
  }
]

function open() {
  visible.value = true
}
function close() {
  visible.value = false
  uni.setStorageSync('tutorial', 'true')
}
function start() {
  router.push('/pages/tour/index')
  uni.setStorageSync('tutorial', 'true')
  visible.value = false
}
onMounted(() => {
  const hasRead = uni.getStorageSync('tutorial')
  if (hasRead) return
  open()
})
defineExpose({
  open
})
</script>

<template>
  <wd-popup
    v-model="visible"
    :z-index="100"
    :close-on-click-modal="false"
    custom-style="overflow:visible;"
    @close="close"
  >
    <view class="content flex flex-col align-center gap-20rpx">
      <view class="header">
        <view class="header-title text-headline-4">
          ValueScan
        </view>
        <view class="header-sub-title text-body-1b max-w-70%">
          {{ $t('home.findFutureValue') }}
        </view>
      </view>
      <view class="content-list flex flex-col gap-16rpx max-h-40vh overflow-y-auto">
        <view class="content-list-title text-body-3b text-center">
          {{ $t('tutorial.free') }}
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
      <view class="content-tips text-caption-2 text-center mt-16rpx">
        {{ $t('tutorial.matching') }}
      </view>
      <view class="footer">
        <wd-button theme="primary" size="large" block class="w-full" @click="start">
          {{ $t('tutorial.done') }}
        </wd-button>
      </view>
      <view class="img-icon">
        <image src="/static/images/tour/home.png" mode="widthFix" />
      </view>
      <view class="close-icon flex flex-items-center justify-center cursor-pointer" @click="close">
        <SvgIcon
          icon="Close"
          size="48rpx"
        />
      </view>
    </view>
  </wd-popup>
</template>

<style lang="less" scoped>
.content {
  width: 654rpx;
  border: 1px solid var(--v-neutral-200);
  padding: 48rpx 16rpx;
  position: relative;
  background:
    linear-gradient(180deg, var(--v-primitive-brand-primary-50) 0%, rgba(235, 240, 255, 0) 100%), var(--v-neutral-0);
  .header {
    .header-title {
      color: var(--v-neutral-950);
    }
    .header-sub-title {
      color: var(--v-neutral-950);
    }
  }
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
  .content-tips {
    color: var(--v-neutral-950);
  }
  .img-icon {
    position: absolute;
    top: -90rpx;
    right: 24rpx;
    image {
      width: 226rpx;
    }
  }
  .close-icon {
    position: absolute;
    bottom: -70rpx;
    left: 50%;
    transform: translateX(-50%);
  }
}
</style>
