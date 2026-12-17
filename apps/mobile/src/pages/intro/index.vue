<script setup lang="ts">
import { LocaleType, StorageKeyType } from '@valulu/enums'
import dayjs from 'dayjs'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import { VUniStorage } from '@/utils/storage'
import pkg from '../../../package.json'

definePage({
  layout: false,
  style: {
    disableScroll: true
  }
})

const showIntro = ref(false)

const router = useRouter()

function checkIntro() {
  const intro = VUniStorage.get(StorageKeyType.INTRO) || {
    version: '0.0.0',
    times: 0,
    timestamp: 0
  }
  if (intro.version !== pkg.version) {
    // 用户更新过版本
    VUniStorage.set(StorageKeyType.INTRO, {
      version: pkg.version,
      times: 0,
      timestamp: 0
    })
    showIntro.value = true
    return
  }
  // 只展示 3 次弹窗切 24H 内不重复展示
  if (intro.times > 3) {
    router.replace({
      path: 'pages/home/index'
    })
    return
  }
  const now = dayjs()
  const lastViewTime = dayjs(intro.timestamp)
  if (now.diff(lastViewTime, 'day') < 1) {
    router.replace({
      path: 'pages/home/index'
    })
    return
  }
  showIntro.value = true
}

checkIntro()

interface Intro {
  title: {
    [key in LocaleType]: string
  }
  intro: {
    [key in LocaleType]: string
  }
  image: string
  isEnd?: boolean
}

const list = computed<Array<Intro>>(() => [
  {
    title: {
      [LocaleType.ZH_CN]: '异动看涨监控',
      [LocaleType.ZH_TW]: '異動看漲監控',
      [LocaleType.EN_US]: 'AI Long Inflow Alert',
      [LocaleType.VI_VN]: 'AI Giám sát biến động'
    },
    intro: {
      [LocaleType.ZH_CN]: '短线小助手<br>短期精选Alpha，FOMO强势登场',
      [LocaleType.ZH_TW]: '短線小助手<br>短期精選Alpha，FOMO強勢登場',
      [LocaleType.EN_US]: 'Short-Term Trading Assistant<br>Short-volatility Alpha meets dominant FOMO momentum',
      [LocaleType.VI_VN]: 'Trợ lý Giao dịch Ngắn hạn<br>Alpha Biến động Ngắn hạn - FOMO Bùng nổ Mạnh mẽ'
    },
    image: '/static/images/intro/longInflowAlert.png'
  },
  {
    title: {
      [LocaleType.ZH_CN]: 'AI 机会监控',
      [LocaleType.ZH_TW]: 'AI 機會監控',
      [LocaleType.EN_US]: 'AI Long',
      [LocaleType.VI_VN]: 'AI Giám sát cơ hội'
    },
    intro: {
      [LocaleType.ZH_CN]: '中长线小助手<br>稳健优质参考其中',
      [LocaleType.ZH_TW]: '中長線小助手<br>穩健優質參考其中',
      [LocaleType.EN_US]: 'Long-Term Portfolio Assistant<br>Steady Growth, Quality Insights',
      [LocaleType.VI_VN]: 'Trợ lý Đầu tư Trung-Dài hạn<br>Tham khảo lựa chọn ổn định chất lượng'
    },
    image: '/static/images/intro/long.png'
  },
  {
    title: {
      [LocaleType.ZH_CN]: 'AI 风险监控',
      [LocaleType.ZH_TW]: 'AI 風險監控',
      [LocaleType.EN_US]: 'AI Short',
      [LocaleType.VI_VN]: 'AI Giám sát rủi ro'
    },
    intro: {
      [LocaleType.ZH_CN]: '规避风险小助手<br>时刻关注仓位止盈止损',
      [LocaleType.ZH_TW]: '規避風險小助手<br>時刻關注倉位止盈止損',
      [LocaleType.EN_US]: 'Risk Aversion Assistant<br>Monitor Take-Profit & Stop-Loss for Your Positions',
      [LocaleType.VI_VN]: 'Trợ lý Phòng ngừa Rủi ro<br>Liên tục theo dõi chốt lời - cắt lỗ cho danh mục'
    },
    image: '/static/images/intro/short.png',
    isEnd: true
  }
])

const current = ref(0)

const appStore = useAppStore()

function handleGo() {
  const intro = VUniStorage.get(StorageKeyType.INTRO)!
  VUniStorage.set(StorageKeyType.INTRO, {
    version: pkg.version,
    times: intro.version === pkg.version ? intro.times + 1 : 1,
    timestamp: Date.now()
  })
  router.replace({
    path: 'pages/home/index'
  })
}
</script>

<template>
  <view class="intro">
    <wd-swiper
      v-if="showIntro"
      v-model:current="current"
      :list="list"
      :autoplay="false"
      :loop="false"
      :indicator="{ type: 'dots-bar' }"
      height="100vh"
    >
      <template #default="{ item }">
        <view class="item">
          <view>
            <view class="text-body-1 color-text-brand-1 text-align-center">
              {{ item.title[appStore.locale] }}
            </view>
            <view class="mt-40rpx">
              <rich-text
                class="text-body-3 color-text-600 text-align-center"
                :nodes="item.intro[appStore.locale]"
              />
            </view>
            <image class="mt-40rpx w-100vw max-w-750px" :src="item.image" mode="widthFix" />
          </view>
          <view v-if="item.isEnd" class="experience">
            <wd-button block @click="handleGo">
              {{ $t('layout.experienceNow') }}
            </wd-button>
          </view>
        </view>
      </template>
    </wd-swiper>
    <wd-button v-if="current < 2" class="skip bg-bg-brand-1-light!" type="info" @click="handleGo">
      {{ $t('welcome.skip') }}
    </wd-button>
  </view>
</template>

<style scoped lang="less">
.intro {
  width: 100vw;
  height: 100vh;

  .item {
    margin: 0 auto;
    width: 100vw;
    max-width: 960px;
    height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;

    .experience {
      position: absolute;
      bottom: 160rpx;
      width: 100%;
      padding: 0 48rpx;
    }
  }

  .skip {
    position: fixed;
    top: 80rpx;
    right: 24rpx;
    border-radius: 36rpx !important;
    padding: 0 32rpx;
  }

  :deep(.wd-swiper-nav--bottom) {
    bottom: calc(160rpx - 12rpx - 32rpx);
  }
}
</style>
