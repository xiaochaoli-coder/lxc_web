<script setup lang="ts">
import type { Icon } from '@/components/SvgIcon'
import { useWindowSize } from '@vueuse/core'
import { SvgIcon } from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'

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

const { width } = useWindowSize()

const size = computed(() => {
  if (width.value >= 1440) return 'lg'
  else return 'md'
})

const mockChatList = computed(() => [
  {
    img: new URL('@/assets/images/login/chat1.png', import.meta.url).href,
    title: $t('route.LongInflowAlert'),
    info: $t('login.chat1Info'),
    icon: 'Up1',
    change: '2903.13%',
    name: $t('common.maxGain'),
    top: size.value === 'lg' ? '24px' : '12px',
    right: size.value === 'lg' ? '10px' : '-16px'
  },
  {
    img: new URL('@/assets/images/login/chat2.png', import.meta.url).href,
    title: $t('route.Long'),
    info: $t('login.chat2Info'),
    icon: 'Up1',
    change: '449.61%',
    name: $t('common.maxGain'),
    top: size.value === 'lg' ? '12px' : '-4px',
    right: size.value === 'lg' ? '18px' : '0'
  },
  {
    img: new URL('@/assets/images/login/chat3.png', import.meta.url).href,
    title: $t('route.Short'),
    info: $t('login.chat3Info'),
    icon: 'Down1',
    change: '97.47%',
    name: $t('common.maxLoss'),
    top: size.value === 'lg' ? '44px' : '22px',
    right: size.value === 'lg' ? '8px' : '-8px'
  }
])

const appStore = useAppStore()
</script>

<template>
  <div class="intro">
    <!--    <div class="title"> -->
    <!--      <div class="color-text-brand-1"> -->
    <!--        {{ $t('home.AIPoweredPicks') }} -->
    <!--      </div> -->
    <!--      <div class="color-text-950"> -->
    <!--        {{ $t('home.findFutureValue') }} -->
    <!--      </div> -->
    <!--    </div> -->
    <div class="mt-24px color-text-950 title">
      {{ $t('login.highConfidenceTip1') }}
    </div>
    <div class="color-text-950 title" v-html="$t('login.highConfidenceTip2')" />
    <div class="mt-40px flex flex-items-center flex-justify-between">
      <div v-for="item in mockList" :key="item.number" class="statistic_item flex flex-col">
        <t-statistic
          suffix="+"
          :value="item.number"
          :animation="{
            valueFrom: 10000,
            duration: item.animation,
          }"
          :decimal-places="0"
          animation-start
        />
        <div class="text-body-2 color-text-950">
          {{ item.title }}
        </div>
      </div>
    </div>
    <div class="mt-64px core_module_title">
      {{ $t('route.AILongShort') }}
    </div>
    <div class="mt-24px flex flex-items-center flex-justify-between">
      <div v-for="item in mockChatList" :key="item.img" class="core_module_item flex flex-col flex-items-center pos-relative">
        <img :src="item.img" class="w-full" alt="">
        <div class="mt-16px color-text-950 text-center text-nowrap core_module_item_info">
          {{ item.info }}
        </div>
        <div class="color-text-500 text-center core_module_item_title">
          {{ item.title }}
        </div>
        <div class="pos-absolute core_module_item_mark" :style="{ top: item.top, right: item.right }">
          <div class="flex flex-items-center">
            <SvgIcon
              :icon="item.icon as Icon"
              size="20"
              :color="item.icon === 'Up1' ? appStore.semanticColor.state.success['500'] : appStore.semanticColor.state.error['500']"
            />
            <div :class="item.icon === 'Up1' ? 'color-state-success-500' : 'color-state-error-500'">
              {{ item.change }}
            </div>
          </div>
          <div class="ml-20px text-caption-2 color-text-950">
            {{ item.name }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins';

.intro {
  width: 700px;
  min-width: 700px;

  .title {
    .text-headline-2();
  }

  .subtitle {
    .text-body-1();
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

  .core_module_title {
    .text-body-1b();
  }

  .core_module_item {
    width: 192px;

    &_info {
      .text-body-3b();
    }

    &_title {
      .text-body-3();
    }
  }
}

@media screen and (max-width: 1439px) {
  .intro {
    width: 480px;
    min-width: 480px;

    .title {
      .text-headline-2();
    }

    .subtitle {
      .text-body-2();
    }

    .statistic_item {
      width: 120px;
    }

    :deep(.t-statistic) {
      .t-statistic-content-value {
        .text-body-1();
        color: var(--v-text-brand-1);
      }

      .t-statistic-content-suffix {
        margin-left: 0;
        .text-body-1();
        color: var(--v-text-brand-1);
      }
    }

    .core_module_title {
      .text-body-1();
    }

    .core_module_item {
      width: 120px;

      &_info {
        .text-caption-2b();
      }

      &_title {
        .text-caption-2();
      }

      &_mark {
        transform: scale(0.8);
      }
    }
  }
}
</style>
