<script lang="ts" setup>
import type { StatisticInstanceFunctions } from 'tdesign-vue-next'
import Avatar from '@/components/Avatar'
import Page from '@/components/Page/index.ts'
import { useDirectives } from '@/hooks/useDirectives.ts'
import { $t } from '@/utils'
import Header from '@/views/home/components/Header.vue'
import Waterfall from './Waterfall.vue'

const emit = defineEmits<{
  load: [HTMLDivElement]
}>()

const mockList = computed(() => [
  {
    number: 1000000,
    title: $t('login.visits'),
    animation: 1000
  },
  {
    number: 2000000,
    title: $t('login.searches'),
    animation: 1300
  },
  {
    number: 62000,
    title: $t('login.users'),
    animation: 800
  }
])

const statisticSet = reactive(new Set<StatisticInstanceFunctions>())
const statisticsRef = useTemplateRef<HTMLDivElement>('statistics')

const ob = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      statisticSet.forEach(ref => {
        ref.start()
        ob.unobserve(statisticsRef.value!)
      })
    }
  }
})

onMounted(() => {
  ob.observe(statisticsRef.value!)
})

onBeforeUnmount(() => {
  ob.unobserve(statisticsRef.value!)
})

const feedbacks = [
  {
    avatar: new URL('@/assets/images/feedback/avatar/1.png', import.meta.url).href,
    name: 'Crypto大海',
    text: '現在看軟件又救了我們，以爲在底部下榜,現在看是在頂部下榜。軟件避開了黑天鵝，史詩級黑天鵝。'
  },
  {
    avatar: new URL('@/assets/images/feedback/avatar/2.png', import.meta.url).href,
    name: 'Machiavelli',
    text: 'Even though I\'m still getting the hang of it, I saw the alert about Bitcoin being flagged as risky and sold all of mine yesterday—completely dodged that drop.  \n'
  },
  {
    avatar: new URL('@/assets/images/feedback/avatar/3.png', import.meta.url).href,
    name: 'Whale Scalping',
    text: '谢谢大佬让我知道了这么好用的工具，这次看到风险提示，一直在观察大盘走势，昨天大盘还在拉锯，今天就变天，速度之快力度之大，庆幸自己能够在这个市场活下来。',
    image: new URL('@/assets/images/feedback/screenshot/2.png', import.meta.url).href
  },
  {
    avatar: new URL('@/assets/images/feedback/avatar/4.png', import.meta.url).href,
    name: 'Hồ Bá Trí',
    text: 'Tôi đã kiếm được nhiều đơn hàng lớn hơn và Valuescan là vũ khí bí mật của tôi.',
    image: new URL('@/assets/images/feedback/screenshot/5.png', import.meta.url).href
  },
  {
    avatar: new URL('@/assets/images/feedback/avatar/5.png', import.meta.url).href,
    name: '区块Clean',
    text: 'AI跟踪标的，全部自动止盈了，小资金大收益。',
    image: new URL('@/assets/images/feedback/screenshot/1.png', import.meta.url).href
  },
  {
    avatar: new URL('@/assets/images/feedback/avatar/6.png', import.meta.url).href,
    name: '链上来客',
    text: 'valuescan行情冷暖瓦鲁鲁先知。山寨妖币机会。 <br>异动监控真好用<br>#valuescan实时监控.妖币也能抓住！',
    image: new URL('@/assets/images/feedback/screenshot/4.png', import.meta.url).href
  },
  {
    avatar: new URL('@/assets/images/feedback/avatar/8.png', import.meta.url).href,
    name: '陳Sir探鏈',
    text: '這個平臺開始收費了，VIP使用不了全部功能，但是玩btc eth足夠了，svip是全部功能，全面而且經常喫到肉，升級到了svip，不錯！'
  },
  {
    avatar: new URL('@/assets/images/feedback/avatar/7.png', import.meta.url).href,
    name: '林宇陽',
    text: '對於加密交易者，尤其是關注二級市場易，ValueScan比Dune Analytics、Nansen或Arkham更加實用',
    image: new URL('@/assets/images/feedback/screenshot/3.png', import.meta.url).href
  },
  {
    avatar: new URL('@/assets/images/feedback/avatar/10.png', import.meta.url).href,
    name: 'Naomi Seibt',
    text: 'Công thức đã được chứng minh: Giảm thiểu thua lỗ, tối đa hóa thành công nhờ Valuescan.'
  },
  {
    avatar: new URL('@/assets/images/feedback/avatar/11.png', import.meta.url).href,
    name: 'Hydraze',
    text: 'What a wild ride this market is! Valuescan is a total game changer. Tracking the big money and hitting those key levels with such precision? Incredible.'
  },
  {
    avatar: new URL('@/assets/images/feedback/avatar/9.png', import.meta.url).href,
    name: 'Arthur Sim',
    text: 'I used to rely on guesses and gut feelings. Now I operate with data-driven precision. Valuescan is my ultimate weapon.'
  }
]

function loadImage(src: string) {
  return new Promise(resolve => {
    const image = new Image()
    image.onload = resolve
    image.src = src
  })
}

const load = ref(false)

Promise.all(feedbacks.filter(v => v.image).map(v => loadImage(v.image!))).then(() => {
  load.value = true
})

const feedbackRef = useTemplateRef<HTMLDivElement>('feedback')

function onLoad() {
  setTimeout(() => {
    emit('load', feedbackRef.value!)
  }, 0)
}

const { vSlideIn } = useDirectives()
</script>

<template>
  <div ref="feedback" class="feedback">
    <Page>
      <template #default="{ size }">
        <Header :intro="$t('home.feedbackTip')" :title="$t('home.feedback')" />
        <div ref="statistics" v-slide-in class="mt-64px w-full flex flex-items-center flex-justify-around">
          <template v-for="(item, index) in mockList" :key="index">
            <div v-if="index" class="color-text-200" style="font-size: 36px; font-weight: 400">
              |
            </div>
            <div class="statistic_item flex flex-col flex-items-center">
              <t-statistic
                :ref="dom => statisticSet?.add(dom as unknown as StatisticInstanceFunctions)"
                :animation="{
                  valueFrom: 10000,
                  duration: item.animation,
                }"
                :decimal-places="0"
                :value="item.number"
                animation-start
                suffix="+"
              />
              <div class="text-body-2 color-text-950">
                {{ item.title }}
              </div>
            </div>
          </template>
        </div>
        <Waterfall
          v-if="load"
          v-slide-in
          :column-number="size === 'sm' ? 3 : 4"
          :data="feedbacks"
          class="mt-40px"
          @load="onLoad"
        >
          <template #default="{ item }">
            <div class="item">
              <div class="flex flex-items-center gap-16px">
                <Avatar :image="item.avatar" :size="size === 'sm' ? 24 : 32" />
                <div class="color-text-500 item_name">
                  {{ item.name }}
                </div>
              </div>
              <div class="mt-8px color-text-500 item_text" v-html="item.text" />
              <img v-if="item.image" :src="item.image" alt="" class="mt-8px w-full">
            </div>
          </template>
        </Waterfall>
      </template>
    </Page>
  </div>
</template>

<style lang="less" scoped>
@import '@valulu/style/mixins';

.feedback {
  background: var(--v-bg-000);
  min-height: 600px;
  //height: calc(100vh - 64px);
  //height: max(600px, 100vh);

  .page {
    height: 100%;
    overflow: hidden;

    :deep(.container) {
      padding: 64px 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
  }

  .statistic_item {
    width: 200px;
  }

  :deep(.t-statistic) {
    .t-statistic-content-value {
      .text-headline-3();
      color: var(--v-text-brand-1);
    }

    .t-statistic-content-suffix {
      margin-left: 0;
      .text-headline-3();
      color: var(--v-text-brand-1);
    }
  }

  .item {
    max-width: 340px;
    width: 100%;
    padding: 16px;
    border: 1px solid var(--v-border-200);

    &_name {
      .text-body-2b();
    }

    &_text {
      .text-body-3();
    }

    //&:hover {
    //  transform: translateY(-5px);
    //  box-shadow: 0 10px 20px rgba(0,0,0,0.15);
    //  z-index: 10;
    //}
  }

  .sm {
    .item {
      &_name {
        .text-body-3b();
      }

      &_text {
        .text-caption-1();
      }
    }
  }
}
</style>
